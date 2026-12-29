export type ShortlistRole = 'fruity' | 'spiced' | 'special' | 'shot';

export interface ShortlistItem {
  id: string;
  /** id рецепта из общего каталога; у простых миксов вроде виски-колы его нет. */
  recipeId?: string;
  nameRu: string;
  role: ShortlistRole;
  roleLabel: string;
  servings: number;
  composition: string[];
  batch: string;
  note?: string;
  /** Картинка для позиций вне каталога (у остальных берётся из рецепта). */
  image?: string;
  imageFocus?: string;
}

export interface ShortlistBottle {
  id: string;
  name: string;
  totalMl: number;
  usedMl: number;
  source: 'stock' | 'buy';
  breakdown: string;
}

export type ShortlistShoppingCategoryId = 'alcohol' | 'drinks' | 'extras';

export interface ShortlistShoppingCategory {
  id: ShortlistShoppingCategoryId;
  title: string;
  description: string;
}

export interface ShortlistShoppingItem {
  id: string;
  category: ShortlistShoppingCategoryId;
  label: string;
  amount: string;
  note: string;
}

/**
 * Актуальный шорт-лист под план 10 гостей × 10 напитков = 100 порций:
 * 4 лонга, Негрони и 2 шота. Блю Лагун и виски-кола — простые миксы вне
 * каталога IBA; остальные позиции открываются в карточках рецептов.
 */
export const SHORTLIST_ITEMS: ShortlistItem[] = [
  {
    id: 'shortlist-blue-lagoon',
    nameRu: 'Блю Лагун',
    role: 'fruity',
    roleLabel: 'Цитрусовый',
    servings: 20,
    composition: [
      '40 мл водки',
      '20 мл ликёра Блю Кюрасао',
      '150 мл лимонада (спрайт или 7Up)',
      'лёд',
      'долька лимона — по желанию',
    ],
    batch: 'На 20 порций: 800 мл водки · 400 мл Блю Кюрасао · 3 л лимонада',
    note: 'Простой хайбол без карточки IBA: водка и Блю Кюрасао в бокале со льдом, долейте лимонад и перемешайте.',
    image: './images/shortlist/blue-lagoon.jpg',
    imageFocus: 'center 48%',
  },
  {
    id: 'shortlist-tequila-sunrise',
    recipeId: 'tequila-sunrise',
    nameRu: 'Текила-санрайз',
    role: 'fruity',
    roleLabel: 'Фруктовый',
    servings: 20,
    composition: ['45 мл текилы', '90 мл апельсинового сока', '15 мл гренадина'],
    batch: 'На 20 порций: 900 мл текилы · 1,8 л апельсинового сока · 300 мл гренадина',
  },
  {
    id: 'shortlist-jager-tonic',
    recipeId: 'author-jager-tonic',
    nameRu: 'Ягер-тоник',
    role: 'spiced',
    roleLabel: 'Травяной',
    servings: 14,
    composition: ['50 мл Ягермейстера', '150 мл тоника', 'долька апельсина', 'лёд'],
    batch: 'На 14 порций: 700 мл Ягермейстера · 2,1 л тоника · 14 долек апельсина',
  },
  {
    id: 'shortlist-whiskey-cola',
    nameRu: 'Виски-кола',
    role: 'spiced',
    roleLabel: 'Пряный',
    servings: 12,
    composition: ['50 мл виски', '150 мл колы', 'лёд', 'долька лимона — по желанию'],
    batch: 'На 12 порций: 600 мл виски · 1,8 л колы',
    note: 'Простой хайбол без карточки IBA: виски и кола в бокале со льдом, перемешать.',
    image: './images/shortlist/whiskey-cola.webp',
    imageFocus: 'center 68%',
  },
  {
    id: 'shortlist-negroni',
    recipeId: 'negroni',
    nameRu: 'Негрони',
    role: 'special',
    roleLabel: 'Горький',
    servings: 16,
    composition: [
      '30 мл джина Барристер Оранж',
      '30 мл Кампари',
      '30 мл красного вермута',
      'долька апельсина',
      'лёд',
    ],
    batch: 'На 16 порций: 480 мл джина Барристер Оранж · 480 мл Кампари · 480 мл красного вермута',
    imageFocus: 'center 74%',
  },
  {
    id: 'shortlist-shot-kamikaze',
    recipeId: 'shot-kamikaze',
    nameRu: 'Камикадзе',
    role: 'shot',
    roleLabel: 'Шот',
    servings: 10,
    composition: ['15 мл водки', '15 мл трипл-сека', '15 мл сока лайма'],
    batch: 'На 10 шотов: 150 мл водки · 150 мл трипл-сека · 150 мл сока лайма',
  },
  {
    id: 'shortlist-shot-pineapple',
    recipeId: 'shot-pineapple-upside-down-cake',
    nameRu: 'Шот «Ананасовый перевёртыш»',
    role: 'shot',
    roleLabel: 'Шот',
    servings: 8,
    composition: [
      '30 мл водки',
      '10 мл ванильного сиропа',
      '30 мл ананасового сока',
      '5 мл гренадина',
    ],
    batch: 'На 8 шотов: 240 мл водки · 80 мл ванильного сиропа · 240 мл ананасового сока · 40 мл гренадина',
    note: 'Основа батчится заранее: водка + ванильный сироп + ананасовый сок. Перед подачей взбить порцию со льдом и влить гренадин по стенке.',
  },
];

