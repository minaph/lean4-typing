export function newRun(generation, lessonId, packHash) {
  return { generation, lessonId, packHash, phase: 'ready', i: 0, correctIndex: 0, pending: '', ok: 0, bad: 0, activeMs: 0, since: null };
}

export function reduce(run, event, now, units, dict) {
  if (!run || !event || event.generation !== run.generation) return run;
  if (event.type === 'PAUSE') {
    if (run.phase !== 'live' && run.phase !== 'ready') return run;
    return { ...run, phase: 'paused', activeMs: run.activeMs + (run.since == null ? 0 : Math.max(0, now - run.since)), since: null };
  }
  if (event.type === 'RESUME') {
    if (run.phase !== 'paused') return run;
    return { ...run, phase: run.ok + run.bad ? 'live' : 'ready', since: run.ok + run.bad ? now : null };
  }
  if (event.type !== 'KEY' || run.phase === 'paused' || run.phase === 'done') return run;
  const key = event.key;
  if (key === 'BS') {
    if (run.i === run.correctIndex && run.pending) return { ...run, pending: Array.from(run.pending).slice(0, -1).join('') };
    let width = 1;
    if (units[run.i - 1] === ' ' && units[run.i - 2] === ' ') {
      while (units[run.i - width] === ' ') width++;
    }
    const i = Math.max(0, run.i - width);
    return { ...run, i, correctIndex: Math.min(run.correctIndex, i) };
  }
  if (key === 'Esc') return run.pending ? { ...run, pending: '' } : { ...run, phase: 'paused', activeMs: run.activeMs + Math.max(0, now - (run.since ?? now)), since: null };
  const started = run.phase === 'ready' ? { ...run, phase: 'live', since: now } : run;
  if (started.i >= units.length) return started;
  const unit = units[started.i];
  let lfWidth = 1;
  if (unit === '\n') while (units[started.i + lfWidth] === ' ') lfWidth++;
  const advance = (correct, step = 1) => {
    const i = started.i + step;
    const correctIndex = correct ? i : started.correctIndex;
    const next = { ...started, i, correctIndex, pending: correct ? '' : started.pending, ok: started.ok + (correct ? 1 : 0), bad: started.bad + (correct ? 0 : 1) };
    if (i === units.length && correctIndex === units.length) {
      next.phase = 'done';
      next.activeMs += Math.max(0, now - (next.since ?? now));
      next.since = null;
    }
    return next;
  };
  if (started.i > started.correctIndex) return advance(false, lfWidth);
  if (unit === '\n') return advance(key === '\n' || key === 'Enter', lfWidth);
  if (/^[\x20-\x7e]$/.test(unit)) return advance(key === unit);
  if ((key === '\n' || key === 'Enter') && dict.isExact(unit, started.pending)) return advance(true);
  if (key === ' ' && dict.isExact(unit, started.pending) && units[started.i + 1] === ' ') return advance(true, 2);
  if (!started.pending && key !== '\\') return advance(false);
  const proposed = started.pending + key;
  if (dict.candidates(unit, proposed).length) return { ...started, pending: proposed, ok: started.ok + 1 };
  return advance(false);
}
