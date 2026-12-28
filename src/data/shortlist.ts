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
 * Выбранный шорт-лист вечеринки: 4 лонга, Негрони для ценителей и 2 шота.
 * Все позиции, кроме виски-колы, есть в каталоге рецептов; виски-кола —
 * простой микс без карточки IBA.
 */
export const SHORTLIST_ITEMS: ShortlistItem[] = [
  {
    id: 'shortlist-tequila-sunrise',
    recipeId: 'tequila-sunrise',
    nameRu: 'Текила-санрайз',
    role: 'fruity',
    roleLabel: 'Фруктовый',
    servings: 24,
    composition: ['45 мл текилы', '90 мл апельсинового сока', '15 мл гренадина'],
    batch: 'На 24 порции: 1080 мл текилы · 2,16 л апельсинового сока · 360 мл гренадина',
  },
  {
    id: 'shortlist-sea-breeze',
    recipeId: 'sea-breeze',
    nameRu: 'Морской бриз',
    role: 'fruity',
    roleLabel: 'Ягодный',
    servings: 25,
    composition: ['40 мл водки', '120 мл клюквенного сока', '30 мл грейпфрутового сока'],
    batch: 'На 25 порций: 1000 мл водки · 3 л клюквенного сока · 750 мл грейпфрутового сока',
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
    note: 'Простой хайбол вместо Айриш кофе: виски и кола в бокале со льдом, перемешать.',
    image: './images/shortlist/whiskey-cola.webp',
    imageFocus: 'center 68%',
  },
  {
    id: 'shortlist-negroni',
    recipeId: 'negroni',
    nameRu: 'Негрони',
    role: 'special',
    roleLabel: 'Горький',
    servings: 23,
    composition: ['30 мл джина', '30 мл Кампари', '30 мл красного вермута', 'долька апельсина', 'лёд'],
    batch: 'На 23 порции: 690 мл джина · 690 мл Кампари · 690 мл красного вермута',
    imageFocus: 'center 74%',
  },
  {
    id: 'shortlist-shot-tequila',
    recipeId: 'shot-tequila-salt-lime',
    nameRu: 'Текила-шот «Соль и лайм»',
    role: 'shot',
    roleLabel: 'Шот',
    servings: 8,
    composition: ['40 мл текилы', 'щепотка соли', 'долька лайма'],
    batch: 'На 8 шотов: 320 мл текилы · соль · 8 долек лайма',
  },
  {
    id: 'shortlist-shot-pineapple',
    recipeId: 'shot-pineapple-upside-down-cake',
    nameRu: 'Шот «Ананасовый перевёртыш»',
    role: 'shot',
    roleLabel: 'Шот',
    servings: 20,
    composition: ['30 мл водки', '10 мл ванильного сиропа', '30 мл ананасового сока', '5 мл гренадина'],
    batch: 'На 20 шотов: 600 мл водки · 200 мл ванильного сиропа · 600 мл ананасового сока · 100 мл гренадина',
    note: 'Основа батчится заранее: водка + ванильный сироп + ананасовый сок. Перед подачей взбить порцию со льдом и влить гренадин по стенке.',
  },
];

export const SHORTLIST_BOTTLES: ShortlistBottle[] = [
  {
    id: 'tequila',
    name: 'Текила',
    totalMl: 1400,
    usedMl: 1400,
    source: 'stock',
    breakdown: '24 Санрайза + 8 текила-шотов',
  },
  {
    id: 'vodka',
    name: 'Водка',
    totalMl: 1600,
    usedMl: 1600,
    source: 'stock',
    breakdown: '25 Бризов + 20 ананасовых шотов',
  },
  {
    id: 'gin',
    name: 'Джин',
    totalMl: 700,
    usedMl: 690,
    source: 'stock',
    breakdown: '23 Негрони',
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
    id: 'campari',
    name: 'Кампари',
    totalMl: 700,
    usedMl: 690,
    source: 'buy',
    breakdown: '23 Негрони',
  },
  {
    id: 'vermouth',
    name: 'Красный сладкий вермут',
    totalMl: 700,
    usedMl: 690,
    source: 'buy',
    breakdown: '23 Негрони',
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
    description: 'Основа лонгов и ананасовых шотов',
  },
  {
    id: 'extras',
    title: 'Фрукты, лёд и мелочи',
    description: 'Гарниры, соль и лёд',
  },
];

export const SHORTLIST_SHOPPING: ShortlistShoppingItem[] = [
  {
    id: 'alcohol:campari',
    category: 'alcohol',
    label: 'Кампари',
    amount: '0,7 л',
    note: 'Негрони: 23 × 30 мл = 690 мл',
  },
  {
    id: 'alcohol:vermouth',
    category: 'alcohol',
    label: 'Красный сладкий вермут',
    amount: '0,7 л',
    note: 'Негрони: 23 × 30 мл = 690 мл',
  },
  {
    id: 'drinks:orange-juice',
    category: 'drinks',
    label: 'Апельсиновый сок',
    amount: '2,2 л',
    note: 'Текила-санрайз: 24 × 90 мл = 2,16 л',
  },
  {
    id: 'drinks:grenadine',
    category: 'drinks',
    label: 'Гренадин',
    amount: '0,5 л',
    note: 'Санрайзы (360 мл) + ананасовые шоты (100 мл)',
  },
  {
    id: 'drinks:cranberry-juice',
    category: 'drinks',
    label: 'Клюквенный сок',
    amount: '3 л',
    note: 'Морской бриз: 25 × 120 мл',
  },
  {
    id: 'drinks:grapefruit-juice',
    category: 'drinks',
    label: 'Грейпфрутовый сок',
    amount: '0,75 л',
    note: 'Морской бриз: 25 × 30 мл',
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
    amount: '200 мл',
    note: 'Ананасовые шоты: 20 × 10 мл',
  },
  {
    id: 'drinks:pineapple-juice',
    category: 'drinks',
    label: 'Ананасовый сок',
    amount: '600 мл',
    note: 'Ананасовые шоты: 20 × 30 мл',
  },
  {
    id: 'extras:oranges',
    category: 'extras',
    label: 'Апельсины',
    amount: '6–8 шт.',
    note: 'Дольки к Негрони, Ягер-тонику и Санрайзам, цедра к Морскому бризу',
  },
  {
    id: 'extras:limes',
    category: 'extras',
    label: 'Лаймы',
    amount: '1–2 шт.',
    note: '8 долек к текила-шотам',
  },
  {
    id: 'extras:salt',
    category: 'extras',
    label: 'Соль',
    amount: '~1 ч. л.',
    note: 'Текила-шоты',
  },
  {
    id: 'extras:ice',
    category: 'extras',
    label: 'Лёд',
    amount: '~23 кг',
    note: '12 пакетов по 2 кг: всё меню и шейкер для шотов',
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
