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
    expect(AUTHOR_RECIPES).toHaveLength(3);
    expect(RECIPES).toHaveLength(47);
    expect(ALL_RECIPES).toHaveLength(105);
    expect(ALL_RECIPE_IDS.size).toBe(105);
    expect(new Set(ALL_RECIPES.map((recipe) => recipe.id)).size).toBe(105);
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

  it('описывает три авторских рецепта с Ягермейстером отдельно от IBA', () => {
    expect(AUTHOR_RECIPES.map((recipe) => recipe.id)).toEqual([
      'author-jager-tonic',
      'author-jager-sour',
      'author-jager-orange',
    ]);
    for (const recipe of AUTHOR_RECIPES) {
      expect(recipe.sourceType).toBe('author');
      expect(recipe.sourceUrl).toBe('');
      expect(recipe.image).toBe('');
      expect(recipe.category).toBe('Авторский рецепт');
      expect(recipe.matchedSpirits).toEqual(['jager']);
      expect(recipe.requiredAlcoholKeys).toEqual(['jager']);
      expect(recipe.methodRu.join(' ')).toMatch(/Ягермейстер/i);
      expect(recipe.ingredientsRu.join(' ')).toMatch(/Ягермейстер/i);
      expect(recipe.pantryOnly).toBe(true);
    }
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

  it('отмечает 13 базовых рецептов IBA и 3 авторских без лишних бутылок', () => {
    expect(PANTRY_RECIPE_COUNT).toBe(16);
    expect(
      RECIPES.filter((recipe) => recipe.pantryOnly)
        .map((recipe) => recipe.id)
        .sort(),
    ).toEqual(
      [
        'author-jager-orange',
        'author-jager-sour',
        'author-jager-tonic',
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
    const available = getAvailableRecipes([custom('Белый ром')]);
    expect(available.length).toBe(RECIPES.length + 7);
    const unlocked = available.filter((recipe) => !RECIPES.includes(recipe)).map((r) => r.id);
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
    expect(getAvailableRecipes([emptyBottle])).toHaveLength(RECIPES.length);
  });
});
