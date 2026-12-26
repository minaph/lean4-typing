function duration(ms) {
  const seconds = Math.floor(ms / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor(seconds / 60) % 60;
  return [hours && `${hours}h`, minutes && `${minutes}m`, !hours && `${seconds % 60}s`].filter(Boolean).join(' ');
}

function wpm(count, ms) {
  return ms > 0 ? Math.floor(count * 12000 / ms) : 0;
}

export function speedSamples(times, activeMs) {
  // Limit chart size even if the practice tab stayed focused overnight.
  const seconds = Math.max(1, Math.ceil(activeMs / 1000));
  const step = Math.ceil(seconds / 600);
  const samples = [];
  let count = 0;
  for (let end = step; end < seconds + step; end += step) {
    const ms = Math.min(end * 1000, activeMs);
    while (count < times.length && times[count] <= ms) count++;
    samples.push({ second: Math.min(end, seconds), speed: wpm(count, ms) });
  }
  return samples;
}

export function showResults(panel, { run, completionTimes }) {
  const times = completionTimes.filter(time => time != null);
  const samples = speedSamples(times, run.activeMs);
  panel.querySelector('#result-wpm').textContent = samples.at(-1).speed;
  panel.querySelector('#result-accuracy').textContent = `${Math.floor(times.length * 100 / (times.length + run.bad))}%`;
  panel.querySelector('#result-time').textContent = duration(run.activeMs);
  panel.querySelector('#result-mistakes').textContent = run.bad;
  return new Chart(panel.querySelector('canvas'), {
    type: 'line',
    data: {
      labels: samples.map(sample => sample.second),
      datasets: [{
        label: 'WPM each second',
        data: samples.map(sample => sample.speed),
        backgroundColor: '#7e22ce',
        borderColor: '#7e22ce',
        tension: 0.4,
      }],
    },
    options: {
      maintainAspectRatio: false,
      animation: false,
      scales: { y: { beginAtZero: true } },
      plugins: {
        legend: { display: false },
        tooltip: { callbacks: { title: items => `Second ${items[0].label}` } },
      },
    },
  });
}