export const SHORTLIST_TOTAL_SERVINGS = SHORTLIST_ITEMS.reduce(
  (sum, item) => sum + item.servings,
  0,
);

export const SHORTLIST_LONG_SERVINGS = SHORTLIST_ITEMS.filter(
  (item) => item.role === 'fruity' || item.role === 'spiced',
).reduce((sum, item) => sum + item.servings, 0);

export const SHORTLIST_NEGRONI_SERVINGS =
  SHORTLIST_ITEMS.find((item) => item.id === 'shortlist-negroni')?.servings ?? 0;

export const SHORTLIST_SHOT_SERVINGS = SHORTLIST_ITEMS.filter(
  (item) => item.role === 'shot',
).reduce((sum, item) => sum + item.servings, 0);

export const SHORTLIST_BOTTLES: ShortlistBottle[] = [
  {
    id: 'tequila',
    name: 'Текила',
    totalMl: 1400,
    usedMl: 900,
    source: 'stock',
    breakdown: '20 Текила-санрайзов',
  },
  {
    id: 'vodka',
    name: 'Водка: «Ортодокс» + «Берёзка Золотая»',
    totalMl: 2500,
    usedMl: 1190,
    source: 'stock',
    breakdown: '20 Блю Лагун + 10 Камикадзе + 8 ананасовых шотов',
  },
  {
    id: 'gin-orange',
    name: 'Джин Барристер Оранж',
    totalMl: 700,
    usedMl: 480,
    source: 'stock',
    breakdown: '16 Негрони',
  },
  {
    id: 'jager',
    name: 'Ягермейстер',
    totalMl: 700,
    usedMl: 700,
    source: 'stock',
    breakdown: '14 Ягер-тоников',
  },
  {
    id: 'whiskey',
    name: 'Виски',
    totalMl: 600,
    usedMl: 600,
    source: 'stock',
    breakdown: '12 виски-кол',
  },
  {
    id: 'triple-sec',
    name: 'Трипл-сек',
    totalMl: 700,
    usedMl: 150,
    source: 'stock',
    breakdown: '10 Камикадзе',
  },
  {
    id: 'vermouth',
    name: 'Красный вермут',
    totalMl: 500,
    usedMl: 480,
    source: 'stock',
    breakdown: '16 Негрони',
  },
  {
    id: 'blue-curacao',
    name: 'Ликёр Блю Кюрасао',
    totalMl: 700,
    usedMl: 400,
    source: 'stock',
    breakdown: '20 Блю Лагун',
  },
  {
    id: 'campari',
    name: 'Кампари',
    totalMl: 500,
    usedMl: 480,
    source: 'buy',
    breakdown: '16 Негрони',
  },
  {
    id: 'gin',
    name: 'Джин обычный',
    totalMl: 700,
    usedMl: 0,
    source: 'stock',
    breakdown: 'не используется в этом шорт-листе — остаётся в баре',
  },
];

