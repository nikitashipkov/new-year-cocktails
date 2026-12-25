const NAME_RU: Record<string, string> = {
  gin: 'джина',
  'dry gin': 'сухого джина',
  'old tom gin': 'джина Old Tom',
  'london dry gin': 'лондонского сухого джина',
  vodka: 'водки',
  'smirnoff vodka': 'водки Smirnoff',
  'vodka citron': 'цитрусовой водки Citron',
  'vanilla vodka': 'ванильной водки',
  'vodka vanilla': 'ванильной водки',
  tequila: 'текилы',
  'tequila 100% agave': 'текилы 100% из агавы',
  '100% agave tequila': 'текилы 100% из агавы',
  'white rum': 'белого рома',
  cointreau: 'апельсинового ликёра Cointreau',
  'grand marnier': 'апельсинового ликёра Grand Marnier',
  'triple sec': 'апельсинового ликёра трипл-сек',
  'apricot brandy': 'абрикосового бренди',
  calvados: 'кальвадоса',
  'coffee liqueur': 'кофейного ликёра',
  kahlúa: 'кофейного ликёра Kahlúa',
  kahlua: 'кофейного ликёра Kahlúa',
  'bitter campari': 'кампари',
  'dry vermouth': 'сухого вермута',
  'sweet red vermouth': 'красного сладкого вермута',
  'lillet blanc': 'аперитива Lillet Blanc',
  'green chartreuse': 'зелёного шартреза',
  fernet: 'фернет-бренди',
  absinthe: 'абсента',
  'crème de violette': 'ликёра из фиалки Crème de Violette',
  'maraschino luxardo': 'ликёра мараскино Luxardo',
  'crème de mûre': 'ежевичного ликёра Crème de Mûre',
  'creme de cassis': 'ликёра из чёрной смородины Crème de Cassis',
  'raspberry liqueur': 'малинового ликёра',
  'passion fruit liqueur': 'ликёра из маракуйи',
  'peach schnapps': 'персикового шнапса',
  'elderflower cordial': 'цветочно-бузинового кордиала',
  'cherry sangue morlacco': 'вишнёвого ликёра Sangue Morlacco',
  'dom bénédictine': 'ликёра Bénédictine DOM',
  'cognac or brandy': 'коньяка или бренди',
  champagne: 'шампанского',
  'champagne to serve on the side': 'шампанского (подавать отдельно)',
  'fresh lemon juice': 'свежевыжатого лимонного сока',
  'fresh squeezed lemon juice': 'свежевыжатого лимонного сока',
  'freshly squeezed lemon juice': 'свежевыжатого лимонного сока',
  'lemon juice': 'свежевыжатого лимонного сока',
  'fresh lime juice': 'свежевыжатого сока лайма',
  'freshly squeezed lime juice': 'свежевыжатого сока лайма',
  'fresh lime': 'сока лайма',
  'fresh orange juice': 'свежевыжатого апельсинового сока',
  'fresh pineapple juice': 'свежевыжатого ананасового сока',
  'cranberry juice': 'клюквенного сока',
  'tomato juice': 'томатного сока',
  'grapefruit juice': 'грейпфрутового сока',
  'ginger beer': 'имбирного эля',
  'pink grapefruit soda': 'розовой грейпфрутовой содовой',
  'soda water': 'содовой',
  'simple syrup': 'сахарного сиропа',
  'sugar syrup': 'сахарного сиропа',
  'grenadine syrup': 'сиропа гренадин',
  'raspberry syrup': 'малинового сиропа',
  'honey syrup': 'медового сиропа',
  'monin honey syrup': 'медового сиропа Monin',
  'agave nectar': 'нектара агавы',
  'passion fruit puree': 'пюре из маракуйи',
  'egg white': 'яичного белка',
  cream: 'сливок',
  'worcestershire sauce': 'вустерского соуса',
  'orange bitters': 'апельсинового биттера',
  'angostura bitters': 'биттера Angostura',
  'orange flower water': 'апельсиновой воды',
  'vanilla extract': 'ванильного экстракта',
  'italian basil leaves': 'листьев итальянского базилика',
  'mint leaves': 'листьев мяты',
  'vanilla sugar': 'ванильного сахара',
};

