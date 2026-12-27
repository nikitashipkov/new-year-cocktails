import type { CustomSpirit } from '../types';

/**
 * Канонические алкогольные позиции для полного каталога IBA.
 * Правило срабатывает и на ингредиент рецепта, и на название своей бутылки,
 * добавленной пользователем. Это позволяет открывать неподходящие под
 * исходные четыре бутылки рецепты, когда появляется нужный алкоголь.
 */
export interface AlcoholRule {
  id: string;
  label: string;
  ingredients: RegExp[];
  namePattern: RegExp;
  nameExclude?: RegExp;
  excludeIngredient?: RegExp;
}

export const ALCOHOL_RULES: AlcoholRule[] = [
  {
    id: 'tequila',
    label: 'Текила',
    ingredients: [/\btequila\b/i],
    namePattern: /текил|tequila/,
  },
  {
    id: 'gin',
    label: 'Джин',
    ingredients: [/\bgin\b/i],
    namePattern: /джин|\bgin\b/,
  },
  {
    id: 'jager',
    label: 'Ягермейстер',
    ingredients: [/j(?:ä|a|ae)germeister/i],
    namePattern: /ягер|егер|j(?:ä|a|ae)germeister/,
  },
  {
    id: 'vodka',
    label: 'Водка',
    ingredients: [/\bvodka\b/i],
    namePattern: /водк|vodka/,
  },
  {
    id: 'rum',
    label: 'Ром',
    ingredients: [/\b(?:rum|rhum|ron)\b/i],
    namePattern: /(?:^|\s)ром(?:\s|$)|рум|\brum\b|\brhum\b|\bron\b/,
  },
  {
    id: 'cachaca',
    label: 'Кашаса / агуардьенте',
    ingredients: [/cacha[cç]a|aguardiente/i],
    namePattern: /кашас|агуард|cacha[cç]a|aguardiente/,
  },
  {
    id: 'whiskey',
    label: 'Виски',
    ingredients: [/whisk(?:e)?y/i],
    namePattern: /виски|whisk(?:e)?y|бурбон|bourbon|скотч|scotch|irish|ирланд|рай|rye/,
    nameExclude: /cream|крим|лик[её]р/,
  },
  {
    id: 'brandy',
    label: 'Бренди / коньяк',
    ingredients: [/\bcognac\b|\bbrandy\b/i],
    excludeIngredient: /(?:apricot|peach|cherry)\s+brandy/i,
    namePattern: /бренди|коньяк|brandy|cognac/,
    nameExclude: /фернет|fernet|абрикос|персик|вишн|apricot|peach|cherry/,
  },
  {
    id: 'calvados',
    label: 'Кальвадос',
    ingredients: [/\bcalvados\b/i],
    namePattern: /кальвадос|calvados/,
  },
  {
    id: 'apricot-liqueur',
    label: 'Абрикосовый бренди',
    ingredients: [/apricot brandy/i],
    namePattern: /абрикос.*бренди|apricot brandy/,
  },
  {
    id: 'cherry-liqueur',
    label: 'Вишнёвый ликёр',
    ingredients: [/cherry brandy|sangue morlacco/i],
    namePattern: /вишн.*лик[её]р|cherry (?:brandy|liqueur)|sangue morlacco/,
  },
  {
    id: 'blackberry-liqueur',
    label: 'Ежевичный ликёр',
    ingredients: [/cr[eè]me de m[uû]re|blackberry liqueur/i],
    namePattern:
      /ежевич.*лик[её]р|creme de m[uû]re|cr[eè]me de m[uû]re|blackberry liqueur/,
  },
  {
    id: 'cassis-liqueur',
    label: 'Чёрносмородиновый ликёр',
    ingredients: [/cr[eè]me de cassis|cassis liqueur/i],
    namePattern:
      /кассис|ч[её]рносмород.*лик[её]р|creme de cassis|cr[eè]me de cassis|cassis liqueur/,
  },
  {
    id: 'raspberry-liqueur',
    label: 'Малиновый ликёр',
    ingredients: [/raspberry liqueur|\bchambord\b/i],
    namePattern: /малин.*лик[её]р|raspberry liqueur|\bchambord\b/,
  },
  {
    id: 'passionfruit-liqueur',
    label: 'Ликёр маракуйи',
    ingredients: [/passion ?fruit liqueur|\bpassoa\b/i],
    namePattern:
      /маракуй.*лик[её]р|лик[её]р.*маракуй|passion ?fruit liqueur|\bpassoa\b/,
  },
  {
    id: 'violet-liqueur',
    label: 'Ликёр фиалки',
    ingredients: [/violet liqueur|parfait amour/i],
    namePattern: /фиалк.*лик[её]р|лик[её]р.*фиалк|violet liqueur|parfait amour/,
  },
  {
    id: 'peach-liqueur',
    label: 'Персиковый ликёр / бренди',
    ingredients: [/peach schnapps|peach brandy/i],
    namePattern: /персик.*(?:лик[её]р|бренди|шнапс)|peach (?:schnapps|brandy|liqueur)/,
  },
  {
    id: 'orange-liqueur',
    label: 'Апельсиновый ликёр',
    ingredients: [/cointreau|triple sec|curacao|grand marnier/i],
    namePattern:
      /трипл|cointreau|куантро|курасао|curacao|гранд.?марнье|grand marnier|апельсиновый лик[её]р|orange liqueur|трипл.?сек/,
  },
  {
    id: 'coffee-liqueur',
    label: 'Кофейный ликёр',
    ingredients: [/coffee liqueur|kahl[uú]a/i],
    namePattern: /кофейн.*лик[её]р|калуа|kahl[uú]a|coffee liqueur/,
  },
  {
    id: 'cacao-liqueur',
    label: 'Какао-ликёр',
    ingredients: [/cr[eè]me de cacao|creme de cacao/i],
    namePattern: /какао|creme de cacao|cr[eè]me de cacao/,
  },
  {
    id: 'mint-liqueur',
    label: 'Мятный ликёр',
    ingredients: [/cr[eè]me de menthe|creme de menthe/i],
    namePattern: /мятн.*лик[её]р|creme de menthe|cr[eè]me de menthe|mint liqueur/,
  },
  {
    id: 'maraschino',
    label: 'Мараскино',
    ingredients: [/maraschino/i],
    namePattern: /мараскин|maraschino/,
  },
  {
    id: 'sweet-vermouth',
    label: 'Красный сладкий вермут',
    ingredients: [/sweet (?:red )?vermouth|vermouth cinzano rosso/i],
    namePattern:
      /(?:красн|сладк).*вермут|вермут.*(?:россо|rosso)|sweet vermouth|red vermouth|^(?:вермут|vermouth)$/,
  },
  {
    id: 'dry-vermouth',
    label: 'Сухой вермут',
    ingredients: [/dry vermouth/i],
    namePattern:
      /(?:сух|бел).*вермут|dry vermouth|вермут.*(?:бьянко|блан|blanc)|^(?:вермут|vermouth)$/,
  },
  {
    id: 'campari',
    label: 'Кампари',
    ingredients: [/campari/i],
    namePattern: /кампари|campari/,
  },
  {
    id: 'aperol',
    label: 'Апероль',
    ingredients: [/aperol/i],
    namePattern: /апероль|aperol/,
  },
  {
    id: 'green-chartreuse',
    label: 'Зелёный шартрез',
    ingredients: [/green chartreuse/i],
    namePattern: /зел[её]н.*шартрез|green chartreuse|chartreuse verte|^(?:шартрез|chartreuse)$/,
  },
  {
    id: 'yellow-chartreuse',
    label: 'Жёлтый шартрез',
    ingredients: [/yellow chartreuse/i],
    namePattern: /ж[её]лт.*шартрез|yellow chartreuse|chartreuse jaune|^(?:шартрез|chartreuse)$/,
  },
  {
    id: 'absinthe',
    label: 'Абсент / Перно',
    ingredients: [/absinthe|pernod/i],
    namePattern: /абсент|перно|absinthe|pernod/,
  },
  {
    id: 'lillet',
    label: 'Lillet Blanc',
    ingredients: [/lillet/i],
    namePattern: /lillet|лилле/,
  },
  {
    id: 'falernum',
    label: 'Фалернум',
    ingredients: [/falernum/i],
    namePattern: /фалернум|falernum/,
  },
  {
    id: 'amaretto',
    label: 'Амаретто',
    ingredients: [/amaretto/i],
    namePattern: /амаретто|amaretto/,
  },
  {
    id: 'irish-cream',
    label: 'Айриш крим (Baileys)',
    ingredients: [/irish cream|baileys/i],
    namePattern: /айриш|бейли[сз]|baileys?|irish cream|ирландск.*лик[её]р/,
  },
  {
    id: 'sambuca',
    label: 'Самбука',
    ingredients: [/sambuca/i],
    namePattern: /самбук|sambuca/,
  },
  {
    id: 'sake',
    label: 'Саке',
    ingredients: [/\bsake\b/i],
    namePattern: /саке|\bsake\b/,
  },
  {
    id: 'beer',
    label: 'Пиво',
    ingredients: [/\b(?:beer|lager|ale)\b/i],
    namePattern: /пиво|пивн|лагер|beer|lager|\bale\b/,
    nameExclude: /ginger|имбир/,
    excludeIngredient: /ginger|имбир/i,
  },
  {
    id: 'frangelico',
    label: 'Франжелико',
    ingredients: [/frangelico/i],
    namePattern: /франжелико|frangelico/,
  },
  {
    id: 'drambuie',
    label: 'Драмбуи',
    ingredients: [/drambuie/i],
    namePattern: /драмбуи|drambuie/,
  },
  {
    id: 'benedictine',
    label: 'Бенедиктин',
    ingredients: [/b[eé]n[eé]dictine/i],
    namePattern: /бенедикт|b[eé]n[eé]dictine/,
  },
  {
    id: 'fernet',
    label: 'Фернет-бренди',
    ingredients: [/fernet/i],
    namePattern: /фернет|fernet/,
  },
  {
    id: 'cynar',
    label: 'Чинар',
    ingredients: [/cynar/i],
    namePattern: /чинар|cynar/,
  },
  {
    id: 'amaro-nonino',
    label: 'Амаро Нонино',
    ingredients: [/amaro nonino/i],
    namePattern: /амаро.*нонин|amaro nonino/,
  },
  {
    id: 'pisco',
    label: 'Писко',
    ingredients: [/pisco/i],
    namePattern: /писко|pisco/,
  },
  {
    id: 'mezcal',
    label: 'Мескаль',
    ingredients: [/mezcal/i],
    namePattern: /мескаль|mezcal/,
  },
  {
    id: 'grappa',
    label: 'Граппа',
    ingredients: [/grappa/i],
    namePattern: /грапп|grappa/,
  },
  {
    id: 'sherry',
    label: 'Херес',
    ingredients: [/sherry|amontillado|palo cortado/i],
    namePattern: /херес|sherry|амонтильядо|amontillado|пало кортадо|palo cortado/,
  },
  {
    id: 'port',
    label: 'Портвейн',
    ingredients: [/port wine|tawny port/i],
    namePattern: /портвейн|port wine|porto|t[aá]wny/,
  },
  {
    id: 'sparkling',
    label: 'Шампанское / игристое',
    ingredients: [/champagne|prosecco|sparkling wine|brut/i],
    namePattern: /шампан|игрист|просекко|брют|champagne|prosecco|sparkling|cava/,
  },
  {
    id: 'white-wine',
    label: 'Белое вино',
    ingredients: [/dry white wine|white wine/i],
    namePattern: /бел.*вино|white wine|совиньон|шардоне|рислинг/,
  },
  {
    id: 'red-wine',
    label: 'Красное вино',
    ingredients: [/red wine/i],
    namePattern: /красн.*вино|red wine|шираз|мальбек|merlot|каберне/,
  },
  {
    id: 'bitters',
    label: 'Биттер',
    ingredients: [/angostura|aromatic bitters|peychaud|orange bitters|\bbitters\b/i],
    namePattern: /биттер|ангостур|пешо|angostura|peychaud|bitters/,
  },
  {
    id: 'allspice-dram',
    label: 'Allspice Dram',
    ingredients: [/allspice|saint elizabeth/i],
    namePattern: /allspice|олспайс|сент.?елизабет|saint elizabeth/,
  },
];

