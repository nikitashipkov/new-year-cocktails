import { SPIRITS, customSpiritAccent } from '../data/spirits';
import type { IceStyle, PartySettings } from '../types';

export const ETHANOL_DENSITY = 0.789;
export const STANDARD_DRINK_GRAMS = 10;
export const BOTTLE_ICE_GRAMS = 600;
export const ICE_RESERVE_RATIO = 0.2;
export const ICE_BAG_GRAMS = 2000;

export const ICE_STYLES: Record<
  IceStyle,
  { label: string; gramsPerDrink: number; short: string; description: string }
> = {
  large: {
    label: 'Крупный куб',
    gramsPerDrink: 100,
    short: '100 г',
    description: 'Один большой куб на бокал — меньше тает и почти не разбавляет.',
  },
  standard: {
    label: 'Стандарт',
    gramsPerDrink: 150,
    short: '150 г',
    description: 'Обычные кубики для шейкера, хайбола или рокса.',
  },
  crushed: {
    label: 'Краш',
    gramsPerDrink: 220,
    short: '220 г',
    description: 'Дроблёный лёд для смэшей, брамбла и тропических коктейлей.',
  },
};

export interface SpiritShare {
  id: string;
  name: string;
  accent: string;
  totalMl: number;
  pureMl: number;
  perPersonMl: number;
  sharePct: number;
}

export interface AlcoholResult {
  guests: number;
  totalBottles: number;
  totalMl: number;
  totalPureMl: number;
  totalPureGrams: number;
  perPersonMl: number;
  perPersonPureMl: number;
  perPersonPureGrams: number;
  standardDrinksPerPerson: number;
  plannedPerPersonBaseMl: number;
  plannedTotalBaseMl: number;
  supplyCocktailsPerPerson: number;
  enough: boolean;
  coveragePct: number;
  surplusMl: number;
  deficitMl: number;
  extraBottlesNeeded: number;
  bySpirit: SpiritShare[];
}

export function calculateAlcohol(settings: PartySettings): AlcoholResult {
  const guests = Math.max(1, settings.guests);
  const basePourMl = Math.max(1, settings.basePourMl);
  const baseBottles = SPIRITS.map((spirit) => {
    const item = settings.inventory[spirit.id];
    const totalMl = Math.max(0, item.bottles) * Math.max(0, item.volumeMl);
    const pureMl = totalMl * (Math.min(100, Math.max(0, item.abv)) / 100);
    return {
      id: spirit.id as string,
      name: spirit.name,
      accent: spirit.accent,
      totalMl,
      pureMl,
      bottleCount: Math.max(0, item.bottles),
    };
  });
  const customBottles = (settings.customSpirits ?? []).map((item, index) => {
    const totalMl = Math.max(0, item.bottles) * Math.max(0, item.volumeMl);
    const pureMl = totalMl * (Math.min(100, Math.max(0, item.abv)) / 100);
    return {
      id: item.id,
      name: item.name,
      accent: customSpiritAccent(index),
      totalMl,
      pureMl,
      bottleCount: Math.max(0, item.bottles),
    };
  });
  const bottles = [...baseBottles, ...customBottles];

  const totalMl = bottles.reduce((sum, item) => sum + item.totalMl, 0);
  const totalPureMl = bottles.reduce((sum, item) => sum + item.pureMl, 0);
  const totalPureGrams = totalPureMl * ETHANOL_DENSITY;
  const perPersonMl = totalMl / guests;
  const perPersonPureMl = totalPureMl / guests;
  const perPersonPureGrams = perPersonPureMl * ETHANOL_DENSITY;
  const standardDrinksPerPerson = perPersonPureGrams / STANDARD_DRINK_GRAMS;

  const plannedPerPersonBaseMl = settings.cocktailsPerPerson * basePourMl;
  const plannedTotalBaseMl = plannedPerPersonBaseMl * guests;
  const supplyCocktailsPerPerson = Math.floor(totalMl / (guests * basePourMl) + 1e-9);
  const enough = totalMl + 1e-9 >= plannedTotalBaseMl;
  const surplusMl = Math.max(0, totalMl - plannedTotalBaseMl);
  const deficitMl = Math.max(0, plannedTotalBaseMl - totalMl);
  const totalBottles = bottles.reduce((sum, item) => sum + item.bottleCount, 0);

  return {
    guests,
    totalBottles,
    totalMl,
    totalPureMl,
    totalPureGrams,
    perPersonMl,
    perPersonPureMl,
    perPersonPureGrams,
    standardDrinksPerPerson,
    plannedPerPersonBaseMl,
    plannedTotalBaseMl,
    supplyCocktailsPerPerson,
    enough,
    coveragePct: plannedTotalBaseMl > 0 ? (totalMl / plannedTotalBaseMl) * 100 : 0,
    surplusMl,
    deficitMl,
    extraBottlesNeeded: deficitMl > 0 ? Math.ceil(deficitMl / 700) : 0,
    bySpirit: bottles.map(({ id, name, accent, totalMl: spiritTotal, pureMl }) => ({
      id,
      name,
      accent,
      totalMl: spiritTotal,
      pureMl,
      perPersonMl: spiritTotal / guests,
      sharePct: totalMl > 0 ? (spiritTotal / totalMl) * 100 : 0,
    })),
  };
}

