import { describe, expect, it } from 'vitest';
import { createDefaultInventory, createDefaultPartySettings } from '../data/spirits';
import {
  calculateAlcohol,
  calculateIce,
  formatMl,
  formatNumber,
  formatWeight,
  pluralRu,
} from '../lib/calculators';

describe('Калькулятор алкоголя', () => {
  it('делит запас из переписки на шестерых по умолчанию', () => {
    const result = calculateAlcohol(createDefaultPartySettings());
    expect(result.totalBottles).toBe(5);
    expect(result.totalMl).toBe(3800);
    expect(result.totalPureMl).toBeCloseTo(1457, 6);
    expect(result.totalPureGrams).toBeCloseTo(1149.573, 3);
    expect(result.perPersonMl).toBeCloseTo(633.333, 2);
    expect(result.perPersonPureMl).toBeCloseTo(242.833, 2);
    expect(result.standardDrinksPerPerson).toBeCloseTo(19.15955, 3);
    expect(result.plannedPerPersonBaseMl).toBe(150);
    expect(result.plannedTotalBaseMl).toBe(900);
    expect(result.supplyCocktailsPerPerson).toBe(12);
    expect(result.enough).toBe(true);
    expect(result.surplusMl).toBe(2900);
    expect(result.deficitMl).toBe(0);
    expect(result.coveragePct).toBeCloseTo(422.222, 2);
    expect(result.bySpirit.map((item) => item.perPersonMl)).toEqual([
      700 / 3,
      700 / 6,
      700 / 6,
      1000 / 6,
    ]);
  });

  it('показывает нехватку и оценивает число бутылок к покупке', () => {
    const settings = createDefaultPartySettings();
    settings.guests = 30;
    settings.cocktailsPerPerson = 10;
    settings.basePourMl = 75;
    const result = calculateAlcohol(settings);
    expect(result.plannedTotalBaseMl).toBe(22500);
    expect(result.enough).toBe(false);
    expect(result.deficitMl).toBe(18700);
    expect(result.extraBottlesNeeded).toBe(27);
    expect(result.surplusMl).toBe(0);
  });

  it('учитывает изменённые объёмы, количество и крепость', () => {
    const settings = createDefaultPartySettings();
    settings.guests = 4;
    settings.inventory.tequila = { bottles: 1, volumeMl: 500, abv: 40 };
    settings.inventory.gin = { bottles: 2, volumeMl: 500, abv: 45 };
    settings.inventory.jager = { bottles: 0, volumeMl: 700, abv: 35 };
    settings.inventory.vodka = { bottles: 1, volumeMl: 1000, abv: 40 };
    const result = calculateAlcohol(settings);
    expect(result.totalBottles).toBe(4);
    expect(result.totalMl).toBe(2500);
    expect(result.totalPureMl).toBeCloseTo(200 + 450 + 0 + 400, 6);
    expect(result.perPersonMl).toBe(625);
    expect(result.bySpirit.find((item) => item.id === 'jager')?.perPersonMl).toBe(0);
  });

  it('не падает без запаса и при одном госте', () => {
    const settings = createDefaultPartySettings();
    settings.guests = 1;
    settings.inventory = createDefaultInventory();
    for (const id of Object.keys(settings.inventory) as Array<keyof typeof settings.inventory>) {
      settings.inventory[id].bottles = 0;
    }
    const result = calculateAlcohol(settings);
    expect(result.totalMl).toBe(0);
    expect(result.perPersonMl).toBe(0);
    expect(result.supplyCocktailsPerPerson).toBe(0);
    expect(result.enough).toBe(false);
    expect(result.coveragePct).toBe(0);
    expect(result.bySpirit.every((item) => item.sharePct === 0)).toBe(true);
  });

  it('включает добавленные пользователем бутылки в алкоголь и лёд', () => {
    const settings = createDefaultPartySettings();
    settings.customSpirits = [
      { id: 'custom:rum-test', name: 'Ром', bottles: 2, volumeMl: 500, abv: 40 },
    ];
    const alcohol = calculateAlcohol(settings);
    expect(alcohol.totalBottles).toBe(7);
    expect(alcohol.totalMl).toBe(4800);
    expect(alcohol.totalPureMl).toBeCloseTo(1457 + 400, 6);
    expect(alcohol.perPersonMl).toBe(800);
    expect(alcohol.bySpirit).toHaveLength(5);
    expect(alcohol.bySpirit.at(-1)).toMatchObject({
      id: 'custom:rum-test',
      name: 'Ром',
      totalMl: 1000,
      perPersonMl: 1000 / 6,
    });

    const ice = calculateIce(settings);
    expect(ice.bottlesCount).toBe(7);
    expect(ice.bottleIceGrams).toBe(4200);
    expect(ice.totalGrams).toBeCloseTo(2700 + 4200 + 1380, 6);
    expect(ice.bagsOfTwoKg).toBe(5);
  });
});

