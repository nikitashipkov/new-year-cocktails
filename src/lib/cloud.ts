import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';
import { CLOUD_ANON_KEY, CLOUD_ENABLED, CLOUD_URL } from '../config/cloud';
import { ALL_RECIPES } from '../data/recipes';
import { sanitizeShortlistShopping } from '../data/shortlist';
import { sanitizePartySettings } from './storage';
import { isValidSpiritLikeId } from './spiritIds';
import type { CloudLikeRow, LikeKind, PartySettings, Profile } from '../types';

const AUTH_PREFIX = 'ny-cocktails:cloud-auth:';
const DIRTY_PREFIX = 'ny-cocktails:cloud-dirty:';
const RECIPE_IDS = new Set(ALL_RECIPES.map((recipe) => recipe.id));
const KIND_ORDER: LikeKind[] = ['recipe', 'spirit'];

type CloudRowFromDb = {
  user_id: string;
  display_name: string;
  kind: LikeKind;
  item_id: string;
  created_at?: string;
};

export interface CloudSession {
  client: SupabaseClient;
  userId: string;
}

const profileClients = new Map<string, SupabaseClient>();
let readClient: SupabaseClient | null = null;
let channelCounter = 0;

function authStorageKey(profileKey: string): string {
  return `${AUTH_PREFIX}${profileKey}`;
}

function dirtyStorageKey(profileKey: string): string {
  return `${DIRTY_PREFIX}${profileKey}`;
}

function getProfileClient(profileKey: string): SupabaseClient {
  const cached = profileClients.get(profileKey);
  if (cached) return cached;
  const client = createClient(CLOUD_URL, CLOUD_ANON_KEY, {
    auth: {
      storageKey: authStorageKey(profileKey),
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: false,
    },
  });
  profileClients.set(profileKey, client);
  return client;
}

function getReadClient(): SupabaseClient {
  if (!readClient) {
    readClient = createClient(CLOUD_URL, CLOUD_ANON_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
        detectSessionInUrl: false,
      },
    });
  }
  return readClient;
}

function mapRow(row: CloudRowFromDb): CloudLikeRow {
  return {
    userId: row.user_id,
    displayName: row.display_name,
    kind: row.kind,
    itemId: row.item_id,
    createdAt: row.created_at,
  };
}

function cleanDisplayName(value: string): string {
  const name = value.replace(/\s+/g, ' ').trim().slice(0, 40);
  return name || 'Гость';
}

function friendlyError(error: unknown): string {
  if (error && typeof error === 'object' && 'message' in error) {
    return String((error as { message?: unknown }).message ?? 'Ошибка синхронизации');
  }
  if (typeof error === 'string') return error;
  return 'Ошибка синхронизации';
}

export function isCloudEnabled(): boolean {
  return CLOUD_ENABLED;
}

/**
 * Гарантирует анонимную сессию Supabase для конкретного локального профиля.
 * У каждого имени (и у гостя) свой storageKey, поэтому друзья могут голосовать
 * с одного устройства, а Supabase различает их по разным auth.uid().
 */
export async function ensureProfileSession(profileKey: string): Promise<CloudSession> {
  if (!CLOUD_ENABLED) throw new Error('Облачная синхронизация выключена');
  const client = getProfileClient(profileKey);
  const existing = await client.auth.getSession();
  if (existing.error) throw existing.error;
  if (existing.data.session?.user) {
    return { client, userId: existing.data.session.user.id };
  }

  const created = await client.auth.signInAnonymously();
  if (created.error) throw created.error;
  if (!created.data.session?.user) throw new Error('Supabase не вернул анонимную сессию');
  return { client, userId: created.data.session.user.id };
}

export async function fetchAllLikes(): Promise<CloudLikeRow[]> {
  const { data, error } = await getReadClient()
    .from('likes')
    .select('user_id,display_name,kind,item_id,created_at')
    .order('created_at', { ascending: true })
    .limit(10_000);
  if (error) throw error;
  return ((data ?? []) as CloudRowFromDb[]).map(mapRow);
}

export async function fetchUserLikes(
  client: SupabaseClient,
  userId: string,
): Promise<CloudLikeRow[]> {
  const { data, error } = await client
    .from('likes')
    .select('user_id,display_name,kind,item_id,created_at')
    .eq('user_id', userId);
  if (error) throw error;
  return ((data ?? []) as CloudRowFromDb[]).map(mapRow);
}

function itemKey(kind: LikeKind, itemId: string): string {
  return `${kind}:${itemId}`;
}

