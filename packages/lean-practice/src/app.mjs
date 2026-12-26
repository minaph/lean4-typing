import { createLoader } from './pack.mjs';
import { split } from './domain/units.mjs';
import { createDict } from './domain/aliases.mjs';
import { newRun, reduce } from './domain/run.mjs';
import { bindInput } from './input.mjs';
import { mountUI } from './ui/index.mjs';

const PACK_HASH = '__PACK_HASH__';

export function selectInitialIndex(lessons, random = Math.random) {
  return lessons.length ? Math.floor(random() * lessons.length) : -1;
}

export function selectNextIndex(lessons, currentIndex, random = Math.random) {
  if (!lessons.length) return -1;
  if (lessons.length === 1) return currentIndex;
  const previousPath = lessons[currentIndex]?.origin?.path;
  let choices = lessons.map((_, index) => index).filter(index => index !== currentIndex && lessons[index]?.origin?.path !== previousPath);
  if (!choices.length) choices = lessons.map((_, index) => index).filter(index => index !== currentIndex);
  return choices[Math.floor(random() * choices.length)];
}

export function createApp({ root = document.querySelector('#app') } = {}) {
  if (!root) throw new Error('練習画面を表示できません。');
  let generation = 0;
  let lessonUnits = [];
  let completionTimes = [];
  let pack = null;
  let dict = createDict([]);
  let run = null;
  let selectedIndex = -1;
  let status = 'loading';
  let error = '';
  let boardAbort = null;
  let destroyed = false;
  // Set only by Esc, hidden, or pagehide; ordinary blur remains focus-resumable.
  let explicitResumeRequired = false;

  const ui = mountUI({ root, actions: {
    pause: options => dispatch({ type: 'PAUSE', ...options, generation: options?.generation ?? generation }),
    resume: options => dispatch({ type: 'RESUME', ...options }),
    retry: () => dispatch({ type: 'RETRY', generation }),
    next: () => dispatch({ type: 'NEXT', generation }),
    reloadPack: () => { if (status === 'error') load(); },
  } });

  const isVisible = () => !(root.ownerDocument ?? document).hidden;
  const hasModal = () => Boolean(root.querySelector('dialog[open]'));
  function view() {
    const lesson = pack?.lessons?.[selectedIndex] ?? null;
    const units = lesson && lesson.id === run?.lessonId ? lessonUnits : [];
    const currentUnit = run ? lessonUnits[run.i] ?? '' : '';
    return {
      status, pack, run, lesson, units, dict, completionTimes, currentUnit, currentIndex: run?.i ?? 0,
      hint: { names: dict.names(currentUnit), candidates: dict.candidates(currentUnit, run?.pending ?? ''), isExact: dict.isExact(currentUnit, run?.pending ?? '') },
      error, generation,
      canResumeSymbols: isVisible() && (run?.phase === 'done' || (run?.phase === 'paused' && !explicitResumeRequired)),
      hasNext: (pack?.lessons?.length ?? 0) > 0,
    };
  }
  function render() {
    if (!destroyed) ui.render(view());
  }
  function attachBoard() {
    boardAbort = new AbortController();
    const signal = boardAbort.signal;
    const doc = root.ownerDocument ?? document;
    const capturedGeneration = generation;
    const surface = root.querySelector('[data-practice-surface]');
    const current = () => capturedGeneration === generation && !destroyed;
    if (surface) {
      bindInput(surface, key => {
        if (!current()) return;
        if (key === 'Tab') dispatch({ type: 'NEXT', generation: capturedGeneration });
        else {
          dispatch({ type: 'KEY', key, generation: capturedGeneration });
          if (key === 'Esc' && run?.phase === 'paused') root.querySelector('#resume-button')?.focus();
        }
      }, () => {
        if (current() && run?.phase !== 'paused' && run?.phase !== 'done') {
          error = '英数入力で入力名を打ってください。';
          render();
        }
      }, signal, () => current() && run?.phase === 'done' && isVisible() && !hasModal());

      surface.addEventListener('blur', () => {
        if (current()) commit({ type: 'PAUSE', generation: capturedGeneration });
      }, { signal });
      surface.addEventListener('focus', () => {
        if (current() && run?.phase === 'paused' && !explicitResumeRequired && isVisible() && !hasModal()) {
          resume({ generation: capturedGeneration, source: 'focus' });
        }
      }, { signal });
    }
    const suspend = () => {
      if (!current()) return;
      explicitResumeRequired = true;
      commit({ type: 'PAUSE', generation: capturedGeneration });
    };
    doc.addEventListener('visibilitychange', () => { if (doc.hidden) suspend(); }, { signal });
    globalThis.addEventListener?.('pagehide', suspend, { signal });
  }
  function commit(event) {
    if (!run || event.generation !== generation) return false;
    const old = run;
    const now = performance.now();
    const next = reduce(old, event, now, lessonUnits, dict);
    if (next === old) return false;
    // Keep only the active time at each confirmed position, never the keys.
    if (next.correctIndex < old.correctIndex) completionTimes.length = next.correctIndex;
    if (next.correctIndex > old.correctIndex) {
      const elapsed = next.activeMs + (next.since == null ? 0 : now - next.since);
      for (let i = old.correctIndex; i < next.correctIndex; i++) {
        // Enter skips indentation. A symbol confirmed with Space counts both units.
        completionTimes[i] = i > old.correctIndex && lessonUnits[old.correctIndex] === '\n' ? null : elapsed;
      }
    }
    run = next;
    if (event.type === 'KEY') error = '';
    render();
    return true;
  }
  function begin(index) {
    if (!pack?.lessons?.[index]) return false;
    // Detach old-generation input before mutating state or replacing its surface.
    boardAbort?.abort();
    boardAbort = null;
    generation++;
    selectedIndex = index;
    completionTimes = [];
    lessonUnits = split(pack.lessons[index].text);
    run = newRun(generation, pack.lessons[index].id, PACK_HASH);
    explicitResumeRequired = false;
    error = '';
    status = 'ready';
    render();
    attachBoard();
    root.querySelector('[data-practice-surface]')?.focus();
    return true;
  }
  function resume({ generation: requestedGeneration, source = 'surface' } = {}) {
    if (requestedGeneration !== generation || !isVisible() || hasModal()) return;
    if (run?.phase === 'done') {
      if (source === 'symbols') root.querySelector('[data-practice-surface]')?.focus();
      return;
    }
    if (run?.phase !== 'paused') return;
    if (explicitResumeRequired && source !== 'surface' && source !== 'button') return;
    explicitResumeRequired = false;
    if (commit({ type: 'RESUME', generation })) root.querySelector('[data-practice-surface]')?.focus();
  }
  function dispatch(event) {
    if (destroyed || !event || typeof event.type !== 'string') return;
    switch (event.type) {
      case 'PAUSE':
        if (event.generation === generation) commit({ type: 'PAUSE', generation });
        return;
      case 'RESUME': resume(event); return;
      case 'RETRY':
        if (event.generation === generation && run?.phase === 'done') begin(selectedIndex);
        return;
      case 'NEXT':
        if (event.generation === generation && run?.phase === 'done' && pack?.lessons?.length) {
          begin(selectNextIndex(pack.lessons, selectedIndex));
        }
        return;
      case 'KEY':
        if (event.generation !== generation || run?.phase === 'paused' || run?.phase === 'done') return;
        if (event.key === 'Esc' && !run?.pending) explicitResumeRequired = true;
        commit(event);
        return;
      case 'IME':
        if (run?.phase === 'paused' || run?.phase === 'done') return;
        error = '英数入力で入力名を打ってください。';
        render();
        return;
      default: return;
    }
  }
  const loader = createLoader(PACK_HASH, value => {
    pack = value;
    dict = createDict(value.aliases);
    status = 'ready';
    error = '';
    const index = selectInitialIndex(value.lessons);
    if (index < 0) {
      status = 'error'; error = '教材が空です。'; render(); return;
    }
    begin(index);
  }, message => {
    status = 'error'; error = message; render();
  });
  function load() {
    if (pack || (status !== 'loading' && status !== 'error')) return;
    status = 'loading'; error = ''; render();
    return loader();
  }
  function getState() {
    return { status, generation, selectedLessonId: pack?.lessons[selectedIndex]?.id ?? null, run: run ? { ...run } : null, error };
  }
  function destroy() {
    destroyed = true;
    boardAbort?.abort();
    ui.destroy?.();
  }
  render();
  load();
  return { dispatch, getState, destroy };
}

if (typeof document !== 'undefined' && document.querySelector('#app')) createApp();
