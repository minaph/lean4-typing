import { test, expect } from '@playwright/test';
import { openFixture } from './fixture.mjs';

const board = page => page.locator('#practice-board');
const hint = page => page.locator('#practice-hint');
const visibleState = async page => {
  const pendingNode = page.locator('#practice-board .pending-inline');
  return {
    progress: await page.locator('#progress-text').textContent(),
    pending: await pendingNode.count() ? await pendingNode.textContent() : '',
    current: await page.locator('#code-content .is-current').textContent(),
    hint: await hint(page).textContent(),
  };
};
const startName = '練習を始める';

async function openPractice(page) {
  await page.goto('/');
  await expect(page.locator('#app')).toBeVisible();
  await expect(page.getByRole('button', { name: startName })).toBeVisible();
  await page.getByRole('button', { name: startName }).click();
  await expect(board(page)).toBeFocused();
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

async function finishLesson(page, lesson, aliases) {
  const start = page.getByRole('button', { name: startName });
  if (await start.isVisible()) await start.click();
  else await expect(board(page)).toBeFocused();
  await finishCurrentLesson(page, lesson, aliases);
}

async function finishCurrentLesson(page, lesson, aliases) {
  const units = Array.from(lesson.text);
  for (const unit of units) await enterUnit(page, unit, aliases);
  await expect(page.locator('#result-panel')).toBeVisible();
  await expect(page.locator('#progress-text')).toContainText(`${units.length}`);
  await expect(page.locator('#result-panel')).toContainText('練習完了');
  await expect(page.locator('#result-panel')).toContainText('100%');
}

test('E09: 本番 mathlib 宣言をすべて入力し、600単位の境界を保つ', async ({ page }) => {
  test.setTimeout(180_000);
  let pack;
  page.on('response', async response => {
    if (/\/packs\/.*\.json(?:\?.*)?$/.test(new URL(response.url()).pathname)) {
      try { pack = await response.json(); } catch { /* failed response is asserted below */ }
    }
  });
  await openPractice(page);
  await expect.poll(() => pack?.lessons?.length).toBeGreaterThanOrEqual(6);
  expect(pack.lessons.every(lesson => lesson.origin?.kind === 'mathlib')).toBe(true);
  expect(pack.lessons.every(lesson => Array.from(lesson.text).length <= 600)).toBe(true);
  const corpus = pack.lessons.map(lesson => lesson.text).join('\n');
  expect(corpus).toMatch(/\bexample\b/);
  expect(corpus).toMatch(/\b(?:theorem|lemma)\b/);
  expect(corpus).toMatch(/\binductive\b/);
  await finishLesson(page, pack.lessons[0], pack.aliases);
  for (let index = 0; index < pack.lessons.length - 1; index++) {
    await expect(board(page)).toBeFocused();
    await page.keyboard.press('Tab');
    const next = pack.lessons[index + 1];
    await expect(board(page)).toBeFocused();
    await expect.poll(() => page.locator('#code-content').textContent()).toBe(next.text);
    await expect(page.locator('#progress-text')).toHaveText(`0 / ${Array.from(next.text).length}`);
    await finishCurrentLesson(page, next, pack.aliases);
  }
  await expect(board(page)).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(board(page)).toBeFocused();
  await expect.poll(() => page.locator('#code-content').textContent()).toBe(pack.lessons[0].text);
  await expect(page.locator('#progress-text')).toHaveText(`0 / ${Array.from(pack.lessons[0].text).length}`);
});

test('E14: 完了状態の Shift+Tab は別題へ進まない', async ({ page }) => {
  await openFixture(page, '∀ x', [['all', '∀']]);
  await page.getByRole('button', { name: startName }).click();
  const lesson = { text: '∀ x' };
  await finishCurrentLesson(page, lesson, [['all', '∀']]);
  const progress = await page.locator('#progress-text').textContent();
  await page.keyboard.press('Shift+Tab');
  expect(await page.locator('#progress-text').textContent()).toBe(progress);
  await expect.poll(() => page.locator('#code-content').textContent()).toBe('∀ x');
});

test('E10: 読込後は完了・次題・再挑戦でも自サイト以外に要求しない', async ({ page, context }) => {
  test.setTimeout(120_000);
  const origins = new Set();
  const sockets = [];
  let pack;
  page.on('request', request => origins.add(new URL(request.url()).origin));
  page.on('response', async response => {
    if (/\/packs\/.*\.json(?:\?.*)?$/.test(new URL(response.url()).pathname)) {
      try { pack = await response.json(); } catch { /* asserted after loading */ }
    }
  });
  page.on('websocket', socket => sockets.push(socket.url()));
  await openPractice(page);
  await expect.poll(() => origins.size).toBeGreaterThan(0);
  await expect.poll(() => pack?.lessons?.length).toBeGreaterThanOrEqual(6);
  expect(pack.lessons.every(lesson => lesson.origin?.kind === 'mathlib')).toBe(true);
  await context.setOffline(true);
  await finishLesson(page, pack.lessons[0], pack.aliases);
  await page.getByRole('button', { name: 'もう一度練習' }).click();
  await board(page).click();
  await finishLesson(page, pack.lessons[0], pack.aliases);
  await page.locator('#next-button').click();
  await board(page).click();
  await expect(page.locator('#progress-text')).toContainText('0');
  await expect.poll(() => origins.size).toBe(1);
  expect([...origins]).toEqual([new URL(page.url()).origin]);
  expect(sockets).toEqual([]);
});

test('E11: IME composition、貼付、drop、長押しと修飾キーを採点しない', async ({ page }) => {
  await openFixture(page, '∀ x', [['all', '∀']]);
  await page.getByRole('button', { name: startName }).click();
  const before = await visibleState(page);
  const surface = board(page);
  await surface.focus();
  await expect(surface).toBeFocused();
  await surface.evaluate(el => {
    el.dispatchEvent(new CompositionEvent('compositionstart', { bubbles: true, data: 'あ' }));
    el.dispatchEvent(new KeyboardEvent('keydown', { key: 'あ', bubbles: true, isComposing: true }));
    el.dispatchEvent(new CompositionEvent('compositionend', { bubbles: true, data: '∀' }));
    const data = new DataTransfer(); data.setData('text/plain', '∀');
    el.dispatchEvent(new ClipboardEvent('paste', { bubbles: true, clipboardData: data }));
    el.dispatchEvent(new DragEvent('drop', { bubbles: true, dataTransfer: data }));
  });
  await page.keyboard.press('Control+a');
  await page.keyboard.press('Meta+a');
  await surface.evaluate(el => el.dispatchEvent(new KeyboardEvent('keydown', { key: 'x', bubbles: true, repeat: true })));
  const afterIgnoredInputs = await visibleState(page);
  expect(afterIgnoredInputs.progress).toBe(before.progress);
  expect(afterIgnoredInputs.pending).toBe(before.pending);
  await expect(page.getByRole('alert')).toContainText('英数入力で入力名を打ってください');
  await surface.focus();
  await page.keyboard.press('Backslash');
  await expect(page.getByRole('alert')).toBeHidden();
  await expect(page.locator('#practice-board .pending-inline')).toContainText('\\');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('button', { name: '再開' })).toBeVisible();
  expect(await page.locator('#progress-text').textContent()).toBe(before.progress);

  const jisPage = await page.context().newPage();
  await openFixture(jisPage, '∀ x', [['all', '∀']]);
  await jisPage.getByRole('button', { name: startName }).click();
  const jisBoard = board(jisPage);
  await jisBoard.focus();
  await jisBoard.evaluate(el => el.dispatchEvent(new KeyboardEvent('keydown', { key: '¥', code: 'IntlYen', bubbles: true, cancelable: true })));
  const jisPending = jisPage.locator('#practice-board .pending-inline');
  await expect(jisPending).toContainText('\\');
  await jisBoard.evaluate(el => el.dispatchEvent(new KeyboardEvent('keydown', { key: '¥', code: 'Digit2', bubbles: true, cancelable: true })));
  await expect(jisPending).toContainText('\\');
  await jisPage.close();
});

