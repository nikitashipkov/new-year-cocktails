import { describe, expect, it } from 'vitest';
import { createDefaultInventory } from '../data/spirits';
import { buildShoppingList } from '../lib/shoppingList';
import type { CustomSpirit } from '../types';

const custom = (name: string, bottles = 1): CustomSpirit => ({
  id: `custom:${name}`,
  name,
  bottles,
  volumeMl: 700,
  abv: 40,
});

const likes = (entries: Record<string, number>) => new Map(Object.entries(entries));

describe('Список покупок по лайкам', () => {
  it('пуст, если нет лайков или всё нужное уже есть', () => {
    expect(buildShoppingList(new Map(), createDefaultInventory(), [])).toEqual([]);
    expect(
      buildShoppingList(likes({ 'shot-jagerbomb': 1, 'shot-tequila-salt-lime': 2 }), createDefaultInventory(), []),
    ).toEqual([]);
  });

  it('добавляет недостающий алкоголь для лайкнутого коктейля', () => {
    const items = buildShoppingList(likes({ negroni: 1 }), createDefaultInventory(), []);
    expect(items.map((item) => item.label)).toEqual(
      expect.arrayContaining(['Кампари', 'Красный сладкий вермут']),
    );
    for (const item of items) {
      expect(item.recipes).toEqual([{ id: 'negroni', nameRu: 'Негрони', likeCount: 1 }]);
      expect(item.likeCount).toBe(1);
    }
  });

  it('объединяет одинаковые покупки из нескольких лайкнутых коктейлей', () => {
    const items = buildShoppingList(
      likes({ 'black-russian': 2, 'espresso-martini': 1, negroni: 1 }),
      createDefaultInventory(),
      [],
    );
    const coffee = items.find((item) => item.label === 'Кофейный ликёр');
    expect(coffee?.recipes.map((recipe) => recipe.id).sort()).toEqual([
      'black-russian',
      'espresso-martini',
    ]);
    expect(coffee?.likeCount).toBe(3);
    expect(items[0].id).toBe(coffee?.id);
  });

  it('объединяет синонимы одного алкоголя в одну позицию', () => {
    const items = buildShoppingList(
      likes({ cosmopolitan: 1, 'white-lady': 1 }),
      createDefaultInventory(),
      [],
    );
    const orangeLiqueur = items.find((item) => item.id === 'alcohol:orange-liqueur');
    expect(orangeLiqueur).toBeDefined();
    expect(orangeLiqueur?.recipes.map((recipe) => recipe.id).sort()).toEqual([
      'cosmopolitan',
      'white-lady',
    ]);
    expect(orangeLiqueur?.likeCount).toBe(2);
    expect(items.filter((item) => item.id === 'alcohol:orange-liqueur')).toHaveLength(1);
  });

  it('учитывает взаимозаменяемые названия и добавленные бутылки', () => {
    const withCointreau = buildShoppingList(
      likes({ margarita: 1, cosmopolitan: 1 }),
      createDefaultInventory(),
      [custom('Cointreau')],
    );
    expect(withCointreau.some((item) => item.label === 'Трипл-сек')).toBe(false);
    expect(withCointreau.some((item) => item.label === 'Cointreau')).toBe(false);

    const withTripleSec = buildShoppingList(
      likes({ 'white-lady': 1 }),
      createDefaultInventory(),
      [custom('Трипл-сек')],
    );
    expect(withTripleSec).toEqual([]);
  });

  it('показывает скрытые шоты, если они уже лайкнуты, и убирает их после покупки', () => {
    const needed = buildShoppingList(likes({ 'shot-b52': 2 }), createDefaultInventory(), []);
    expect(needed.map((item) => item.label).sort()).toEqual(
      ['Айриш крим', 'Кофейный ликёр', 'Трипл-сек'].sort(),
    );
    expect(needed.every((item) => item.likeCount === 2)).toBe(true);

    const bought = buildShoppingList(likes({ 'shot-b52': 2 }), createDefaultInventory(), [
      custom('Кофейный ликёр'),
      custom('Бейлис'),
      custom('Куантро'),
    ]);
    expect(bought).toEqual([]);
  });

  it('добавляет базовый алкоголь, если бутылка закончилась', () => {
    const inventory = createDefaultInventory();
    inventory.tequila.bottles = 0;
    const items = buildShoppingList(likes({ 'shot-tequila-salt-lime': 1 }), inventory, []);
    expect(items.map((item) => item.label)).toEqual(['Текила']);
    expect(
      buildShoppingList(likes({ 'shot-tequila-salt-lime': 1 }), createDefaultInventory(), []),
    ).toEqual([]);
  });

  it('не учитывает бутылки с нулевым остатком и игнорирует неизвестные id', () => {
    const items = buildShoppingList(
      likes({ 'shot-oatmeal-cookie': 1, 'unknown-recipe': 5 }),
      createDefaultInventory(),
      [custom('Кофейный ликёр', 0), custom('Айриш крим')],
    );
    expect(items.map((item) => item.label)).toEqual(['Кофейный ликёр']);
  });

  it('распознаёт редкие позиции из карточек и не путает фернет-бренди с коньяком', () => {
    const items = buildShoppingList(
      likes({
        'angel-face': 1,
        aviation: 1,
        bramble: 1,
        'french-martini': 1,
        'hanky-panky': 1,
        'porn-star-martini': 1,
        'russian-spring-punch': 1,
      }),
      createDefaultInventory(),
      [
        custom('Calvados'),
        custom('Parfait Amour'),
        custom('Blackberry liqueur'),
        custom('Raspberry liqueur'),
        custom('Passion fruit liqueur'),
        custom('Кассис'),
        custom('Фернет-бренди'),
      ],
    );
    expect(items.map((item) => item.label)).not.toEqual(
      expect.arrayContaining([
        'Кальвадос',
        'Ликёр фиалки',
        'Ежевичный ликёр Crème de Mûre',
        'Малиновый ликёр',
        'Ликёр маракуйи',
        'Crème de Cassis',
        'Фернет-бренди',
      ]),
    );

    const brandy = buildShoppingList(
      likes({ 'suffering-bastard': 1 }),
      createDefaultInventory(),
      [custom('Фернет-бренди')],
    );
    expect(brandy.map((item) => item.label)).toContain('Коньяк или бренди');
  });
});
