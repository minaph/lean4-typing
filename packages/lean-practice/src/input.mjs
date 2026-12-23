export function bindInput(element, onKey, onIME, signal, canTab = () => false) {
  const handle = event => {
    if (event.isComposing || event.key === 'Process' || event.keyCode === 229) {
      onIME?.();
      return;
    }
    if (event.ctrlKey || event.metaKey || event.altKey || event.repeat) return;
    if (event.key === 'Tab') {
      if (event.shiftKey || !canTab()) return;
      event.preventDefault();
      onKey('Tab');
      return;
    }
    let key = event.key;
    if (key === 'Escape') key = 'Esc';
    else if (key === 'Backspace') key = 'BS';
    else if (key === 'Enter') key = '\n';
    else if (event.code === 'IntlYen' && key === '¥' && !event.shiftKey) key = '\\';
    else if (!/^[\x20-\x7e]$/.test(key)) {
      if (Array.from(key).length === 1) onIME?.();
      return;
    }
    event.preventDefault();
    onKey(key);
  };
  element.addEventListener('keydown', handle, { signal });
  return () => element.removeEventListener('keydown', handle);
}
