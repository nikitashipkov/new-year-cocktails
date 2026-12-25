#!/usr/bin/env node
/**
 * Fetches the official IBA cocktail catalogue and keeps only recipes whose
 * ingredient list mentions one of the four bottles from the party inventory:
 * tequila, gin, Jägermeister or vodka.
 *
 * Usage: npm run extract:iba
 * Output: src/data/iba-recipes.json
 */
import { execFile } from 'node:child_process';
import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileAsync = promisify(execFile);

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ORIGIN = 'https://iba-world.com';
const LISTING_PATH = '/cocktails/all-cocktails/';
const OUTPUT = resolve(ROOT, 'src/data/iba-recipes.json');
const ALL_OUTPUT = resolve(ROOT, 'src/data/iba-all-recipes.json');
const USER_AGENT =
  'NewYearCocktailsRecipeIndex/1.0 (personal New Year party guide; recipe source: iba-world.com)';

const SPIRITS = [
  { id: 'tequila', label: 'Текила', pattern: /\btequila\b/i },
  { id: 'gin', label: 'Джин', pattern: /\bgin\b/i },
  { id: 'jager', label: 'Ягермейстер', pattern: /j(?:ä|a|ae)germeister/i },
  { id: 'vodka', label: 'Водка', pattern: /\bvodka\b/i },
];

const NAMED_ENTITIES = {
  amp: '&',
  apos: "'",
  bsol: '\\',
  gt: '>',
  hellip: '…',
  ldquo: '“',
  lsquo: '‘',
  lt: '<',
  mdash: '—',
  nbsp: ' ',
  ndash: '–',
  quot: '"',
  rdquo: '”',
  rsquo: '’',
  sol: '/',
};

function decodeEntities(value) {
  return value
    .replace(/&#x([0-9a-f]+);/gi, (_, hex) => String.fromCodePoint(Number.parseInt(hex, 16)))
    .replace(/&#(\d+);/g, (_, dec) => String.fromCodePoint(Number.parseInt(dec, 10)))
    .replace(/&([a-z]+);/gi, (match, name) => NAMED_ENTITIES[name.toLowerCase()] ?? match);
}

function cleanText(value) {
  return decodeEntities(value)
    .replace(/\u00a0/g, ' ')
    .replace(/[ \t]+/g, ' ')
    .replace(/\s*\n\s*/g, '\n')
    .trim();
}

function stripTags(value) {
  return value.replace(/<br\s*\/?>/gi, '\n').replace(/<[^>]+>/g, '');
}

async function fetchText(url, attempts = 4) {
  let lastError;
  for (let attempt = 1; attempt <= attempts; attempt += 1) {
    try {
      const { stdout } = await execFileAsync(
        process.platform === 'win32' ? 'curl.exe' : 'curl',
        [
          '-L',
          '--http1.1',
          '--compressed',
          '--max-time',
          '30',
          '-sS',
          '-A',
          USER_AGENT,
          url,
        ],
        { encoding: 'utf8', maxBuffer: 20 * 1024 * 1024, windowsHide: true },
      );
      return stdout;
    } catch (error) {
      lastError = error;
      if (attempt < attempts) {
        await new Promise((resolveDelay) => setTimeout(resolveDelay, 450 * 2 ** (attempt - 1)));
      }
    }
  }
  throw lastError;
}

function extractListingCards(html) {
  const cards = [];
  const cardPattern =
    /<div class="cocktail cocktail-\d+">\s*<a href="(https:\/\/iba-world\.com\/iba-cocktail\/[^"#?]+)"[^>]*>([\s\S]*?)<\/a>\s*<\/div>/gi;
  for (const match of html.matchAll(cardPattern)) {
    const [, url, body] = match;
    const image = body.match(/<img[^>]+src="([^"]+)"/i)?.[1] ?? null;
    const name = body.match(/<h2[^>]*>([\s\S]*?)<\/h2>/i)?.[1];
    const category = body.match(/cocktail-category[^>]*>[\s\S]*?<\/i>([\s\S]*?)<\/div>/i)?.[1];
    if (!name || !category) continue;
    cards.push({
      url: decodeEntities(url),
      name: cleanText(stripTags(name)),
      category: cleanText(stripTags(category)),
      image: image ? decodeEntities(image) : null,
    });
  }
  return cards;
}

async function collectListing() {
  const byUrl = new Map();
  for (let page = 1; page <= 20; page += 1) {
    const url = page === 1 ? `${ORIGIN}${LISTING_PATH}` : `${ORIGIN}${LISTING_PATH}page/${page}/`;
    const html = await fetchText(url);
    const cards = extractListingCards(html);
    let added = 0;
    for (const card of cards) {
      if (!byUrl.has(card.url)) {
        byUrl.set(card.url, card);
        added += 1;
      }
    }
    console.log(`Листинг ${page}: карточек ${cards.length}, новых ${added}`);
    if (cards.length === 0 || added === 0) break;
  }
  return [...byUrl.values()];
}

function getNamedSection(html, sectionName) {
  const pattern = new RegExp(
    `<h4[^>]*>\\s*${sectionName}\\s*<\\/h4>([\\s\\S]*?)(?=<h4|$)`,
    'i',
  );
  const region = html.match(pattern)?.[1];
  if (!region) return '';
  return region.match(/<div class="elementor-shortcode">([\s\S]*?)<\/div>/i)?.[1] ?? region;
}

function extractParagraphs(html) {
  const paragraphs = [...html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)].map((match) =>
    cleanText(stripTags(match[1])),
  );
  const cleaned = paragraphs.filter(Boolean);
  if (cleaned.length > 0) return cleaned;
  const fallback = cleanText(stripTags(html));
  return fallback ? [fallback] : [];
}