function profileItems(profile: Profile): Array<{ kind: LikeKind; itemId: string }> {
  const items: Array<{ kind: LikeKind; itemId: string }> = [];
  for (const id of new Set(profile.likedRecipes)) {
    if (RECIPE_IDS.has(id)) items.push({ kind: 'recipe', itemId: id });
  }
  for (const id of new Set(profile.likedSpirits)) {
    if (isValidSpiritLikeId(id)) items.push({ kind: 'spirit', itemId: id });
  }
  return items;
}

async function applyDesiredProfile(
  client: SupabaseClient,
  userId: string,
  profile: Profile,
): Promise<void> {
  const current = await fetchUserLikes(client, userId);
  const currentByKey = new Map(current.map((row) => [itemKey(row.kind, row.itemId), row]));
  const desiredItems = profileItems(profile);
  const desiredKeys = new Set(desiredItems.map((item) => itemKey(item.kind, item.itemId)));
  const displayName = cleanDisplayName(profile.name);

  for (const kind of KIND_ORDER) {
    const idsToDelete = current
      .filter((row) => row.kind === kind && !desiredKeys.has(itemKey(row.kind, row.itemId)))
      .map((row) => row.itemId);
    if (idsToDelete.length > 0) {
      const { error } = await client
        .from('likes')
        .delete()
        .eq('user_id', userId)
        .eq('kind', kind)
        .in('item_id', idsToDelete);
      if (error) throw error;
    }
  }

  const rowsToUpsert = desiredItems
    .filter((item) => {
      const existing = currentByKey.get(itemKey(item.kind, item.itemId));
      return !existing || existing.displayName !== displayName;
    })
    .map((item) => ({
      user_id: userId,
      display_name: displayName,
      kind: item.kind,
      item_id: item.itemId,
    }));

  if (rowsToUpsert.length > 0) {
    const { error } = await client
      .from('likes')
      .upsert(rowsToUpsert, { onConflict: 'user_id,kind,item_id' });
    if (error) throw error;
  }
}

function profilesEqual(a: Profile, b: Profile): boolean {
  if (a.name !== b.name) return false;
  const recipes = new Set(a.likedRecipes);
  const otherRecipes = new Set(b.likedRecipes);
  if (recipes.size !== otherRecipes.size) return false;
  for (const id of otherRecipes) if (!recipes.has(id)) return false;
  const spirits = new Set(a.likedSpirits);
  const otherSpirits = new Set(b.likedSpirits);
  if (spirits.size !== otherSpirits.size) return false;
  for (const id of otherSpirits) if (!spirits.has(id)) return false;
  return true;
}

export function profilesAreEqual(a: Profile | undefined, b: Profile): boolean {
  return a ? profilesEqual(a, b) : false;
}

export function mergeProfiles(base: Profile, incoming: Profile): Profile {
  return {
    name:
      incoming.name !== 'Гость'
        ? incoming.name
        : base.name !== 'Гость'
          ? base.name
          : incoming.name,
    likedRecipes: [...new Set([...base.likedRecipes, ...incoming.likedRecipes])],
    likedSpirits: [...new Set([...base.likedSpirits, ...incoming.likedSpirits])],
  };
}

/**
 * Синхронизирует профиль с облаком.
 *  - merge: объединяет облако и устройство (нужно при входе/импорте ссылки);
 *  - authoritative: локальное состояние — истина в последней инстанции
 *    (используется после осознанного лайка/анлайка и при отложенной отправке).
 */
export async function syncProfileWithCloud(
  session: CloudSession,
  profile: Profile,
  mode: 'merge' | 'authoritative',
): Promise<Profile> {
  const existingRows = await fetchUserLikes(session.client, session.userId);
  const recipes = new Set(
    profile.likedRecipes.filter((id) => RECIPE_IDS.has(id)),
  );
  const spirits = new Set(
    profile.likedSpirits.filter((id) => isValidSpiritLikeId(id)),
  );

  let cloudName: string | null = null;
  if (mode === 'merge') {
    for (const row of existingRows) {
      if (row.displayName && row.displayName !== 'Гость') cloudName = row.displayName;
      if (row.kind === 'recipe' && RECIPE_IDS.has(row.itemId)) recipes.add(row.itemId);
      if (row.kind === 'spirit' && isValidSpiritLikeId(row.itemId)) {
        spirits.add(row.itemId);
      }
    }
  }

  const localName = cleanDisplayName(profile.name);
  const name =
    mode === 'merge' && localName === 'Гость' && cloudName
      ? cleanDisplayName(cloudName)
      : localName;

  const merged: Profile = {
    name,
    likedRecipes: [...recipes],
    likedSpirits: [...spirits],
  };
  await applyDesiredProfile(session.client, session.userId, merged);
  return merged;
}

