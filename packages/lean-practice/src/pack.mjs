import { createDict } from './domain/aliases.mjs';
import { validateText } from './domain/units.mjs';

const LOAD_TIMEOUT_MS = 10_000;
const SHA256_HEX = /^[a-f0-9]{64}$/;

function validatePack(pack) {
  if (!pack || typeof pack !== 'object' || Array.isArray(pack)) throw new Error('パックの形式が正しくありません');
  if (pack.schema !== 1) throw new Error('未対応のパック形式です');
  if (typeof pack.dictCommit !== 'string' || !/^[a-f0-9]{40}$/.test(pack.dictCommit)) throw new Error('辞書の版が正しくありません');
  if (!Array.isArray(pack.aliases) || pack.aliases.length === 0) throw new Error('辞書が空か、形式が正しくありません');
  const keys = new Set();
  const dict = createDict(pack.aliases.map((pair, index) => {
    if (!Array.isArray(pair) || pair.length !== 2 || typeof pair[0] !== 'string' || typeof pair[1] !== 'string' || !/^[!-~]+$/.test(pair[0])) {
      throw new Error(`辞書の ${index + 1} 件目が正しくありません`);
    }
    if (keys.has(pair[0])) throw new Error('辞書に重複した入力名があります');
    keys.add(pair[0]);
    if ([...pair[1]].length !== 1 || /^[\x20-\x7e]$/.test(pair[1]) || /[\p{C}\p{M}\p{Z}]/u.test(pair[1])) {
      throw new Error(`辞書の ${index + 1} 件目の記号が正しくありません`);
    }
    return pair;
  }));
  if (!Array.isArray(pack.lessons) || pack.lessons.length === 0) throw new Error('問題が空か、形式が正しくありません');
  const ids = new Set();
  const texts = new Set();
  for (const lesson of pack.lessons) {
    if (!lesson || typeof lesson !== 'object' || typeof lesson.id !== 'string' || !/^[a-z0-9][a-z0-9-]*$/.test(lesson.id)) throw new Error('問題 ID が正しくありません');
    if (ids.has(lesson.id)) throw new Error('問題 ID が重複しています');
    ids.add(lesson.id);
    if (typeof lesson.title !== 'string' || !lesson.title.trim()) throw new Error(`${lesson.id}: 問題名がありません`);
    if (typeof lesson.text !== 'string' || typeof lesson.sha256 !== 'string' || !SHA256_HEX.test(lesson.sha256)) throw new Error(`${lesson.id}: 本文またはハッシュが正しくありません`);
    if (texts.has(lesson.text)) throw new Error('問題本文が重複しています');
    texts.add(lesson.text);
    const origin = lesson.origin;
    if (!origin || !['local', 'mathlib'].includes(origin.kind)) throw new Error(`${lesson.id}: 出典が正しくありません`);
    if (origin.kind === 'mathlib' && (typeof origin.commit !== 'string' || !/^[a-f0-9]{40}$/.test(origin.commit) || typeof origin.path !== 'string' || !Number.isInteger(origin.first) || !Number.isInteger(origin.last) || origin.first < 1 || origin.last < origin.first || !/^[a-f0-9]{40}$/.test(origin.blob) || typeof origin.toolchain !== 'string')) {
      throw new Error(`${lesson.id}: mathlib 出典情報が正しくありません`);
    }
    validateText(lesson.id, lesson.text, dict);
  }
  return dict;
}

async function verifyLessonHashes(lessons) {
  if (!globalThis.crypto?.subtle) throw new Error('この環境では暗号化ハッシュを検証できません');
  for (const lesson of lessons) {
    const bytes = new TextEncoder().encode(lesson.text.replace(/\r\n?/g, '\n'));
    const digest = await crypto.subtle.digest('SHA-256', bytes);
    const actual = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
    if (actual !== lesson.sha256) throw new Error(`${lesson.id}: 本文のハッシュが一致しません`);
  }
}

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const child of Object.values(value)) deepFreeze(child);
  }
  return value;
}

export function createLoader(hash, onSuccess, onFailure) {
  if (!SHA256_HEX.test(hash)) throw new TypeError('pack hash must be a lowercase SHA-256 hex string');
  let requestId = 0;
  let active = null;

  return function load() {
    if (active) return active.promise;
    const id = ++requestId;
    const controller = new AbortController();
    let timedOut = false;
    const request = { controller, timer: null, promise: null };
    active = request;
    request.timer = setTimeout(() => {
      if (active !== request || id !== requestId) return;
      timedOut = true;
      requestId++;
      active = null;
      controller.abort();
      onFailure('読込がタイムアウトしました。もう一度お試しください。');
    }, LOAD_TIMEOUT_MS);

    request.promise = (async () => {
      let pack;
      try {
        if (!globalThis.crypto?.subtle) throw new Error('このブラウザーはパック検証に必要な機能に対応していません。対応ブラウザーで開いてください。');
        const response = await fetch(`./packs/${hash}.json`, { signal: controller.signal });
        if (!response.ok) throw new Error(response.status === 404 ? 'パックが見つかりません' : `取得に失敗しました (HTTP ${response.status})`);
        const bytes = await response.arrayBuffer();
        const digest = await crypto.subtle.digest('SHA-256', bytes);
        const actual = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('');
        if (actual !== hash) throw new Error('パックのハッシュが一致しません');
        pack = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
        validatePack(pack);
        await verifyLessonHashes(pack.lessons);
        if (active !== request || id !== requestId) return;
        deepFreeze(pack);
        active = null;
        clearTimeout(request.timer);
      } catch (error) {
        if (active !== request || id !== requestId || timedOut) return;
        active = null;
        clearTimeout(request.timer);
        const message = error instanceof TypeError
          ? '通信に失敗しました。接続を確認して、もう一度お試しください。'
          : error instanceof Error ? error.message : 'パックを読み込めませんでした';
        onFailure(/Intl\.Segmenter/.test(message)
          ? 'このブラウザーは文字の分割に必要な機能に対応していません。対応ブラウザーで開いてください。'
          : message);
        return;
      }
      if (active === null && id === requestId) onSuccess(pack);
    })();
    return request.promise;
  };
}
