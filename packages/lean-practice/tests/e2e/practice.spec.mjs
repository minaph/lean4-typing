import { test, expect } from '@playwright/test';
import { openFixture } from './fixture.mjs';

const board = page => page.locator('#practice-board');

async function start(page) {
  await board(page).click();
  await expect(board(page)).toBeFocused();
}

async function progressText(page) {
  return page.locator('#code-content').evaluate(code => {
    const units = [...code.querySelectorAll('.code-unit')];
    return `${units.filter(unit => unit.classList.contains('is-typed')).length} / ${units.length}`;
  });
}

async function expectProgress(page, typed, total) {
  await expect.poll(() => progressText(page)).toBe(`${typed} / ${total}`);
}

async function typedCount(page) {
  return page.locator('#code-content .code-unit.is-typed').count();
}

async function enterUnit(page, unit, aliases) {
  if (unit === ' ') return page.keyboard.press('Space');
  if (unit === '\n') return page.keyboard.press('Enter');
  const names = aliases.filter(([, value]) => value === unit).map(([name]) => name);
  if (names.length) {
    const name = names.sort((a, b) => a.length - b.length)[0];
    await page.keyboard.press('Backslash');
    for (const char of name) await page.keyboard.press(char);
    await page.keyboard.press('Enter');
    return;
  }
  if (/^[\x20-\x7e]$/.test(unit)) return page.keyboard.press(unit);
  throw new Error(`No input alias or physical key for lesson unit ${JSON.stringify(unit)}`);
}

async function finishCurrentLesson(page, lesson, aliases) {
  for (const unit of Array.from(lesson.text)) await enterUnit(page, unit, aliases);
  await expect(page.locator('#result-panel')).toBeVisible();
  await expectProgress(page, Array.from(lesson.text).length, Array.from(lesson.text).length);
  await expect(page.locator('#result-panel')).toContainText('練習完了');
  await expect(page.locator('#result-panel')).toContainText('100%');
}

test('E09: 100題の DOM 読込と代表的な宣言、fixture Tab 循環を確認する', async ({ page }) => {
  test.setTimeout(120_000);
  let pack;
  page.on('response', async response => {
    if (/\/packs\/.*\.json(?:\?.*)?$/.test(new URL(response.url()).pathname)) {
      try { pack = await response.json(); } catch { /* asserted below */ }
    }
  });
  await page.goto('/');
  await expect.poll(() => pack?.lessons?.length).toBe(100);
  expect(pack.lessons.every(lesson => lesson.origin?.kind === 'mathlib')).toBe(true);
  await expect(board(page).locator('.code-unit').first()).toBeVisible();
  const renderedText = await page.locator('#code-content').textContent();
  expect(pack.lessons.some(lesson => lesson.text === renderedText)).toBe(true);
  const segmenter = new Intl.Segmenter('en', { granularity: 'grapheme' });
  const renderedCount = [...segmenter.segment(renderedText)].length;
  await expect(board(page).locator('.code-unit')).toHaveCount(renderedCount);
  expect(renderedCount).toBeLessThanOrEqual(600);

  const first = { text: 'example (x : Nat) : x = x := by rfl' };
  const second = { text: 'theorem e2e : True := by trivial' };
  const others = [
    { id: 'fixture-inductive', title: 'Fixture inductive', text: 'inductive E2EType | first | second' },
    { id: 'fixture-local', title: 'Fixture local', text: '∀ x' },
  ];
  const aliases = [['all', '∀']];
  await openFixture(page, first.text, aliases, [
    { id: 'fixture-theorem', title: 'Fixture theorem', text: second.text },
    ...others,
  ]);
  await expect(board(page)).toBeFocused();
  await finishCurrentLesson(page, first, aliases);
  await page.keyboard.press('Tab');
  await expect(board(page)).toBeFocused();
  await expect.poll(() => page.locator('#code-content').textContent()).toBe(second.text);
  await finishCurrentLesson(page, second, aliases);
  await page.keyboard.press('Tab');
  await expect(board(page)).toBeFocused();
  await expect.poll(() => page.locator('#code-content').textContent()).toBe(first.text);
  await expectProgress(page, 0, Array.from(first.text).length);
});