test('E12: 最大300単位で現在位置とキャレットを保ち、Chromium keydownから次フレームを測る', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'chromium', 'フレーム性能の暫定基準は Chromium のみで測定');
  const text = 'x'.repeat(300);
  await openFixture(page, text, [['all', '∀']]);
  await page.getByRole('button', { name: startName }).click();
  await page.setViewportSize({ width: 390, height: 844 });
  await expect(board(page)).toBeVisible();
  await expect(page.locator('#code-content .is-current')).toBeVisible();
  const current = await page.locator('#code-content .is-current').boundingBox();
  expect(current).not.toBeNull();
  expect(current.x).toBeGreaterThanOrEqual(0);
  expect(current.y).toBeGreaterThanOrEqual(0);
  expect(current.x + current.width).toBeLessThanOrEqual(390);
  expect(current.y + current.height).toBeLessThanOrEqual(844);
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth > innerWidth);
  expect(overflow).toBe(false);
  await page.evaluate(() => { document.documentElement.style.zoom = '2'; });
  await expect(board(page)).toBeVisible();
  await page.evaluate(() => { document.documentElement.style.zoom = '1'; });

  const raw = [];
  for (let batch = 0; batch < 3; batch++) {
    for (let i = 0; i < 100; i++) {
      await page.evaluate(() => {
        const surface = document.querySelector('#practice-board');
        window.__nextFrameSample = new Promise(resolve => {
        const listener = event => {
          if (event.key !== 'x') return;
          const t0 = performance.now();
          requestAnimationFrame(() => { surface.removeEventListener('keydown', listener, true); resolve(performance.now() - t0); });
        };
        surface.addEventListener('keydown', listener, true);
        });
      });
      await page.keyboard.press('x');
      raw.push(await page.evaluate(() => window.__nextFrameSample));
    }
  }
  // Each sample is retained in test output for review; no rounded or averaged-only record.
  console.log(`E12 Chromium keydown-to-next-frame raw ms (300): ${JSON.stringify(raw)}`);
  const sorted = [...raw].sort((a, b) => a - b);
  const p95 = sorted[Math.ceil(sorted.length * 0.95) - 1];
  expect(raw).toHaveLength(300);
  expect(p95).toBeLessThanOrEqual(50);
  await expect(page.locator('#progress-text')).toHaveText('300 / 300');
  await expect(page.locator('#result-panel')).toBeVisible();
  await expect(page.locator('#result-panel')).toContainText('100%');
});
