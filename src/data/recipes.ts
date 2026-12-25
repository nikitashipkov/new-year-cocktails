import rawFile from './iba-recipes.json';
import { RECIPE_META } from './recipeMeta';
import { translateIngredient } from '../lib/ingredients';
import type { RawRecipeFile, Recipe } from '../types';

export const IBA_SOURCE = rawFile.source;

const rawFileTyped = rawFile as RawRecipeFile;
export const IBA_EXTRACTED_AT = rawFileTyped.extractedAt;
export const IBA_TOTAL_ON_SITE = rawFileTyped.totalOnSite;

export const RECIPES: Recipe[] = rawFileTyped.recipes.map((raw) => {
  const meta = RECIPE_META[raw.id];
  if (!meta) {
    throw new Error(`Нет русской карточки для рецепта IBA: ${raw.id}`);
  }
  return {
    ...raw,
    nameRu: meta.nameRu,
    description: meta.description,
    tags: meta.tags,
    strength: meta.strength,
    glass: meta.glass,
    methodRu: meta.methodRu,
    methodOriginal: raw.method,
    garnishRu: meta.garnishRu,
    extraAlcohol: meta.extraAlcohol,
    pantryOnly: meta.extraAlcohol.length === 0,
    ingredientsRu: raw.ingredients.map(translateIngredient),
  };
});

export const RECIPE_BY_ID = Object.fromEntries(RECIPES.map((recipe) => [recipe.id, recipe])) as Record<
  string,
  Recipe
>;

export const PANTRY_RECIPE_COUNT = RECIPES.filter((recipe) => recipe.pantryOnly).length;
