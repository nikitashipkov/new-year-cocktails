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

/**
 * Авторские коктейли и фирменные шоты с Ягермейстером — вне каталога IBA.
 * Шоты переведены с официального сайта Jägermeister и адаптированы под стопку.
 */
export const AUTHOR_RECIPES: Recipe[] = [
  {
    id: 'author-jager-tonic',
    sourceType: 'author',
    name: 'Jäger Tonic',
    nameRu: 'Ягер-тоник',
    category: 'Авторский рецепт',
    image: './images/author/jager-tonic.webp',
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
    image: './images/author/jager-sour.webp',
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
    image: './images/author/jager-orange.webp',
    imageFocus: 'center 20%',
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
  {
    id: 'author-jager-shot-ice',
    sourceType: 'author',
    name: 'Jäger Ice Cold Shot',
    nameRu: 'Ягер-шот «Айс»',
    category: 'Фирменный шот',
    image: './images/author/jager-shot-ice.webp',
    imageFocus: 'center 54%',
    sourceUrl: '',
    description:
      'Классический ледяной шот: Ягермейстер прямо из морозилки, в промороженной стопке — только чистый травяной вкус.',
    tags: ['травяной', 'крепкий', 'классика'],
    strength: 'крепкий',
    glass: 'shot',
    ingredients: ['20 мл ледяного Ягермейстера'],
    ingredientsRu: ['20 мл ледяного Ягермейстера'],
    methodRu: [
      'Заранее уберите бутылку Ягермейстера и стопки в морозилку минимум на 2–3 часа.',
      'Налейте 20 мл ледяного Ягермейстера в промороженную стопку и выпейте залпом, пока напиток не согрелся.',
    ],
    methodOriginal: [
      'Заранее уберите бутылку Ягермейстера и стопки в морозилку минимум на 2–3 часа.',
      'Налейте 20 мл ледяного Ягермейстера в промороженную стопку и выпейте залпом, пока напиток не согрелся.',
    ],
    garnishRu: 'Ничего не нужно — только холодная стопка.',
    extraAlcohol: [],
    matchedSpirits: ['jager'],
    requiredAlcoholKeys: ['jager'],
    pantryOnly: true,
  },
  {
    id: 'author-jager-shot-mint',
    sourceType: 'author',
    name: 'Jäger Mint to Be Shot',
    nameRu: 'Ягер-шот «Мята»',
    category: 'Фирменный шот',
    image: './images/author/jager-shot-mint.webp',
    imageFocus: 'center 53%',
    sourceUrl: '',
    description:
      'Свежий мятный кордиал смягчает травяную крепость Ягермейстера — ледяной шот с ароматом мяты и лимона.',
    tags: ['травяной', 'мятный', 'освежающий'],
    strength: 'средний',
    glass: 'shot',
    ingredients: [
      '30 мл охлаждённого Ягермейстера',
      '20 мл мятного кордиала (лимонный сок, сахарный сироп и мята)',
    ],
    ingredientsRu: [
      '30 мл охлаждённого Ягермейстера',
      '20 мл мятного кордиала (лимонный сок, сахарный сироп и мята)',
    ],
    methodRu: [
      'Для кордиала смешайте 350 мл лимонного сока, 350 мл сахарного сиропа и 50 г мяты (веточки и листья), процедите и уберите в холодильник. Этого хватит на большую компанию.',
      'Налейте 30 мл Ягермейстера из морозилки в промороженную стопку.',
      'Долейте сверху 20 мл мятного кордиала, украсьте веточкой мяты и подавайте сразу.',
    ],
    methodOriginal: [
      'Для кордиала смешайте 350 мл лимонного сока, 350 мл сахарного сиропа и 50 г мяты (веточки и листья), процедите и уберите в холодильник. Этого хватит на большую компанию.',
      'Налейте 30 мл Ягермейстера из морозилки в промороженную стопку.',
      'Долейте сверху 20 мл мятного кордиала, украсьте веточкой мяты и подавайте сразу.',
    ],
    garnishRu: 'Веточка мяты.',
    extraAlcohol: [],
    matchedSpirits: ['jager'],
    requiredAlcoholKeys: ['jager'],
    pantryOnly: true,
  },
  {
    id: 'author-jager-shot-oberforster',
    sourceType: 'author',
    name: 'Jäger Oberförster Shot',
    nameRu: 'Ягер-шот «Оберфёрстер»',
    category: 'Фирменный шот',
    image: './images/author/jager-shot-oberforster.webp',
    imageFocus: 'center 53%',
    sourceUrl: '',
    description:
      'Травянистый Ягермейстер, тропическая маракуйя и лайм с ароматом корицы — яркий шот для тех, кто любит послаще.',
    tags: ['травяной', 'маракуйя', 'пряный'],
    strength: 'средний',
    glass: 'shot',
    ingredients: [
      '50 мл смеси «Оберфёрстер»: 20 мл Ягермейстера, 20 мл нектара маракуйи и 10 мл лаймового кордиала',
      'щепотка молотой корицы',
    ],
    ingredientsRu: [
      '50 мл смеси «Оберфёрстер»: 20 мл Ягермейстера, 20 мл нектара маракуйи и 10 мл лаймового кордиала',
      'щепотка молотой корицы',
    ],
    methodRu: [
      'Для пребетча смешайте Ягермейстер, нектар маракуйи и лаймовый кордиал в пропорции 2:2:1 — например, 100 мл + 100 мл + 50 мл. Перелейте в бутылку и уберите в холодильник.',
      'Налейте 50 мл охлаждённой смеси в промороженную стопку, добавьте щепотку молотой корицы и подавайте сразу.',
    ],
    methodOriginal: [
      'Для пребетча смешайте Ягермейстер, нектар маракуйи и лаймовый кордиал в пропорции 2:2:1 — например, 100 мл + 100 мл + 50 мл. Перелейте в бутылку и уберите в холодильник.',
      'Налейте 50 мл охлаждённой смеси в промороженную стопку, добавьте щепотку молотой корицы и подавайте сразу.',
    ],
    garnishRu: 'Щепотка молотой корицы или палочка корицы.',
    extraAlcohol: [],
    matchedSpirits: ['jager'],
    requiredAlcoholKeys: ['jager'],
    pantryOnly: true,
  },
  {
    id: 'shot-tequila-salt-lime',
    sourceType: 'author',
    name: 'Tequila Shot with Salt & Lime',
    nameRu: 'Текила-шот «Соль и лайм»',
    category: 'Классический шот',
    image: './images/author/shot-tequila.webp',
    sourceUrl: '',
    description:
      'Мексиканский ритуал в три движения: щепотка соли, ледяная текила и сочный лайм. Просто, быстро и с характером агавы.',
    tags: ['агавовый', 'цитрус', 'классика'],
    strength: 'крепкий',
    glass: 'shot',
    ingredients: ['40 мл охлаждённой текилы', 'щепотка соли', 'долька лайма'],
    ingredientsRu: ['40 мл охлаждённой текилы', 'щепотка соли', 'долька лайма'],
    methodRu: [
      'Насыпьте щепотку соли на тыльную сторону ладони между большим и указательным пальцем, рядом положите дольку лайма.',
      'Быстро выпейте охлаждённую текилу залпом, слизните соль и закусите лаймом.',
    ],
    methodOriginal: [
      'Насыпьте щепотку соли на тыльную сторону ладони между большим и указательным пальцем, рядом положите дольку лайма.',
      'Быстро выпейте охлаждённую текилу залпом, слизните соль и закусите лаймом.',
    ],
    garnishRu: 'Соль и долька лайма.',
    extraAlcohol: [],
    matchedSpirits: ['tequila'],
    requiredAlcoholKeys: ['tequila'],
    pantryOnly: true,
  },
  {
    id: 'shot-vodka-lemon',
    sourceType: 'author',
    name: 'Vodka Shot with Lemon',
    nameRu: 'Водка-шот с лимоном',
    category: 'Классический шот',
    image: './images/author/shot-vodka.webp',
    imageFocus: 'center 8%',
    sourceUrl: '',
    description:
      'Ледяная водка и тонкий лимонный кружок в сахарной корочке на ободке стопки. Простой шот, который всегда выручит.',
    tags: ['нейтральный', 'цитрус', 'классика'],
    strength: 'крепкий',
    glass: 'shot',
    ingredients: [
      '40 мл охлаждённой водки',
      'кружок лимона',
      '1/2 ч. л. сахара для ободка — по желанию',
    ],
    ingredientsRu: [
      '40 мл охлаждённой водки',
      'кружок лимона',
      '1/2 ч. л. сахара для ободка — по желанию',
    ],
    methodRu: [
      'Обмакните кружок лимона в сахар и наденьте на край охлаждённой стопки.',
      'Налейте в стопку 40 мл ледяной водки, выпейте залпом и закусите лимоном.',
    ],
    methodOriginal: [
      'Обмакните кружок лимона в сахар и наденьте на край охлаждённой стопки.',
      'Налейте в стопку 40 мл ледяной водки, выпейте залпом и закусите лимоном.',
    ],
    garnishRu: 'Кружок лимона в сахаре.',
    extraAlcohol: [],
    matchedSpirits: ['vodka'],
    requiredAlcoholKeys: ['vodka'],
    pantryOnly: true,
  },
  {
    id: 'shot-gin-honey-lemon',
    sourceType: 'author',
    name: 'Gin Honey Lemon Shot',
    nameRu: 'Джин-шот «Медовый лимон»',
    category: 'Авторский шот',
    image: './images/author/shot-gin.webp',
    imageFocus: 'center 25%',
    sourceUrl: '',
    description:
      'Мягкий авторский шот: можжевеловая свежесть джина, лимонная кислота и округлённая сладость медового сиропа. Пьётся почти как конфета.',
    tags: ['травяной', 'медовый', 'цитрус'],
    strength: 'средний',
    glass: 'shot',
    ingredients: [
      '30 мл джина',
      '10 мл свежевыжатого лимонного сока',
      '10 мл медового сиропа (мёд и вода 1:1)',
      'лёд для шейкера',
    ],
    ingredientsRu: [
      '30 мл джина',
      '10 мл свежевыжатого лимонного сока',
      '10 мл медового сиропа (мёд и вода 1:1)',
      'лёд для шейкера',
    ],
    methodRu: [
      'Приготовьте медовый сироп: смешайте мёд с равным количеством тёплой воды до полного растворения.',
      'Влейте джин, лимонный сок и 10 мл медового сиропа в шейкер со льдом.',
      'Взбейте 10–12 секунд, процедите в охлаждённую стопку и украсьте цедрой лимона.',
    ],
    methodOriginal: [
      'Приготовьте медовый сироп: смешайте мёд с равным количеством тёплой воды до полного растворения.',
      'Влейте джин, лимонный сок и 10 мл медового сиропа в шейкер со льдом.',
      'Взбейте 10–12 секунд, процедите в охлаждённую стопку и украсьте цедрой лимона.',
    ],
    garnishRu: 'Цедра лимона.',
    extraAlcohol: [],
    matchedSpirits: ['gin'],
    requiredAlcoholKeys: ['gin'],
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

export const AUTHOR_SHOT_COUNT = AUTHOR_RECIPES.filter(
  (recipe) => recipe.glass === 'shot',
).length;

/** Базовый каталог: 44 IBA с исходной полки + 3 авторских коктейля и 6 шотов на все бутылки. */
export const RECIPES: Recipe[] = [...IBA_CURATED_RECIPES, ...AUTHOR_RECIPES];

/** Вообще все рецепты проекта: 102 IBA + 3 авторских коктейля и 6 шотов. */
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
