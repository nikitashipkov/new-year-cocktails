#!/usr/bin/env node
/**
 * Интеграционная проверка общей синхронизации на реальном Supabase:
 * два независимых браузерных контекста, обязательное имя перед лайком,
 * подпись лайков и Realtime → второй браузер, перезагрузка и удаление лайка.
 *
 * Требует запущенный preview: `npm run preview -- --port 4174 --bypass-lock`.
 */
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const BASE_URL = process.env.PREVIEW_URL ?? 'http://127.0.0.1:4174/';
const CHROME =
  process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

await mkdir('qa', { recursive: true });

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});

const contextA = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'ru-RU' });
const contextB = await browser.newContext({ viewport: { width: 1440, height: 1000 }, locale: 'ru-RU' });
const pageA = await contextA.newPage();
const pageB = await contextB.newPage();
const errors = [];
for (const [name, page] of [
  ['A', pageA],
  ['B', pageB],
]) {
  page.on('pageerror', (error) => errors.push(`${name} pageerror: ${error}`));
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(`${name} console: ${message.text()}`);
  });
}

async function waitOnline(page, timeout = 20_000) {
  await page.locator('.cloud-pill--online').waitFor({ state: 'visible', timeout });
}

async function waitCount(page, label, count, timeout = 12_000) {
  await page.waitForFunction(
    ({ targetLabel, expected }) => {
      const button = [...document.querySelectorAll('button.like-button')].find(
        (element) => element.getAttribute('aria-label') === targetLabel,
      );
      if (!button) return false;
      const value = button.querySelector('.like-button__count')?.textContent ?? null;
      return expected === 0 ? value === null : value === String(expected);
    },
    { targetLabel: label, expected: count },
    { timeout },
  );
}

async function waitGuestCount(page, count, timeout = 12_000) {
  await page.waitForFunction(
    (expected) => document.getElementById('guests-input')?.value === String(expected),
    count,
    { timeout },
  );
}

async function waitToolChecked(page, title, checked, timeout = 12_000) {
  await page.waitForFunction(
    ({ cardTitle, expected }) => {
      const card = [...document.querySelectorAll('.tool-card')].find((element) =>
        [...element.querySelectorAll('.tool-card__head b')].some(
          (title) => title.textContent?.trim() === cardTitle,
        ),
      );
      const input = card?.querySelector('input[type="checkbox"]');
      return Boolean(input?.checked) === expected;
    },
    { cardTitle: title, expected: checked },
    { timeout },
  );
}

function shakerCard(page) {
  return page.locator('.tool-card').filter({
    has: page.locator('.tool-card__head b', { hasText: /^Шейкер$/ }),
  });
}

async function waitCalculatorText(page, text, timeout = 12_000) {
  await page.waitForFunction(
    (expected) => document.getElementById('calculator')?.textContent?.includes(expected),
    text,
    { timeout },
  );
}

async function waitForButton(page, label, timeout = 12_000) {
  await page.waitForFunction(
    (targetLabel) =>
      [...document.querySelectorAll('button.like-button')].some(
        (element) => element.getAttribute('aria-label') === targetLabel,
      ),
    label,
    { timeout },
  );
}

async function like(page, label) {
  const button = page.getByRole('button', { name: label, exact: true });
  await button.scrollIntoViewIfNeeded();
  await button.click();
}

async function likeWithRequiredName(page, label, name) {
  await like(page, label);
  const dialog = page.getByRole('dialog', { name: 'Как вас зовут?' });
  await dialog.waitFor({ state: 'visible' });
  await dialog.getByLabel('Ваше имя').fill(name);
  await dialog.getByRole('button', { name: 'Сохранить имя и лайкнуть' }).click();
  await page.getByRole('button', { name: `Профиль: ${name}. Изменить имя` }).waitFor({
    state: 'visible',
  });
}

async function waitRecipeLiker(page, title, name, present = true, timeout = 12_000) {
  await page.waitForFunction(
    ({ targetTitle, targetName, expected }) =>
      [...document.querySelectorAll('.recipe-card')].some((card) => {
        if (card.querySelector('h3')?.textContent !== targetTitle) return false;
        const hasName = card.querySelector('.liker-names')?.textContent?.includes(targetName);
        return Boolean(hasName) === expected;
      }),
    { targetTitle: title, targetName: name, expected: present },
    { timeout },
  );
}

