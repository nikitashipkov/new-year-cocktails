import {
  SPIRIT_IDS,
  createCustomSpiritId,
  createDefaultPartySettings,
} from '../data/spirits';
import { sanitizeShortlistShopping } from '../data/shortlist';
import { isValidSpiritLikeId } from './spiritIds';
import type {
  CustomSpirit,
  Inventory,
  PartySettings,
  Profile,
  Profiles,
  SpiritId,
} from '../types';

export const GUEST_KEY = '__guest__';
export const STORAGE_KEYS = {
  profiles: 'ny-cocktails:v1:profiles',
  activeProfile: 'ny-cocktails:v1:active-profile',
  party: 'ny-cocktails:v1:party',
  tools: 'ny-cocktails:v1:tools',
  shortlistShopping: 'ny-cocktails:v1:shortlist-shopping',
  theme: 'ny-cocktails:v1:theme',
} as const;

function getStorage(): Storage | null {
  try {
    if (typeof window === 'undefined') return null;
    return window.localStorage;
  } catch {
    return null;
  }
}

export function loadJson<T>(key: string, fallback: T): T {
  const storage = getStorage();
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function saveJson(key: string, value: unknown): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch {
    // Приватный режим или переполненное хранилище не должны ломать вечеринку.
  }
}

export function normalizeName(value: string): string {
  return value.replace(/\s+/g, ' ').trim().slice(0, 40);
}

export function profileKeyForName(name: string): string {
  const normalized = normalizeName(name);
  return normalized ? `name:${normalized.toLocaleLowerCase('ru-RU')}` : GUEST_KEY;
}

export function loadProfiles(): Profiles {
  const raw = loadJson<Record<string, Partial<Profile>>>(STORAGE_KEYS.profiles, {});
  const profiles: Profiles = {};
  if (!raw || typeof raw !== 'object') return profiles;
  for (const [key, item] of Object.entries(raw)) {
    if (!item || typeof item !== 'object') continue;
    const likedRecipes = Array.isArray(item.likedRecipes)
      ? item.likedRecipes.filter((id): id is string => typeof id === 'string')
      : [];
    const likedSpirits = Array.isArray(item.likedSpirits)
      ? item.likedSpirits.filter(
          (id): id is string => typeof id === 'string' && isValidSpiritLikeId(id),
        )
      : [];
    profiles[key] = {
      name: normalizeName(typeof item.name === 'string' ? item.name : '') || 'Гость',
      likedRecipes: [...new Set(likedRecipes)],
      likedSpirits: [...new Set(likedSpirits)],
    };
  }
  return profiles;
}

export function loadActiveProfileKey(): string {
  const storage = getStorage();
  if (!storage) return GUEST_KEY;
  try {
    const raw = storage.getItem(STORAGE_KEYS.activeProfile);
    return raw && raw.trim() ? raw : GUEST_KEY;
  } catch {
    return GUEST_KEY;
  }
}

export function saveActiveProfileKey(key: string): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEYS.activeProfile, key);
  } catch {
    // ignore
  }
}

function clampNumber(value: unknown, min: number, max: number, fallback: number): number {
  const numeric = typeof value === 'number' ? value : Number(value);
  if (!Number.isFinite(numeric)) return fallback;
  return Math.min(max, Math.max(min, numeric));
}

function sanitizeInventory(raw: unknown, defaults: Inventory): Inventory {
  const input = raw && typeof raw === 'object' ? (raw as Partial<Record<SpiritId, unknown>>) : {};
  const result = {} as Inventory;
  for (const id of SPIRIT_IDS) {
    const item =
      input[id] && typeof input[id] === 'object'
        ? (input[id] as Partial<Inventory[SpiritId]>)
        : {};
    result[id] = {
      bottles: Math.round(clampNumber(item.bottles, 0, 20, defaults[id].bottles)),
      volumeMl: Math.round(clampNumber(item.volumeMl, 100, 2000, defaults[id].volumeMl)),
      abv: Math.round(clampNumber(item.abv, 1, 70, defaults[id].abv)),
    };
  }
  return result;
}

function sanitizeCustomSpirits(raw: unknown): CustomSpirit[] {
  if (!Array.isArray(raw)) return [];
  const seen = new Set<string>();
  const result: CustomSpirit[] = [];
  for (const item of raw.slice(0, 30)) {
    if (!item || typeof item !== 'object') continue;
    const source = item as Partial<CustomSpirit>;
    const name =
      typeof source.name === 'string'
        ? source.name.replace(/\s+/g, ' ').trim().slice(0, 40)
        : '';
    if (!name) continue;
    const id =
      typeof source.id === 'string' && /^custom:[A-Za-z0-9_-]{1,64}$/.test(source.id)
        ? source.id
        : createCustomSpiritId();
    if (seen.has(id)) continue;
    seen.add(id);
    result.push({
      id,
      name,
      bottles: Math.round(clampNumber(source.bottles, 0, 20, 1)),
      volumeMl: Math.round(clampNumber(source.volumeMl, 50, 2000, 700)),
      abv: Math.round(clampNumber(source.abv, 1, 80, 40)),
    });
  }
  return result;
}