test('E10: オフライン中も再挑戦と次題のクリックで同一オリジン通信を増やさない', async ({ page, context }) => {
  test.setTimeout(60_000);
  const origins = new Set();
  const sockets = [];
  page.on('request', request => origins.add(new URL(request.url()).origin));
  page.on('websocket', socket => sockets.push(socket.url()));
  await openFixture(page, '∀ x', [['all', '∀'], ['alpha', 'α']], [{ id: 'fixture-beta', title: 'Fixture beta', text: 'α' }]);
  const fixture = { text: '∀ x' };
  const aliases = [['all', '∀']];
  await finishCurrentLesson(page, fixture, aliases);
  await context.setOffline(true);
  await page.getByRole('button', { name: 'もう一度練習' }).click();
  await expect(board(page)).toBeFocused();
  await finishCurrentLesson(page, fixture, aliases);
  await page.locator('#next-button').click();
  await expect(board(page)).toBeFocused();
  await expect(board(page).locator('.code-unit')).not.toHaveCount(0);
  await expect.poll(() => page.locator('#code-content').textContent()).toBe('α');
  await expect.poll(() => origins.size).toBe(1);
  expect([...origins]).toEqual([new URL(page.url()).origin]);
  expect(sockets).toEqual([]);
});

test('E11: IME警告は通常入力で消え、IME・貼付・drop・修飾キーを採点しない', async ({ page }) => {
  await openFixture(page, '∀ x', [['all', '∀']]);
  await start(page);
  const surface = board(page);
  await surface.evaluate(el => {
    el.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true, data: 'あ' }));
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'あ', bubbles: true, isComposing: true }));
    el.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '∀' }));
    const data = new DataTransfer(); data.setData('text/plain', '∀');
    el.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, clipboardData: data }));
    el.dispatchEvent(new DragEvent('drop', { bubbles: true, dataTransfer: data }));
  });
  await expect(page.getByRole('alert')).toContainText('英数入力で入力名を打ってください');
  await page.keyboard.press('Control+a');
  await page.keyboard.press('Meta+a');
  await surface.evaluate(el => el.dispatchEvent(new KeyboardEvent('keydown', { key: 'x', bubbles: true, repeat: true })));
  await expectProgress(page, 0, 3);
  await surface.focus();
  await page.keyboard.press('Backslash');
  await expect(page.getByRole('alert')).toBeHidden();
  await expect(page.locator('#practice-board .pending-inline')).toContainText('\\');
  await board(page).evaluate(element => element.blur());
  await expect(page.getByRole('button', { name: '再開' })).toBeVisible();
  await expectProgress(page, 0, 3);

  const jisPage = await page.context().newPage();
  await openFixture(jisPage, '∀ x', [['all', '∀']]);
  await start(jisPage);
  await board(jisPage).evaluate(el => el.dispatchEvent(new KeyboardEvent('keydown', { key: '¥', code: 'IntlYen', bubbles: true, cancelable: true })));
  const jisPending = jisPage.locator('#practice-board .pending-inline');
  await expect(jisPending).toContainText('\\');
  await board(jisPage).evaluate(el => el.dispatchEvent(new KeyboardEvent('keydown', { key: '¥', code: 'Digit2', bubbles: true, cancelable: true })));
  await expect(jisPending).toContainText('\\');
  await jisPage.close();
});

test('E05: Symbols は live の途中を復帰し、明示停止中は勝手に再開しない', async ({ page }) => {
  await openFixture(page, 'abcα', [['alpha', 'α']]);
  await expect(board(page)).toBeFocused();
  await page.keyboard.press('a');
  await expectProgress(page, 1, 4);
  await page.getByRole('button', { name: 'Symbols' }).click();
  await expect(page.locator('#symbol-dialog')).toBeVisible();
  await page.locator('#dialog-close').click();
  await expect(page.locator('#symbol-dialog')).toBeHidden();
  await expect(board(page)).toBeFocused();
  await page.keyboard.press('b');
  await expectProgress(page, 2, 4);

  const pausedPage = await page.context().newPage();
  await openFixture(pausedPage, 'abcα', [['alpha', 'α']]);
  await expect(board(pausedPage)).toBeFocused();
  await pausedPage.keyboard.press('Escape');
  await expect(pausedPage.getByRole('button', { name: '再開' })).toBeVisible();
  await pausedPage.getByRole('button', { name: 'Symbols' }).click();
  await expect(pausedPage.locator('#symbol-dialog')).toBeVisible();
  await pausedPage.locator('#dialog-close').click();
  await expect(pausedPage.getByRole('button', { name: '再開' })).toBeVisible();
  expect(await typedCount(pausedPage)).toBe(0);
  await pausedPage.close();
});

