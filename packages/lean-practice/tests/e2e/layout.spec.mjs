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

for (const width of [390, 639, 640, 719, 734, 1280]) {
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

test('原版のbreakpoint寸法とフォント読込後の幅を守る', async ({ page }) => {
  for (const width of [639, 640]) {
    await page.setViewportSize({ width, height: 844 });
    await openFixture(page, '∀→', [['all', '∀'], ['to', '→']]);
    await page.evaluate(() => document.fonts.ready);
    const metrics = await page.evaluate(() => {
      const card = document.querySelector('.code-card');
      const code = document.querySelector('#code-content');
      const filename = document.querySelector('#file-name');
      const computed = getComputedStyle(code);
      return {
        height: card.getBoundingClientRect().height,
        fontSize: parseFloat(computed.fontSize),
        fontFamily: computed.fontFamily,
        fontLoaded: document.fonts.check(`${computed.fontSize} "Fira Code"`),
        filenameVisible: getComputedStyle(filename).display !== 'none',
      };
    });
    expect(metrics.height).toBe(width < 640 ? 250 : 420);
    expect(metrics.fontSize).toBe(width < 640 ? 12 : 24);
    expect(metrics.fontFamily).toMatch(/Fira Code/);
    expect(metrics.fontLoaded).toBe(true);
    expect(metrics.filenameVisible).toBe(width >= 640);
    await expectNoHorizontalOverflow(page, width);
  }
});

test('200%拡大・600単位で折り返しと内部スクロールを保つ', async ({ page }) => {
  await page.setViewportSize({ width: 780, height: 844 });
  const text = `${'x'.repeat(59)}\n`.repeat(9) + 'x'.repeat(60);
  expect(Array.from(text)).toHaveLength(600);
  await openFixture(page, text, [['all', '∀']]);
  await page.evaluate(async () => {
    await document.fonts.ready;
    document.documentElement.style.zoom = '2';
  });
  const dimensions = await board(page).evaluate(node => ({
    clientWidth: node.clientWidth,
    scrollWidth: node.scrollWidth,
    clientHeight: node.clientHeight,
    scrollHeight: node.scrollHeight,
  }));
  expect(dimensions.scrollWidth).toBeLessThanOrEqual(dimensions.clientWidth + 1);
  expect(dimensions.scrollHeight).toBeGreaterThan(dimensions.clientHeight);
  await board(page).evaluate(node => { node.scrollTop = node.scrollHeight; });
  const scroll = await board(page).evaluate(node => ({ top: node.scrollTop, max: node.scrollHeight - node.clientHeight }));
  expect(scroll.top).toBeGreaterThan(0);
  expect(scroll.top).toBeGreaterThanOrEqual(scroll.max - 2);
  await expectNoHorizontalOverflow(page, 780);
});

test('未訂正の末尾誤打で面のcaretを表示する', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 844 });
  await openFixture(page, 'x y', [['all', '∀']]);
  await page.keyboard.press('x');
  await page.keyboard.press('Space');
  await page.keyboard.press('z');
  await expect(page.locator('#code-content .code-unit.is-error')).toHaveCount(1);
  await expect(board(page)).toHaveClass(/at-end/);
  const caret = await board(page).evaluate(node => {
    const style = getComputedStyle(node, '::after');
    return {
      content: style.content,
      borderLeftWidth: style.borderLeftWidth,
      left: node.style.getPropertyValue('--end-caret-x'),
      top: node.style.getPropertyValue('--end-caret-y'),
    };
  });
  expect(caret.content).toBe('""');
  expect(caret.borderLeftWidth).toBe('3px');
  expect(caret.left).not.toBe('');
  expect(caret.top).not.toBe('');
});

test('折返し境界で打鍵・略記途中・Backspace後も各本文文字の行を固定する', async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 844 });
  const prefix = 'lemma pointwise_smul_le_iff0 (ha : a != ';
  const tail = '0) : a * S < T = S < a-1 * T := smul_set_subset_iff0 ha';
  const text = `${prefix}∀${tail}`;
  await openFixture(page, text, [['all', '∀']]);
  await expect(board(page)).toBeFocused();
  await page.evaluate(() => document.fonts.ready);

  const rowPositions = () => page.locator('#code-content .code-unit').evaluateAll(nodes =>
    nodes.map(node => Math.round(node.getBoundingClientRect().top * 10) / 10));
  const baseline = await rowPositions();
  expect(new Set(baseline).size).toBeGreaterThan(1);
  const expectRowsUnchanged = async () => expect.poll(rowPositions).toEqual(baseline);

  for (const key of prefix) {
    await page.keyboard.press(key === ' ' ? 'Space' : key);
    await expectRowsUnchanged();
  }
  await page.keyboard.press('Backslash');
  await expectRowsUnchanged();
  for (const key of ['a', 'l', 'l']) {
    await page.keyboard.press(key);
    await expectRowsUnchanged();
  }
  await page.keyboard.press('Backspace');
  await expectRowsUnchanged();
  await page.keyboard.press('l');
  await expectRowsUnchanged();
  await page.keyboard.press('Enter');
  await expectRowsUnchanged();
  for (const key of tail.slice(0, -1)) {
    await page.keyboard.press(key === ' ' ? 'Space' : key);
    await expectRowsUnchanged();
  }
  await page.keyboard.press(tail.at(-1));
  await expect(page.locator('#result-panel')).toBeVisible();
});

test('旧先頭題のASCII相当で単語境界と空白の行を毎打鍵維持する', async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 844 });
  const text = 'lemma pointwise_smul_le_iff0 (ha : a != 0) : a * S < T = S < a-1 * T := smul_set_subset_iff0 ha';
  await openFixture(page, text, [['all', '∀']]);
  await expect(board(page)).toBeFocused();
  const units = Array.from(text);
  await expect(page.locator('#code-content')).toHaveText(text);
  await page.evaluate(() => document.fonts.ready);

  const rowPositions = () => page.locator('#code-content .code-unit').evaluateAll(nodes =>
    nodes.map(node => Math.round((node.getBoundingClientRect().top + node.closest('#practice-board').scrollTop) * 10) / 10));
  const baseline = await rowPositions();
  for (const unit of units.slice(0, -1)) {
    if (unit === ' ') await page.keyboard.press('Space');
    else await page.keyboard.press(unit);
    expect(await rowPositions()).toEqual(baseline);
  }
  await page.keyboard.press(units.at(-1));
  await expect(page.locator('#result-panel')).toBeVisible();
});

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