describe('Калькулятор льда', () => {
  it('считает стандартный лёд для шестерых с охлаждением бутылок', () => {
    const result = calculateIce(createDefaultPartySettings());
    expect(result.drinksCount).toBe(18);
    expect(result.icePerDrinkGrams).toBe(150);
    expect(result.cocktailsIceGrams).toBe(2700);
    expect(result.bottleIceGrams).toBe(3000);
    expect(result.reserveGrams).toBeCloseTo(1140, 6);
    expect(result.totalGrams).toBeCloseTo(6840, 6);
    expect(result.totalKg).toBeCloseTo(6.84, 4);
    expect(result.bagsOfTwoKg).toBe(4);
  });

  it('пересчитывает крупный куб, краш и выключенное ведро', () => {
    const settings = createDefaultPartySettings();
    settings.iceStyle = 'large';
    const large = calculateIce(settings);
    expect(large.cocktailsIceGrams).toBe(1800);
    expect(large.totalGrams).toBeCloseTo(1800 + 3000 + 960, 6);
    expect(large.bagsOfTwoKg).toBe(3);

    settings.iceStyle = 'crushed';
    const crushed = calculateIce(settings);
    expect(crushed.cocktailsIceGrams).toBe(3960);
    expect(crushed.totalGrams).toBeCloseTo(3960 + 3000 + 1392, 6);
    expect(crushed.bagsOfTwoKg).toBe(5);

    settings.iceStyle = 'standard';
    settings.chillBottles = false;
    const noBucket = calculateIce(settings);
    expect(noBucket.bottleIceGrams).toBe(0);
    expect(noBucket.totalGrams).toBeCloseTo(2700 + 540, 6);
    expect(noBucket.bagsOfTwoKg).toBe(2);
  });

  it('не требует льда, если гости не пьют коктейли и бутылки не охлаждаются', () => {
    const settings = createDefaultPartySettings();
    settings.cocktailsPerPerson = 0;
    settings.chillBottles = false;
    const result = calculateIce(settings);
    expect(result.totalGrams).toBe(0);
    expect(result.bagsOfTwoKg).toBe(0);
  });
});

describe('Форматирование и склонения', () => {
  it('правильно склоняет русские существительные', () => {
    expect(pluralRu(1, 'рецепт', 'рецепта', 'рецептов')).toBe('рецепт');
    expect(pluralRu(2, 'рецепт', 'рецепта', 'рецептов')).toBe('рецепта');
    expect(pluralRu(5, 'рецепт', 'рецепта', 'рецептов')).toBe('рецептов');
    expect(pluralRu(11, 'рецепт', 'рецепта', 'рецептов')).toBe('рецептов');
    expect(pluralRu(21, 'рецепт', 'рецепта', 'рецептов')).toBe('рецепт');
    expect(pluralRu(22, 'рецепт', 'рецепта', 'рецептов')).toBe('рецепта');
    expect(pluralRu(0, 'пакет', 'пакета', 'пакетов')).toBe('пакетов');
  });

  it('форматирует числа, миллилитры и килограммы по-русски', () => {
    expect(formatNumber(19.15955, 1)).toBe('19,2');
    expect(formatMl(633.333)).toBe('633 мл');
    expect(formatMl(1457)).toBe('1,46 л');
    expect(formatWeight(6840, 1)).toBe('6,8 кг');
    expect(formatWeight(600, 2)).toBe('600 г');
  });
});
