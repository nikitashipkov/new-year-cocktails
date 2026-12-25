import { describe, expect, it } from 'vitest';
import rawFile from '../data/iba-recipes.json';
import { RECIPE_META } from '../data/recipeMeta';
import {
  PANTRY_RECIPE_COUNT,
  RECIPES,
  RECIPE_BY_ID,
} from '../data/recipes';
import { translateIngredient } from '../lib/ingredients';
import type { RawRecipeFile } from '../types';

const raw = rawFile as RawRecipeFile;
const cyrillicPattern = /[А-Яа-яЁё]/;

describe('Каталог IBA', () => {
  it('содержит 44 подходящих рецепта из 102 проверенных', () => {
    expect(raw.totalOnSite).toBe(102);
    expect(raw.matchedCount).toBe(44);
    expect(raw.recipes).toHaveLength(44);
    expect(RECIPES).toHaveLength(44);
    expect(new Set(RECIPES.map((recipe) => recipe.id)).size).toBe(44);
  });

  it('оставляет только рецепты с текилой, джином или водкой', () => {
    for (const recipe of RECIPES) {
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
      raw.recipes.some((recipe) => recipe.matchedSpirits.includes('jager')),
    ).toBe(false);
    expect(
      raw.recipes.some((recipe) =>
        recipe.ingredients.some((ingredient) => /j(?:ä|a|ae)germeister/i.test(ingredient)),
      ),
    ).toBe(false);
    const counts = {
      tequila: RECIPES.filter((recipe) => recipe.matchedSpirits.includes('tequila')).length,
      gin: RECIPES.filter((recipe) => recipe.matchedSpirits.includes('gin')).length,
      vodka: RECIPES.filter((recipe) => recipe.matchedSpirits.includes('vodka')).length,
    };
    expect(counts).toEqual({ tequila: 6, gin: 27, vodka: 14 });
  });

  it('связывает каждый рецепт с русской карточкой и первоисточником', () => {
    expect(Object.keys(RECIPE_META).sort()).toEqual(RECIPES.map((recipe) => recipe.id).sort());
    for (const recipe of RECIPES) {
      expect(RECIPE_BY_ID[recipe.id]).toBe(recipe);
      expect(recipe.sourceUrl).toBe(`https://iba-world.com/iba-cocktail/${recipe.id}/`);
      expect(recipe.image).toMatch(/^https:\/\/iba-world\.com\//);
      expect(recipe.ingredients.length).toBeGreaterThan(0);
      expect(recipe.methodOriginal.length).toBeGreaterThan(0);
      expect(recipe.nameRu).toMatch(cyrillicPattern);
      expect(recipe.description).toMatch(cyrillicPattern);
      expect(recipe.methodRu.length).toBeGreaterThan(0);
      expect(recipe.methodRu.every((step) => cyrillicPattern.test(step))).toBe(true);
      if (recipe.garnishRu) expect(recipe.garnishRu).toMatch(cyrillicPattern);
      expect(recipe.pantryOnly).toBe(recipe.extraAlcohol.length === 0);
    }
  });

  it('переводит все 178 строк ингредиентов', () => {
    const lines = RECIPES.flatMap((recipe) => recipe.ingredients);
    expect(lines).toHaveLength(178);
    for (const line of lines) {
      const translated = translateIngredient(line);
      expect(translated, line).toMatch(cyrillicPattern);
      expect(translated, line).not.toBe(line);
    }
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
    expect(translateIngredient('1 dash Absinthe')).toBe('1 дэш абсента');
    expect(translateIngredient('5/6 Mint leaves')).toBe('5–6 листьев мяты');
    expect(translateIngredient('A pinch of Salt')).toBe('щепотка соли');
    expect(translateIngredient('Top with Cola')).toBe('добавить колу сверху');
  });

  it('отмечает ровно 13 рецептов без дополнительного алкоголя', () => {
    expect(PANTRY_RECIPE_COUNT).toBe(13);
    expect(
      RECIPES.filter((recipe) => recipe.pantryOnly).map((recipe) => recipe.id).sort(),
    ).toEqual(
      [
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
