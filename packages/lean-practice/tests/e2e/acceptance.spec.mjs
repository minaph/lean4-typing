import { test, expect } from '@playwright/test';
import { openFixture } from './fixture.mjs';

const board = page => page.locator('#practice-board');
const hint = page => page.locator('#practice-hint');
const progress = async page => {
  const units = await page.locator('#code-content .code-unit').all();
  let typed = 0;
  for (const unit of units) if (await unit.evaluate(node => node.classList.contains('is-typed'))) typed++;
  return `${typed} / ${units.length}`;
};
const expectProgress = (page, matcher) => expect.poll(() => progress(page)).toMatch(matcher);
const pending = page => page.locator('#practice-board .pending-inline');

async function start(page) {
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
  await expectProgress(page, /0\s*\/\s*14/);
  await page.keyboard.press('Space');
  await expectProgress(page, /2\s*\/\s*14/);
  await typeKeys(page, ['n', 'Space', ':', 'Space', 'Backslash', 'N', 'Enter', ',', 'Space', 'n', 'Space', 'Backslash', 'l', 'e', 'Space', 'n']);
  await expectProgress(page, /14\s*\/\s*14/);
  await expect(page.locator('#result-panel')).toBeVisible();
  await expect(board(page)).toBeHidden();
  await expect(page.locator('#result-panel')).toBeFocused();
  await expect(page.locator('.result-stats dt')).toHaveText(['words per minute', 'accuracy', 'time', 'mistakes']);
  await expect(page.locator('#result-accuracy')).toHaveText('100%');
  await expect(page.locator('#result-mistakes')).toHaveText('0');
  await expect(page.locator('.result-chart canvas')).toBeVisible();
});

test('E02: α → 𝔽 の各記号は Enter まで進まず、途中の a では位置を保つ', async ({ page }) => {
  await openFixture(page, 'α→𝔽', [['alpha', 'α'], ['a', 'α'], ['to', '→'], ['F', '𝔽']]);
  await start(page);
  await typeKeys(page, ['Backslash', 'a']);
  await expectProgress(page, /0\s*\/\s*3/);
  await expect(hint(page)).toContainText('alpha');
  expect((await hint(page).innerText()).match(/alpha/g)).toHaveLength(1);
  await typeKeys(page, ['l', 'p', 'h', 'a']);
  await expectProgress(page, /0\s*\/\s*3/);
  await page.keyboard.press('Enter');
  await expectProgress(page, /1\s*\/\s*3/);
  await typeKeys(page, ['Backslash', 't', 'o', 'Enter', 'Backslash', 'F', 'Enter']);
  await expectProgress(page, /3\s*\/\s*3/);
  await expect(page.locator('#result-panel')).toBeVisible();
  await page.keyboard.press('Enter');
  await expectProgress(page, /3\s*\/\s*3/);
  const second = await page.context().newPage();
  await openFixture(second, 'α', [['alpha', 'α'], ['a', 'α']]);
  await start(second);
  await typeKeys(second, ['Backslash', 'a', 'Enter']);
  await expectProgress(second, /1\s*\/\s*1/);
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
  await expectProgress(page, /0\s*\/\s*3/);
  await typeKeys(page, ['Backslash', 'a', 'l', 'l', 'Space']);
  await expectProgress(page, /2\s*\/\s*3/);
  await page.keyboard.press('Backspace');
  await expectProgress(page, /1\s*\/\s*3/);
  await page.keyboard.press('Backspace');
  await expectProgress(page, /0\s*\/\s*3/);
  await expect(hint(page)).toContainText('all');
});

