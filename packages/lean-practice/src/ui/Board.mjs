export function createBoard(root) {
  let surface = root.querySelector('#practice-board');
  if (!surface) throw new Error('練習コードの表示領域がありません。');
  let generation = null;
  let units = [];
  let spans = [];
  let current = -1;
  let hovered = null;
  let tooltip = null;
  let latestView = null;
  let pendingNode = root.querySelector('#pending-display');

  function reposition() {
    if (!hovered?.isConnected || !tooltip) return;
    const anchor = hovered.getBoundingClientRect();
    const box = surface.getBoundingClientRect();
    const visibleLeft = box.left + surface.clientLeft;
    const visibleTop = box.top + surface.clientTop;
    const visibleRight = visibleLeft + surface.clientWidth;
    const visibleBottom = visibleTop + surface.clientHeight;
    if (anchor.bottom <= visibleTop || anchor.top >= visibleBottom || anchor.right <= visibleLeft || anchor.left >= visibleRight) {
      tooltip.hidden = true;
      return;
    }
    tooltip.hidden = false;
    const width = tooltip.offsetWidth;
    const height = tooltip.offsetHeight;
    const hint = surface.querySelector('#practice-hint');
    const hintRect = hint && !hint.hidden ? hint.getBoundingClientRect() : null;
    const contentLeft = box.left - surface.scrollLeft;
    const contentTop = box.top - surface.scrollTop;
    let x = anchor.left - contentLeft;
    let y = anchor.top - contentTop - height - 6;
    if (y < surface.scrollTop + 4) y = anchor.bottom - contentTop + 6;
    const overlaps = (left, top) => hintRect && left < hintRect.right && left + width > hintRect.left && top < hintRect.bottom && top + height > hintRect.top;
    const toContentX = viewportX => viewportX - box.left + surface.scrollLeft;
    const toContentY = viewportY => viewportY - box.top + surface.scrollTop;
    if (overlaps(box.left - surface.scrollLeft + x, box.top - surface.scrollTop + y)) {
      const sideY = toContentY(hintRect.top);
      const rightX = toContentX(hintRect.right + 12);
      const leftX = toContentX(hintRect.left - width - 12);
      const minX = surface.scrollLeft + 6;
      const maxX = surface.scrollLeft + surface.clientWidth - width - 6;
      if (rightX >= minX && rightX <= maxX) { x = rightX; y = sideY; }
      else if (leftX >= minX && leftX <= maxX) { x = leftX; y = sideY; }
      else {
        x = Math.max(minX, Math.min(toContentX(anchor.left), maxX));
        y = toContentY(hintRect.bottom + 5);
      }
    }
    const minX = surface.scrollLeft + 6;
    const maxX = surface.scrollLeft + surface.clientWidth - width - 6;
    tooltip.style.left = `${Math.max(minX, Math.min(x, maxX))}px`;
    tooltip.style.top = `${y}px`;
  }
  function hideTooltip() { if (tooltip) tooltip.hidden = true; hovered = null; surface.classList.remove('is-hovering'); }
  function showTooltip(span) {
    const unit = units[Number(span.dataset.unitIndex)];
    const names = latestView?.dict?.names(unit) ?? [];
    if (!names.length) { hideTooltip(); return; }
    hovered = span;
    surface.classList.add('is-hovering');
    tooltip.replaceChildren();
    const symbol = surface.ownerDocument.createElement('strong');
    symbol.className = 'code-tooltip-symbol';
    symbol.textContent = unit === '\n' ? '↵' : unit === ' ' ? 'Space' : unit;
    tooltip.append(symbol);
    for (const name of names) {
      const alias = surface.ownerDocument.createElement('code');
      alias.textContent = name;
      tooltip.append(alias);
    }
    tooltip.hidden = false;
    reposition();
  }
  function positionPending() {
    if (!pendingNode?.classList.contains('pending-inline')) return;
    const index = latestView?.currentIndex ?? latestView?.run?.i ?? 0;
    const anchor = spans[index]?.getBoundingClientRect();
    if (!anchor) return;
    const box = surface.getBoundingClientRect();
    const x = anchor.left - box.left + surface.scrollLeft;
    const y = anchor.top - box.top + surface.scrollTop;
    const maxX = surface.scrollLeft + surface.clientWidth - pendingNode.offsetWidth - 4;
    pendingNode.style.left = `${Math.max(surface.scrollLeft + 2, Math.min(x, maxX))}px`;
    pendingNode.style.top = `${y}px`;
  }
  function positionEndCaret() {
    const run = latestView?.run;
    const index = latestView?.currentIndex ?? run?.i ?? 0;
    if (!run || run.phase === 'done' || index < spans.length || !spans.length) return;
    const rect = spans.at(-1).getBoundingClientRect();
    const bounds = surface.getBoundingClientRect();
    surface.style.setProperty('--end-caret-x', `${rect.right - bounds.left + surface.scrollLeft}px`);
    surface.style.setProperty('--end-caret-y', `${rect.top - bounds.top + surface.scrollTop}px`);
  }
  function handleResize() { reposition(); positionPending(); positionEndCaret(); }
  function bindSurfaceEvents() {
    surface.addEventListener('pointerover', event => {
      const span = event.target.closest?.('.code-unit[data-unit-index]');
      if (span && surface.contains(span) && span !== hovered) showTooltip(span);
    });
    surface.addEventListener('pointerout', event => {
      const leaving = event.target.closest?.('.code-unit[data-unit-index]');
      const entering = event.relatedTarget?.closest?.('.code-unit[data-unit-index]');
      if (leaving && leaving !== entering) hideTooltip();
    });
    surface.addEventListener('scroll', reposition, { passive: true });
    surface.ownerDocument.defaultView?.addEventListener('resize', handleResize, { passive: true });
    surface.ownerDocument.fonts?.ready?.then(handleResize);
  }
  function replaceSurface(view) {
    const fresh = surface.cloneNode(true);
    const savedPending = pendingNode ?? root.querySelector('#pending-display');
    fresh.querySelector('.code-tooltip')?.remove();
    fresh.querySelector('#pending-display')?.remove();
    hovered = null;
    surface.replaceWith(fresh);
    surface = fresh;
    const code = surface.querySelector('#code-content');
    const pendingElement = savedPending;
    units = [...(view.units ?? [])];
    spans = units.map((unit, index) => {
      const span = surface.ownerDocument.createElement('span');
      span.className = 'code-unit';
      span.dataset.unitIndex = String(index);
      span.textContent = unit;
      if (unit === '\n') span.classList.add('is-newline');
      if (unit === ' ') span.classList.add('is-space');
      return span;
    });
    code.replaceChildren(...spans);
    pendingNode = pendingElement;
    if (pendingNode) {
      pendingNode.textContent = '';
      pendingNode.hidden = true;
      pendingNode.classList.remove('pending-inline');
      surface.append(pendingNode);
    }
    tooltip = surface.ownerDocument.createElement('span');
    tooltip.className = 'code-tooltip';
    tooltip.setAttribute('role', 'tooltip');
    tooltip.hidden = true;
    surface.append(tooltip);
    bindSurfaceEvents();
    current = -1;
  }

  return function updateBoard(view) {
    latestView = view;
    const nextGeneration = view.run?.generation ?? view.generation ?? null;
    if (generation !== nextGeneration) {
      generation = nextGeneration;
      replaceSurface(view);
    }
    const next = view.currentIndex ?? view.run?.i ?? 0;
    const code = surface.querySelector('#code-content');
    const run = view.run;
    const correctIndex = run?.correctIndex ?? 0;
    const pending = run && run.i > correctIndex ? '' : (run?.pending ?? '');
    if (pending) {
      if (pendingNode) {
        pendingNode.classList.add('pending-inline');
        pendingNode.setAttribute('aria-hidden', 'true');
        pendingNode.hidden = false;
        pendingNode.textContent = pending;
        if (spans[next]?.parentNode === code) {
          code.insertBefore(pendingNode, spans[next]);
          positionPending();
        }
      }
    } else {
      if (pendingNode) {
        pendingNode.textContent = '';
        pendingNode.classList.remove('pending-inline');
        pendingNode.hidden = true;
        surface.append(pendingNode);
      }
    }
    if (current !== next) {
      if (current >= 0 && spans[current]) spans[current].classList.remove('is-current');
      if (next > current) {
        for (let i = Math.max(0, current); i < Math.min(next, spans.length); i++) {
          if (i < correctIndex) {
            spans[i].classList.add('is-typed');
            spans[i].classList.remove('is-error');
          } else {
            spans[i].classList.remove('is-typed');
            spans[i].classList.add('is-error');
          }
        }
      } else {
        for (let i = Math.max(0, next); i < Math.max(0, current); i++) {
          spans[i]?.classList.remove('is-typed', 'is-error', 'is-error-space-run');
        }
      }
      if (spans[next]) spans[next].classList.add('is-current');
      current = next;
      (spans[next] ?? spans.at(-1))?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    }
    for (let i = correctIndex; i < Math.min(next, spans.length); i++) {
      const inSpaceRun = units[i] === ' ' && ((i > correctIndex && units[i - 1] === ' ') || (i + 1 < next && units[i + 1] === ' '));
      spans[i].classList.toggle('is-error-space-run', inSpaceRun);
    }
    const atEnd = next >= spans.length && run?.phase !== 'done';
    surface.classList.toggle('at-end', atEnd);
    if (atEnd) positionEndCaret();
    surface.classList.toggle('has-pending', Boolean(pending));
    pendingNode?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    reposition();
  };
}
