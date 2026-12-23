export function split(text) {
  if (typeof text !== 'string') throw new TypeError('text must be a string');
  if (typeof Intl?.Segmenter !== 'function') throw new Error('Intl.Segmenter with grapheme support is required');
  const segmenter = new Intl.Segmenter('en', { granularity: 'grapheme' });
  return Array.from(segmenter.segment(text), ({ segment }) => segment);
}

export function validateText(id, text, dict) {
  const units = split(text);
  const fail = (index, reason, value = units[index] ?? '') => {
    const cp = Array.from(value, ch => `U+${ch.codePointAt(0).toString(16).toUpperCase().padStart(4, '0')}`).join(' ');
    const before = units.slice(0, index).join('');
    const line = before.split('\n').length;
    const column = Array.from(before.slice(before.lastIndexOf('\n') + 1)).length + 1;
    throw new Error(`${id}: invalid text at line ${line}, column ${column} (unit ${index + 1}, ${cp || 'end'}): ${reason}`);
  };
  if (!units.length || units.length > 600) fail(0, 'expected 1–600 graphemes');
  if (/^\s|\s$/u.test(text)) fail(/^\s/u.test(text) ? 0 : units.length - 1, 'leading or trailing whitespace');
  const known = unit => typeof dict?.names === 'function'
    ? dict.names(unit).length > 0
    : (dict ?? []).some(pair => pair[1] === unit);
  for (let i = 0; i < units.length; i++) {
    const unit = units[i];
    if (unit === '\n') continue;
    if (/^[\x20-\x7e]$/.test(unit)) continue;
    if ([...unit].length !== 1 || /[\p{C}\p{M}\p{Z}]/u.test(unit)) fail(i, 'unsupported grapheme');
    if (!known(unit)) fail(i, 'symbol has no dictionary aliases');
  }
  return units;
}
