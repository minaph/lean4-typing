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
  const select = byId(root, 'lesson-select');
  const symbolDialog = byId(root, 'symbol-dialog');
  let view = {};
  let changeDialogOpen = false;
  let selectedSymbol = '';
  const listeners = [];
  const on = (node, type, handler, options) => {
    if (!node) return;
    node.addEventListener(type, handler, options);
    listeners.push(() => node.removeEventListener(type, handler, options));
  };
  const act = (name, ...args) => actions?.[name]?.(...args);

  on(byId(root, 'start-button'), 'click', () => act('start'));
  on(byId(root, 'pause-button'), 'click', () => act('pause'));
  on(byId(root, 'resume-button'), 'click', () => act('resume'));
  on(byId(root, 'retry-button'), 'click', () => act('retry'));
  on(byId(root, 'next-button'), 'click', () => act('next'));
  on(byId(root, 'reload-button'), 'click', () => act('reloadPack'));
  on(select, 'change', () => act('choose', select.value));
  on(root, 'click', event => {
    const surface = event.target.closest?.('[data-practice-surface]');
    if (!surface || event.target.closest('button, select, summary, a')) return;
    if (view.run?.phase === 'paused') act('resume');
    else if (!view.started && view.status === 'ready') act('start');
  });
  on(root, 'keydown', event => {
    if (event.repeat && event.target.closest?.('button')) {
      event.preventDefault();
      event.stopImmediatePropagation();
    }
  }, true);

  on(byId(root, 'change-cancel'), 'click', () => {
    changeDialogOpen = false;
    byId(root, 'change-dialog')?.close();
    act('cancel');
  });
  on(byId(root, 'change-confirm'), 'click', () => {
    changeDialogOpen = false;
    byId(root, 'change-dialog')?.close();
    act('confirm');
  });
  on(byId(root, 'change-dialog'), 'close', event => {
    if (changeDialogOpen && !event.currentTarget.open) {
      changeDialogOpen = false;
      act('cancel');
    }
  });

  on(byId(root, 'symbol-list-toggle'), 'click', () => {
    const search = byId(root, 'symbol-search');
    if (search) search.value = '';
    selectedSymbol = '';
    const detail = byId(root, 'lookup-detail');
    if (detail) detail.textContent = '記号を選択してください。';
    if (symbolDialog && !symbolDialog.open) symbolDialog.showModal();
    buildLookup();
    act('pause');
  });
  on(byId(root, 'symbol-search'), 'input', event => {
    const query = event.target.value.toLocaleLowerCase();
    for (const chip of root.querySelectorAll('.symbol-chip')) chip.hidden = !chip.dataset.search.includes(query);
  });
  on(byId(root, 'dialog-close'), 'click', () => symbolDialog?.close());
  on(symbolDialog, 'click', event => { if (event.target === symbolDialog) symbolDialog.close(); });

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
        act('lookup', symbol);
      });
      grid.append(button);
    }
  }

  function renderControls() {
    const phase = view.run?.phase || 'ready';
    hidden(root, 'start-button', view.status === 'ready' && !view.started);
    hidden(root, 'pause-button', phase === 'live' || (view.started && phase === 'ready'));
    hidden(root, 'resume-button', phase === 'paused');
    hidden(root, 'retry-button', Boolean(view.started) && (phase === 'done' || (view.run?.ok || 0) + (view.run?.bad || 0) > 0));
    hidden(root, 'next-button', phase === 'done');
    hidden(root, 'reload-button', view.status === 'error');
    if (select) select.hidden = view.status === 'loading' || view.status === 'error' || !view.pack;
    const symbolToggle = byId(root, 'symbol-list-toggle');
    if (symbolToggle) symbolToggle.disabled = view.status === 'loading' || view.status === 'error' || !view.pack;
    const next = byId(root, 'next-button');
    if (next) next.textContent = view.hasNext === false ? '最初へ (Tab)' : '次へ (Tab)';

    const retry = byId(root, 'retry-button');
    retry?.classList.toggle('secondary-action', phase === 'live' || phase === 'paused');
    const change = byId(root, 'change-dialog');
    if (change && view.confirmChange && !change.open && !changeDialogOpen) {
      change.showModal();
      changeDialogOpen = true;
    } else if (change && !view.confirmChange && change.open) {
      change.close();
      changeDialogOpen = false;
    }
    const error = byId(root, 'error-panel');
    if (error) {
      error.hidden = !view.error;
      error.textContent = view.error || '';
    }
    const result = byId(root, 'result-panel');
    result.hidden = phase !== 'done';
    if (phase === 'done') {
      const total = view.units?.length ?? Array.from(view.lesson?.text || '').length;
      const ratio = view.run.ok + view.run.bad ? Math.round(view.run.ok / (view.run.ok + view.run.bad) * 100) : null;
      result.innerHTML = `<div class="result-heading">練習完了</div><div class="result-stats"><div><b>${total}</b><small>文字</small></div><div><b>${view.run.ok}</b><small>受理打鍵</small></div><div><b>${duration(view.run.activeMs)}</b><small>練習時間</small></div><div><b>${view.run.bad}</b><small>誤打</small></div><div><b>${ratio == null ? '—' : `${ratio}%`}</b><small>受理率</small></div></div>`;
    }
  }

  function render(nextView = {}) {
    view = nextView;
    const lesson = view.lesson || (view.pack?.lessons || []).find(item => item.id === view.run?.lessonId);
    if (select && view.pack?.lessons && select.options.length !== view.pack.lessons.length) {
      select.replaceChildren(...view.pack.lessons.map(item => {
        const option = root.ownerDocument.createElement('option');
        option.value = item.id;
        option.textContent = item.title;
        return option;
      }));
    }
    if (select && view.run?.lessonId && !view.confirmChange) select.value = view.run.lessonId;

    const fileName = byId(root, 'file-name');
    if (fileName) fileName.textContent = lesson?.origin?.path || '';
    updateBoard(view);
    renderHint(root, view);

    const done = Math.min(view.run?.correctIndex ?? 0, view.units?.length || 0);
    byId(root, 'progress-text').textContent = `${done} / ${view.units?.length || 0}`;
    root.dataset.phase = view.run?.phase || 'ready';

    const source = byId(root, 'source-links');
    source.replaceChildren();
    const origin = lesson?.origin;
    if (origin) {
      const detail = root.ownerDocument.createElement('span');
      detail.textContent = `${origin.path || ''}${origin.first ? ` · 行 ${origin.first}–${origin.last}` : ''}`;
      source.append(detail);
      if (origin.path && (origin.commit || origin.blob)) {
        const link = root.ownerDocument.createElement('a');
        const sha = origin.commit || origin.blob;
        link.href = `https://github.com/leanprover-community/mathlib4/blob/${sha}/${origin.path}${origin.first ? `#L${origin.first}-L${origin.last || origin.first}` : ''}`;
        link.textContent = 'mathlib4 で開く';
        link.target = '_blank';
        link.rel = 'noreferrer';
        source.append(link);
      }
    }
    renderControls();
  }

  return { render, destroy() { listeners.forEach(remove => remove()); } };
}
