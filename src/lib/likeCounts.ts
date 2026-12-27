import { isValidSpiritLikeId } from './spiritIds';
import type { CloudLikeRow, Profile, Profiles } from '../types';

export interface LikeCounts {
  recipeCounts: Map<string, number>;
  spiritCounts: Record<string, number>;
  recipeLikers: Map<string, string[]>;
  spiritLikers: Record<string, string[]>;
}

function emptySpiritCounts(): Record<string, number> {
  return { tequila: 0, gin: 0, jager: 0, vodka: 0 };
}

function cleanLikerName(value: string | undefined): string {
  const name = (value ?? '').replace(/\s+/g, ' ').trim().slice(0, 40);
  return name || 'Гость';
}

function addRecipeLiker(map: Map<string, string[]>, id: string, name: string): void {
  const list = map.get(id) ?? [];
  if (!list.includes(name)) list.push(name);
  map.set(id, list);
}

function addSpiritLiker(
  map: Record<string, string[]>,
  id: string,
  name: string,
): void {
  const list = map[id] ?? [];
  if (!list.includes(name)) list.push(name);
  map[id] = list;
}

/**
 * Локальный подсчёт: сумма лайков всех профилей этого браузера.
 * Используется, пока облако не подключено или связь временно потеряна.
 */
export function countLikesLocally(profiles: Profiles): LikeCounts {
  const recipeCounts = new Map<string, number>();
  const spiritCounts = emptySpiritCounts();
  const recipeLikers = new Map<string, string[]>();
  const spiritLikers: Record<string, string[]> = {};
  for (const profile of Object.values(profiles)) {
    const name = cleanLikerName(profile.name);
    for (const id of new Set(profile.likedRecipes)) {
      recipeCounts.set(id, (recipeCounts.get(id) ?? 0) + 1);
      addRecipeLiker(recipeLikers, id, name);
    }
    for (const id of new Set(profile.likedSpirits)) {
      if (isValidSpiritLikeId(id)) {
        spiritCounts[id] = (spiritCounts[id] ?? 0) + 1;
        addSpiritLiker(spiritLikers, id, name);
      }
    }
  }
  return { recipeCounts, spiritCounts, recipeLikers, spiritLikers };
}

/**
 * Общий подсчёт: все строки из Supabase, но вклад активного пользователя
 * заменяется его локальным оптимистичным состоянием. Так лайк отображается
 * мгновенно, даже пока запрос к облаку ещё не завершился.
 */
export function countLikesShared(
  rows: CloudLikeRow[],
  activeUserId: string,
  activeProfile: Profile | undefined,
): LikeCounts {
  const recipeCounts = new Map<string, number>();
  const spiritCounts = emptySpiritCounts();
  const recipeLikers = new Map<string, string[]>();
  const spiritLikers: Record<string, string[]> = {};

  for (const row of rows) {
    if (row.userId === activeUserId) continue;
    const name = cleanLikerName(row.displayName);
    if (row.kind === 'recipe') {
      recipeCounts.set(row.itemId, (recipeCounts.get(row.itemId) ?? 0) + 1);
      addRecipeLiker(recipeLikers, row.itemId, name);
    } else if (isValidSpiritLikeId(row.itemId)) {
      spiritCounts[row.itemId] = (spiritCounts[row.itemId] ?? 0) + 1;
      addSpiritLiker(spiritLikers, row.itemId, name);
    }
  }

  if (activeProfile) {
    const name = cleanLikerName(activeProfile.name);
    for (const id of new Set(activeProfile.likedRecipes)) {
      recipeCounts.set(id, (recipeCounts.get(id) ?? 0) + 1);
      addRecipeLiker(recipeLikers, id, name);
    }
    for (const id of new Set(activeProfile.likedSpirits)) {
      if (isValidSpiritLikeId(id)) {
        spiritCounts[id] = (spiritCounts[id] ?? 0) + 1;
        addSpiritLiker(spiritLikers, id, name);
      }
    }
  }

  return { recipeCounts, spiritCounts, recipeLikers, spiritLikers };
}
