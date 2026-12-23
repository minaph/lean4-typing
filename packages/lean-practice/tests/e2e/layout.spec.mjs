import { test, expect } from '@playwright/test';
import { openFixture } from './fixture.mjs';

const board = page => page.locator('#practice-board');

async function start(page) {
  await board(page).click();
  await expect(board(page)).toBeFocused();
}

async function inputName(page, value) {
  await page.keyboard.press('Backslash');
  for (const key of value) await page.keyboard.press(key);
}

for (const width of [719, 734, 1280, 390]) {
  test(`SpeedTyper layout: ${width}px keeps inline input and symbol hint with the caret`, async ({ page }) => {
    await page.setViewportSize({ width, height: 844 });
    await openFixture(page, '∀→', [['all', '∀'], ['to', '→']]);
    await start(page);
    await inputName(page, 'all');

    const pending = page.locator('.pending-inline');
    const current = page.locator('#code-content .is-current');
    const hint = page.locator('#practice-hint');
    await expect(pending).toBeVisible();
    await expect(pending).toContainText('\\all');
    await expect(current).toHaveText('∀');
    await expect(hint).toBeVisible();
    expect(await pending.evaluate(node => node.nextElementSibling === node.closest('#code-content')?.querySelector('.is-current'))).toBe(true);
    await expectNear(current, pending, 100);
    await expectNear(current, hint, 180);
    await expectDoesNotOverlap(hint, current);
    await expectDoesNotOverlap(hint, pending);
    await expectNoHorizontalOverflow(page, width);

    await page.keyboard.press('Backspace');
    await expect(pending).toContainText('\\al');
    await expect(current).toHaveText('∀');
    await page.keyboard.press('l');
    await page.keyboard.press('Enter');
    await expect(current).toHaveText('→');
    await expect(hint).toBeVisible();
    await expect(hint).toContainText('to');
    await expectNear(current, hint, 180);
    await expectDoesNotOverlap(hint, current);
    await expectNoHorizontalOverflow(page, width);
  });
}

test('SpeedTyper layout: keeps the original palette and code font without old decorations', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 844 });
  await openFixture(page, '∀→', [['all', '∀'], ['to', '→']]);
  const layout = await page.evaluate(() => {
    const code = document.querySelector('#code-content');
    return {
      rootBackground: getComputedStyle(document.documentElement).backgroundColor,
      panel: getComputedStyle(document.querySelector('.code-card')).backgroundColor,
      codeFont: getComputedStyle(code).fontFamily,
      old: ['.masthead', '.intro', '.toolbar', '.hint-shell', '.practice-footer', '.below-fold', '.page-footer', '#start-button', '#lesson-select', '#progress-text', '.practice-details', '#source-links']
        .filter(selector => document.querySelector(selector)),
      symbolBackground: getComputedStyle(document.querySelector('#symbol-list-toggle')).backgroundColor,
    };
  });
  expect(layout.rootBackground).toBe('rgb(14, 14, 17)');
  expect(layout.panel).toBe('rgb(24, 24, 27)');
  expect(layout.codeFont).toMatch(/^\s*["']?Fira Code\b/i);
  expect(layout.old).toEqual([]);
  expect(layout.symbolBackground).toBe('rgba(0, 0, 0, 0)');
});

async function expectNear(anchor, item, maxDistance) {
  const a = await anchor.boundingBox();
  const b = await item.boundingBox();
  expect(a).not.toBeNull();
  expect(b).not.toBeNull();
  const distance = Math.hypot((a.x + a.width / 2) - (b.x + b.width / 2), (a.y + a.height / 2) - (b.y + b.height / 2));
  expect(distance).toBeLessThan(maxDistance);
}

async function expectDoesNotOverlap(first, second) {
  const a = await first.boundingBox();
  const b = await second.boundingBox();
  expect(a).not.toBeNull();
  expect(b).not.toBeNull();
  const overlapWidth = Math.max(0, Math.min(a.x + a.width, b.x + b.width) - Math.max(a.x, b.x));
  const overlapHeight = Math.max(0, Math.min(a.y + a.height, b.y + b.height) - Math.max(a.y, b.y));
  expect(overlapWidth * overlapHeight).toBe(0);
}

async function expectNoHorizontalOverflow(page, width) {
  const dimensions = await page.evaluate(() => ({
    body: document.body.scrollWidth,
    document: document.documentElement.scrollWidth,
  }));
  expect(dimensions.body).toBeLessThanOrEqual(width);
  expect(dimensions.document).toBeLessThanOrEqual(width);
}