function extractIngredients(html) {
  const listItems = [...html.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)]
    .map((match) => cleanText(stripTags(match[1])))
    .filter(Boolean);
  if (listItems.length > 0) return listItems;
  return extractParagraphs(html);
}

function parseRecipe(html, card) {
  const withoutNoise = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<(script|style|noscript)[^>]*>[\s\S]*?<\/\1>/gi, '');
  const heading = withoutNoise.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1];
  const ingredients = extractIngredients(getNamedSection(withoutNoise, 'Ingredients'));
  const method = extractParagraphs(getNamedSection(withoutNoise, 'Method'));
  const garnishRaw = extractParagraphs(getNamedSection(withoutNoise, 'Garnish'));
  const garnish = garnishRaw.filter((line) => !/^n\/?a\.?$/i.test(line));
  const ogImage = withoutNoise.match(/<meta property="og:image" content="([^"]+)"/i)?.[1];
  const slug = new URL(card.url).pathname.split('/').filter(Boolean).at(-1);

  const matchedSpirits = SPIRITS.filter((spirit) =>
    ingredients.some((ingredient) => spirit.pattern.test(ingredient)),
  ).map((spirit) => spirit.id);

  return {
    id: slug,
    name: cleanText(stripTags(heading ?? card.name)),
    category: card.category,
    image: ogImage ? decodeEntities(ogImage) : card.image,
    sourceUrl: card.url,
    ingredients,
    method,
    garnish,
    matchedSpirits,
  };
}

async function mapLimit(items, limit, mapper) {
  const results = new Array(items.length);
  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      const index = cursor;
      cursor += 1;
      results[index] = await mapper(items[index], index);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, () => worker()));
  return results;
}

async function main() {
  console.log('Загружаю каталог IBA…');
  const cards = await collectListing();
  if (cards.length === 0) throw new Error('Не удалось найти ни одного коктейля в листинге IBA.');

  let processed = 0;
  const parsed = await mapLimit(cards, 5, async (card) => {
    const html = await fetchText(card.url);
    processed += 1;
    if (processed % 20 === 0 || processed === cards.length) {
      console.log(`Рецепты: ${processed}/${cards.length}`);
    }
    return parseRecipe(html, card);
  });

  const invalid = parsed.filter(
    (recipe) => recipe.ingredients.length === 0 || recipe.method.length === 0,
  );
  if (invalid.length > 0) {
    console.warn(
      `Пропущено без ингредиентов/метода: ${invalid.map((recipe) => recipe.id).join(', ')}`,
    );
  }
  const matching = parsed
    .filter(
      (recipe) =>
        recipe.matchedSpirits.length > 0 &&
        recipe.ingredients.length > 0 &&
        recipe.method.length > 0,
    )
    .map(({ matchedSpirits, ...recipe }) => ({ ...recipe, matchedSpirits }))
    .sort((a, b) => a.name.localeCompare(b.name, 'en'));
  const allRecipes = parsed
    .filter((recipe) => recipe.ingredients.length > 0 && recipe.method.length > 0)
    .sort((a, b) => a.name.localeCompare(b.name, 'en'));

  const payload = {
    source: 'https://iba-world.com/cocktails/all-cocktails/',
    sourceName: 'International Bartenders Association (IBA)',
    extractedAt: new Date().toISOString().slice(0, 10),
    filter: SPIRITS.map(({ id, label }) => ({ id, label })),
    totalOnSite: parsed.length,
    matchedCount: matching.length,
    recipes: matching,
  };

  await mkdir(dirname(OUTPUT), { recursive: true });
  await writeFile(OUTPUT, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  await writeFile(
    ALL_OUTPUT,
    `${JSON.stringify(
      {
        ...payload,
        matchedCount: matching.length,
        recipes: allRecipes,
      },
      null,
      2,
    )}\n`,
    'utf8',
  );
  console.log(`Готово: ${matching.length} из ${parsed.length} рецептов → ${OUTPUT}`);
  console.log(`Полный каталог: ${allRecipes.length} рецептов → ${ALL_OUTPUT}`);
  const counts = Object.fromEntries(
    SPIRITS.map((spirit) => [
      spirit.id,
      matching.filter((recipe) => recipe.matchedSpirits.includes(spirit.id)).length,
    ]),
  );
  console.log('Совпадения:', counts);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
