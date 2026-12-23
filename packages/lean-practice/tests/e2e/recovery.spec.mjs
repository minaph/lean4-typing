import { test, expect } from '@playwright/test';
import { openFixture } from './fixture.mjs';

const board = page => page.locator('#practice-board');
const progress = page => page.locator('#progress-text');
const hint = page => page.locator('#practice-hint');
const pending = page => page.locator('#pending-display, #practice-board .pending-inline, #practice-board .pending-input');
const drill = { text: '∀ n : ℕ, n ≤ n', aliases: [['all', '∀'], ['N', 'ℕ'], ['le', '≤']] };

async function start(page) {
  await page.goto('/');
  await expect(page.getByRole('button', { name: '練習を始める' })).toBeVisible();
  await page.getByRole('button', { name: '練習を始める' }).click();
  await expect(board(page)).toBeFocused();
}

async function type(page, value) {
  for (const key of value) await page.keyboard.press(key === '\\' ? 'Backslash' : key === ' ' ? 'Space' : key);
}

test('E06: blur と非表示の重複停止後も未確定列を保って再開する', async ({ page }) => {
  await page.clock.install();
  await openFixture(page, drill.text, drill.aliases);
  await start(page);
  await page.keyboard.press('Backslash');
  await page.keyboard.press('a');
  await expect(pending(page)).toContainText('\\a');
  const before = await progress(page).textContent();

  await board(page).evaluate(element => element.blur());
  await expect(page.getByRole('button', { name: '再開' })).toBeVisible();
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(hint(page)).toContainText('\\a');
  await expect(pending(page)).toContainText('\\a');
  await expect(progress(page)).toHaveText(before);

  await page.clock.fastForward(60_000);
  await page.getByRole('button', { name: '再開' }).click();
  await type(page, 'll');
  await expect(pending(page)).toContainText('\\all');
  await page.keyboard.press('Enter');
  await expect(progress(page)).not.toHaveText(before);
  await type(page, ' ');
  await type(page, 'n : ');
  await type(page, '\\N');
  await page.keyboard.press('Enter');
  await type(page, ', n ');
  await type(page, '\\le');
  await page.keyboard.press('Space');
  await type(page, 'n');
  await expect(page.locator('#result-panel')).toBeVisible();
  const elapsed = await page.locator('#result-panel').locator('.result-stats').innerText();
  expect(elapsed).toContain('0:');
  expect(elapsed).not.toContain('1:00');
});

test('E03: 末尾の誤打は未完了のまま赤く残り、Backspace で解除する', async ({ page }) => {
  await openFixture(page, 'ab', [['all', '∀']]);
  await start(page);
  await page.keyboard.press('a');
  await expect(progress(page)).toHaveText(/1\s*\/\s*2/);
  await page.keyboard.press('?');

  const wrongTarget = page.locator('#code-content .code-unit[data-unit-index="1"]');
  await expect(progress(page)).toHaveText(/1\s*\/\s*2/);
  await expect(page.locator('#result-panel')).toBeHidden();
  await expect(wrongTarget).toHaveClass(/is-error/);
  await expect(wrongTarget).toHaveCSS('background-color', 'rgb(239, 68, 68)');

  await page.keyboard.press('Backspace');
  await expect(progress(page)).toHaveText(/1\s*\/\s*2/);
  await expect(wrongTarget).not.toHaveClass(/is-error/);
  await page.keyboard.press('b');
  await expect(progress(page)).toHaveText(/2\s*\/\s*2/);
  await expect(page.locator('#result-panel')).toBeVisible();
});