export function sanitizePartySettings(rawValue: unknown): PartySettings {
  const defaults = createDefaultPartySettings();
  const raw =
    rawValue && typeof rawValue === 'object' ? (rawValue as Partial<PartySettings>) : {};
  if (!raw || typeof raw !== 'object') return defaults;
  const iceStyle =
    raw.iceStyle === 'large' || raw.iceStyle === 'standard' || raw.iceStyle === 'crushed'
      ? raw.iceStyle
      : defaults.iceStyle;
  return {
    guests: Math.round(clampNumber(raw.guests, 1, 30, defaults.guests)),
    cocktailsPerPerson: Math.round(
      clampNumber(raw.cocktailsPerPerson, 0, 10, defaults.cocktailsPerPerson),
    ),
    basePourMl: Math.round(clampNumber(raw.basePourMl, 20, 100, defaults.basePourMl)),
    iceStyle,
    chillBottles: typeof raw.chillBottles === 'boolean' ? raw.chillBottles : defaults.chillBottles,
    inventory: sanitizeInventory(raw.inventory, defaults.inventory),
    customSpirits: sanitizeCustomSpirits(raw.customSpirits),
  };
}

export function loadPartySettings(): PartySettings {
  return sanitizePartySettings(loadJson<unknown>(STORAGE_KEYS.party, {}));
}

export function loadCheckedTools(): string[] {
  const raw = loadJson<unknown>(STORAGE_KEYS.tools, []);
  return Array.isArray(raw) ? raw.filter((id): id is string => typeof id === 'string') : [];
}

export function loadCheckedShopping(): string[] {
  return sanitizeShortlistShopping(loadJson<unknown>(STORAGE_KEYS.shortlistShopping, []));
}

export function loadTheme(): 'dark' | 'light' {
  const storage = getStorage();
  if (!storage) return 'dark';
  try {
    return storage.getItem(STORAGE_KEYS.theme) === 'light' ? 'light' : 'dark';
  } catch {
    return 'dark';
  }
}

export function saveTheme(theme: 'dark' | 'light'): void {
  const storage = getStorage();
  if (!storage) return;
  try {
    storage.setItem(STORAGE_KEYS.theme, theme);
  } catch {
    // ignore
  }
}

export interface VotePayload {
  v: 1;
  n: string;
  r: string[];
  s: string[];
}

function bytesToBase64Url(bytes: Uint8Array): string {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function base64UrlToBytes(value: string): Uint8Array {
  const normalized = value.replace(/-/g, '+').replace(/_/g, '/');
  const padded = normalized + '='.repeat((4 - (normalized.length % 4)) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

export function encodeVote(profile: Profile): string {
  const payload: VotePayload = {
    v: 1,
    n: normalizeName(profile.name) === 'Гость' ? '' : normalizeName(profile.name),
    r: [...new Set(profile.likedRecipes)],
    s: [...new Set(profile.likedSpirits)],
  };
  return bytesToBase64Url(new TextEncoder().encode(JSON.stringify(payload)));
}

export function decodeVote(value: string, validRecipeIds: Set<string>): VotePayload | null {
  try {
    if (!value || value.length > 6000) return null;
    const parsed = JSON.parse(new TextDecoder().decode(base64UrlToBytes(value))) as Partial<VotePayload>;
    if (!parsed || parsed.v !== 1 || typeof parsed.n !== 'string') return null;
    const name = normalizeName(parsed.n);
    const likedRecipes = Array.isArray(parsed.r)
      ? [...new Set(parsed.r.filter((id): id is string => typeof id === 'string' && validRecipeIds.has(id)))]
      : [];
    const likedSpirits = Array.isArray(parsed.s)
      ? [
          ...new Set(
            parsed.s.filter(
              (id): id is string => typeof id === 'string' && isValidSpiritLikeId(id),
            ),
          ),
        ]
      : [];
    return { v: 1, n: name, r: likedRecipes, s: likedSpirits };
  } catch {
    return null;
  }
}

export function mergeVoteIntoProfiles(
  profiles: Profiles,
  vote: VotePayload,
): { profiles: Profiles; key: string; displayName: string } {
  const key = profileKeyForName(vote.n);
  const displayName = vote.n || 'Гость';
  const existing = profiles[key];
  return {
    key,
    displayName,
    profiles: {
      ...profiles,
      [key]: {
        name: displayName,
        likedRecipes: [...new Set([...(existing?.likedRecipes ?? []), ...vote.r])],
        likedSpirits: [...new Set([...(existing?.likedSpirits ?? []), ...vote.s])],
      },
    },
  };
}