test('E05: math-061 の ⨆ tooltip は全9別名を390pxのコード面内に保つ', async ({ page }) => {
  await page.addInitScript(() => { Math.random = () => 0.605; });
  let pack;
  page.on('response', async response => {
    if (/\/packs\/.*\.json(?:\?.*)?$/.test(new URL(response.url()).pathname)) {
      try { pack = await response.json(); } catch { /* asserted below */ }
    }
  });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect.poll(() => pack?.lessons?.length).toBe(100);
  const lesson = pack.lessons.find(item => item.id === 'math-061');
  expect(lesson).toBeTruthy();
  await expect(board(page)).toBeFocused();
  await expect.poll(() => page.locator('#code-content').textContent()).toBe(lesson.text);
  const segments = [...new Intl.Segmenter('en', { granularity: 'grapheme' }).segment(lesson.text)];
  const index = segments.findIndex(segment => segment.segment === '⨆');
  expect(index).toBeGreaterThanOrEqual(0);

  const aliases = pack.aliases.filter(([, symbol]) => symbol === '⨆').map(([name]) => `\\${name}`);
  expect(aliases).toHaveLength(9);
  await page.locator(`[data-unit-index="${index}"]`).hover();
  const tooltip = page.locator('#practice-board .code-tooltip');
  await expect(tooltip).toBeVisible();
  await expect(tooltip.locator('strong')).toHaveText('⨆');
  const names = tooltip.locator('code');
  await expect(names).toHaveCount(9);
  expect((await names.allTextContents()).sort()).toEqual([...aliases].sort());

  const surfaceBox = await board(page).boundingBox();
  const tooltipBox = await tooltip.boundingBox();
  expect(surfaceBox).not.toBeNull();
  expect(tooltipBox).not.toBeNull();
  expect(tooltipBox.x).toBeGreaterThanOrEqual(surfaceBox.x);
  expect(tooltipBox.y).toBeGreaterThanOrEqual(surfaceBox.y);
  expect(tooltipBox.x + tooltipBox.width).toBeLessThanOrEqual(surfaceBox.x + surfaceBox.width);
  expect(tooltipBox.y + tooltipBox.height).toBeLessThanOrEqual(surfaceBox.y + surfaceBox.height);
  expect(await board(page).evaluate(element => element.scrollWidth <= element.clientWidth)).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
});

test('E12: 最大300単位で現在位置とキャレットを保ち、Chromium keydownから次フレームを測る', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'フレーム性能の暫定基準は Chromium のみで測定');
  await openFixture(page, 'x'.repeat(300), [['all', '∀']]);
  await start(page);
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(board(page)).toBeVisible();
  await expect(page.locator('#code-content .is-current')).toBeVisible();
  const current = await page.locator('#code-content .is-current').boundingBox();
  expect(current).not.toBeNull();
  expect(current.x).toBeGreaterThanOrEqual(0);
  expect(current.y).toBeGreaterThanOrEqual(0);
  expect(current.x + current.width).toBeLessThanOrEqual(390);
  expect(current.y + current.height).toBeLessThanOrEqual(844);
  expect(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)).toBe(false);
  await page.evaluate(() => { document.documentElement.style.zoom = '2'; });
  await expect(board(page)).toBeVisible();
  await page.evaluate(() => { document.documentElement.style.zoom = '1'; });

  const raw = [];
  for (let index = 0; index < 300; index++) {
    await page.evaluate(() => {
      const surface = document.querySelector('#practice-board');
      window.__nextFrameSample = new Promise(resolve => {
        const listener = event => {
          if (event.key !== 'x') return;
          const start = performance.now();
          requestAnimationFrame(() => { surface.removeEventListener('keydown', listener, true); resolve(performance.now() - start); });
        };
        surface.addEventListener('keydown', listener, true);
      });
    });
    await page.keyboard.press('x');
    raw.push(await page.evaluate(() => window.__nextFrameSample));
  }
  console.log(`E12 Chromium keydown-to-next-frame raw ms (300): ${JSON.stringify(raw)}`);
  const sorted = [...raw].sort((a, b) => a - b);
  expect(sorted[Math.ceil(sorted.length * 0.95) - 1]).toBeLessThanOrEqual(50);
  await expectProgress(page, 300, 300);
  await expect(page.locator('#result-panel')).toBeVisible();
  await expect(page.locator('#result-panel')).toContainText('100%');
});
