import rawAllFile from './iba-all-recipes.json';
import rawFile from './iba-recipes.json';
import {
  getCoveredAlcoholKeys,
  getRequiredAlcoholKeys,
  ruleLabel,
} from './alcoholRules';
import { EXTRA_RECIPE_META } from './extraRecipeMeta';
import { RECIPE_META } from './recipeMeta';
import { translateIngredient } from '../lib/ingredients';
import type {
  CustomSpirit,
  RawRecipe,
  RawRecipeFile,
  Recipe,
  RecipeMeta,
} from '../types';

export const IBA_SOURCE = rawFile.source;

const rawFileTyped = rawFile as RawRecipeFile;
const allRawFile = rawAllFile as RawRecipeFile;
export const IBA_EXTRACTED_AT = rawFileTyped.extractedAt;
export const IBA_TOTAL_ON_SITE = rawFileTyped.totalOnSite;

function buildIbaRecipe(raw: RawRecipe, meta: RecipeMeta): Recipe {
  return {
    ...raw,
    sourceType: 'iba',
    requiredAlcoholKeys: getRequiredAlcoholKeys(raw.ingredients),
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
}

/** 44 официальных рецепта IBA, в которых есть текила, джин или водка. */
export const IBA_CURATED_RECIPES: Recipe[] = rawFileTyped.recipes.map((raw) => {
  const meta = RECIPE_META[raw.id];
  if (!meta) {
    throw new Error(`Нет русской карточки для рецепта IBA: ${raw.id}`);
  }
  return buildIbaRecipe(raw, meta);
});

/** Три авторских рецепта с Ягермейстером — вне официального каталога IBA. */
export const AUTHOR_RECIPES: Recipe[] = [
  {
    id: 'author-jager-tonic',
    sourceType: 'author',
    name: 'Jäger Tonic',
    nameRu: 'Ягер-тоник',
    category: 'Авторский рецепт',
    image: '',
    sourceUrl: '',
    description:
      'Хвойно-травянистый Ягермейстер с тоником, льдом и цедрой апельсина — самый простой способ открыть бутылку.',
    tags: ['травяной', 'цитрус', 'газированный'],
    strength: 'лёгкий',
    glass: 'highball',
    ingredients: [
      '50 мл Ягермейстера',
      '150 мл тоника',
      'лёд',
      'долька апельсина',
    ],
    ingredientsRu: [
      '50 мл Ягермейстера',
      '150 мл тоника',
      'лёд',
      'долька апельсина',
    ],
    methodRu: [
      'Наполните хайбол льдом, влейте Ягермейстер и тоник.',
      'Аккуратно перемешайте и украсьте долькой апельсина или лимона.',
    ],
    methodOriginal: [
      'Наполните хайбол льдом, влейте Ягермейстер и тоник.',
      'Аккуратно перемешайте и украсьте долькой апельсина или лимона.',
    ],
    garnishRu: 'Долька апельсина или лимона.',
    extraAlcohol: [],
    matchedSpirits: ['jager'],
    requiredAlcoholKeys: ['jager'],
    pantryOnly: true,
  },
  {
    id: 'author-jager-sour',
    sourceType: 'author',
    name: 'Jäger Sour',
    nameRu: 'Ягер-сауэр',
    category: 'Авторский рецепт',
    image: '',
    sourceUrl: '',
    description:
      'Ягермейстер в роли сауэра: лимон, сахар и яичный белок делают вкус мягче и элегантнее.',
    tags: ['травяной', 'цитрус', 'с белком'],
    strength: 'средний',
    glass: 'rocks',
    ingredients: [
      '50 мл Ягермейстера',
      '25 мл свежевыжатого лимонного сока',
      '15 мл сахарного сиропа',
      '1 яичный белок (по желанию)',
      'лёд',
    ],
    ingredientsRu: [
      '50 мл Ягермейстера',
      '25 мл свежевыжатого лимонного сока',
      '15 мл сахарного сиропа',
      '1 яичный белок (по желанию)',
      'лёд',
    ],
    methodRu: [
      'Влейте Ягермейстер, лимонный сок, сироп и белок в шейкер без льда и энергично взбейте 10–15 секунд.',
      'Добавьте лёд и взбейте ещё раз до охлаждения.',
      'Процедите в охлаждённый рокс с крупным кубиком льда.',
    ],
    methodOriginal: [
      'Влейте Ягермейстер, лимонный сок, сироп и белок в шейкер без льда и энергично взбейте 10–15 секунд.',
      'Добавьте лёд и взбейте ещё раз до охлаждения.',
      'Процедите в охлаждённый рокс с крупным кубиком льда.',
    ],
    garnishRu: 'Долька лимона или коктейльная вишня.',
    extraAlcohol: [],
    matchedSpirits: ['jager'],
    requiredAlcoholKeys: ['jager'],
    pantryOnly: true,
  },
  {
    id: 'author-jager-orange',
    sourceType: 'author',
    name: 'Jäger Orange',
    nameRu: 'Ягер-апельсин',
    category: 'Авторский рецепт',
    image: '',
    sourceUrl: '',
    description:
      'Яркий цитрусовый хайбол: апельсин и лимон смягчают травяную горечь, а содовая добавляет лёгкости.',
    tags: ['цитрус', 'фруктовый', 'газированный'],
    strength: 'лёгкий',
    glass: 'highball',
    ingredients: [
      '50 мл Ягермейстера',
      '100 мл свежевыжатого апельсинового сока',
      '15 мл свежевыжатого лимонного сока',
      '30 мл содовой',
      'лёд',
      'долька апельсина',
    ],
    ingredientsRu: [
      '50 мл Ягермейстера',
      '100 мл свежевыжатого апельсинового сока',
      '15 мл свежевыжатого лимонного сока',
      '30 мл содовой',
      'лёд',
      'долька апельсина',
    ],
    methodRu: [
      'Наполните хайбол льдом, влейте Ягермейстер, апельсиновый и лимонный сок.',
      'Аккуратно перемешайте, долейте содовой и украсьте долькой апельсина.',
    ],
    methodOriginal: [
      'Наполните хайбол льдом, влейте Ягермейстер, апельсиновый и лимонный сок.',
      'Аккуратно перемешайте, долейте содовой и украсьте долькой апельсина.',
    ],
    garnishRu: 'Долька апельсина.',
    extraAlcohol: [],
    matchedSpirits: ['jager'],
    requiredAlcoholKeys: ['jager'],
    pantryOnly: true,
  },
];

/** Остальные 58 официальных рецептов IBA — открываются под добавленный алкоголь. */
export const EXTRA_IBA_RECIPES: Recipe[] = allRawFile.recipes
  .filter((raw) => !RECIPE_META[raw.id])
  .map((raw) => {
    const meta = EXTRA_RECIPE_META[raw.id];
    if (!meta) {
      throw new Error(`Нет русской карточки для рецепта полного каталога IBA: ${raw.id}`);
    }
    return buildIbaRecipe(raw, { ...meta, extraAlcohol: [] }) as Recipe;
  });

/** Базовый каталог: 44 IBA с исходной полки + 3 авторских с Ягером. */
export const RECIPES: Recipe[] = [...IBA_CURATED_RECIPES, ...AUTHOR_RECIPES];

/** Вообще все рецепты проекта: 102 IBA + 3 авторских. */
export const ALL_RECIPES: Recipe[] = [...RECIPES, ...EXTRA_IBA_RECIPES];

export const RECIPE_BY_ID = Object.fromEntries(
  ALL_RECIPES.map((recipe) => [recipe.id, recipe]),
) as Record<string, Recipe>;

export const ALL_RECIPE_IDS = new Set(ALL_RECIPES.map((recipe) => recipe.id));

export const PANTRY_RECIPE_COUNT = RECIPES.filter((recipe) => recipe.pantryOnly).length;

/**
 * Возвращает базовый каталог и те рецепты полного IBA, для которых на полке
 * уже есть весь необходимый алкоголь (с учётом добавленных пользователем бутылок).
 */
export function getAvailableRecipes(customSpirits: CustomSpirit[]): Recipe[] {
  const covered = getCoveredAlcoholKeys(customSpirits);
  if (covered.size === 0) return RECIPES;
  const unlocked = EXTRA_IBA_RECIPES.filter(
    (recipe) =>
      recipe.requiredAlcoholKeys.length > 0 &&
      recipe.requiredAlcoholKeys.every((key) => covered.has(key)),
  );
  return unlocked.length > 0 ? [...RECIPES, ...unlocked] : RECIPES;
}

/** Подписи алкоголя, которого не хватает рецепту из полного каталога. */
export function missingAlcoholLabels(recipe: Recipe, customSpirits: CustomSpirit[]): string[] {
  const covered = getCoveredAlcoholKeys(customSpirits);
  return recipe.requiredAlcoholKeys.filter((key) => !covered.has(key)).map(ruleLabel);
}