test('E03: abcの誤打からBackspaceを二回押して正解境界へ戻る', async ({ page }) => {
  await openFixture(page, 'abc', [['all', '∀']]);
  await start(page);
  await typeKeys(page, ['a', 'x', 'c']);
  await expectProgress(page, /1\s*\/\s*3/);
  await expect(page.locator('#code-content .code-unit.is-error')).toHaveCount(2);
  await page.keyboard.press('Backspace');
  await page.keyboard.press('Backspace');
  await expectProgress(page, /1\s*\/\s*3/);
  await typeKeys(page, ['b', 'c']);
  await expectProgress(page, /3\s*\/\s*3/);
  await expect(page.locator('#result-panel')).toBeVisible();
});

test('E04: 引用符内の文字どおりの \\n と2つの空白を別々に入力する', async ({ page }) => {
  await openFixture(page, 'ℕ\\n  x', [['N', 'ℕ']]);
  await start(page);
  await typeKeys(page, ['Backslash', 'N', 'Enter']);
  await expectProgress(page, /1\s*\/\s*6/);
  await typeKeys(page, ['Backslash', 'n']);
  await expectProgress(page, /3\s*\/\s*6/);
  await page.keyboard.press('Space');
  await page.keyboard.press('Space');
  await expectProgress(page, /5\s*\/\s*6/);
  await page.keyboard.press('Backspace');
  await expectProgress(page, /2\s*\/\s*6/);
  await typeKeys(page, ['n', 'Space', 'Space', 'x']);
  await expectProgress(page, /6\s*\/\s*6/);
});

test('E04: 実改行は字下げをまとめて越え、Backspaceで改行位置へ戻る', async ({ page }) => {
  await openFixture(page, 'ℕ\n  x', [['N', 'ℕ']]);
  await start(page);
  await typeKeys(page, ['Backslash', 'N', 'Enter']);
  await expectProgress(page, /1\s*\/\s*5/);
  await page.keyboard.press('Enter');
  await expectProgress(page, /4\s*\/\s*5/);
  await page.keyboard.press('Backspace');
  await expectProgress(page, /1\s*\/\s*5/);
  await page.keyboard.press('Enter');
  await expectProgress(page, /4\s*\/\s*5/);
  await page.keyboard.press('x');
  await expectProgress(page, /5\s*\/\s*5/);
  await expect(page.locator('#result-panel')).toBeVisible();
});

test('E05: 前後の記号を参照しても採点位置を保ち、狭幅で一覧を開閉できる', async ({ page }) => {
  await openFixture(page, '∀ x →', [['all', '∀'], ['to', '→']]);
  await start(page);
  await typeKeys(page, ['Backslash', 'a', 'l', 'l', 'Enter']);
  await expectProgress(page, /1\s*\/\s*5/);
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
  await page.getByRole('button', { name: 'Symbols' }).click();
  await expect(page.locator('#symbol-dialog')).toBeVisible();
  const search = page.locator('#symbol-search');
  const chips = page.locator('#symbol-grid .symbol-chip');
  const allChips = await chips.count();
  await search.fill('to');
  await expect(chips.filter({ visible: true })).toHaveCount(1);
  await page.getByRole('button', { name: '閉じる' }).click();
  await expect(page.locator('#symbol-dialog')).toBeHidden();
  await page.getByRole('button', { name: 'Symbols' }).click();
  await expect(page.locator('#symbol-dialog')).toBeVisible();
  await expect(search).toHaveValue('');
  await expect(chips.filter({ visible: true })).toHaveCount(allChips);
  await page.getByRole('button', { name: '閉じる' }).click();
  await expectProgress(page, /1\s*\/\s*5/);
});