async function waitSpiritLiker(page, title, name, present = true, timeout = 12_000) {
  await page.waitForFunction(
    ({ targetTitle, targetName, expected }) =>
      [...document.querySelectorAll('.spirit-card')].some((card) => {
        if (card.querySelector('h3')?.textContent !== targetTitle) return false;
        const hasName = card.querySelector('.liker-names')?.textContent?.includes(targetName);
        return Boolean(hasName) === expected;
      }),
    { targetTitle: title, targetName: name, expected: present },
    { timeout },
  );
}

const MARGARITA_ADD = 'Поставить лайк коктейлю «Маргарита»';
const MARGARITA_REMOVE = 'Убрать лайк с коктейля «Маргарита»';
const TEQUILA_ADD = 'Поставить лайк напитку Текила';
const TEQUILA_REMOVE = 'Убрать лайк с напитка Текила';

const steps = [];
const mark = (step) => {
  steps.push(step);
  console.log(`✓ ${step}`);
};

try {
  await Promise.all([
    pageA.goto(BASE_URL, { waitUntil: 'domcontentloaded' }),
    pageB.goto(BASE_URL, { waitUntil: 'domcontentloaded' }),
  ]);
  await Promise.all([waitOnline(pageA), waitOnline(pageB)]);
  mark('Оба браузера подключились к общим лайкам');

  // 1. Без имени лайк не ставится: A вводит имя и сразу лайкает Маргариту.
  await like(pageA, MARGARITA_ADD);
  await pageA.getByRole('dialog', { name: 'Как вас зовут?' }).waitFor({ state: 'visible' });
  await pageA.getByLabel('Ваше имя').fill('Тест-Аня');
  await pageA.getByRole('button', { name: 'Сохранить имя и лайкнуть' }).click();
  await waitCount(pageA, MARGARITA_REMOVE, 1);
  const startedAt = Date.now();
  await waitCount(pageB, MARGARITA_ADD, 1);
  await waitRecipeLiker(pageB, 'Маргарита', 'Тест-Аня');
  mark(`Realtime: подписанный лайк дошёл до второго браузера за ${Date.now() - startedAt} мс`);

  // 2. Имя и подпись лайка сохраняются после перезагрузки без задвоения счётчика.
  await waitOnline(pageA);
  await waitCount(pageA, MARGARITA_REMOVE, 1);
  await pageA.waitForTimeout(900);
  await waitCount(pageB, MARGARITA_ADD, 1);
  mark('Подпись лайка сохранена, счётчик остался 1');

  // 3. B тоже вводит имя перед лайком → у обоих счётчик 2 и оба имени.
  await likeWithRequiredName(pageB, MARGARITA_ADD, 'Тест-Боря');
  await waitOnline(pageB);
  await waitCount(pageB, MARGARITA_REMOVE, 2);
  const secondAt = Date.now();
  await waitCount(pageA, MARGARITA_REMOVE, 2);
  await waitRecipeLiker(pageA, 'Маргарита', 'Тест-Боря');
  await waitRecipeLiker(pageB, 'Маргарита', 'Тест-Аня');
  mark(`Второй лайк синхронизировался за ${Date.now() - secondAt} мс`);

  // 4. Перезагрузка A: имя, лайк и общий счётчик восстанавливаются из облака.
  await pageA.reload({ waitUntil: 'domcontentloaded' });
  await waitOnline(pageA);
  await pageA.getByRole('button', { name: 'Профиль: Тест-Аня. Изменить имя' }).waitFor();
  await waitCount(pageA, MARGARITA_REMOVE, 2);
  await waitRecipeLiker(pageA, 'Маргарита', 'Тест-Аня');
  mark('После перезагрузки профиль и общий счётчик восстановлены');

  // 5. A убирает лайк → у B остаётся 1.
  await like(pageA, MARGARITA_REMOVE);
  await waitCount(pageA, MARGARITA_ADD, 1);
  await waitCount(pageB, MARGARITA_REMOVE, 1);
  await waitRecipeLiker(pageB, 'Маргарита', 'Тест-Аня', false);
  await waitRecipeLiker(pageB, 'Маргарита', 'Тест-Боря');
  mark('Удаление лайка синхронизировалось: у второго браузера остался 1 голос');

  // 6. B убирает лайк → счётчик исчезает у обоих.
  await like(pageB, MARGARITA_REMOVE);
  await waitCount(pageB, MARGARITA_ADD, 0);
  await waitCount(pageA, MARGARITA_ADD, 0);
  mark('После удаления обоих лайков счётчик обнулился в обоих браузерах');

  // 7. Напиток с полки: A лайкает текилу, B видит 1, A убирает — 0.
  await like(pageA, TEQUILA_ADD);
  await waitCount(pageA, TEQUILA_REMOVE, 1);
  await waitCount(pageB, TEQUILA_ADD, 1);
  await waitSpiritLiker(pageB, 'Текила', 'Тест-Аня');
  await like(pageA, TEQUILA_REMOVE);
  await waitCount(pageA, TEQUILA_ADD, 0);
  await waitCount(pageB, TEQUILA_ADD, 0);
  await waitSpiritLiker(pageB, 'Текила', 'Тест-Аня', false);
  mark('Лайки на напиток с полки тоже синхронизируются в обе стороны');

  // 8. Общий план вечеринки: гости, калькуляторы и лёд.
  await pageA.getByRole('button', { name: 'Увеличить: Гостей' }).click();
  await waitGuestCount(pageA, 7);
  const planStartedAt = Date.now();
  await waitGuestCount(pageB, 7);
  await waitCalculatorText(pageB, '543 мл');
  mark(`Расчёт гостей синхронизировался за ${Date.now() - planStartedAt} мс`);

  // 9. Своя бутылка на полке и в расчётах у обоих браузеров.
  await pageA.getByRole('button', { name: 'Добавить ещё алкоголь' }).click();
  await pageA.getByLabel('Название').fill('Тестовый ром');
  await pageA.getByRole('button', { name: 'Добавить на полку' }).click();
  await pageA
    .getByRole('button', { name: 'Поставить лайк напитку Тестовый ром', exact: true })
    .waitFor({ state: 'visible' });
  await pageB
    .getByRole('button', { name: 'Поставить лайк напитку Тестовый ром', exact: true })
    .waitFor({ state: 'visible', timeout: 12_000 });
  await pageB
    .getByRole('button', { name: 'Открыть рецепт «Дайкири»', exact: true })
    .waitFor({ state: 'visible', timeout: 12_000 });
  await waitCalculatorText(pageB, '643 мл');
  await waitCalculatorText(pageB, '8,1 кг');
  mark('Своя бутылка появилась на полке и в расчётах второго браузера');

  // 10. Лайк на добавленный напиток тоже общий.
  await like(pageB, 'Поставить лайк напитку Тестовый ром');
  await waitCount(pageB, 'Убрать лайк с напитка Тестовый ром', 1);
  await waitCount(pageA, 'Поставить лайк напитку Тестовый ром', 1);
  mark('Лайк на добавленный алкоголь синхронизируется');

  // 11. Чек-лист приборов общий.
  await shakerCard(pageA).click();
  await waitToolChecked(pageA, 'Шейкер', true);
  await waitToolChecked(pageB, 'Шейкер', true);
  mark('Отметка прибора «Шейкер» появилась во втором браузере');

  // Убираем тестовые данные из общего плана.
  await like(pageB, 'Убрать лайк с напитка Тестовый ром');
  await waitCount(pageB, 'Поставить лайк напитку Тестовый ром', 0);
  await waitCount(pageA, 'Поставить лайк напитку Тестовый ром', 0);
  await pageA.getByText('Уточнить бутылки, объём и крепость').click();
  await pageA.getByRole('button', { name: 'Убрать Тестовый ром с полки' }).click();
  await pageB.waitForFunction(
    () =>
      ![...document.querySelectorAll('button.like-button')].some((button) =>
        button.getAttribute('aria-label')?.includes('Тестовый ром'),
      ),
    null,
    { timeout: 12_000 },
  );
  await pageB
    .getByRole('button', { name: 'Открыть рецепт «Дайкири»', exact: true })
    .waitFor({ state: 'detached', timeout: 12_000 });
  await pageA.getByRole('button', { name: 'Уменьшить: Гостей' }).click();
  await waitGuestCount(pageB, 6);
  await waitCalculatorText(pageB, '633 мл');
  await shakerCard(pageA).click();
  await waitToolChecked(pageB, 'Шейкер', false);
  await waitOnline(pageA);
  await pageA.waitForTimeout(800);
  mark('Тестовые изменения плана убраны, значения вернулись к исходным');

  await pageA.screenshot({ path: 'qa/sync-browser-a.png' });
  await pageB.screenshot({ path: 'qa/sync-browser-b.png' });

  if (errors.length > 0) {
    throw new Error(`Ошибки в браузере:\n${errors.join('\n')}`);
  }
  console.log(JSON.stringify({ ok: true, steps }, null, 2));
} finally {
  await contextA.close();
  await contextB.close();
  await browser.close();
}
