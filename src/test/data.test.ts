import { describe, expect, it } from 'vitest';
import allRawFile from '../data/iba-all-recipes.json';
import rawFile from '../data/iba-recipes.json';
import { ALCOHOL_RULES, getCustomSpiritAlcoholKeys } from '../data/alcoholRules';
import { EXTRA_RECIPE_META } from '../data/extraRecipeMeta';
import { RECIPE_META } from '../data/recipeMeta';
import {
  ALL_RECIPES,
  ALL_RECIPE_IDS,
  AUTHOR_RECIPES,
  EXTRA_IBA_RECIPES,
  IBA_CURATED_RECIPES,
  PANTRY_RECIPE_COUNT,
  RECIPES,
  RECIPE_BY_ID,
  getAvailableRecipes,
} from '../data/recipes';
import { translateIngredient } from '../lib/ingredients';
import type { CustomSpirit, RawRecipeFile } from '../types';

const raw = rawFile as RawRecipeFile;
const allRaw = allRawFile as RawRecipeFile;
const cyrillicPattern = /[А-Яа-яЁё]/;
const ibaAll = [...IBA_CURATED_RECIPES, ...EXTRA_IBA_RECIPES];

describe('Каталог IBA', () => {
  it('хранит все 102 рецепта IBA: 44 базовых и 58 открываемых', () => {
    expect(raw.totalOnSite).toBe(102);
    expect(raw.matchedCount).toBe(44);
    expect(raw.recipes).toHaveLength(44);
    expect(allRaw.recipes).toHaveLength(102);
    expect(IBA_CURATED_RECIPES).toHaveLength(44);
    expect(EXTRA_IBA_RECIPES).toHaveLength(58);
    expect(AUTHOR_RECIPES).toHaveLength(20);
    expect(RECIPES).toHaveLength(64);
    expect(ALL_RECIPES).toHaveLength(122);
    expect(ALL_RECIPE_IDS.size).toBe(122);
    expect(new Set(ALL_RECIPES.map((recipe) => recipe.id)).size).toBe(122);
  });

  it('оставляет базовые рецепты с текилой, джином или водкой', () => {
    for (const recipe of IBA_CURATED_RECIPES) {
      expect(recipe.matchedSpirits.length).toBeGreaterThan(0);
      for (const spirit of recipe.matchedSpirits) {
        expect(['tequila', 'gin', 'vodka']).toContain(spirit);
      }
      for (const id of recipe.matchedSpirits) {
        const ingredientPattern =
          id === 'tequila' ? /\btequila\b/i : id === 'gin' ? /\bgin\b/i : /\bvodka\b/i;
        expect(
          recipe.ingredients.some((ingredient) => ingredientPattern.test(ingredient)),
        ).toBe(true);
      }
    }
  });

  it('не путает Ginger Beer с джином', () => {
    const gingerRecipes = raw.recipes.filter((recipe) =>
      recipe.ingredients.some((ingredient) => /ginger/i.test(ingredient)),
    );
    expect(gingerRecipes.length).toBeGreaterThanOrEqual(2);
    for (const recipe of gingerRecipes) {
      if (recipe.matchedSpirits.includes('gin')) {
        expect(
          recipe.ingredients.some((ingredient) => /\bgin\b/i.test(ingredient)),
          recipe.id,
        ).toBe(true);
      }
    }
    expect(raw.recipes.find((recipe) => recipe.id === 'moscow-mule')?.matchedSpirits).toEqual([
      'vodka',
    ]);
    expect(
      raw.recipes.find((recipe) => recipe.id === 'suffering-bastard')?.matchedSpirits,
    ).toEqual(['gin']);
  });

  it('подтверждает отсутствие рецептов с Ягермейстером в IBA', () => {
    expect(
      allRaw.recipes.some((recipe) => recipe.matchedSpirits.includes('jager')),
    ).toBe(false);
    expect(
      allRaw.recipes.some((recipe) =>
        recipe.ingredients.some((ingredient) => /j(?:ä|a|ae)germeister/i.test(ingredient)),
      ),
    ).toBe(false);
    const counts = {
      tequila: IBA_CURATED_RECIPES.filter((recipe) =>
        recipe.matchedSpirits.includes('tequila'),
      ).length,
      gin: IBA_CURATED_RECIPES.filter((recipe) => recipe.matchedSpirits.includes('gin'))
        .length,
      vodka: IBA_CURATED_RECIPES.filter((recipe) => recipe.matchedSpirits.includes('vodka'))
        .length,
    };
    expect(counts).toEqual({ tequila: 6, gin: 27, vodka: 14 });
  });

  it('связывает все 102 рецепта IBA с русскими карточками и первоисточником', () => {
    expect(Object.keys(RECIPE_META).sort()).toEqual(
      IBA_CURATED_RECIPES.map((recipe) => recipe.id).sort(),
    );
    expect(Object.keys(EXTRA_RECIPE_META).sort()).toEqual(
      EXTRA_IBA_RECIPES.map((recipe) => recipe.id).sort(),
    );
    expect(Object.keys(EXTRA_RECIPE_META)).toHaveLength(58);

    for (const recipe of ibaAll) {
      expect(RECIPE_BY_ID[recipe.id]).toBe(recipe);
      expect(recipe.sourceType).toBe('iba');
      expect(recipe.sourceUrl).toBe(`https://iba-world.com/iba-cocktail/${recipe.id}/`);
      expect(recipe.image).toMatch(/^https:\/\/iba-world\.com\//);
      expect(recipe.ingredients.length).toBeGreaterThan(0);
      expect(recipe.methodOriginal.length).toBeGreaterThan(0);
      expect(recipe.nameRu).toMatch(cyrillicPattern);
      expect(recipe.description).toMatch(cyrillicPattern);
      expect(recipe.methodRu.length).toBeGreaterThan(0);
      expect(recipe.methodRu.every((step) => cyrillicPattern.test(step))).toBe(true);
      if (recipe.garnishRu) expect(recipe.garnishRu).toMatch(cyrillicPattern);
      if (recipe.sourceType === 'iba' && !RECIPE_META[recipe.id]) {
        expect(recipe.requiredAlcoholKeys.length).toBeGreaterThan(0);
      }
    }
  });

  it('описывает авторские коктейли и 17 разных шотов отдельно от IBA', () => {
    expect(AUTHOR_RECIPES.map((recipe) => recipe.id)).toEqual([
      'author-jager-tonic',
      'author-jager-sour',
      'author-jager-orange',
      'author-jager-shot-ice',
      'author-jager-shot-mint',
      'author-jager-shot-oberforster',
      'shot-tequila-salt-lime',
      'shot-vodka-lemon',
      'shot-gin-honey-lemon',
      'shot-b52',
      'shot-kamikaze',
      'shot-blow-job',
      'shot-baby-guinness',
      'shot-jagerbomb',
      'shot-pineapple-upside-down-cake',
      'shot-pickleback',
      'shot-slippery-nipple',
      'shot-flaming-sambuca',
      'shot-oatmeal-cookie',
      'shot-sake-bomb',
    ]);
    const allowedCategories = [
      'Авторский рецепт',
      'Фирменный шот',
      'Классический шот',
      'Авторский шот',
    ];
    for (const recipe of AUTHOR_RECIPES) {
      expect(recipe.sourceType).toBe('author');
      expect(recipe.sourceUrl).toBe('');
      expect(recipe.image).toMatch(/^\.\/images\/author\/[\w-]+\.webp$/);
      expect(allowedCategories).toContain(recipe.category);
      expect(recipe.description).toMatch(cyrillicPattern);
      expect(recipe.ingredientsRu.length).toBeGreaterThan(0);
      expect(recipe.methodRu.join(' ')).toMatch(cyrillicPattern);
      expect(recipe.requiredAlcoholKeys).toEqual(recipe.matchedSpirits);
      expect(recipe.pantryOnly).toBe(recipe.extraAlcohol.length === 0);
    }
    const authorCocktails = AUTHOR_RECIPES.filter((recipe) => recipe.glass !== 'shot');
    const shots = AUTHOR_RECIPES.filter((recipe) => recipe.glass === 'shot');
    expect(authorCocktails).toHaveLength(3);
    expect(shots).toHaveLength(17);
    for (const recipe of authorCocktails) {
      expect(recipe.category).toBe('Авторский рецепт');
      expect(recipe.matchedSpirits).toEqual(['jager']);
      expect(recipe.ingredientsRu.join(' ')).toMatch(/Ягермейстер/i);
    }
    expect(
      shots
        .filter((recipe) => recipe.category === 'Фирменный шот')
        .map((recipe) => recipe.id),
    ).toEqual([
      'author-jager-shot-ice',
      'author-jager-shot-mint',
      'author-jager-shot-oberforster',
    ]);
    for (const recipe of shots.filter((item) => item.matchedSpirits.includes('jager'))) {
      expect(recipe.ingredientsRu.join(' ')).toMatch(/Ягермейстер/i);
    }
    for (const recipe of shots.filter((item) => item.category === 'Фирменный шот')) {
      expect(recipe.category).toBe('Фирменный шот');
      expect(recipe.pantryOnly).toBe(true);
    }
    expect(RECIPE_BY_ID['shot-jagerbomb'].matchedSpirits).toEqual(['jager']);
    expect(RECIPE_BY_ID['shot-jagerbomb'].pantryOnly).toBe(true);
    expect(RECIPE_BY_ID['shot-jagerbomb'].ingredientsRu.join(' ')).toMatch(/энергетик/i);
    expect(RECIPE_BY_ID['shot-oatmeal-cookie'].matchedSpirits).toEqual(['jager']);
    expect(RECIPE_BY_ID['shot-oatmeal-cookie'].extraAlcohol).toEqual([
      'Кофейный ликёр',
      'Айриш крим',
    ]);
    expect(RECIPE_BY_ID['shot-b52'].extraAlcohol).toEqual([
      'Кофейный ликёр',
      'Айриш крим',
      'Трипл-сек',
    ]);
    expect(RECIPE_BY_ID['shot-b52'].pantryOnly).toBe(false);
    expect(RECIPE_BY_ID['shot-b52'].category).toBe('Классический шот');
    expect(RECIPE_BY_ID['shot-pineapple-upside-down-cake'].matchedSpirits).toEqual(['vodka']);
    expect(RECIPE_BY_ID['shot-pineapple-upside-down-cake'].pantryOnly).toBe(true);
    expect(RECIPE_BY_ID['shot-kamikaze'].matchedSpirits).toEqual(['vodka']);
    expect(RECIPE_BY_ID['shot-kamikaze'].pantryOnly).toBe(false);
    expect(RECIPE_BY_ID['shot-pickleback'].matchedSpirits).toEqual([]);
    expect(RECIPE_BY_ID['shot-pickleback'].pantryOnly).toBe(false);
    expect(RECIPE_BY_ID['shot-flaming-sambuca'].methodRu.join(' ')).toMatch(/не пейте горящий/i);
    expect(RECIPE_BY_ID['shot-tequila-salt-lime'].ingredientsRu.join(' ')).toMatch(/текил/i);
    expect(RECIPE_BY_ID['shot-tequila-salt-lime'].category).toBe('Классический шот');
    expect(RECIPE_BY_ID['shot-vodka-lemon'].ingredientsRu.join(' ')).toMatch(/водк/i);
    expect(RECIPE_BY_ID['shot-vodka-lemon'].category).toBe('Классический шот');
    expect(RECIPE_BY_ID['shot-gin-honey-lemon'].ingredientsRu.join(' ')).toMatch(/джин/i);
    expect(RECIPE_BY_ID['shot-gin-honey-lemon'].category).toBe('Авторский шот');
    expect(
      IBA_CURATED_RECIPES.filter((recipe) => recipe.matchedSpirits.includes('jager')),
    ).toHaveLength(0);
  });

  it('переводит все строки ингредиентов полного каталога IBA', () => {
    const lines = ibaAll.flatMap((recipe) =>
      recipe.ingredients.map((line) => ({ line, recipeId: recipe.id })),
    );
    expect(lines.length).toBeGreaterThan(300);
    const missing = lines.filter(({ line }) => {
      const translated = translateIngredient(line);
      return !cyrillicPattern.test(translated) || translated === line;
    });
    expect(missing).toEqual([]);
  });

  it('сохраняет ожидаемые примеры перевода и масштабов', () => {
    expect(translateIngredient('50 ml Vodka')).toBe('50 мл водки');
    expect(translateIngredient('30ml Egg white')).toBe('30 мл яичного белка');
    expect(translateIngredient('2 Bar Spoons Vanilla Sugar')).toBe(
      '2 барн. лож. ванильного сахара',
    );
    expect(translateIngredient('1/2 Bar Spoon Maraschino Luxardo')).toBe(
      '1/2 барн. лож. ликёра мараскино Luxardo',
    );
    expect(translateIngredient('5/6 Mint leaves')).toBe('5–6 листьев мяты');
    expect(translateIngredient('A pinch of Salt')).toBe('щепотка соли');
    expect(translateIngredient('Top with Cola')).toBe('добавить колу сверху');
    expect(translateIngredient('1 tsp Powdered Sugar')).toBe('1 ч. л. сахарной пудры');
    expect(translateIngredient('45 ml Bourbon Whiskey')).toBe('45 мл бурбона');
  });

  it('отмечает 13 базовых рецептов IBA и 11 наших без лишних бутылок', () => {
    expect(PANTRY_RECIPE_COUNT).toBe(24);
    expect(
      RECIPES.filter((recipe) => recipe.pantryOnly)
        .map((recipe) => recipe.id)
        .sort(),
    ).toEqual(
      [
        'author-jager-orange',
        'author-jager-shot-ice',
        'author-jager-shot-mint',
        'author-jager-shot-oberforster',
        'author-jager-sour',
        'author-jager-tonic',
        'shot-gin-honey-lemon',
        'shot-jagerbomb',
        'shot-pineapple-upside-down-cake',
        'shot-tequila-salt-lime',
        'shot-vodka-lemon',
        'bees-knees',
        'bloody-mary',
        'clover-club',
        'gin-basil-smash',
        'gin-fizz',
        'john-collins',
        'moscow-mule',
        'paloma',
        'ramos-fizz',
        'sea-breeze',
        'south-side',
        'tequila-sunrise',
        'tommys-margarita',
      ].sort(),
    );
  });
});

describe('Полный каталог и добавленный алкоголь', () => {
  const custom = (name: string): CustomSpirit => ({
    id: `custom:${name}`,
    name,
    bottles: 1,
    volumeMl: 700,
    abv: 40,
  });

  it('распознаёт напитки по названию и различает виды вермута', () => {
    expect(getCustomSpiritAlcoholKeys('Белый ром')).toContain('rum');
    expect(getCustomSpiritAlcoholKeys('Красный вермут')).toContain('sweet-vermouth');
    expect(getCustomSpiritAlcoholKeys('Красный вермут')).not.toContain('dry-vermouth');
    expect(getCustomSpiritAlcoholKeys('Сухой вермут')).toContain('dry-vermouth');
    expect(getCustomSpiritAlcoholKeys('Сухой вермут')).not.toContain('sweet-vermouth');
    expect(getCustomSpiritAlcoholKeys('Абрикосовый бренди')).toContain('apricot-liqueur');
    expect(getCustomSpiritAlcoholKeys('Абрикосовый бренди')).not.toContain('brandy');
    expect(getCustomSpiritAlcoholKeys('Кампари')).toContain('campari');
    expect(ALCOHOL_RULES.length).toBeGreaterThan(30);
  });

  it('открывает рецепты с ромом, когда добавлен ром', () => {
    const baseIds = new Set(getAvailableRecipes([]).map((recipe) => recipe.id));
    const available = getAvailableRecipes([custom('Белый ром')]);
    expect(available.length).toBe(baseIds.size + 7);
    const unlocked = available.filter((recipe) => !baseIds.has(recipe.id)).map((r) => r.id);
    expect(unlocked.sort()).toEqual(
      [
        'cuba-libre',
        'daiquiri',
        'dark-n-stormy',
        'dons-special-daiquiri',
        'mojito',
        'pina-colada',
        'planters-punch',
      ].sort(),
    );
    expect(unlocked).not.toContain('caipirinha');
  });

  it('открывает рецепт только когда есть весь требуемый алкоголь', () => {
    expect(getAvailableRecipes([custom('Кампари')]).map((r) => r.id)).toContain('garibaldi');
    expect(getAvailableRecipes([custom('Кампари')]).map((r) => r.id)).not.toContain('americano');
    const both = getAvailableRecipes([custom('Кампари'), custom('Красный вермут')]);
    expect(both.map((r) => r.id)).toContain('americano');
    expect(both.map((r) => r.id)).toContain('garibaldi');
    expect(getAvailableRecipes([]).map((r) => r.id)).not.toContain('americano');
  });

  it('не открывает рецепты, если бутылка закончилась (0 штук)', () => {
    const emptyBottle: CustomSpirit = { ...custom('Белый ром'), bottles: 0 };
    expect(getAvailableRecipes([emptyBottle]).map((recipe) => recipe.id)).toEqual(
      getAvailableRecipes([]).map((recipe) => recipe.id),
    );
  });

  it('прячет шоты с докупным алкоголем и открывает их после добавления бутылок', () => {
    const baseIds = getAvailableRecipes([]).map((recipe) => recipe.id);
    expect(baseIds).toHaveLength(55);
    const hidden = [
      'shot-b52',
      'shot-kamikaze',
      'shot-blow-job',
      'shot-baby-guinness',
      'shot-pickleback',
      'shot-slippery-nipple',
      'shot-flaming-sambuca',
      'shot-oatmeal-cookie',
      'shot-sake-bomb',
    ];
    for (const id of hidden) expect(baseIds).not.toContain(id);
    for (const id of [
      'shot-tequila-salt-lime',
      'shot-vodka-lemon',
      'shot-gin-honey-lemon',
      'shot-jagerbomb',
      'shot-pineapple-upside-down-cake',
    ]) {
      expect(baseIds).toContain(id);
    }

    for (const recipe of AUTHOR_RECIPES) {
      for (const label of recipe.extraAlcohol) {
        expect(getCustomSpiritAlcoholKeys(label), `${recipe.id}: ${label}`).not.toHaveLength(0);
      }
    }

    const ids = (spirits: CustomSpirit[]) =>
      getAvailableRecipes(spirits).map((recipe) => recipe.id);
    expect(getCustomSpiritAlcoholKeys('Айриш крим')).toContain('irish-cream');
    expect(getCustomSpiritAlcoholKeys('Бейлис')).toContain('irish-cream');
    expect(getCustomSpiritAlcoholKeys('Куантро')).toContain('orange-liqueur');
    expect(getCustomSpiritAlcoholKeys('Пиво (лагер)')).toContain('beer');
    expect(getCustomSpiritAlcoholKeys('Ginger Beer')).not.toContain('beer');
    expect(getCustomSpiritAlcoholKeys('Айриш крим')).not.toContain('whiskey');

    const onlyIrish = ids([custom('Айриш крим')]);
    expect(onlyIrish).not.toContain('shot-blow-job');
    expect(onlyIrish).not.toContain('shot-oatmeal-cookie');

    const coffeeAndIrish = ids([custom('Кофейный ликёр'), custom('Айриш крим')]);
    expect(coffeeAndIrish).toEqual(expect.arrayContaining([
      'shot-blow-job',
      'shot-baby-guinness',
      'shot-oatmeal-cookie',
    ]));
    expect(coffeeAndIrish).not.toContain('shot-b52');
    expect(coffeeAndIrish).not.toContain('shot-kamikaze');

    const plusOrange = ids([
      custom('Кофейный ликёр'),
      custom('Бейлис'),
      custom('Куантро'),
    ]);
    expect(plusOrange).toEqual(expect.arrayContaining(['shot-b52', 'shot-kamikaze']));
    const unlockedB52 = getAvailableRecipes([
      custom('Кофейный ликёр'),
      custom('Бейлис'),
      custom('Куантро'),
    ]).find((recipe) => recipe.id === 'shot-b52');
    expect(unlockedB52?.pantryOnly).toBe(true);
    expect(unlockedB52?.extraAlcohol).toEqual([]);

    expect(ids([custom('Самбука')])).toContain('shot-flaming-sambuca');
    expect(ids([custom('Самбука')])).not.toContain('shot-slippery-nipple');
    expect(ids([custom('Самбука'), custom('Айриш крим')])).toContain('shot-slippery-nipple');
    expect(ids([custom('Бурбон')])).toContain('shot-pickleback');
    expect(ids([custom('Саке')])).not.toContain('shot-sake-bomb');
    expect(ids([custom('Саке'), custom('Пиво')])).toContain('shot-sake-bomb');

    const emptyIrish: CustomSpirit = { ...custom('Айриш крим'), bottles: 0 };
    expect(ids([custom('Кофейный ликёр'), emptyIrish])).not.toContain('shot-blow-job');
  });
});