export const SHORTLIST_SHOPPING_CATEGORIES: ShortlistShoppingCategory[] = [
  {
    id: 'alcohol',
    title: 'Алкоголь',
    description: 'Докупить к полке — всё остальное уже есть',
  },
  {
    id: 'drinks',
    title: 'Соки и напитки',
    description: 'Основа лонгов и шотов',
  },
  {
    id: 'extras',
    title: 'Фрукты и лёд',
    description: 'Гарниры и лёд для вечера',
  },
];

export const SHORTLIST_SHOPPING: ShortlistShoppingItem[] = [
  {
    id: 'alcohol:campari',
    category: 'alcohol',
    label: 'Кампари',
    amount: '0,5 л',
    note: 'Негрони: 16 × 30 мл = 480 мл. Если брать 0,7 л, останется 220 мл',
  },
  {
    id: 'drinks:lemonade',
    category: 'drinks',
    label: 'Лимонад (спрайт или 7Up)',
    amount: '3 л',
    note: 'Блю Лагун: 20 × 150 мл',
  },
  {
    id: 'drinks:orange-juice',
    category: 'drinks',
    label: 'Апельсиновый сок',
    amount: '1,8 л',
    note: 'Текила-санрайз: 20 × 90 мл',
  },
  {
    id: 'drinks:grenadine',
    category: 'drinks',
    label: 'Гренадин',
    amount: '0,5 л',
    note: 'Санрайзы (300 мл) + ананасовые шоты (40 мл)',
  },
  {
    id: 'drinks:tonic',
    category: 'drinks',
    label: 'Тоник',
    amount: '2,1 л',
    note: 'Ягер-тоник: 14 × 150 мл',
  },
  {
    id: 'drinks:cola',
    category: 'drinks',
    label: 'Кола',
    amount: '1,8 л',
    note: 'Виски-кола: 12 × 150 мл',
  },
  {
    id: 'drinks:vanilla-syrup',
    category: 'drinks',
    label: 'Ванильный сироп',
    amount: '80–100 мл',
    note: 'Ананасовые шоты: 8 × 10 мл',
  },
  {
    id: 'drinks:pineapple-juice',
    category: 'drinks',
    label: 'Ананасовый сок',
    amount: '240 мл',
    note: 'Ананасовые шоты: 8 × 30 мл',
  },
  {
    id: 'extras:oranges',
    category: 'extras',
    label: 'Апельсины',
    amount: '3–4 шт.',
    note: 'Дольки к Негрони (16) и Ягер-тонику (14)',
  },
  {
    id: 'extras:limes',
    category: 'extras',
    label: 'Лаймы',
    amount: '5–7 шт.',
    note: '≈150 мл сока для Камикадзе + дольки для украшения',
  },
  {
    id: 'extras:ice',
    category: 'extras',
    label: 'Лёд',
    amount: '~18 кг',
    note: '9 пакетов по 2 кг: всё меню и шейкер для шотов',
  },
];

export const SHORTLIST_SHOPPING_IDS = new Set(SHORTLIST_SHOPPING.map((item) => item.id));

export function sanitizeShortlistShopping(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return [
    ...new Set(
      raw.filter(
        (id): id is string => typeof id === 'string' && SHORTLIST_SHOPPING_IDS.has(id),
      ),
    ),
  ];
}
