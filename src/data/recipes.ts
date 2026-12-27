import rawAllFile from './iba-all-recipes.json';
import rawFile from './iba-recipes.json';
import {
  getAlcoholKeysFromLabels,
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
  {
    id: 'shot-b52',
    sourceType: 'author',
    name: 'B-52 Shot',
    nameRu: 'Б-52',
    category: 'Классический шот',
    image: './images/author/shot-b52.webp',
    imageFocus: 'center 45%',
    sourceUrl: '',
    description:
      'Три слоя в одной рюмке: кофейный ликёр, сливочный айриш крим и апельсиновый трипл-сек. Пейте залпом, чтобы слои смешались во вкусе кофе с апельсином.',
    tags: ['кофейный', 'сливочный', 'слоёный'],
    strength: 'средний',
    glass: 'shot',
    ingredients: ['20 мл кофейного ликёра', '20 мл айриш крима', '15 мл трипл-сека'],
    ingredientsRu: ['20 мл кофейного ликёра', '20 мл айриш крима', '15 мл трипл-сека'],
    methodRu: [
      'В охлаждённую стопку налейте 20 мл кофейного ликёра — самый плотный и сладкий слой окажется внизу.',
      'По лезвию барной ложки аккуратно уложите сверху 20 мл айриш крима.',
      'Так же уложите 15 мл трипл-сека. Подавайте слоями и пейте залпом.',
    ],
    methodOriginal: [
      'В охлаждённую стопку налейте 20 мл кофейного ликёра — самый плотный и сладкий слой окажется внизу.',
      'По лезвию барной ложки аккуратно уложите сверху 20 мл айриш крима.',
      'Так же уложите 15 мл трипл-сека. Подавайте слоями и пейте залпом.',
    ],
    garnishRu: 'Ничего не нужно — слои уже украшают рюмку.',
    extraAlcohol: ['Кофейный ликёр', 'Айриш крим', 'Трипл-сек'],
    matchedSpirits: [],
    requiredAlcoholKeys: [],
    pantryOnly: false,
  },
  {
    id: 'shot-kamikaze',
    sourceType: 'author',
    name: 'Kamikaze Shot',
    nameRu: 'Камикадзе',
    category: 'Классический шот',
    image: './images/author/shot-kamikaze.webp',
    imageFocus: 'center 28%',
    sourceUrl: '',
    description:
      'Кисло-сладкий цитрусовый шот на водке: апельсиновый ликёр и свежий лайм делают вкус ярким, а шейкер — ледяным.',
    tags: ['цитрус', 'апельсиновый', 'освежающий'],
    strength: 'средний',
    glass: 'shot',
    ingredients: ['15 мл водки', '15 мл трипл-сека', '15 мл свежевыжатого сока лайма'],
    ingredientsRu: ['15 мл водки', '15 мл трипл-сека', '15 мл свежевыжатого сока лайма'],
    methodRu: [
      'Влейте водку, трипл-сек и сок лайма в шейкер со льдом.',
      'Взбейте 8–10 секунд и процедите в охлаждённую стопку. Подавайте сразу.',
    ],
    methodOriginal: [
      'Влейте водку, трипл-сек и сок лайма в шейкер со льдом.',
      'Взбейте 8–10 секунд и процедите в охлаждённую стопку. Подавайте сразу.',
    ],
    garnishRu: 'Кружок лайма — по желанию.',
    extraAlcohol: ['Трипл-сек'],
    matchedSpirits: ['vodka'],
    requiredAlcoholKeys: ['vodka'],
    pantryOnly: false,
  },
  {
    id: 'shot-blow-job',
    sourceType: 'author',
    name: 'Blow Job Shot',
    nameRu: 'Блоу-джоб',
    category: 'Классический шот',
    image: './images/author/shot-blowjob.webp',
    sourceUrl: '',
    description:
      'Слоёный десертный шот: кофейный ликёр, сливочный айриш крим, капля гренадина и воздушная шапка из взбитых сливок. Сладкий, как пирожное.',
    tags: ['сливочный', 'кофейный', 'десертный'],
    strength: 'средний',
    glass: 'shot',
    ingredients: [
      '15 мл кофейного ликёра',
      '15 мл айриш крима',
      '5 мл гренадина',
      '2 ст. л. взбитых сливок',
    ],
    ingredientsRu: [
      '15 мл кофейного ликёра',
      '15 мл айриш крима',
      '5 мл гренадина',
      '2 ст. л. взбитых сливок',
    ],
    methodRu: [
      'Налейте гренадин на дно охлаждённой стопки.',
      'По лезвию барной ложки уложите кофейный ликёр, а затем айриш крим — слои должны остаться раздельными.',
      'Сверху горкой выложите взбитые сливки и подавайте сразу.',
    ],
    methodOriginal: [
      'Налейте гренадин на дно охлаждённой стопки.',
      'По лезвию барной ложки уложите кофейный ликёр, а затем айриш крим — слои должны остаться раздельными.',
      'Сверху горкой выложите взбитые сливки и подавайте сразу.',
    ],
    garnishRu: 'Взбитые сливки.',
    extraAlcohol: ['Кофейный ликёр', 'Айриш крим'],
    matchedSpirits: [],
    requiredAlcoholKeys: [],
    pantryOnly: false,
  },
  {
    id: 'shot-baby-guinness',
    sourceType: 'author',
    name: 'Baby Guinness Shot',
    nameRu: 'Бэби Гиннесс',
    category: 'Классический шот',
    image: './images/author/shot-baby-guinness.webp',
    sourceUrl: '',
    description:
      'Шот, похожий на крошечную пинту тёмного пива: кофейный ликёр внизу и сливочная пенка из айриш крима сверху. Кофе, сливки и ничего лишнего.',
    tags: ['кофейный', 'сливочный', 'слоёный'],
    strength: 'средний',
    glass: 'shot',
    ingredients: ['25 мл кофейного ликёра', '15 мл айриш крима'],
    ingredientsRu: ['25 мл кофейного ликёра', '15 мл айриш крима'],
    methodRu: [
      'Налейте 25 мл кофейного ликёра в охлаждённую стопку.',
      'По лезвию барной ложки медленно уложите сверху 15 мл айриш крима, чтобы получилась ровная светлая пенка.',
      'Подавайте сразу, не перемешивая.',
    ],
    methodOriginal: [
      'Налейте 25 мл кофейного ликёра в охлаждённую стопку.',
      'По лезвию барной ложки медленно уложите сверху 15 мл айриш крима, чтобы получилась ровная светлая пенка.',
      'Подавайте сразу, не перемешивая.',
    ],
    garnishRu: 'Ничего не нужно — главное, чтобы слои остались ровными.',
    extraAlcohol: ['Кофейный ликёр', 'Айриш крим'],
    matchedSpirits: [],
    requiredAlcoholKeys: [],
    pantryOnly: false,
  },
  {
    id: 'shot-jagerbomb',
    sourceType: 'author',
    name: 'Jägerbomb',
    nameRu: 'Ягербомб',
    category: 'Классический шот',
    image: './images/author/shot-jagerbomb.webp',
    sourceUrl: '',
    description:
      'Популярный способ пить Ягермейстер: стопку ледяного Ягера роняют в высокий стакан с энергетиком и выпивают залпом, пока смесь шипит.',
    tags: ['травяной', 'бодрящий', 'эффектный'],
    strength: 'средний',
    glass: 'shot',
    ingredients: ['40 мл ледяного Ягермейстера', '250 мл охлаждённого энергетика', 'лёд — по желанию'],
    ingredientsRu: ['40 мл ледяного Ягермейстера', '250 мл охлаждённого энергетика', 'лёд — по желанию'],
    methodRu: [
      'Налейте в высокий стакан 250 мл охлаждённого энергетика, при желании добавьте лёд.',
      'В отдельную стопку налейте 40 мл ледяного Ягермейстера.',
      'Опустите стопку в стакан, отпустите и сразу выпейте получившуюся смесь залпом.',
    ],
    methodOriginal: [
      'Налейте в высокий стакан 250 мл охлаждённого энергетика, при желании добавьте лёд.',
      'В отдельную стопку налейте 40 мл ледяного Ягермейстера.',
      'Опустите стопку в стакан, отпустите и сразу выпейте получившуюся смесь залпом.',
    ],
    garnishRu: 'Долька лайма — по желанию.',
    extraAlcohol: [],
    matchedSpirits: ['jager'],
    requiredAlcoholKeys: ['jager'],
    pantryOnly: true,
  },
  {
    id: 'shot-pineapple-upside-down-cake',
    sourceType: 'author',
    name: 'Pineapple Upside-Down Cake Shot',
    nameRu: 'Шот «Ананасовый перевёртыш»',
    category: 'Классический шот',
    image: './images/author/shot-pineapple.webp',
    imageFocus: 'center 55%',
    sourceUrl: '',
    description:
      'Десертный шот со вкусом ананасового кекса: водка с ванилью, ананасовый сок и вишнёвая нотка гренадина. Слои красиво перетекают из жёлтого в розовый.',
    tags: ['фруктовый', 'ванильный', 'слоёный'],
    strength: 'средний',
    glass: 'shot',
    ingredients: [
      '30 мл водки',
      '10 мл ванильного сиропа',
      '30 мл ананасового сока',
      '5 мл гренадина',
      'лёд для шейкера',
    ],
    ingredientsRu: [
      '30 мл водки',
      '10 мл ванильного сиропа',
      '30 мл ананасового сока',
      '5 мл гренадина',
      'лёд для шейкера',
    ],
    methodRu: [
      'Влейте водку, ванильный сироп и ананасовый сок в шейкер со льдом. Встряхните 8–10 секунд.',
      'Процедите в охлаждённую стопку и аккуратно влейте по стенке 5 мл гренадина — он опустится на дно и создаст розовый градиент.',
      'Подавайте сразу, не перемешивая.',
    ],
    methodOriginal: [
      'Влейте водку, ванильный сироп и ананасовый сок в шейкер со льдом. Встряхните 8–10 секунд.',
      'Процедите в охлаждённую стопку и аккуратно влейте по стенке 5 мл гренадина — он опустится на дно и создаст розовый градиент.',
      'Подавайте сразу, не перемешивая.',
    ],
    garnishRu: 'Коктейльная вишня — по желанию.',
    extraAlcohol: [],
    matchedSpirits: ['vodka'],
    requiredAlcoholKeys: ['vodka'],
    pantryOnly: true,
  },
  {
    id: 'shot-pickleback',
    sourceType: 'author',
    name: 'Pickleback',
    nameRu: 'Пиклбэк',
    category: 'Классический шот',
    image: './images/author/shot-pickleback.webp',
    sourceUrl: '',
    description:
      'Дуэт для смелых: рюмка бурбона, а сразу за ней — ледяной рассол от маринованных огурцов. Солёный удар отлично смягчает крепость виски.',
    tags: ['виски', 'солёный', 'необычный'],
    strength: 'крепкий',
    glass: 'shot',
    ingredients: ['40 мл бурбона или ржаного виски', '40 мл ледяного огуречного рассола'],
    ingredientsRu: ['40 мл бурбона или ржаного виски', '40 мл ледяного огуречного рассола'],
    methodRu: [
      'Охладите бурбон и огуречный рассол в морозилке или холодильнике.',
      'Налейте 40 мл виски в одну стопку, а 40 мл рассола — в отдельную рюмку-чейзер.',
      'Выпейте виски залпом и сразу запейте рассолом.',
    ],
    methodOriginal: [
      'Охладите бурбон и огуречный рассол в морозилке или холодильнике.',
      'Налейте 40 мл виски в одну стопку, а 40 мл рассола — в отдельную рюмку-чейзер.',
      'Выпейте виски залпом и сразу запейте рассолом.',
    ],
    garnishRu: 'Маринованный огурец — по желанию.',
    extraAlcohol: ['Виски (бурбон)'],
    matchedSpirits: [],
    requiredAlcoholKeys: [],
    pantryOnly: false,
  },
  {
    id: 'shot-slippery-nipple',
    sourceType: 'author',
    name: 'Slippery Nipple Shot',
    nameRu: 'Скользкий сосок',
    category: 'Классический шот',
    image: './images/author/shot-slippery-nipple.webp',
    imageFocus: 'center 20%',
    sourceUrl: '',
    description:
      'Сливочно-анисовый слоёный шот: самбука, айриш крим и капля гренадина. Мягкий десертный вкус с освежающим анисовым послевкусием.',
    tags: ['сливочный', 'анисовый', 'слоёный'],
    strength: 'средний',
    glass: 'shot',
    ingredients: ['20 мл самбуки', '20 мл айриш крима', '5 мл гренадина'],
    ingredientsRu: ['20 мл самбуки', '20 мл айриш крима', '5 мл гренадина'],
    methodRu: [
      'Налейте гренадин на дно охлаждённой стопки.',
      'По лезвию барной ложки уложите айриш крим, а затем аккуратно самбуку — слои должны остаться раздельными.',
      'Подавайте сразу и пейте залпом.',
    ],
    methodOriginal: [
      'Налейте гренадин на дно охлаждённой стопки.',
      'По лезвию барной ложки уложите айриш крим, а затем аккуратно самбуку — слои должны остаться раздельными.',
      'Подавайте сразу и пейте залпом.',
    ],
    garnishRu: 'Ничего не нужно.',
    extraAlcohol: ['Самбука', 'Айриш крим'],
    matchedSpirits: [],
    requiredAlcoholKeys: [],
    pantryOnly: false,
  },
  {
    id: 'shot-flaming-sambuca',
    sourceType: 'author',
    name: 'Flaming Sambuca',
    nameRu: 'Самбука фламбе',
    category: 'Классический шот',
    image: './images/author/shot-flaming-sambuca.webp',
    imageFocus: 'center 60%',
    sourceUrl: '',
    description:
      'Эффектный огненный шот: самбука с кофейными зёрнами поджигается в рюмке. Пламя карамелизует сахар и делает вкус мягче — но обращаться с огнём нужно предельно осторожно.',
    tags: ['анисовый', 'огненный', 'эффектный'],
    strength: 'крепкий',
    glass: 'shot',
    ingredients: ['40 мл самбуки', '3 кофейных зерна'],
    ingredientsRu: ['40 мл самбуки', '3 кофейных зерна'],
    methodRu: [
      'Налейте самбуку в жаропрочную стопку на устойчивой поверхности, добавьте кофейные зёрна.',
      'Осторожно подожгите поверхность длинной спичкой или газовой зажигалкой. Уберите волосы, салфетки и другие горючие предметы подальше, не наклоняйтесь над рюмкой.',
      'Дайте пламени погаснуть самостоятельно или накройте рюмку крышкой. Никогда не пейте горящий напиток: подождите несколько секунд, пока самбука остынет, и только потом пейте залпом.',
    ],
    methodOriginal: [
      'Налейте самбуку в жаропрочную стопку на устойчивой поверхности, добавьте кофейные зёрна.',
      'Осторожно подожгите поверхность длинной спичкой или газовой зажигалкой. Уберите волосы, салфетки и другие горючие предметы подальше, не наклоняйтесь над рюмкой.',
      'Дайте пламени погаснуть самостоятельно или накройте рюмку крышкой. Никогда не пейте горящий напиток: подождите несколько секунд, пока самбука остынет, и только потом пейте залпом.',
    ],
    garnishRu: '3 кофейных зерна — «мухи» по-итальянски.',
    extraAlcohol: ['Самбука'],
    matchedSpirits: [],
    requiredAlcoholKeys: [],
    pantryOnly: false,
  },
  {
    id: 'shot-oatmeal-cookie',
    sourceType: 'author',
    name: 'Oatmeal Cookie Shot',
    nameRu: 'Шот «Овсяное печенье»',
    category: 'Классический шот',
    image: './images/author/shot-oatmeal-cookie.webp',
    sourceUrl: '',
    description:
      'Десертный шот на основе Ягермейстера: кофейный ликёр, айриш крим и щепотка корицы превращают травяной ликёр во вкус тёплого овсяного печенья.',
    tags: ['сливочный', 'коричный', 'десертный'],
    strength: 'средний',
    glass: 'shot',
    ingredients: [
      '15 мл Ягермейстера',
      '15 мл кофейного ликёра',
      '15 мл айриш крима',
      'щепотка молотой корицы',
      'лёд для шейкера',
    ],
    ingredientsRu: [
      '15 мл Ягермейстера',
      '15 мл кофейного ликёра',
      '15 мл айриш крима',
      'щепотка молотой корицы',
      'лёд для шейкера',
    ],
    methodRu: [
      'Влейте Ягермейстер, кофейный ликёр и айриш крим в шейкер со льдом.',
      'Встряхните 8–10 секунд и процедите в охлаждённую стопку.',
      'Посыпьте сверху щепоткой молотой корицы и подавайте.',
    ],
    methodOriginal: [
      'Влейте Ягермейстер, кофейный ликёр и айриш крим в шейкер со льдом.',
      'Встряхните 8–10 секунд и процедите в охлаждённую стопку.',
      'Посыпьте сверху щепоткой молотой корицы и подавайте.',
    ],
    garnishRu: 'Щепотка молотой корицы.',
    extraAlcohol: ['Кофейный ликёр', 'Айриш крим'],
    matchedSpirits: ['jager'],
    requiredAlcoholKeys: ['jager'],
    pantryOnly: false,
  },
  {
    id: 'shot-sake-bomb',
    sourceType: 'author',
    name: 'Sake Bomb',
    nameRu: 'Саке-бомб',
    category: 'Классический шот',
    image: './images/author/shot-sake-bomb.webp',
    imageFocus: 'center 35%',
    sourceUrl: '',
    description:
      'Японский ритуал в компании: стопку саке роняют в стакан ледяного пива и выпивают залпом. Лёгкий рисовый вкус и газовая волна — главное не промахнуться мимо стакана.',
    tags: ['рисовый', 'пивной', 'эффектный'],
    strength: 'средний',
    glass: 'shot',
    ingredients: ['45 мл саке', '250 мл охлаждённого светлого пива'],
    ingredientsRu: ['45 мл саке', '250 мл охлаждённого светлого пива'],
    methodRu: [
      'Налейте охлаждённое пиво в высокий стакан, а саке — в отдельную стопку.',
      'Поставьте стопку на две параллельные палочки для еды, положенные поверх стакана, или просто держите её над пивом.',
      'Резко ударьте по столу рядом со стаканом, чтобы стопка упала в пиво, и сразу выпейте вспенившуюся смесь залпом.',
    ],
    methodOriginal: [
      'Налейте охлаждённое пиво в высокий стакан, а саке — в отдельную стопку.',
      'Поставьте стопку на две параллельные палочки для еды, положенные поверх стакана, или просто держите её над пивом.',
      'Резко ударьте по столу рядом со стаканом, чтобы стопка упала в пиво, и сразу выпейте вспенившуюся смесь залпом.',
    ],
    garnishRu: 'Без украшений — главное эффектная подача.',
    extraAlcohol: ['Саке', 'Пиво (лагер)'],
    matchedSpirits: [],
    requiredAlcoholKeys: [],
    pantryOnly: false,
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

/**
 * Полный базовый набор проекта: 44 IBA с исходной полки, 3 авторских коктейля
 * и все авторские/классические шоты. Часть шотов открывается только после
 * добавления нужного алкоголя на полку — см. getAvailableRecipes().
 */
export const RECIPES: Recipe[] = [...IBA_CURATED_RECIPES, ...AUTHOR_RECIPES];

/** Вообще все рецепты проекта: 102 IBA + 3 авторских коктейля и 6 шотов. */
export const ALL_RECIPES: Recipe[] = [...RECIPES, ...EXTRA_IBA_RECIPES];

export const RECIPE_BY_ID = Object.fromEntries(
  ALL_RECIPES.map((recipe) => [recipe.id, recipe]),
) as Record<string, Recipe>;

export const ALL_RECIPE_IDS = new Set(ALL_RECIPES.map((recipe) => recipe.id));

export const PANTRY_RECIPE_COUNT = RECIPES.filter((recipe) => recipe.pantryOnly).length;

/**
 * Возвращает доступный каталог: базовые IBA, авторские рецепты без доп. алкоголя,
 * шоты и рецепты полного IBA, для которых на полке уже есть все нужные бутылки.
 * Шоты с дополнительным алкоголем скрыты, пока пользователь не добавит его.
 */
export function getAvailableRecipes(customSpirits: CustomSpirit[]): Recipe[] {
  const covered = getCoveredAlcoholKeys(customSpirits);
  const availableAuthorRecipes = AUTHOR_RECIPES.filter((recipe) =>
    getAlcoholKeysFromLabels(recipe.extraAlcohol).every((key) => covered.has(key)),
  ).map((recipe) =>
    recipe.extraAlcohol.length > 0
      ? { ...recipe, extraAlcohol: [], pantryOnly: true }
      : recipe,
  );
  const unlockedIba =
    covered.size === 0
      ? []
      : EXTRA_IBA_RECIPES.filter(
          (recipe) =>
            recipe.requiredAlcoholKeys.length > 0 &&
            recipe.requiredAlcoholKeys.every((key) => covered.has(key)),
        );
  return [...IBA_CURATED_RECIPES, ...availableAuthorRecipes, ...unlockedIba];
}

/** Подписи алкоголя, которого не хватает рецепту из полного каталога. */
export function missingAlcoholLabels(recipe: Recipe, customSpirits: CustomSpirit[]): string[] {
  const covered = getCoveredAlcoholKeys(customSpirits);
  return recipe.requiredAlcoholKeys.filter((key) => !covered.has(key)).map(ruleLabel);
}
