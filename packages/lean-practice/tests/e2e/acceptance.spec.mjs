import { test, expect } from '@playwright/test';
import { openFixture } from './fixture.mjs';

const board = page => page.locator('#practice-board');
const hint = page => page.locator('#practice-hint');
const progress = page => page.locator('#progress-text');
const pending = page => page.locator('#pending-display, #practice-board .pending-inline');

async function start(page) {
  await page.getByRole('button', { name: '練習を始める' }).click();
  await expect(board(page)).toBeFocused();
}

async function typeKeys(page, keys) {
  for (const key of keys) await page.keyboard.press(key);
}

test('E01: all は Space で確定し、全21打で deterministic drill を完了する', async ({ page }) => {
  await openFixture(page, '∀ n : ℕ, n ≤ n', [['all', '∀'], ['N', 'ℕ'], ['le', '≤']]);
  await expect(board(page).locator('.code-unit')).toHaveCount(14);
  await expect(hint(page)).toContainText('all');
  await start(page);
  await typeKeys(page, ['Backslash', 'a', 'l', 'l']);
  await expect(progress(page)).toHaveText(/0\s*\/\s*14/);
  await page.keyboard.press('Space');
  await expect(progress(page)).toHaveText(/2\s*\/\s*14/);
  await typeKeys(page, ['n', 'Space', ':', 'Space', 'Backslash', 'N', 'Enter', ',', 'Space', 'n', 'Space', 'Backslash', 'l', 'e', 'Space', 'n']);
  await expect(progress(page)).toHaveText(/14\s*\/\s*14/);
  await expect(page.locator('#result-panel')).toBeVisible();
  await expect(page.locator('#result-panel')).toContainText('21');
  await expect(page.locator('#result-panel')).toContainText('受理打鍵');
  await expect(page.locator('#result-panel')).toContainText('誤打');
});

test('E02: α → 𝔽 の各記号は Enter まで進まず、途中の a では位置を保つ', async ({ page }) => {
  await openFixture(page, 'α→𝔽', [['alpha', 'α'], ['a', 'α'], ['to', '→'], ['F', '𝔽']]);
  await start(page);
  await typeKeys(page, ['Backslash', 'a']);
  await expect(progress(page)).toHaveText(/0\s*\/\s*3/);
  await expect(hint(page)).toContainText('alpha');
  expect((await hint(page).innerText()).match(/alpha/g)).toHaveLength(1);
  await typeKeys(page, ['l', 'p', 'h', 'a']);
  await expect(progress(page)).toHaveText(/0\s*\/\s*3/);
  await page.keyboard.press('Enter');
  await expect(progress(page)).toHaveText(/1\s*\/\s*3/);
  await typeKeys(page, ['Backslash', 't', 'o', 'Enter', 'Backslash', 'F', 'Enter']);
  await expect(progress(page)).toHaveText(/3\s*\/\s*3/);
  await expect(page.locator('#result-panel')).toBeVisible();
  await page.keyboard.press('Enter');
  await expect(progress(page)).toHaveText(/3\s*\/\s*3/);
  const second = await page.context().newPage();
  await openFixture(second, 'α', [['alpha', 'α'], ['a', 'α']]);
  await start(second);
  await typeKeys(second, ['Backslash', 'a', 'Enter']);
  await expect(progress(second)).toHaveText(/1\s*\/\s*1/);
  await expect(second.locator('#result-panel')).toBeVisible();
  await second.close();
});

test('E03: 誤打後の Backspace と Escape は入力名だけを戻し、空白を二度戻せる', async ({ page }) => {
  await openFixture(page, '∀ x', [['all', '∀']]);
  await start(page);
  await typeKeys(page, ['Backslash', 'a', 'l']);
  await expect(hint(page)).toContainText('\\al');
  await page.keyboard.press('?');
  await expect(hint(page)).toBeHidden();
  await expect(pending(page)).toBeHidden();
  const wrongSymbol = page.locator('#code-content .code-unit[data-unit-index="0"]');
  await expect(wrongSymbol).toHaveClass(/is-error/);
  await expect(wrongSymbol).toHaveCSS('background-color', 'rgb(239, 68, 68)');
  await page.keyboard.press('Backspace');
  await expect(pending(page)).toBeVisible();
  await expect(pending(page)).toContainText('\\al');
  await expect(hint(page)).toContainText('\\a');
  await page.keyboard.press('Escape');
  await expect(hint(page)).toContainText('all');
  await expect(progress(page)).toHaveText(/0\s*\/\s*3/);
  await typeKeys(page, ['Backslash', 'a', 'l', 'l', 'Space']);
  await expect(progress(page)).toHaveText(/2\s*\/\s*3/);
  await page.keyboard.press('Backspace');
  await expect(progress(page)).toHaveText(/1\s*\/\s*3/);
  await page.keyboard.press('Backspace');
  await expect(progress(page)).toHaveText(/0\s*\/\s*3/);
  await expect(hint(page)).toContainText('all');
});

test('E04: 引用符内の文字どおりの \\n と2つの空白を別々に入力する', async ({ page }) => {
  await openFixture(page, 'ℕ\\n  x', [['N', 'ℕ']]);
  await start(page);
  await typeKeys(page, ['Backslash', 'N', 'Enter']);
  await expect(progress(page)).toHaveText(/1\s*\/\s*6/);
  await typeKeys(page, ['Backslash', 'n']);
  await expect(progress(page)).toHaveText(/3\s*\/\s*6/);
  await page.keyboard.press('Space');
  await page.keyboard.press('Space');
  await expect(progress(page)).toHaveText(/5\s*\/\s*6/);
  await page.keyboard.press('Backspace');
  await expect(progress(page)).toHaveText(/4\s*\/\s*6/);
  await typeKeys(page, ['Space', 'x']);
  await expect(progress(page)).toHaveText(/6\s*\/\s*6/);
});

