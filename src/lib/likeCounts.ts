import type { CloudLikeRow, Profile, Profiles, SpiritId } from '../types';

export interface LikeCounts {
  recipeCounts: Map<string, number>;
  spiritCounts: Record<SpiritId, number>;
}

function emptySpiritCounts(): Record<SpiritId, number> {
  return { tequila: 0, gin: 0, jager: 0, vodka: 0 };
}

/**
 * Локальный подсчёт: сумма лайков всех профилей этого браузера.
 * Используется, пока облако не подключено или связь временно потеряна.
 */
export function countLikesLocally(profiles: Profiles): LikeCounts {
  const recipeCounts = new Map<string, number>();
  const spiritCounts = emptySpiritCounts();
  for (const profile of Object.values(profiles)) {
    for (const id of new Set(profile.likedRecipes)) {
      recipeCounts.set(id, (recipeCounts.get(id) ?? 0) + 1);
    }
    for (const id of new Set(profile.likedSpirits)) {
      spiritCounts[id] += 1;
    }
  }
  return { recipeCounts, spiritCounts };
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

  for (const row of rows) {
    if (row.userId === activeUserId) continue;
    if (row.kind === 'recipe') {
      recipeCounts.set(row.itemId, (recipeCounts.get(row.itemId) ?? 0) + 1);
    } else if (row.itemId in spiritCounts) {
      spiritCounts[row.itemId as SpiritId] += 1;
    }
  }

  if (activeProfile) {
    for (const id of new Set(activeProfile.likedRecipes)) {
      recipeCounts.set(id, (recipeCounts.get(id) ?? 0) + 1);
    }
    for (const id of new Set(activeProfile.likedSpirits)) {
      spiritCounts[id] += 1;
    }
  }

  return { recipeCounts, spiritCounts };
}