export function isProfileDirty(profileKey: string): boolean {
  try {
    return window.localStorage.getItem(dirtyStorageKey(profileKey)) === '1';
  } catch {
    return false;
  }
}

export function setProfileDirty(profileKey: string, dirty: boolean): void {
  try {
    if (dirty) window.localStorage.setItem(dirtyStorageKey(profileKey), '1');
    else window.localStorage.removeItem(dirtyStorageKey(profileKey));
  } catch {
    // localStorage может быть недоступен в приватном режиме.
  }
}

/**
 * Переносит анонимную сессию Supabase с гостя на новое имя. Нужно, чтобы при
 * вводе имени уже поставленные гостевые лайки не задвоились в общих счётчиках.
 */
export function transferCloudSession(fromKey: string, toKey: string): void {
  if (!CLOUD_ENABLED || fromKey === toKey) return;
  try {
    const storage = window.localStorage;
    const fromPrefix = authStorageKey(fromKey);
    const toPrefix = authStorageKey(toKey);
    if (storage.getItem(toPrefix)) return;

    const keysToMove: string[] = [];
    for (let index = 0; index < storage.length; index += 1) {
      const key = storage.key(index);
      if (key === fromPrefix || key?.startsWith(`${fromPrefix}-`)) keysToMove.push(key);
    }
    if (keysToMove.length === 0) return;

    for (const key of keysToMove) {
      const value = storage.getItem(key);
      if (value === null) continue;
      storage.setItem(`${toPrefix}${key.slice(fromPrefix.length)}`, value);
      storage.removeItem(key);
    }

    if (isProfileDirty(fromKey)) {
      setProfileDirty(toKey, true);
      setProfileDirty(fromKey, false);
    }
    // Сбрасываем закэшированные клиенты, чтобы новый ключ перечитал сессию
    // из перенесённого localStorage.
    profileClients.delete(fromKey);
    profileClients.delete(toKey);
  } catch {
    // Если перенести не удалось, профиль просто получит новую сессию.
  }
}

export function subscribeToLikes(onChange: () => void): () => void {
  if (!CLOUD_ENABLED) return () => undefined;
  channelCounter += 1;
  const client = getReadClient();
  const channel = client
    .channel(`ny-shared-likes-${channelCounter}`)
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'likes' },
      () => onChange(),
    )
    .subscribe();
  return () => {
    void client.removeChannel(channel);
  };
}

export interface SharedPlan {
  version: 1;
  settings: PartySettings;
  tools: string[];
  /** Отмеченные галочками покупки к шорт-листу. */
  shopping: string[];
}

export function parseSharedPlan(value: unknown): SharedPlan | null {
  if (!value || typeof value !== 'object') return null;
  const source = value as Partial<SharedPlan>;
  if (source.version !== 1) return null;
  const tools = Array.isArray(source.tools)
    ? [...new Set(source.tools.filter((id): id is string => typeof id === 'string'))].slice(0, 50)
    : [];
  return {
    version: 1,
    settings: sanitizePartySettings(source.settings),
    tools,
    shopping: sanitizeShortlistShopping(source.shopping),
  };
}

export async function fetchSharedPlan(): Promise<SharedPlan | null> {
  const { data, error } = await getReadClient()
    .from('party_state')
    .select('data')
    .eq('id', 'default')
    .maybeSingle();
  if (error) throw error;
  if (!data || typeof data !== 'object' || !('data' in data)) return null;
  return parseSharedPlan((data as { data?: unknown }).data);
}

export async function saveSharedPlan(
  session: CloudSession,
  plan: SharedPlan,
): Promise<void> {
  const { error } = await session.client.from('party_state').upsert(
    {
      id: 'default',
      data: plan,
      updated_at: new Date().toISOString(),
      updated_by: session.userId,
    },
    { onConflict: 'id' },
  );
  if (error) throw error;
}

export function subscribeToSharedPlan(onChange: () => void): () => void {
  if (!CLOUD_ENABLED) return () => undefined;
  channelCounter += 1;
  const client = getReadClient();
  const channel = client
    .channel(`ny-shared-plan-${channelCounter}`)
    .on(
      'postgres_changes',
      {
        event: '*',
        schema: 'public',
        table: 'party_state',
        filter: 'id=eq.default',
      },
      () => onChange(),
    )
    .subscribe();
  return () => {
    void client.removeChannel(channel);
  };
}

export function describeCloudError(error: unknown): string {
  return friendlyError(error);
}
