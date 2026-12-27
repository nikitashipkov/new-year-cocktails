import {
  getAlcoholKeysFromLabels,
  getCoveredAlcoholKeys,
  getCustomSpiritAlcoholKeys,
  ruleLabel,
} from '../data/alcoholRules';
import { RECIPE_BY_ID } from '../data/recipes';
import { SPIRITS } from '../data/spirits';
import type { CustomSpirit, Inventory } from '../types';

export interface ShoppingRecipe {
  id: string;
  nameRu: string;
  likeCount: number;
}

export interface ShoppingListItem {
  id: string;
  label: string;
  recipes: ShoppingRecipe[];
  likeCount: number;
}

function normalizeLabel(value: string): string {
  return value
    .normalize('NFC')
    .toLocaleLowerCase('ru-RU')
    .replace(/ё/g, 'е')
    .replace(/\s+/g, ' ')
    .trim();
}

function formatLabel(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return '';
  const [first, ...rest] = Array.from(trimmed);
  return `${first.toLocaleUpperCase('ru-RU')}${rest.join('')}`;
}

/**
 * Собирает список покупок по коктейлям, которые лайкнули пользователи.
 * В список попадает только тот алкоголь, которого сейчас нет на полке:
 * учитываются и добавленные бутылки, и остаток базовых напитков.
 */
export function buildShoppingList(
  recipeLikeCounts: Map<string, number>,
  inventory: Inventory,
  customSpirits: CustomSpirit[],
): ShoppingListItem[] {
  const coveredCustom = getCoveredAlcoholKeys(customSpirits);
  const customNames = new Set(
    customSpirits
      .filter((spirit) => spirit.bottles > 0)
      .map((spirit) => normalizeLabel(spirit.name)),
  );
  const availableKeys = new Set(coveredCustom);
  for (const spirit of SPIRITS) {
    const item = inventory[spirit.id];
    if (item && item.bottles > 0 && item.volumeMl > 0) availableKeys.add(spirit.id);
  }

  const grouped = new Map<string, ShoppingListItem>();

  const addItem = (
    label: string,
    alcoholKeys: string[],
    recipeId: string,
    nameRu: string,
    likeCount: number,
  ) => {
    const normalizedLabel = normalizeLabel(label);
    const displayLabel = formatLabel(label);
    // Cointreau и трипл-сек — одна и та же покупка, поэтому объединяем
    // позиции по алкогольной категории, а не только по написанию названия.
    const id =
      alcoholKeys.length === 1 ? `alcohol:${alcoholKeys[0]}` : normalizedLabel;
    if (!id) return;
    let entry = grouped.get(id);
    if (!entry) {
      entry = {
        id,
        label: displayLabel,
        recipes: [],
        likeCount: 0,
      };
      grouped.set(id, entry);
    } else {
      const current = entry.label;
      if (
        normalizeLabel(displayLabel) !== normalizeLabel(current) &&
        (displayLabel.length < current.length ||
          (displayLabel.length === current.length &&
            displayLabel.localeCompare(current, 'ru') < 0))
      ) {
        entry.label = displayLabel;
      }
    }
    if (!entry.recipes.some((recipe) => recipe.id === recipeId)) {
      entry.recipes.push({ id: recipeId, nameRu, likeCount });
      entry.likeCount += likeCount;
    }
  };

  for (const [recipeId, likeCount] of recipeLikeCounts) {
    if (likeCount <= 0) continue;
    const recipe = RECIPE_BY_ID[recipeId];
    if (!recipe) continue;

    const labelCoveredKeys = new Set<string>();

    // 1. Конкретные позиции из списка «докупить»: кофейный ликёр, кампари и т. п.
    for (const label of recipe.extraAlcohol) {
      const keys = getCustomSpiritAlcoholKeys(label);
      for (const key of keys) labelCoveredKeys.add(key);
      const available =
        keys.length > 0
          ? keys.some((key) => coveredCustom.has(key))
          : customNames.has(normalizeLabel(label));
      if (!available) addItem(label, keys, recipe.id, recipe.nameRu, likeCount);
    }

    // 2. Обязательный алкоголь, которого не хватает: закончилась базовая бутылка
    // или из полки убрали добавленный напиток.
    const requiredKeys = new Set([
      ...recipe.requiredAlcoholKeys,
      ...getAlcoholKeysFromLabels(recipe.extraAlcohol),
    ]);
    for (const key of requiredKeys) {
      if (availableKeys.has(key) || labelCoveredKeys.has(key)) continue;
      addItem(ruleLabel(key), [key], recipe.id, recipe.nameRu, likeCount);
    }
  }

  return [...grouped.values()].sort(
    (a, b) =>
      b.recipes.length - a.recipes.length ||
      b.likeCount - a.likeCount ||
      a.label.localeCompare(b.label, 'ru'),
  );
}