const SPECIAL_RU: Record<string, string> = {
  'a dash of angostura bitters': '1 дэш биттера Angostura',
  'a pinch of salt': 'щепотка соли',
  'few drops egg white (optional)': 'несколько капель яичного белка (по желанию)',
  'few drops of egg white': 'несколько капель яичного белка',
  'soda water': 'содовая — долить до краёв',
  'splash of soda water': 'плеск содовой',
  'tabasco, celery salt, pepper (up to taste)':
    'табаско, сельдерейная соль и перец (по вкусу)',
  'top up ginger beer': 'долить имбирным элем',
  'top up with sparkling wine': 'долить игристым вином',
  'top with cola': 'добавить колу сверху',
  '2 thin slices red chili pepper': '2 тонких ломтика красного перца чили',
  '5/6 mint leaves': '5–6 листьев мяты',
  '1 strong espresso': '1 порция крепкого эспрессо',
};

function normalizeKey(value: string): string {
  return value.normalize('NFC').replace(/\u00a0/g, ' ').replace(/\s+/g, ' ').trim().toLowerCase();
}

const SPECIAL_LOOKUP = Object.fromEntries(
  Object.entries(SPECIAL_RU).map(([key, value]) => [normalizeKey(key), value]),
);
const NAME_LOOKUP = Object.fromEntries(
  Object.entries(NAME_RU).map(([key, value]) => [normalizeKey(key), value]),
);

function formatUnit(quantity: string, unit: string, name: string): string {
  const unitKey = unit.toLowerCase().replace(/\s+/g, ' ').trim();
  const unitMap: Record<string, string> = {
    ml: 'ml',
    cl: 'cl',
    oz: 'oz',
    teaspoon: 'teaspoon',
    teaspoons: 'teaspoon',
    tablespoon: 'tablespoon',
    tablespoons: 'tablespoon',
    'bar spoon': 'bar spoon',
    'bar spoons': 'bar spoon',
    dash: 'dash',
    dashes: 'dash',
    drop: 'drop',
    drops: 'drop',
    pc: 'pc',
    pcs: 'pc',
  };
  const normalizedUnit = unitMap[unitKey] ?? unitKey.replace(/s$/, '');
  if (!normalizedUnit) return `${quantity} ${name}`;
  if (normalizedUnit === 'ml') return `${quantity} мл ${name}`;
  if (normalizedUnit === 'cl') {
    const numeric = Number(quantity.replace(',', '.'));
    return `${Number.isFinite(numeric) ? numeric * 10 : quantity} мл ${name}`;
  }
  if (normalizedUnit === 'oz') return `${quantity} унц. ${name}`;
  if (normalizedUnit === 'teaspoon') return `${quantity} ч. л. ${name}`;
  if (normalizedUnit === 'tablespoon') return `${quantity} ст. л. ${name}`;
  if (normalizedUnit === 'bar spoon') return `${quantity} барн. лож. ${name}`;
  if (normalizedUnit === 'dash') return `${quantity} дэш ${name}`;
  if (normalizedUnit === 'drop') {
    const numeric = Number(quantity.replace(',', '.'));
    const word = numeric === 1 ? 'капля' : numeric > 1 && numeric < 5 ? 'капли' : 'капель';
    return `${quantity} ${word} ${name}`;
  }
  if (normalizedUnit === 'pc') return `${quantity} шт. ${name}`;
  return `${quantity} ${unit} ${name}`;
}

/**
 * Переводит строку ингредиента IBA, сохраняя количество и единицы измерения.
 * Если строка не распознана, возвращает её без изменений — тест следит, чтобы
 * для всех 142 строк из каталога перевод существовал.
 */
export function translateIngredient(raw: string): string {
  const key = normalizeKey(raw);
  if (SPECIAL_LOOKUP[key]) return SPECIAL_LOOKUP[key];

  const match = raw
    .normalize('NFC')
    .replace(/\u00a0/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .match(
      /^(\d+(?:[.,/]\d+)?)\s*(ml|cl|oz|teaspoons?|tablespoons?|bar\s*spoons?|dash(?:es)?|drops?|pcs)?\s*(?:of\s+)?(.+)$/i,
    );
  if (!match) return raw;

  const [, quantity, unit = '', rawName] = match;
  const name = NAME_LOOKUP[normalizeKey(rawName)];
  if (!name) return raw;
  return formatUnit(quantity, unit, name);
}

export function isTargetSpiritIngredient(raw: string): boolean {
  return (
    /\b(vodka|gin|tequila)\b/i.test(raw) || /j(?:ä|a|ae)germeister/i.test(raw)
  );
}
