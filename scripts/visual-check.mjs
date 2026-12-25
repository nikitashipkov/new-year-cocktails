#!/usr/bin/env node
/**
 * Локальная визуальная проверка собранного сайта в установленном Chrome.
 * Требует запущенный `npm run preview -- --port 4174 --bypass-lock`.
 */
import { mkdir } from 'node:fs/promises';
import { chromium } from 'playwright-core';

const BASE_URL = process.env.PREVIEW_URL ?? 'http://127.0.0.1:4174/';
const OUTPUT_DIR = 'qa';
const CHROME =
  process.env.CHROME_PATH ?? 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe';

await mkdir(OUTPUT_DIR, { recursive: true });

const browser = await chromium.launch({
  executablePath: CHROME,
  headless: true,
  args: ['--no-sandbox', '--disable-dev-shm-usage', '--hide-scrollbars'],
});

const report = { desktop: {}, mobile: {} };

async function scrollTo(page, selector, offset = 88) {
  await page.evaluate(
    ({ selector: target, offset: margin }) => {
      const element = document.querySelector(target);
      if (!element) return;
      const top = element.getBoundingClientRect().top + window.scrollY - margin;
      window.scrollTo({ top: Math.max(0, top), behavior: 'instant' });
    },
    { selector, offset },
  );
  await page.waitForTimeout(380);
}

async function loadAllImages(page) {
  await page.evaluate(async () => {
    const cards = [...document.querySelectorAll('.recipe-card')];
    for (const card of cards) {
      card.scrollIntoView({ block: 'center', behavior: 'instant' });
      await new Promise((resolve) => setTimeout(resolve, 45));
    }
  });
  await page.waitForLoadState('networkidle', { timeout: 25_000 }).catch(() => {});
  await page.evaluate(async () => {
    await Promise.all(
      [...document.images].map((image) => {
        if (image.complete) return Promise.resolve();
        return new Promise((resolve) => {
          image.addEventListener('load', resolve, { once: true });
          image.addEventListener('error', resolve, { once: true });
          setTimeout(resolve, 10_000);
        });
      }),
    );
  });
  await page.waitForTimeout(450);
}

async function collectMetrics(page) {
  return page.evaluate(() => {
    const images = [...document.images];
    return {
      title: document.title,
      viewport: [window.innerWidth, window.innerHeight],
      bodyWidth: document.documentElement.scrollWidth,
      horizontalOverflow: document.documentElement.scrollWidth > window.innerWidth + 1,
      recipes: document.querySelectorAll('.recipe-card').length,
      spirits: document.querySelectorAll('.spirit-card').length,
      images: images.length,
      imagesOk: images.filter((image) => image.complete && image.naturalWidth > 0).length,
      imagesFailed: images
        .filter((image) => !image.complete || image.naturalWidth === 0)
        .map((image) => image.src),
      h1: document.querySelector('h1')?.textContent?.replace(/\s+/g, ' ').trim(),
      sections: [...document.querySelectorAll('section[id]')].map((section) => section.id),
    };
  });
}