test('E05: α の tooltip と → の現在ヒントが734px・390pxで重ならない', async ({ page }) => {
  for (const width of [734, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await openFixture(page, 'α→', [['alpha', 'α'], ['to', '→']]);
    await start(page);
    await page.keyboard.press('Backslash');
    await page.keyboard.type('alpha');
    await page.keyboard.press('Enter');
    await expectProgress(page, /1\s*\/\s*2/);

    const previousAlpha = page.locator('[data-unit-index="0"]');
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

test('E05: Symbolsを閉じると未確定入力名を保ったまま面へ戻る', async ({ page }) => {
  await openFixture(page, 'αb', [['alpha', 'α']]);
  await start(page);
  await typeKeys(page, ['Backslash', 'a', 'l']);
  await expect(pending(page)).toContainText('\\al');
  await expectProgress(page, /0\s*\/\s*2/);

  await page.getByRole('button', { name: 'Symbols' }).click();
  await expect(page.locator('#symbol-dialog')).toBeVisible();
  await expect(page.locator('#app')).toHaveAttribute('data-phase', 'paused');
  await page.locator('#symbol-search').fill('alpha');
  await expect(page.locator('#symbol-grid .symbol-chip:visible')).toHaveCount(1);
  await expectProgress(page, /0\s*\/\s*2/);
  await page.getByRole('button', { name: '閉じる' }).click();
  await expect(page.locator('#symbol-dialog')).toBeHidden();
  await expect(board(page)).toBeFocused();
  await expect(pending(page)).toContainText('\\al');
  await typeKeys(page, ['p', 'h', 'a', 'Enter', 'b']);
  await expectProgress(page, /2\s*\/\s*2/);
  await expect(page.locator('#result-panel')).toBeVisible();
});

test('E06: 完了後にSymbolsを閉じても次の試行は始まらない', async ({ page }) => {
  await openFixture(page, 'α', [['alpha', 'α']]);
  await start(page);
  await typeKeys(page, ['Backslash', 'a', 'l', 'p', 'h', 'a', 'Enter']);
  await expectProgress(page, /1\s*\/\s*1/);
  await expect(page.locator('#result-panel')).toBeVisible();
  await page.getByRole('button', { name: 'Symbols' }).click();
  await expect(page.locator('#symbol-dialog')).toBeVisible();
  await page.getByRole('button', { name: '閉じる' }).click();
  await expect(page.locator('#symbol-dialog')).toBeHidden();
  await expect(page.getByRole('button', { name: 'もう一度練習' })).toBeVisible();
  await expectProgress(page, /1\s*\/\s*1/);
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

test('SpeedTyper pause and results exclude pause time, undone input and auto-indentation', async ({ page }) => {
  await page.clock.install();
  await openFixture(page, 'a\n  β c', [['beta', 'β']]);
  await page.clock.pauseAt(new Date(await page.evaluate(() => Date.now() + 1000)));
  await typeKeys(page, ['a', 'Escape']);
  await expect(page.locator('#resume-button')).toHaveText('Click or press any key to focus');
  await expect(board(page).locator('pre')).toHaveCSS('filter', 'blur(4px)');
  await expect(hint(page)).toBeHidden();
  await page.clock.fastForward(60_000);
  await page.keyboard.press('x');
  await expect(board(page)).toBeFocused();
  await expect(board(page).locator('pre')).toHaveCSS('filter', 'none');
  await expectProgress(page, /1\s*\/\s*7/);
  await page.clock.fastForward(1000);
  await typeKeys(page, ['Enter', 'Backspace', 'Enter', 'Backslash', 'b', 'e', 't', 'a', 'Space', 'x', 'Backspace']);
  await page.clock.fastForward(1000);
  await page.keyboard.press('c');
  await expect(page.locator('#result-time')).toHaveText('2s');
  await expect(page.locator('#result-wpm')).toHaveText('30');
  await expect(page.locator('#result-mistakes')).toHaveText('1');
  await expect(page.locator('#result-accuracy')).toHaveText('83%');
  const speeds = await page.locator('canvas').evaluate(canvas => Chart.getChart(canvas).data.datasets[0].data);
  expect(speeds).toEqual([48, 30]);
  await page.keyboard.press('Shift+Tab');
  await expect(page.locator('#retry-button')).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(board(page)).toBeFocused();
  await expect(page.locator('#result-panel')).toBeHidden();
});
