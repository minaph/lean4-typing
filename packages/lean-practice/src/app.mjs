import { createLoader } from './pack.mjs';
import { split } from './domain/units.mjs';
import { createDict } from './domain/aliases.mjs';
import { newRun, reduce } from './domain/run.mjs';
import { bindInput } from './input.mjs';
import { mountUI } from './ui/index.mjs';

const PACK_HASH = '__PACK_HASH__';

export function createApp({ root = document.querySelector('#app') } = {}) {
  if (!root) throw new Error('練習画面を表示できません。');
  let generation = 0;
  let lessonUnits = [];
  let started = false;
  let pack = null;
  let dict = createDict([]);
  let run = null;
  let selectedIndex = 0;
  let status = 'loading';
  let error = '';
  let boardAbort = null;
  let destroyed = false;

  const ui = mountUI({ root, actions: {
    start: () => dispatch({ type: 'START' }),
    pause: () => dispatch({ type: 'PAUSE' }),
    resume: () => dispatch({ type: 'RESUME' }),
    choose: id => dispatch({ type: 'CHOOSE', lessonId: id }),
    cancel: () => dispatch({ type: 'CANCEL' }),
    confirm: () => dispatch({ type: 'CONFIRM' }),
    retry: () => dispatch({ type: 'RETRY' }),
    next: () => dispatch({ type: 'NEXT' }),
    reloadPack: () => { if (status === 'error') load(); },
    lookup: unit => dispatch({ type: 'LOOKUP', unit }),
  } });

  function view() {
    const lesson = pack?.lessons?.[selectedIndex] ?? null;
    const units = lesson && lesson.id === run?.lessonId ? lessonUnits : [];
    if (lesson && !units.length) lessonUnits = split(lesson.text);
    const currentUnit = run ? lessonUnits[run.i] ?? '' : '';
    const hint = { names: dict.names(currentUnit), candidates: dict.candidates(currentUnit, run?.pending ?? ''), isExact: dict.isExact(currentUnit, run?.pending ?? '') };
    return { status, pack, run, lesson, units, dict, currentUnit, currentIndex: run?.i ?? 0, hint, error, started, hasNext: (pack?.lessons?.length ?? 0) > 1 };
  }
  function render() {
    if (destroyed) return;
    ui.render(view());
  }
  function randomInitialIndex() {
    const count = pack?.lessons?.length ?? 0;
    return count ? Math.floor(Math.random() * count) : 0;
  }
  function randomNextIndex() {
    const lessons = pack?.lessons ?? [];
    if (lessons.length < 2) return selectedIndex;
    const previousPath = lessons[selectedIndex]?.origin?.path;
    let choices = lessons.map((_, index) => index).filter(index => index !== selectedIndex && lessons[index]?.origin?.path !== previousPath);
    if (!choices.length) choices = lessons.map((_, index) => index).filter(index => index !== selectedIndex);
    return choices[Math.floor(Math.random() * choices.length)];
  }
  function attachBoard() {
    boardAbort = new AbortController();
    const doc = root.ownerDocument ?? document;
    const capturedGeneration = generation;
    const surface = root.querySelector('[data-practice-surface]');
    if (surface) bindInput(surface, key => dispatch({ type: key === 'Tab' ? 'NEXT' : 'KEY', key, generation: capturedGeneration }), () => dispatch({ type: 'IME' }), boardAbort.signal, () => started && run?.phase === 'done');
    const pause = () => dispatch({ type: 'PAUSE', generation: capturedGeneration });
    doc.addEventListener('visibilitychange', () => { if (doc.hidden) pause(); }, { signal: boardAbort.signal });
    globalThis.addEventListener?.('pagehide', pause, { signal: boardAbort.signal });
    surface?.addEventListener('blur', pause, { signal: boardAbort.signal });
  }
  function commit(event) {
    if (!run) return;
    const old = run;
    const next = reduce(old, { ...event, generation: event.generation ?? generation }, performance.now(), lessonUnits, dict);
    if (next !== old) {
      run = next;
      if (event.type === 'KEY') error = '';
      render();
    }
  }
  function begin(index = selectedIndex, focus = started) {
    if (!pack || !pack.lessons[index]) return;
    boardAbort?.abort();
    boardAbort = null;
    generation++;
    selectedIndex = index;
    lessonUnits = split(pack.lessons[index].text);
    run = newRun(generation, pack.lessons[index].id, PACK_HASH);
    status = 'ready'; error = '';
    started = Boolean(focus);
    render();
    if (started) attachBoard();
    if (focus) root.querySelector('[data-practice-surface]')?.focus();
  }
  function dispatch(event) {
    if (destroyed || !event || typeof event.type !== 'string') return;
    switch (event.type) {
      case 'LOAD': if (status === 'error') load(); return;
      case 'START':
        if (!pack || status !== 'ready') return;
        if (!run) begin(0, true); else if (!started) { started = true; render(); attachBoard(); root.querySelector('[data-practice-surface]')?.focus(); }
        return;
      case 'IME':
        if (!started || !['ready', 'live'].includes(run?.phase)) return;
        error = '英数入力で入力名を打ってください。'; render(); return;
      case 'KEY': if (started && ['ready', 'live'].includes(run?.phase) && event.generation === generation) commit(event); return;
      case 'PAUSE': if (started) commit(event); return;
      case 'RESUME': started = true; commit(event); root.querySelector('[data-practice-surface]')?.focus(); return;
      case 'LOOKUP': if (started && (run?.phase === 'ready' || run?.phase === 'live')) commit({ type: 'PAUSE' }); return;
      case 'CHOOSE': {
        const index = pack?.lessons.findIndex(item => item.id === event.lessonId) ?? -1;
        if (index < 0 || index === selectedIndex) return;
        if (run?.phase !== 'done' && run && (run.phase === 'live' || run.ok + run.bad > 0)) { pendingIndex = index; ui.render({ ...view(), confirmChange: true }); }
        else begin(index);
        return;
      }
      case 'CANCEL': pendingIndex = null; render(); return;
      case 'CONFIRM': if (pendingIndex != null) { const index = pendingIndex; pendingIndex = null; begin(index); } return;
      case 'RETRY':
        if (run?.phase !== 'done' && run && (run.phase === 'live' || run.ok + run.bad > 0)) { pendingIndex = selectedIndex; ui.render({ ...view(), confirmChange: true, retrying: true }); }
        else begin(selectedIndex);
        return;
      case 'NEXT': if (run?.phase === 'done' && pack?.lessons?.length) begin(randomNextIndex(), true); return;
      default: return;
    }
  }
  let pendingIndex = null;
  const loader = createLoader(PACK_HASH, value => {
    pack = value; dict = createDict(value.aliases); status = 'ready'; error = '';
    begin(randomInitialIndex(), true);
  }, message => {
    status = 'error'; error = message; render();
  });
  function load() {
    if (pack || status !== 'loading' && status !== 'error') return;
    status = 'loading'; error = ''; render();
    return loader();
  }
  function getState() { return { status, generation, selectedLessonId: pack?.lessons[selectedIndex]?.id ?? null, run: run ? { ...run } : null, error }; }
  function destroy() { destroyed = true; boardAbort?.abort(); ui.destroy?.(); }
  render(); load();
  return { dispatch, getState, destroy };
}

if (typeof document !== 'undefined' && document.querySelector('#app')) {
  createApp();
}
