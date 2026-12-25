import { describe, expect, it } from 'vitest';
import { mergeProfiles, profilesAreEqual } from '../lib/cloud';
import { countLikesLocally, countLikesShared } from '../lib/likeCounts';
import type { CloudLikeRow, Profile, Profiles } from '../types';

describe('Подсчёт общих лайков', () => {
  const profiles: Profiles = {
    'name:аня': {
      name: 'Аня',
      likedRecipes: ['black-russian', 'black-russian', 'margarita'],
      likedSpirits: ['vodka', 'tequila'],
    },
    'name:боря': {
      name: 'Боря',
      likedRecipes: ['margarita'],
      likedSpirits: ['gin'],
    },
  };

  it('складывает уникальные лайки всех локальных профилей', () => {
    const counts = countLikesLocally(profiles);
    expect(counts.recipeCounts.get('black-russian')).toBe(1);
    expect(counts.recipeCounts.get('margarita')).toBe(2);
    expect(counts.recipeCounts.get('negroni')).toBeUndefined();
    expect(counts.spiritCounts).toEqual({ tequila: 1, gin: 1, jager: 0, vodka: 1 });
  });

  it('в облачном режиме заменяет вклад активного пользователя оптимистичным состоянием', () => {
    const rows: CloudLikeRow[] = [
      { userId: 'u-anya', displayName: 'Аня', kind: 'recipe', itemId: 'black-russian' },
      { userId: 'u-anya', displayName: 'Аня', kind: 'recipe', itemId: 'margarita' },
      { userId: 'u-anya', displayName: 'Аня', kind: 'spirit', itemId: 'vodka' },
      { userId: 'u-borya', displayName: 'Боря', kind: 'recipe', itemId: 'margarita' },
      { userId: 'u-borya', displayName: 'Боря', kind: 'recipe', itemId: 'negroni' },
      { userId: 'u-borya', displayName: 'Боря', kind: 'spirit', itemId: 'gin' },
      { userId: 'u-vera', displayName: 'Вера', kind: 'recipe', itemId: 'negroni' },
      { userId: 'u-vera', displayName: 'Вера', kind: 'spirit', itemId: 'unknown-spirit' },
    ];
    // Аня только что убрала лайк с black-russian и поставила лайк на negroni локально.
    const activeProfile: Profile = {
      name: 'Аня',
      likedRecipes: ['margarita', 'negroni'],
      likedSpirits: ['tequila'],
    };
    const counts = countLikesShared(rows, 'u-anya', activeProfile);

    expect(counts.recipeCounts.get('black-russian')).toBeUndefined();
    expect(counts.recipeCounts.get('margarita')).toBe(2);
    expect(counts.recipeCounts.get('negroni')).toBe(3);
    expect(counts.spiritCounts).toEqual({ tequila: 1, gin: 1, jager: 0, vodka: 0 });
  });

  it('не падает без активного профиля и без строк', () => {
    const empty = countLikesShared([], 'u-anya', undefined);
    expect(empty.recipeCounts.size).toBe(0);
    expect(empty.spiritCounts).toEqual({ tequila: 0, gin: 0, jager: 0, vodka: 0 });
  });
});

describe('Слияние облачного и локального профилей', () => {
  it('объединяет лайки без дублей и сохраняет осмысленное имя', () => {
    expect(
      mergeProfiles(
        {
          name: 'Гость',
          likedRecipes: ['black-russian'],
          likedSpirits: ['vodka'],
        },
        {
          name: 'Аня',
          likedRecipes: ['black-russian', 'margarita'],
          likedSpirits: ['tequila'],
        },
      ),
    ).toEqual({
      name: 'Аня',
      likedRecipes: ['black-russian', 'margarita'],
      likedSpirits: ['vodka', 'tequila'],
    });

    expect(
      mergeProfiles(
        { name: 'Аня', likedRecipes: ['negroni'], likedSpirits: ['gin'] },
        { name: 'Гость', likedRecipes: [], likedSpirits: ['gin'] },
      ).name,
    ).toBe('Аня');
  });

  it('сравнивает профили без учёта порядка и дублей', () => {
    const base: Profile = {
      name: 'Аня',
      likedRecipes: ['black-russian', 'margarita'],
      likedSpirits: ['vodka'],
    };
    expect(
      profilesAreEqual(base, {
        name: 'Аня',
        likedRecipes: ['margarita', 'black-russian', 'margarita'],
        likedSpirits: ['vodka'],
      }),
    ).toBe(true);
    expect(profilesAreEqual(base, { ...base, name: 'Аня П.' })).toBe(false);
    expect(profilesAreEqual(base, { ...base, likedRecipes: ['black-russian'] })).toBe(false);
    expect(profilesAreEqual(base, { ...base, likedRecipes: ['black-russian', 'negroni'] })).toBe(
      false,
    );
    expect(profilesAreEqual(undefined, base)).toBe(false);
  });
});
