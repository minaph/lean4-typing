import { resumeOnKey } from './Pause.mjs';
import { showResults } from './Results.mjs';
import { createBoard } from './Board.mjs';
import { renderHint } from './Hint.mjs';

const byId = (root, id) => root.querySelector(`#${id}`);
const hidden = (root, id, value) => { const node = byId(root, id); if (node) node.hidden = !value; };

export function mountUI({ root, actions }) {
  const result = byId(root, 'result-panel');
  let chart;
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
  on(result, 'keydown', event => {
    if (event.key !== 'Tab' || event.altKey || event.metaKey || event.ctrlKey) return;
    event.preventDefault();
    if (event.repeat) return;
    if (event.shiftKey) byId(root, 'retry-button').focus();
    else act('next');
  });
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
      result.focus();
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

    const error = byId(root, 'error-panel');
    if (error) {
      error.hidden = !view.error;
      error.textContent = view.error || '';
    }
    const done = phase === 'done';
    root.querySelector('.code-card').hidden = done;
    if (done && result.hidden) {
      result.hidden = false;
      chart = showResults(result, view);
      result.focus();
    } else if (!done && !result.hidden) {
      chart?.destroy();
      chart = null;
      result.hidden = true;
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

  return { render, destroy() { chart?.destroy(); listeners.forEach(remove => remove()); } };
}