test('E07: A→B→A と選択取消で試行を分け、再試行面を初期化する', async ({ page }) => {
  await openFixture(page, 'α', [['alpha', 'α'], ['beta', 'β']], [{ id: 'fixture-beta', title: 'Fixture beta', text: 'β' }]);
  await start(page);
  const select = page.locator('#lesson-select');
  const choices = await select.locator('option').evaluateAll(options => options.map(option => ({
    id: option.value, title: option.textContent,
  })));
  expect(choices.length).toBeGreaterThan(1);
  const a = choices[0];
  const b = choices[1];
  const originalBoard = await board(page).elementHandle();

  await page.keyboard.press('x');
  await page.getByRole('button', { name: '一時停止' }).click();
  await select.selectOption(b.id);
  await expect(page.locator('#change-confirm')).toBeVisible();
  await expect(page.locator('#change-cancel')).toBeVisible();
  await page.locator('#change-cancel').click();
  await expect(select).toBeVisible();
  await expect(select).toHaveValue(a.id);
  await expect(progress(page)).toContainText('0');
  await expect(pending(page)).toBeEmpty();

  await select.selectOption(b.id);
  await expect(page.locator('#change-confirm')).toBeVisible();
  await page.locator('#change-confirm').click();
  await expect(board(page)).toBeFocused();
  expect(await originalBoard.evaluate(element => element.isConnected)).toBe(false);
  await expect(progress(page)).toContainText('0');
  const beforeOldBoardInput = await progress(page).textContent();
  await originalBoard.dispatchEvent('keydown', { key: '\\', bubbles: true });
  await expect(progress(page)).toHaveText(beforeOldBoardInput);
  await expect(pending(page)).toBeEmpty();

  await page.keyboard.press('x');
  await page.getByRole('button', { name: '一時停止' }).click();
  const oldBoard = await board(page).elementHandle();
  await select.selectOption(a.id);
  await expect(page.locator('#change-confirm')).toBeVisible();
  await page.locator('#change-confirm').click();
  expect(await oldBoard.evaluate(element => element.isConnected)).toBe(false);
  await expect(progress(page)).toContainText('0');
  const beforeDetachedEvent = await progress(page).textContent();
  await oldBoard.dispatchEvent('keydown', { key: '\\', bubbles: true });
  await expect(progress(page)).toHaveText(beforeDetachedEvent);
  await expect(pending(page)).toBeEmpty();
  await expect(page.locator('#code-content .is-current')).toHaveAttribute('data-unit-index', '0');
});

test('E07: 完了後の再試行で同じ教材を初期化する', async ({ page }) => {
  await openFixture(page, drill.text, drill.aliases);
  await start(page);
  await type(page, '\\all');
  await page.keyboard.press('Enter');
  await type(page, ' ');
  await type(page, 'n : ');
  await type(page, '\\N');
  await page.keyboard.press('Enter');
  await type(page, ', n ');
  await type(page, '\\le');
  await page.keyboard.press('Space');
  await type(page, 'n');
  await expect(page.locator('#result-panel')).toBeVisible();
  await page.getByRole('button', { name: /もう一度練習/ }).click();
  await expect(board(page)).toBeFocused();
  await expect(progress(page)).toContainText('0');
  await expect(pending(page)).toBeEmpty();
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
  await expect(page.locator('#lesson-select')).toBeHidden();
  await expect(page.getByRole('button', { name: 'もう一度読み込む' })).toBeVisible();

  const retry = page.getByRole('button', { name: 'もう一度読み込む' });
  await retry.click();
  await expect.poll(() => requests).toBe(2);
  await page.clock.fastForward(10_001);
  await expect(page.locator('#error-panel')).toBeVisible();
  await expect(page.locator('#lesson-select')).toBeHidden();

  await retry.click();
  await expect.poll(() => requests).toBe(3);
  await expect(page.locator('#error-panel')).toBeVisible();
  await expect(page.locator('#lesson-select')).toBeHidden();
  await expect(page.locator('#code-content .code-unit')).toHaveCount(0);

  await retry.evaluate(button => { button.click(); button.click(); });
  await expect(page.getByRole('button', { name: '練習を始める' })).toBeVisible();
  await expect.poll(() => requests).toBe(4);
  await expect(page.locator('#error-panel')).toBeHidden();
  await expect(progress(page)).toContainText('/');
  await expect(page.locator('#code-content .code-unit')).not.toHaveCount(0);
});