test('E04: 実改行は Enter 2回、連続空白は Space 2回で進む', async ({ page }) => {
  await openFixture(page, 'ℕ\n  x', [['N', 'ℕ']]);
  await start(page);
  await typeKeys(page, ['Backslash', 'N', 'Enter']);
  await expect(progress(page)).toHaveText(/1\s*\/\s*5/);
  await page.keyboard.press('Enter');
  await expect(progress(page)).toHaveText(/2\s*\/\s*5/);
  await page.keyboard.press('Space');
  await expect(progress(page)).toHaveText(/3\s*\/\s*5/);
  await page.keyboard.press('Space');
  await expect(progress(page)).toHaveText(/4\s*\/\s*5/);
  await page.keyboard.press('x');
  await expect(progress(page)).toHaveText(/5\s*\/\s*5/);
});

test('E05: 前後の記号を参照しても採点位置を保ち、狭幅で一覧を開閉できる', async ({ page }) => {
  await openFixture(page, '∀ x →', [['all', '∀'], ['to', '→']]);
  await start(page);
  await typeKeys(page, ['Backslash', 'a', 'l', 'l', 'Enter']);
  await expect(progress(page)).toHaveText(/1\s*\/\s*5/);
  const before = await hint(page).textContent();
  const tooltip = page.locator('#practice-board .code-tooltip');
  await page.locator('[data-unit-index="0"]').hover();
  await expect(tooltip).toBeVisible();
  await expect(tooltip.locator('strong')).toHaveText('∀');
  await expect(tooltip.locator('code')).toContainText('all');
  await expectTooltipNearAnchor(page, tooltip, 0);
  await page.locator('[data-unit-index="4"]').hover();
  await expect(tooltip).toBeVisible();
  await expect(tooltip.locator('strong')).toHaveText('→');
  await expect(tooltip.locator('code')).toContainText('to');
  await expectTooltipNearAnchor(page, tooltip, 4);
  expect(await hint(page).textContent()).toBe(before);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: /記号一覧/ }).click();
  await expect(page.locator('#symbol-dialog')).toBeVisible();
  const search = page.locator('#symbol-search');
  const chips = page.locator('#symbol-grid .symbol-chip');
  const allChips = await chips.count();
  await search.fill('to');
  await expect(chips.filter({ visible: true })).toHaveCount(1);
  await page.getByRole('button', { name: '閉じる' }).click();
  await expect(page.locator('#symbol-dialog')).toBeHidden();
  await page.getByRole('button', { name: /記号一覧/ }).click();
  await expect(page.locator('#symbol-dialog')).toBeVisible();
  await expect(search).toHaveValue('');
  await expect(chips.filter({ visible: true })).toHaveCount(allChips);
  await page.getByRole('button', { name: '閉じる' }).click();
  await expect(progress(page)).toHaveText(/1\s*\/\s*5/);
});

test('E05: α の tooltip と → の現在ヒントが734px・390pxで重ならない', async ({ page }) => {
  for (const width of [734, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto('/');
    await expect(board(page).locator('.code-unit').first()).toBeVisible();
    await start(page);
    await page.keyboard.type('inductive Palindrome : List ');
    await page.keyboard.press('Backslash');
    await page.keyboard.type('alpha');
    await page.keyboard.press('Space');
    await expect(progress(page)).toHaveText(/30\s*\/\s*\d+/);
    await expect(page.locator('[data-unit-index="28"]')).toHaveText('α');

    const previousAlpha = page.locator('[data-unit-index="28"]');
    const tooltip = page.locator('#practice-board .code-tooltip');
    const hint = page.locator('#practice-hint');
    await previousAlpha.hover();
    await expect(tooltip).toBeVisible();
    await expect(tooltip.locator('strong')).toHaveText('α');
    await expect(tooltip.locator('code').filter({ hasText: 'alpha' })).toHaveCount(1);
    await expect(hint).toBeVisible();
    await expect(hint).toContainText('→');

    const tooltipBox = await tooltip.boundingBox();
    const hintBox = await hint.boundingBox();
    expect(tooltipBox).not.toBeNull();
    expect(hintBox).not.toBeNull();
    const overlaps = tooltipBox.x < hintBox.x + hintBox.width
      && tooltipBox.x + tooltipBox.width > hintBox.x
      && tooltipBox.y < hintBox.y + hintBox.height
      && tooltipBox.y + tooltipBox.height > hintBox.y;
    expect(overlaps, `tooltip and hint overlap at ${width}px`).toBe(false);
  }
});

async function expectTooltipNearAnchor(page, tooltip, index) {
  const anchorBox = await page.locator(`[data-unit-index="${index}"]`).boundingBox();
  const tipBox = await tooltip.boundingBox();
  const viewport = page.viewportSize();
  expect(tipBox).not.toBeNull();
  expect(tipBox.x).toBeGreaterThanOrEqual(0);
  expect(tipBox.y).toBeGreaterThanOrEqual(0);
  expect(tipBox.x + tipBox.width).toBeLessThanOrEqual(viewport.width);
  expect(tipBox.y + tipBox.height).toBeLessThanOrEqual(viewport.height);
  const distance = Math.hypot(tipBox.x - anchorBox.x, tipBox.y - anchorBox.y);
  expect(distance).toBeLessThan(180);
}