const OPTIONAL_INGREDIENT = /\boptional\b|по желанию/i;

export function getRequiredAlcoholKeys(ingredients: string[]): string[] {
  const required: string[] = [];
  for (const raw of ingredients) {
    if (OPTIONAL_INGREDIENT.test(raw)) continue;
    for (const rule of ALCOHOL_RULES) {
      if (rule.excludeIngredient?.test(raw)) continue;
      if (rule.ingredients.some((pattern) => pattern.test(raw))) {
        required.push(rule.id);
      }
    }
  }
  return [...new Set(required)];
}

function normalizeName(name: string): string {
  return name
    .normalize('NFC')
    .toLocaleLowerCase('ru-RU')
    .replace(/ё/g, 'е')
    .replace(/[–—]/g, '-')
    .replace(/\s+/g, ' ')
    .trim();
}

export function getCustomSpiritAlcoholKeys(name: string): string[] {
  const normalized = normalizeName(name);
  const keys: string[] = [];
  for (const rule of ALCOHOL_RULES) {
    if (rule.nameExclude?.test(normalized)) continue;
    if (rule.namePattern.test(normalized)) keys.push(rule.id);
  }
  return keys;
}

export function getCoveredAlcoholKeys(customSpirits: CustomSpirit[]): Set<string> {
  const covered = new Set<string>();
  for (const spirit of customSpirits) {
    if (spirit.bottles <= 0) continue;
    for (const key of getCustomSpiritAlcoholKeys(spirit.name)) covered.add(key);
  }
  return covered;
}

/** Ключи алкоголя для списка покупок вроде «Кофейный ликёр» или «Самбука». */
export function getAlcoholKeysFromLabels(labels: string[]): string[] {
  const keys = new Set<string>();
  for (const label of labels) {
    for (const key of getCustomSpiritAlcoholKeys(label)) keys.add(key);
  }
  return [...keys];
}

export function ruleLabel(key: string): string {
  return ALCOHOL_RULES.find((rule) => rule.id === key)?.label ?? key;
}