async function runDesktop() {
  const context = await browser.newContext({
    viewport: { width: 1440, height: 1000 },
    deviceScaleFactor: 1,
    locale: 'ru-RU',
  });
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  const failedRequests = [];
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => pageErrors.push(String(error)));
  page.on('requestfailed', (request) =>
    failedRequests.push(`${request.failure()?.errorText ?? 'failed'} ${request.url()}`),
  );

  await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.recipe-card');
  await page.locator('.cloud-pill--online').waitFor({ state: 'visible', timeout: 20_000 });
  await loadAllImages(page);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUTPUT_DIR}/desktop-hero.png` });

  await scrollTo(page, '#shelf');
  await page.screenshot({ path: `${OUTPUT_DIR}/desktop-shelf.png` });
  await scrollTo(page, '#catalog');
  await page.screenshot({ path: `${OUTPUT_DIR}/desktop-catalog.png` });
  await page.evaluate(() => window.scrollBy({ top: 720, behavior: 'instant' }));
  await page.waitForTimeout(350);
  await page.screenshot({ path: `${OUTPUT_DIR}/desktop-catalog-cards.png` });
  await scrollTo(page, '#calculator');
  await page.screenshot({ path: `${OUTPUT_DIR}/desktop-calculator.png` });
  await scrollTo(page, '.alcohol-card', 98);
  await page.screenshot({ path: `${OUTPUT_DIR}/desktop-calculator-cards.png` });
  await scrollTo(page, '#tools');
  await page.screenshot({ path: `${OUTPUT_DIR}/desktop-tools.png` });

  await scrollTo(page, '#catalog');
  await page.getByRole('button', { name: 'Открыть рецепт «Чёрный русский»' }).click();
  await page.getByRole('dialog', { name: 'Чёрный русский' }).waitFor();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUTPUT_DIR}/desktop-recipe-modal.png` });
  await page.getByRole('button', { name: 'Закрыть рецепт' }).click();
  await page.waitForTimeout(200);

  await page.getByRole('button', { name: 'Ввести имя, это необязательно' }).click();
  await page.getByLabel('Ваше имя').fill('Аня');
  await page.waitForTimeout(450);
  await page.screenshot({ path: `${OUTPUT_DIR}/desktop-profile-modal.png` });
  await page.getByRole('button', { name: 'Сохранить имя' }).click();
  await page.waitForTimeout(250);
  await scrollTo(page, '#catalog');
  await page.getByRole('button', { name: 'Поставить лайк коктейлю «Чёрный русский»' }).click();
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUTPUT_DIR}/desktop-catalog-liked.png` });
  await page.waitForTimeout(500);
  await page
    .getByRole('button', { name: 'Убрать лайк с коктейля «Чёрный русский»', exact: true })
    .click();
  await page.locator('.cloud-pill--online').waitFor({ state: 'visible', timeout: 15_000 });
  await page.waitForTimeout(700);

  report.desktop = {
    ...(await collectMetrics(page)),
    consoleErrors,
    pageErrors,
    failedRequests,
  };
  await context.close();
}

async function runMobile() {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    isMobile: true,
    hasTouch: true,
    locale: 'ru-RU',
  });
  const page = await context.newPage();
  const consoleErrors = [];
  const pageErrors = [];
  page.on('console', (message) => {
    if (message.type() === 'error') consoleErrors.push(message.text());
  });
  page.on('pageerror', (error) => pageErrors.push(String(error)));

  await page.goto(BASE_URL, { waitUntil: 'domcontentloaded' });
  await page.waitForSelector('.recipe-card');
  await page.locator('.cloud-pill--online').waitFor({ state: 'visible', timeout: 20_000 });
  await loadAllImages(page);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await page.waitForTimeout(400);
  await page.screenshot({ path: `${OUTPUT_DIR}/mobile-hero.png` });
  await page.evaluate(() => window.scrollBy({ top: 680, behavior: 'instant' }));
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUTPUT_DIR}/mobile-hero-art.png` });

  await scrollTo(page, '#shelf');
  await page.screenshot({ path: `${OUTPUT_DIR}/mobile-shelf.png` });
  await scrollTo(page, '.spirit-card--vodka');
  await page.screenshot({ path: `${OUTPUT_DIR}/mobile-shelf-vodka.png` });
  await scrollTo(page, '#catalog');
  await page.screenshot({ path: `${OUTPUT_DIR}/mobile-catalog.png` });
  await page.evaluate(() => window.scrollBy({ top: 760, behavior: 'instant' }));
  await page.waitForTimeout(350);
  await page.screenshot({ path: `${OUTPUT_DIR}/mobile-catalog-cards.png` });
  await scrollTo(page, '#calculator');
  await page.screenshot({ path: `${OUTPUT_DIR}/mobile-calculator.png` });
  await scrollTo(page, '.ice-card');
  await page.screenshot({ path: `${OUTPUT_DIR}/mobile-ice.png` });
  await scrollTo(page, '#tools');
  await page.screenshot({ path: `${OUTPUT_DIR}/mobile-tools.png` });
  await page.evaluate(() => window.scrollBy({ top: 700, behavior: 'instant' }));
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUTPUT_DIR}/mobile-tools-cards.png` });

  await scrollTo(page, '#catalog');
  await page.getByRole('button', { name: 'Открыть рецепт «Московский мул»' }).click();
  await page.getByRole('dialog', { name: 'Московский мул' }).waitFor();
  await page.waitForTimeout(450);
  await page.screenshot({ path: `${OUTPUT_DIR}/mobile-recipe-modal.png` });
  await page.evaluate(() => {
    const content = document.querySelector('.recipe-modal__layout');
    if (content) content.scrollTop = 430;
  });
  await page.waitForTimeout(300);
  await page.screenshot({ path: `${OUTPUT_DIR}/mobile-recipe-modal-scrolled.png` });
  await page.getByRole('button', { name: 'Закрыть рецепт' }).click();
  await page.waitForTimeout(200);

  await page.getByRole('button', { name: 'Ввести имя, это необязательно' }).click();
  await page.waitForTimeout(500);
  await page.screenshot({ path: `${OUTPUT_DIR}/mobile-profile-modal.png` });

  report.mobile = {
    ...(await collectMetrics(page)),
    consoleErrors,
    pageErrors,
  };
  await context.close();
}

try {
  await runDesktop();
  await runMobile();
  console.log(JSON.stringify(report, null, 2));
  const errors = [
    ...report.desktop.consoleErrors,
    ...report.desktop.pageErrors,
    ...report.desktop.failedRequests,
    ...report.mobile.consoleErrors,
    ...report.mobile.pageErrors,
  ];
  if (report.desktop.horizontalOverflow || report.mobile.horizontalOverflow) {
    console.error('Обнаружено горизонтальное переполнение');
    process.exitCode = 1;
  }
  if (errors.length > 0) {
    console.error('Есть ошибки консоли или сетевых запросов');
    process.exitCode = 1;
  }
  if (report.desktop.imagesFailed.length > 0 || report.mobile.imagesFailed.length > 0) {
    console.error('Не все фотографии загрузились');
    process.exitCode = 1;
  }
} finally {
  await browser.close();
}
