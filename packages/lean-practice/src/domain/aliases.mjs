export function filterAliases(rawObject) {
  const pairs = [];
  for (const [rawName, unit] of Object.entries(rawObject ?? {})) {
    const name = rawName.startsWith('\\') ? rawName.slice(1) : rawName;
    if (!/^[!-~]+$/.test(name) || typeof unit !== 'string' || /^[\x20-\x7e]$/.test(unit)) continue;
    if ([...unit].length !== 1 || /[\p{C}\p{M}\p{Z}]/u.test(unit)) continue;
    pairs.push([name, unit]);
  }
  return pairs;
}

export function createDict(pairs) {
  const byUnit = new Map();
  for (const [name, unit] of pairs) {
    const list = byUnit.get(unit) ?? [];
    list.push(name.startsWith('\\') ? name.slice(1) : name);
    byUnit.set(unit, list);
  }
  const preferred = new Map([['∀', 'all'], ['ℕ', 'N'], ['→', 'to'], ['≤', 'le'], ['α', 'alpha'], ['∈', 'in'], ['←', 'l']]);
  for (const [unit, list] of byUnit) {
    list.sort((a, b) => a.length - b.length || (a < b ? -1 : a > b ? 1 : 0));
    const first = preferred.get(unit);
    if (first && list.includes(first)) list.splice(list.indexOf(first), 1), list.unshift(first);
    byUnit.set(unit, [...new Set(list)].map(name => `\\${name}`));
  }
  const names = unit => [...(byUnit.get(unit) ?? [])];
  const candidates = (unit, pending = '') => {
    const prefix = pending.startsWith('\\') ? pending : `\\${pending}`;
    return names(unit).filter(name => name.startsWith(prefix));
  };
  const isExact = (unit, pending) => names(unit).includes(pending);
  return { names, candidates, isExact };
}
