import { test, expect } from '@playwright/test';
import { openFixture } from './fixture.mjs';

const board = page => page.locator('#practice-board');
const hint = page => page.locator('#practice-hint');
const pending = page => page.locator('#practice-board .pending-inline');
const typedCount = async page => page.locator('#code-content .code-unit.is-typed').count();

async function start(page) {
  await board(page).click();
  await expect(board(page)).toBeFocused();
}

async function type(page, value) {
  for (const key of value) await page.keyboard.press(key === '\\' ? 'Backslash' : key === ' ' ? 'Space' : key);
}

async function finish(page, text, aliases) {
  for (const unit of Array.from(text)) {
    if (unit === ' ') await page.keyboard.press('Space');
    else if (unit === '\n') await page.keyboard.press('Enter');
    else if (/^[\x20-\x7e]$/.test(unit)) await page.keyboard.press(unit);
    else {
      const name = aliases.find(([, value]) => value === unit)?.[0];
      if (!name) throw new Error(`No alias for ${unit}`);
      await page.keyboard.press('Backslash');
      await page.keyboard.type(name);
      await page.keyboard.press('Enter');
    }
  }
  await expect(page.locator('#result-panel')).toBeVisible();
}

test('E06: blur と非表示の重複停止後も未確定列を保って再開する', async ({ page }) => {
  await page.clock.install();
  const text = '∀ n : ℕ, n ≤ n';
  const aliases = [['all', '∀'], ['N', 'ℕ'], ['le', '≤']];
  await openFixture(page, text, aliases);
  await start(page);
  await type(page, '\\a');
  await expect(pending(page)).toContainText('\\a');
  const before = await typedCount(page);

  await board(page).evaluate(element => element.blur());
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(hint(page)).toBeHidden();
  await expect(pending(page)).toContainText('\\a');
  expect(await typedCount(page)).toBe(before);
  await page.clock.fastForward(60_000);
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: false });
    document.dispatchEvent(new Event('visibilitychange'));
    document.querySelector('#practice-board')?.focus();
  });
  await expect(page.getByRole('button', { name: '再開' })).toBeVisible();
  await expect(pending(page)).toContainText('\\a');
  expect(await typedCount(page)).toBe(before);
  await page.locator('#resume-button').click();
  await expect(page.getByRole('button', { name: '再開' })).toBeHidden();
  await expect(board(page)).toBeFocused();
  await type(page, 'll');
  await expect(pending(page)).toContainText('\\all');
  await page.keyboard.press('Enter');
  expect(await typedCount(page)).toBeGreaterThan(before);
  await type(page, ' n : ');
  await type(page, '\\N');
  await page.keyboard.press('Enter');
  await type(page, ', n ');
  await type(page, '\\le');
  await page.keyboard.press('Space');
  await type(page, 'n');
  await expect(page.locator('#result-panel')).toBeVisible();
  const durationText = await page.locator('.result-stats').innerText();
  const duration = durationText.match(/(\d+):(\d{2})/);
  expect(duration, durationText).not.toBeNull();
  expect(Number(duration[1]) * 60 + Number(duration[2])).toBeLessThan(60);
});

test('E07: completed lesson Tab transitions isolate the old board generation', async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => 0; });
  const aliases = [['alpha', 'α'], ['beta', 'β']];
  await openFixture(page, 'a', aliases, [{ id: 'fixture-beta', title: 'Fixture beta', text: 'β' }]);
  await start(page);
  const oldBoard = await board(page).elementHandle();
  await page.keyboard.press('a');
  await expect(page.locator('#result-panel')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(board(page)).toBeFocused();
  await expect.poll(() => page.locator('#code-content').textContent()).toBe('β');
  expect(await oldBoard.evaluate(element => element.isConnected)).toBe(false);
  const before = await typedCount(page);
  await oldBoard.dispatchEvent('keydown', { key: 'x', bubbles: true });
  expect(await typedCount(page)).toBe(before);
  await type(page, '\\beta');
  await page.keyboard.press('Enter');
  await expect(page.locator('#result-panel')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect.poll(() => page.locator('#code-content').textContent()).toBe('a');
  await expect(board(page)).toBeFocused();
});

test('E07: 完了後の再試行で同じ教材を初期化する', async ({ page }) => {
  const text = '∀ n : ℕ, n ≤ n';
  const aliases = [['all', '∀'], ['N', 'ℕ'], ['le', '≤']];
  await openFixture(page, text, aliases);
  await start(page);
  await finish(page, text, aliases);
  await page.getByRole('button', { name: 'もう一度練習' }).click();
  await expect(board(page)).toBeFocused();
  expect(await typedCount(page)).toBe(0);
  await expect(page.locator('#code-content .is-current')).toHaveAttribute('data-unit-index', '0');
});

test('E08: 取得失敗とタイムアウトから再取得し、破損パックを公開しない', async ({ page }) => {
  await page.clock.install();
  let requests = 0;
  await page.route('**/packs/*.json', async route => {
    requests++;
    if (requests === 1) return route.fulfill({ status: 404, body: 'missing' });
    if (requests === 2) return new Promise(() => {});
    if (requests === 3) return route.fulfill({ status: 200, contentType: 'application/json', body: '{"broken":true}' });
    await route.continue();
  });
  await page.goto('/');
  await expect(page.locator('#error-panel')).toBeVisible();
  await expect(page.locator('#code-content .code-unit')).toHaveCount(0);

  await page.locator('#reload-button').click();
  await expect.poll(() => requests).toBe(2);
  await page.clock.fastForward(10_001);
  await expect(page.locator('#error-panel')).toBeVisible();
  await expect(page.locator('#code-content .code-unit')).toHaveCount(0);

  await page.locator('#reload-button').click();
  await expect.poll(() => requests).toBe(3);
  await expect(page.locator('#error-panel')).toBeVisible();
  await expect(page.locator('#code-content .code-unit')).toHaveCount(0);

  await page.locator('#reload-button').click();
  await expect.poll(() => requests).toBe(4);
  await expect(page.locator('#error-panel')).toBeHidden();
  await expect(page.locator('#code-content .code-unit')).not.toHaveCount(0);
  await start(page);
});
