const hintStates = new WeakMap();
const announcedSymbols = new WeakMap();
const announcedErrors = new WeakMap();

function positionHint(state) {
  const { board, hint, view } = state;
  if (hint.hidden) return;
  const current = board.querySelector(`#code-content .code-unit[data-unit-index="${view.currentIndex ?? 0}"]`);
  if (!current) return;
  let anchor = current.getBoundingClientRect();
  const pending = board.querySelector('#pending-display.pending-inline');
  if (pending?.firstChild?.length) {
    const range = board.ownerDocument.createRange();
    range.setStart(pending.firstChild, Math.max(0, pending.firstChild.length - 1));
    range.setEnd(pending.firstChild, pending.firstChild.length);
    anchor = range.getBoundingClientRect();
  }
  const bounds = board.getBoundingClientRect();
  const left = anchor.left - bounds.left + board.scrollLeft + (pending?.firstChild?.length ? anchor.width : 0);
  const width = hint.offsetWidth || 120;
  hint.style.left = `${Math.max(board.scrollLeft + 8, Math.min(left, board.scrollLeft + board.clientWidth - width - 8))}px`;
  let top = anchor.bottom - bounds.top + board.scrollTop + 6;
  const height = hint.offsetHeight || 28;
  if (top + height > board.scrollTop + board.clientHeight - 6) {
    top = anchor.top - bounds.top + board.scrollTop - height - 6;
  }
  hint.style.top = `${Math.max(board.scrollTop + 4, top)}px`;
}

export function renderHint(root, view) {
  const hint = root.querySelector('#practice-hint');
  const board = root.querySelector('#practice-board');
  if (!hint || !board) return;
  const unit = view.currentUnit ?? '';
  const names = view.hint?.names ?? [];
  const symbolWork = Boolean(unit && !/^[\x20-\x7e]$/.test(unit) && unit !== '\n');
  const run = view.run;
  const correctIndex = run?.correctIndex ?? 0;
  const hasIncorrect = !!run && run.i > correctIndex;
  const pending = hasIncorrect ? '' : (run?.pending ?? '');
  board.classList.toggle('has-symbol-hint', symbolWork && !hasIncorrect);
  const announcement = root.querySelector('#hint-announcement');
  if (hasIncorrect && announcement && announcedErrors.get(root) !== run.generation) {
    announcement.textContent = '誤打です。BS で入力境界に戻れます。';
    announcedErrors.set(root, run.generation);
  } else if (symbolWork && announcement && announcedSymbols.get(root) !== unit) {
    announcement.textContent = `${unit} ${names.join(' ')}`;
    announcedSymbols.set(root, unit);
  }
  if (run?.phase === 'done' || hasIncorrect || (!symbolWork && run?.phase !== 'paused')) {
    hint.hidden = true;
    return;
  }

  hint.hidden = false;
  hint.classList.toggle('is-reference', symbolWork);
  hint.replaceChildren();
  const message = root.ownerDocument.createElement('span');
  message.className = 'hint-message';
  if (run?.phase === 'paused') {
    message.textContent = pending ? `⏸ ${pending}` : '⏸';
  } else {
    const exact = !!view.hint?.isExact;
    const candidate = exact ? pending : (view.hint?.candidates?.[0] ?? names[0] ?? '');
    const longer = exact ? (view.hint?.candidates ?? []).find(name => name !== pending && name.startsWith(pending)) : null;
    const primary = root.ownerDocument.createElement('span');
    primary.className = 'hint-primary';
    primary.textContent = unit;
    message.append(primary, ' ');
    const code = root.ownerDocument.createElement('code');
    code.className = 'hint-input-name';
    code.textContent = candidate;
    message.append(code, ' ');
    message.append('Enter');
    if (longer) {
      const alternative = root.ownerDocument.createElement('code');
      alternative.className = 'hint-alternative';
      alternative.textContent = longer;
      message.append(' · ', alternative);
    }
    if (view.units?.[view.currentIndex + 1] === ' ') {
      message.append(' / Space');
    }
  }
  hint.append(message);
  let state = hintStates.get(root);
  if (!state) {
    state = { board: null, hint, view };
    hintStates.set(root, state);
    root.ownerDocument.defaultView?.addEventListener('resize', () => positionHint(state), { passive: true });
    root.ownerDocument.fonts?.ready?.then(() => positionHint(state));
  }
  if (state.board !== board) {
    state.board = board;
    board.addEventListener('scroll', () => positionHint(state), { passive: true });
  }
  state.hint = hint;
  state.view = view;
  positionHint(state);
}