export interface IceResult {
  guests: number;
  cocktailsPerPerson: number;
  drinksCount: number;
  iceStyle: IceStyle;
  icePerDrinkGrams: number;
  cocktailsIceGrams: number;
  bottleIceGrams: number;
  reserveGrams: number;
  totalGrams: number;
  totalKg: number;
  bagsOfTwoKg: number;
  bottlesCount: number;
}

export function calculateIce(settings: PartySettings): IceResult {
  const guests = Math.max(1, settings.guests);
  const cocktailsPerPerson = Math.max(0, settings.cocktailsPerPerson);
  const drinksCount = guests * cocktailsPerPerson;
  const icePerDrinkGrams = ICE_STYLES[settings.iceStyle].gramsPerDrink;
  const cocktailsIceGrams = drinksCount * icePerDrinkGrams;
  const bottlesCount =
    SPIRITS.reduce(
      (sum, spirit) => sum + Math.max(0, settings.inventory[spirit.id].bottles),
      0,
    ) +
    (settings.customSpirits ?? []).reduce(
      (sum, item) => sum + Math.max(0, item.bottles),
      0,
    );
  const bottleIceGrams = settings.chillBottles ? bottlesCount * BOTTLE_ICE_GRAMS : 0;
  const baseGrams = cocktailsIceGrams + bottleIceGrams;
  const reserveGrams = baseGrams * ICE_RESERVE_RATIO;
  const totalGrams = baseGrams + reserveGrams;
  const totalKg = totalGrams / 1000;

  return {
    guests,
    cocktailsPerPerson,
    drinksCount,
    iceStyle: settings.iceStyle,
    icePerDrinkGrams,
    cocktailsIceGrams,
    bottleIceGrams,
    reserveGrams,
    totalGrams,
    totalKg,
    bagsOfTwoKg: Math.ceil(totalKg / (ICE_BAG_GRAMS / 1000)),
    bottlesCount,
  };
}

export function formatNumber(value: number, maximumFractionDigits = 0): string {
  return new Intl.NumberFormat('ru-RU', {
    maximumFractionDigits,
    minimumFractionDigits: 0,
  }).format(value);
}

export function formatLiters(ml: number, digits = 2): string {
  return `${formatNumber(ml / 1000, digits)} л`;
}

export function formatWeight(grams: number, digits = 1): string {
  if (grams < 1000) return `${formatNumber(grams, 0)} г`;
  return `${formatNumber(grams / 1000, digits)} кг`;
}

export function formatMl(ml: number): string {
  if (ml >= 1000) return formatLiters(ml, 2);
  return `${formatNumber(Math.round(ml))} мл`;
}

export function pluralRu(
  value: number,
  one: string,
  few: string,
  many: string,
): string {
  const absolute = Math.abs(Math.round(value));
  const lastTwo = absolute % 100;
  const lastOne = absolute % 10;
  if (lastTwo >= 11 && lastTwo <= 14) return many;
  if (lastOne === 1) return one;
  if (lastOne >= 2 && lastOne <= 4) return few;
  return many;
}
