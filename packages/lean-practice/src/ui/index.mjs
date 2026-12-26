import { resumeOnKey } from './Pause.mjs';
import { createBoard } from './Board.mjs';
import { renderHint } from './Hint.mjs';

const byId = (root, id) => root.querySelector(`#${id}`);
const hidden = (root, id, value) => { const node = byId(root, id); if (node) node.hidden = !value; };

function duration(ms = 0) {
  const seconds = Math.floor(ms / 1000);
  return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
}

export function mountUI({ root, actions }) {
  const updateBoard = createBoard(root);
  const symbolDialog = byId(root, 'symbol-dialog');
  const symbolButton = byId(root, 'symbol-list-toggle');
  let view = {};
  let selectedSymbol = '';
  let symbolIntent = null;
  let symbolReturn = null;
  const listeners = [];
  const on = (node, type, handler, options) => {
    if (!node) return;
    node.addEventListener(type, handler, options);
    listeners.push(() => node.removeEventListener(type, handler, options));
  };
  const act = (name, ...args) => actions?.[name]?.(...args);
  const captureSymbolIntent = () => ({
    generation: view.generation,
    active: view.run?.phase === 'ready' || view.run?.phase === 'live',
    done: view.run?.phase === 'done',
  });

  const resume = () => act('resume', { generation: view.generation, source: 'button' });
  on(byId(root, 'resume-button'), 'click', resume);
  on(root.ownerDocument, 'keydown', event => resumeOnKey(event, root, resume), true);
  on(byId(root, 'retry-button'), 'click', () => act('retry'));
  on(byId(root, 'next-button'), 'click', () => act('next'));
  on(byId(root, 'reload-button'), 'click', () => act('reloadPack'));

  on(root, 'click', event => {
    const surface = event.target.closest?.('[data-practice-surface]');
    if (!surface || event.target.closest('button, input, select, textarea, a')) return;
    if (view.run?.phase === 'paused') act('resume', { generation: view.generation, source: 'surface' });
    else surface.focus();
  });
  on(symbolButton, 'pointerdown', () => { symbolIntent = captureSymbolIntent(); });
  on(root, 'keydown', event => {
    if (event.target.matches?.('[data-practice-surface]') && event.key === 'Tab' && !event.shiftKey && view.run?.phase !== 'done') {
      symbolIntent = captureSymbolIntent();
    }
    if (event.repeat && event.target.closest?.('button')) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);
  on(root, 'focusin', event => {
    if (symbolIntent && event.target !== symbolButton && !symbolDialog?.contains(event.target)) symbolIntent = null;
  });

  on(symbolButton, 'click', () => {
    const intent = symbolIntent;
    symbolIntent = null;
    const sameGeneration = intent?.generation === view.generation;
    symbolReturn = {
      generation: view.generation,
      wasActive: Boolean(sameGeneration && intent.active),
      wasDone: Boolean(sameGeneration && intent.done),
    };
    const search = byId(root, 'symbol-search');
    if (search) search.value = '';
    selectedSymbol = '';
    const detail = byId(root, 'lookup-detail');
    if (detail) detail.textContent = '記号を選択してください。';
    if (symbolDialog && !symbolDialog.open) symbolDialog.showModal();
    buildLookup();
    if (view.run?.phase === 'ready' || view.run?.phase === 'live') {
      act('pause', { generation: view.generation, source: 'symbols' });
    }
  });
  on(byId(root, 'symbol-search'), 'input', event => {
    const query = event.target.value.toLocaleLowerCase();
    for (const chip of root.querySelectorAll('.symbol-chip')) chip.hidden = !chip.dataset.search.includes(query);
  });
  on(byId(root, 'dialog-close'), 'click', () => symbolDialog?.close());
  on(symbolDialog, 'click', event => { if (event.target === symbolDialog) symbolDialog.close(); });
  on(symbolDialog, 'close', () => {
    const returned = symbolReturn;
    symbolReturn = null;
    if (!returned || returned.generation !== view.generation || root.ownerDocument.hidden) return;
    if (returned.wasDone) {
      byId(root, 'practice-board')?.focus();
    } else if (returned.wasActive && view.canResumeSymbols !== false) {
      act('resume', { generation: returned.generation, source: 'symbols' });
      byId(root, 'practice-board')?.focus();
    } else {
      symbolButton?.focus();
    }
  });

  function namesFor(symbol) {
    const names = view.dict?.names?.(symbol);
    return Array.isArray(names) ? names : (view.pack?.aliases || []).filter(([, value]) => value === symbol).map(([name]) => `\\${name}`).sort();
  }

  function buildLookup() {
    const grid = byId(root, 'symbol-grid');
    if (!grid) return;
    grid.replaceChildren();
    const symbols = [...new Set((view.pack?.aliases || []).map(([, symbol]) => symbol))].sort((a, b) => a.localeCompare(b, 'ja'));
    for (const symbol of symbols) {
      const button = root.ownerDocument.createElement('button');
      button.type = 'button';
      button.className = 'symbol-chip';
      button.textContent = symbol;
      button.setAttribute('aria-label', `記号 ${symbol}`);
      button.dataset.search = `${symbol} ${namesFor(symbol).join(' ')}`.toLocaleLowerCase();
      button.classList.toggle('is-selected', selectedSymbol === symbol);
      button.addEventListener('click', () => {
        selectedSymbol = symbol;
        for (const chip of grid.querySelectorAll('.symbol-chip')) chip.classList.toggle('is-selected', chip === button);
        byId(root, 'lookup-detail').textContent = `${symbol}　${namesFor(symbol).join('　')}`;
      });
      grid.append(button);
    }
  }

  function renderControls() {
    const phase = view.run?.phase;
    hidden(root, 'resume-button', phase === 'paused');
    hidden(root, 'retry-button', phase === 'done');
    hidden(root, 'next-button', phase === 'done' && Boolean(view.pack?.lessons?.length));
    hidden(root, 'reload-button', view.status === 'error');
    if (symbolButton) symbolButton.disabled = view.status !== 'ready' || !view.pack;
    const next = byId(root, 'next-button');
    if (next) next.textContent = '次へ';

    const error = byId(root, 'error-panel');
    if (error) {
      error.hidden = !view.error;
      error.textContent = view.error || '';
    }
    const result = byId(root, 'result-panel');
    if (!result) return;
    result.hidden = phase !== 'done';
    if (phase === 'done') {
      const total = view.units?.length ?? Array.from(view.lesson?.text || '').length;
      const ratio = view.run.ok + view.run.bad ? Math.round(view.run.ok / (view.run.ok + view.run.bad) * 100) : null;
      result.innerHTML = `<div class="result-heading">練習完了</div><div class="result-stats"><div><b>${total}</b><small>文字</small></div><div><b>${view.run.ok}</b><small>受理打鍵</small></div><div><b>${duration(view.run.activeMs)}</b><small>練習時間</small></div><div><b>${view.run.bad}</b><small>誤打</small></div><div><b>${ratio == null ? '—' : `${ratio}%`}</b><small>受理率</small></div></div><p>Tab で次へ</p>`;
    }
  }

  function render(nextView = {}) {
    view = nextView;
    const lesson = view.lesson || (view.pack?.lessons || []).find(item => item.id === view.run?.lessonId);
    const fileName = byId(root, 'file-name');
    if (fileName) fileName.textContent = lesson?.origin?.path || '';
    updateBoard(view);
    renderHint(root, view);
    root.dataset.phase = view.run?.phase || 'ready';
    renderControls();
  }

  return { render, destroy() { listeners.forEach(remove => remove()); } };
}
