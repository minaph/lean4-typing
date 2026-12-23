import { createHash } from 'node:crypto';
import { expect } from '@playwright/test';

const digest = value => createHash('sha256').update(value).digest('hex');

/** Replace the built app's embedded pack digest and serve a deterministic lesson pack. */
export async function openFixture(page, text, aliases = [], additionalLessons = []) {
  await page.addInitScript(() => { Math.random = () => 0; });
  const makeLesson = (id, title, value) => {
    const lessonText = String(value);
    return {
      id, title, text: lessonText,
      sha256: digest(lessonText), origin: { kind: 'local' },
    };
  };
  const lesson = makeLesson('e2e-fixture', 'E2E fixture', text);
  const pack = {
    schema: 1,
    dictCommit: 'ae9dcd79a37a21bcda32ed8994532e06ce1253c9',
    aliases: aliases.map(pair => [String(pair[0]), String(pair[1])]),
    lessons: [lesson, ...additionalLessons.map((item, index) => makeLesson(
      String(item.id ?? `e2e-fixture-${index + 2}`),
      String(item.title ?? `E2E fixture ${index + 2}`),
      item.text,
    ))],
  };
  const bytes = `${JSON.stringify(pack)}\n`;
  const packHash = digest(bytes);
  await page.route('**/src/**/app.*.mjs', async route => {
    const response = await route.fetch();
    const source = await response.text();
    await route.fulfill({ response, body: source.replace(/const PACK_HASH = '[0-9a-f]+';/, `const PACK_HASH = '${packHash}';`) });
  });
  await page.route('**/packs/*.json', route => route.fulfill({
    status: 200, contentType: 'application/json; charset=utf-8', body: bytes,
  }));
  await page.goto('/');
  await expectLoaded(page);
  return lesson;
}

async function expectLoaded(page) {
  await expect(page.locator('#practice-board .code-unit').first()).toBeVisible();
}
