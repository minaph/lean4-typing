// Consume the focus key before it can reach the typing surface.
export function resumeOnKey(event, root, resume) {
  if (root.dataset.phase !== 'paused' || root.querySelector('dialog[open]')) return;
  if (event.ctrlKey || event.metaKey || event.altKey || event.isComposing || event.keyCode === 229 || event.repeat) return;
  if (event.target.closest?.('input, textarea, select, [contenteditable]')) return;
  if (event.target.closest?.('button:not(#resume-button)') && ['Enter', ' '].includes(event.key)) return;
  const yen = event.code === 'IntlYen' && event.key === '¥' && !event.shiftKey;
  if (!yen && !/^[\x20-\x7e]$/.test(event.key) && event.key !== 'Enter') return;
  event.preventDefault();
  event.stopPropagation();
  resume();
}
