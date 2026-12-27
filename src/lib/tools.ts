import { GLASS_LABELS } from '../data/recipeMeta';
import type { GlassKey, Recipe } from '../types';
import { pluralRu } from './calculators';

export type ToolIcon =
  | 'jigger'
  | 'shaker'
  | 'mixing'
  | 'spoon'
  | 'strainer'
  | 'citrus'
  | 'muddler'
  | 'ice'
  | 'knife'
  | 'bucket'
  | 'blender';

export interface ToolItem {
  id: string;
  title: string;
  description: string;
  count: number | null;
  usageLabel: string;
  icon: ToolIcon;
}

export interface GlassCount {
  key: GlassKey;
  label: string;
  count: number;
}

function countLabel(count: number): string {
  return `${count} ${pluralRu(count, 'рецепт', 'рецепта', 'рецептов')}`;
}

export function buildTools(recipes: Recipe[]): { tools: ToolItem[]; glasses: GlassCount[] } {
  const allText = (recipe: Recipe) =>
    [recipe.methodRu.join(' '), recipe.ingredientsRu.join(' '), recipe.garnishRu ?? ''].join(' ');

  const shakerCount = recipes.filter((recipe) =>
    recipe.methodRu.some((step) => /шейкер/i.test(step)),
  ).length;
  const mixingCount = recipes.filter((recipe) =>
    recipe.methodRu.some((step) => /стакан(?:е)? для смешивания/i.test(step)),
  ).length;
  const spoonCount = recipes.filter((recipe) =>
    /барн\.?\s*лож|барной ложкой/i.test(allText(recipe)),
  ).length;
  const strainerCount = recipes.filter((recipe) =>
    recipe.methodRu.some((step) => /процед|стрейн|двойн/i.test(step)),
  ).length;
  const citrusCount = recipes.filter((recipe) =>
    recipe.ingredientsRu.some((ingredient) => /свежевыжатого|сока лайма/i.test(ingredient)),
  ).length;
  const knifeCount = recipes.filter((recipe) =>
    /ломтик|дольк|цедр|лист|веточк|вишн|ягод|фрукт|мята|базилик|маракуй|лимон|лайм|апельсин/i.test(
      allText(recipe),
    ),
  ).length;
  const muddlerIds = new Set(['gin-basil-smash', 'south-side']);
  const muddlerCount = recipes.filter((recipe) => muddlerIds.has(recipe.id)).length;
  const blenderCount = recipes.filter((recipe) =>
    recipe.methodRu.some((step) => /блендер|миксер/i.test(step)),
  ).length;
  const iceCount = recipes.filter((recipe) => recipe.glass !== 'shot').length;

  const tools: ToolItem[] = [
    {
      id: 'jigger',
      title: 'Джиггер или мерный стакан',
      description: 'Двусторонняя рюмка на 20–30 мл. Без неё домашние коктейли почти всегда крепче задуманного.',
      count: recipes.length,
      usageLabel: countLabel(recipes.length),
      icon: 'jigger',
    },
    {
      id: 'shaker',
      title: 'Шейкер',
      description: 'Коблер или баттерфляй — подойдёт любой. Закрывайте плотно: льду и соку нужно место.',
      count: shakerCount,
      usageLabel: countLabel(shakerCount),
      icon: 'shaker',
    },
    {
      id: 'spoon',
      title: 'Барная ложка',
      description: 'Длинная ручка и витая часть помогают размешивать слои и доставать вишни из банки.',
      count: spoonCount,
      usageLabel: countLabel(spoonCount),
      icon: 'spoon',
    },
    {
      id: 'mixing',
      title: 'Стакан для смешивания',
      description: 'Высокий толстостенный стакан для стир-коктейлей. Подойдёт и обычный хайбол.',
      count: mixingCount,
      usageLabel: countLabel(mixingCount),
      icon: 'mixing',
    },
    {
      id: 'strainer',
      title: 'Стрейнер',
      description: 'Хоторн задерживает лёд, а мелкое ситечко — мяту, ягоды и лёд из шейкера.',
      count: strainerCount,
      usageLabel: countLabel(strainerCount),
      icon: 'strainer',
    },
    {
      id: 'citrus',
      title: 'Пресс для цитруса',
      description: 'Свежий сок лимона, лайма и апельсина. Выжмите заранее — это ускорит бар.',
      count: citrusCount,
      usageLabel: countLabel(citrusCount),
      icon: 'citrus',
    },
    {
      id: 'ice',
      title: 'Формы для льда',
      description: 'Обычные кубики — для шейкера, крупные — для рокса, краш — для смэшей и брамбла.',
      count: iceCount,
      usageLabel: countLabel(iceCount),
      icon: 'ice',
    },
    {
      id: 'knife',
      title: 'Нож и разделочная доска',
      description: 'Для горок цитрусов, твистов из цедры, базилика, мяты и фруктов для гарнира.',
      count: knifeCount,
      usageLabel: countLabel(knifeCount),
      icon: 'knife',
    },
    {
      id: 'muddler',
      title: 'Мадлер',
      description: 'Пригодится для базилика и мяты. Если его нет, листья можно аккуратно размять ложкой.',
      count: muddlerCount,
      usageLabel: countLabel(muddlerCount),
      icon: 'muddler',
    },
    {
      id: 'bucket',
      title: 'Ведро для охлаждения',
      description: 'Таз или ведро с водой и льдом. 15–20 минут — и бутылки холодные, а лёд в бокалах не тает зря.',
      count: null,
      usageLabel: 'по желанию',
      icon: 'bucket',
    },
  ];

  if (blenderCount > 0) {
    tools.splice(7, 0, {
      id: 'blender',
      title: 'Блендер',
      description: 'Для тропических коктейлей с дроблёным льдом: пина колады, зомби и тики-миксов.',
      count: blenderCount,
      usageLabel: countLabel(blenderCount),
      icon: 'blender',
    });
  }

  const glassCounts = new Map<GlassKey, number>();
  for (const recipe of recipes) {
    glassCounts.set(recipe.glass, (glassCounts.get(recipe.glass) ?? 0) + 1);
  }
  const glasses: GlassCount[] = [...glassCounts.entries()]
    .map(([key, count]) => ({ key, count, label: GLASS_LABELS[key] }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'ru'));

  return { tools, glasses };
}
