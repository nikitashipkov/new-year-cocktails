import type { Inventory, PartySettings, Spirit, SpiritId } from '../types';

export const SPIRITS: Spirit[] = [
  {
    id: 'tequila',
    name: 'Текила',
    subname: 'Tequila',
    shortName: 'Текила',
    accent: '#f1b454',
    accentSoft: '#52391b',
    description: 'Солнечная основа для маргариты, паломы и текилы-санрайз.',
    note: 'В переписке — две бутылки. По умолчанию считаем по 0,7 л.',
    defaultBottles: 2,
    defaultVolumeMl: 700,
    defaultAbv: 38,
    iibaLabels: ['Tequila', '100% Agave Tequila', 'Tequila 100% agave'],
  },
  {
    id: 'gin',
    name: 'Джин',
    subname: 'Gin',
    shortName: 'Джин',
    accent: '#74c4a5',
    accentSoft: '#173d35',
    description: 'Главный герой вечера: 27 официальных рецептов IBA — от Martini до Negroni.',
    note: 'В переписке — одна бутылка. По умолчанию считаем 0,7 л.',
    defaultBottles: 1,
    defaultVolumeMl: 700,
    defaultAbv: 40,
    iibaLabels: ['Gin', 'Dry Gin', 'London Dry Gin', 'London dry Gin', 'Old Tom Gin'],
  },
  {
    id: 'jager',
    name: 'Ягермейстер',
    subname: 'Jägermeister',
    shortName: 'Ягер',
    accent: '#d88d55',
    accentSoft: '#482a20',
    description: 'Травяной ликёр с характером: хорошо идёт шотом или с тоником и льдом.',
    note: 'В официальном каталоге IBA нет ни одного коктейля с ним. Учтём бутылку в расчётах.',
    defaultBottles: 1,
    defaultVolumeMl: 700,
    defaultAbv: 35,
    iibaLabels: ['Jägermeister', 'Jagermeister'],
  },
  {
    id: 'vodka',
    name: 'Водка «Ортодокс»',
    subname: 'Vodka',
    shortName: 'Водка',
    accent: '#a8c8ef',
    accentSoft: '#24364f',
    description: 'Универсальная база для Moscow Mule, Bloody Mary и кофейных коктейлей.',
    note: 'В переписке — литровая бутылка. Для рецептов подойдёт и обычная водка.',
    defaultBottles: 1,
    defaultVolumeMl: 1000,
    defaultAbv: 40,
    iibaLabels: ['Vodka', 'Smirnoff Vodka', 'Vodka Citron', 'Vanilla Vodka', 'Vodka Vanilla'],
  },
];

export const SPIRIT_BY_ID = Object.fromEntries(SPIRITS.map((spirit) => [spirit.id, spirit])) as Record<
  SpiritId,
  Spirit
>;

export const SPIRIT_IDS = SPIRITS.map((spirit) => spirit.id);

export function createDefaultInventory(): Inventory {
  return {
    tequila: {
      bottles: 2,
      volumeMl: 700,
      abv: 38,
    },
    gin: {
      bottles: 1,
      volumeMl: 700,
      abv: 40,
    },
    jager: {
      bottles: 1,
      volumeMl: 700,
      abv: 35,
    },
    vodka: {
      bottles: 1,
      volumeMl: 1000,
      abv: 40,
    },
  };
}

export function createDefaultPartySettings(): PartySettings {
  return {
    guests: 6,
    cocktailsPerPerson: 3,
    basePourMl: 50,
    iceStyle: 'standard',
    chillBottles: true,
    inventory: createDefaultInventory(),
    customSpirits: [],
  };
}

export const CATEGORY_RU: Record<string, string> = {
  'The unforgettables': 'The Unforgettables',
  'Contemporary Classics': 'Contemporary Classics',
  'New Era': 'New Era',
};

export const CUSTOM_SPIRIT_ACCENTS = ['#e59d73', '#b6a1de', '#e1be73', '#83c8d1'];

export function customSpiritAccent(index: number): string {
  return CUSTOM_SPIRIT_ACCENTS[index % CUSTOM_SPIRIT_ACCENTS.length];
}

export function createCustomSpiritId(): string {
  const uuid =
    typeof globalThis.crypto?.randomUUID === 'function'
      ? globalThis.crypto.randomUUID()
      : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
  return `custom:${uuid}`;
}

export const CUSTOM_SPIRIT_SUGGESTIONS = [
  'Ром',
  'Виски',
  'Бурбон',
  'Коньяк',
  'Красный вермут',
  'Сухой вермут',
  'Кампари',
  'Апероль',
  'Трипл-сек',
  'Кофейный ликёр',
  'Малиновый ликёр',
  'Шампанское',
  'Просекко',
  'Абсент',
  'Мараскино',
];
