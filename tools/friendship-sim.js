// Friendship and fatigue simulation for the #139 8c grilling. MODEL holds the ruled numbers (decision
// 2026-11-29-139-8c-friendship-fatigue-model); it is not game code. Writes the chart page beside the formula doc
// and prints the Markdown tables.
// Run: node tools/friendship-sim.js
'use strict';
const fs = require('fs');
const path = require('path');

const OUT_PAGE = path.join(__dirname, '..', 'docs', 'AI Outputs', 'Issue-139', '139 - Friendship Charts.html');

const MODEL = {
  gainPerFieldMinute: 0.75, // R (round 2: 120 field minutes for the common 90 points)
  benchShare: 0.5, // B (round 2)
  faintFlatLoss: 10, // per faint (round 2)
  faintedShare: 0.5, // D: a fainted minute loses D x R, uncapped (round 2)
  fatigueGainCut: 0.5, // c (round 3)
  fatigueLossBoost: 0.5, // b (round 3)
  exhaustedFrom: 0.8, // from here the exhausted multiplier replaces the linear cut (round 2)
  exhaustedAtStart: 0.5, // gains x 0.5 at 80% fatigue
  exhaustedAtFull: 0.1, // down to x 0.1 at 100%
  fatiguePerFieldMinute: 0.004, // round 2
  fatiguePerBenchMinute: 0.002, // round 2; fainted minutes add none
  recoveryPerRestMinute: 0.004, // per minute of a run the copy sits out (round 2)
};
const FRIENDSHIP_MAX = 255;

function gainMultiplier(fatigue, cut = MODEL.fatigueGainCut) {
  if (fatigue < MODEL.exhaustedFrom) return 1 - cut * fatigue;
  const intoExhausted = (fatigue - MODEL.exhaustedFrom) / (1 - MODEL.exhaustedFrom);
  return MODEL.exhaustedAtStart - (MODEL.exhaustedAtStart - MODEL.exhaustedAtFull) * intoExhausted;
}
const lossMultiplier = (fatigue, boost = MODEL.fatigueLossBoost) => 1 + boost * fatigue;

/** One run's minutes for a copy holding an even field share of a team; it faints at faintMinute, or never (null). */
function runMinutes(runLength, teamSize, faintMinute) {
  const aliveMinutes = faintMinute == null ? runLength : faintMinute;
  return {
    field: aliveMinutes / teamSize,
    bench: (aliveMinutes * (teamSize - 1)) / teamSize,
    fainted: runLength - aliveMinutes,
    faints: faintMinute == null ? 0 : 1,
  };
}

function friendshipChange(minutes, fatigue) {
  const gain = MODEL.gainPerFieldMinute * (minutes.field + MODEL.benchShare * minutes.bench) * gainMultiplier(fatigue);
  const loss =
    (MODEL.gainPerFieldMinute * MODEL.faintedShare * minutes.fainted + MODEL.faintFlatLoss * minutes.faints) *
    lossMultiplier(fatigue);
  return gain - loss;
}
const fatigueGained = (minutes) =>
  MODEL.fatiguePerFieldMinute * minutes.field + MODEL.fatiguePerBenchMinute * minutes.bench;
const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

/** Friendship and fatigue after each run: play `runLength` minute runs, sitting out `restRuns` runs after each one. */
function career({ base, runLength, teamSize, restRuns, runs }) {
  let friendship = base,
    fatigue = 0;
  const points = [{ run: 0, friendship, fatigue }];
  for (let run = 1; run <= runs; run++) {
    const minutes = runMinutes(runLength, teamSize, null);
    friendship = clamp(Math.round(friendship + friendshipChange(minutes, fatigue)), 0, FRIENDSHIP_MAX);
    fatigue = clamp(fatigue + fatigueGained(minutes), 0, 1);
    fatigue = clamp(fatigue - MODEL.recoveryPerRestMinute * runLength * restRuns, 0, 1);
    points.push({ run, friendship, fatigue });
  }
  return points;
}
const runsToReach = (points, threshold) => {
  const reached = points.find((point) => point.friendship >= threshold);
  return reached ? reached.run : 'over ' + (points.length - 1);
};

// ---------- the charts' data ----------
const fatigueSteps = Array.from({ length: 101 }, (_, step) => step / 100);
const CHARTS = [
  {
    id: 'gain',
    title: 'Gain multiplier by fatigue at run start',
    note: 'The cut c below 80% (ruled 0.5). From 80% the exhausted line (0.5 down to 0.1) replaces it.',
    xLabel: 'fatigue %',
    yLabel: 'gain x',
    xs: fatigueSteps.map((fatigue) => fatigue * 100),
    series: [
      { name: 'c = 0.5', values: fatigueSteps.map((fatigue) => gainMultiplier(fatigue, 0.5)) },
      { name: 'c = 0.3', values: fatigueSteps.map((fatigue) => gainMultiplier(fatigue, 0.3)) },
    ],
  },
  {
    id: 'loss',
    title: 'Loss multiplier by fatigue at run start',
    note: 'The boost b (ruled 0.5). It scales the faint hit and the fainted-time loss.',
    xLabel: 'fatigue %',
    yLabel: 'loss x',
    xs: fatigueSteps.map((fatigue) => fatigue * 100),
    series: [
      { name: 'b = 0.5', values: fatigueSteps.map((fatigue) => lossMultiplier(fatigue, 0.5)) },
      { name: 'b = 0.3', values: fatigueSteps.map((fatigue) => lossMultiplier(fatigue, 0.3)) },
    ],
  },
];
const RUN_COUNT = 12;
const careers = [30, 60, 120].map((runLength) => ({
  runLength,
  points: career({ base: 70, runLength, teamSize: 3, restRuns: 0, runs: RUN_COUNT }),
}));
CHARTS.push({
  id: 'career',
  title: 'Friendship over back-to-back runs, base 70, team of 3, no faints',
  note: 'Evolves at 160 (dashed). Fatigue builds every run and is never rested here.',
  xLabel: 'runs played',
  yLabel: 'friendship',
  xs: careers[0].points.map((point) => point.run),
  threshold: 160,
  series: careers.map((entry) => ({
    name: entry.runLength + ' min runs',
    values: entry.points.map((point) => point.friendship),
  })),
});
const faintMinutes = Array.from({ length: 61 }, (_, minute) => minute);
CHARTS.push({
  id: 'faint',
  title: 'One 60 minute run, team of 3, no fatigue: change by the minute it faints',
  note:
    'The right end (60) is a faint in the last second; no faint at all gives +' +
    friendshipChange(runMinutes(60, 3, null), 0).toFixed(1) +
    '.',
  xLabel: 'faint minute',
  yLabel: 'change',
  xs: faintMinutes,
  zeroLine: true,
  series: [{ name: 'change', values: faintMinutes.map((minute) => friendshipChange(runMinutes(60, 3, minute), 0)) }],
});
const restCareers = [0, 1].map((restRuns) => ({
  restRuns,
  points: career({ base: 70, runLength: 60, teamSize: 3, restRuns, runs: RUN_COUNT }),
}));
CHARTS.push({
  id: 'fatigue',
  title: 'Fatigue over 60 minute runs, team of 3',
  note: 'Exhausted from 80% (dashed).',
  xLabel: 'runs played',
  yLabel: 'fatigue %',
  xs: restCareers[0].points.map((point) => point.run),
  threshold: 80,
  series: restCareers.map((entry) => ({
    name: entry.restRuns ? 'sits out 1 run after each' : 'back to back',
    values: entry.points.map((point) => point.fatigue * 100),
  })),
});

// ---------- the page (dataviz skill: reference palette slots 1 to 3, light and dark, direct labels, table view) ----------
const PLOT = { width: 640, height: 260, left: 48, right: 150, top: 16, bottom: 36 };
const round = (value) => Math.round(value * 100) / 100;

/** A tick step of 1, 2 or 5 times a power of ten giving about five ticks across span. */
function niceStep(span) {
  const power = Math.pow(10, Math.floor(Math.log10(span / 5)));
  return [1, 2, 5, 10].map((factor) => factor * power).find((step) => span / step <= 6);
}

/** The y range on whole ticks; a chart whose values are all positive starts at 0. */
function niceRange(values, extra) {
  const low = Math.min(0, ...values, ...extra);
  const high = Math.max(...values, ...extra);
  const step = niceStep(high - low || 1);
  return { low: Math.floor(low / step) * step, high: Math.ceil(high / step) * step, step };
}

function chartSvg(chart) {
  const allValues = chart.series.flatMap((series) => series.values);
  const extra = [chart.threshold, chart.zeroLine ? 0 : undefined].filter((value) => value != null);
  const yRange = niceRange(allValues, extra);
  const xLow = chart.xs[0],
    xHigh = chart.xs[chart.xs.length - 1];
  const innerWidth = PLOT.width - PLOT.left - PLOT.right,
    innerHeight = PLOT.height - PLOT.top - PLOT.bottom;
  const xAt = (x) => PLOT.left + ((x - xLow) / (xHigh - xLow)) * innerWidth;
  const yAt = (y) => PLOT.top + (1 - (y - yRange.low) / (yRange.high - yRange.low)) * innerHeight;
  const parts = [];
  for (let tick = yRange.low; tick <= yRange.high + 1e-9; tick += yRange.step) {
    parts.push(
      `<line class="grid" x1="${PLOT.left}" x2="${PLOT.left + innerWidth}" y1="${yAt(tick)}" y2="${yAt(tick)}"/>`
    );
    parts.push(`<text class="tick" x="${PLOT.left - 6}" y="${yAt(tick) + 4}" text-anchor="end">${round(tick)}</text>`);
  }
  const xTickEvery = Math.max(1, niceStep(xHigh - xLow));
  for (let x = xLow; x <= xHigh; x += xTickEvery)
    parts.push(`<text class="tick" x="${xAt(x)}" y="${PLOT.top + innerHeight + 16}" text-anchor="middle">${x}</text>`);
  parts.push(
    `<line class="axis" x1="${PLOT.left}" x2="${PLOT.left + innerWidth}" y1="${PLOT.top + innerHeight}" ` +
      `y2="${PLOT.top + innerHeight}"/>`
  );
  parts.push(
    `<text class="tick" x="${PLOT.left + innerWidth / 2}" y="${PLOT.height - 4}" text-anchor="middle">` +
      `${chart.xLabel}</text>`
  );
  for (const level of extra)
    parts.push(
      `<line class="ref" x1="${PLOT.left}" x2="${PLOT.left + innerWidth}" y1="${yAt(level)}" y2="${yAt(level)}"/>`
    );
  const labelYs = [];
  chart.series.forEach((series, index) => {
    const pointsText = series.values.map((value, step) => xAt(chart.xs[step]) + ',' + yAt(value)).join(' ');
    parts.push(`<polyline class="line s${index + 1}" points="${pointsText}"/>`);
    let labelY = yAt(series.values[series.values.length - 1]) + 4;
    while (labelYs.some((used) => Math.abs(used - labelY) < 14)) labelY += 14;
    labelYs.push(labelY);
    parts.push(
      `<circle class="dot s${index + 1}" cx="${xAt(xHigh)}" cy="${yAt(series.values[series.values.length - 1])}" r="4"/>`
    );
    parts.push(`<text class="label" x="${xAt(xHigh) + 10}" y="${labelY}">${series.name}</text>`);
  });
  const data = {
    xs: chart.xs,
    series: chart.series.map((series) => ({ name: series.name, values: series.values.map(round) })),
  };
  return (
    `<svg viewBox="0 0 ${PLOT.width} ${PLOT.height}" role="img" aria-label="${chart.title}" ` +
    `data-chart='${JSON.stringify(data)}' data-plot='${JSON.stringify({ ...PLOT, xLow, xHigh })}'>` +
    parts.join('') +
    `<line class="cross" y1="${PLOT.top}" y2="${PLOT.top + innerHeight}" visibility="hidden"/>` +
    `<rect class="hit" x="${PLOT.left}" y="${PLOT.top}" width="${innerWidth}" height="${innerHeight}"/></svg>`
  );
}

function chartTable(chart) {
  const every = Math.max(1, Math.round(chart.xs.length / 12));
  const rows = chart.xs
    .map((x, step) => ({ x, step }))
    .filter((entry) => entry.step % every === 0 || entry.step === chart.xs.length - 1)
    .map(
      (entry) =>
        `<tr><td>${round(entry.x)}</td>${chart.series.map((series) => `<td>${round(series.values[entry.step])}</td>`).join('')}</tr>`
    );
  return (
    `<details><summary>Table</summary><table><tr><th>${chart.xLabel}</th>` +
    chart.series.map((series) => `<th>${series.name}</th>`).join('') +
    `</tr>${rows.join('')}</table></details>`
  );
}

const STYLE = `
.viz-root{color-scheme:light;--surface-1:#ffffff;--text-primary:#191919;--text-secondary:#666666;--grid:#e7e7e7;
--axis:#c2c2c2;--series-1:#257de0;--series-2:#f47230;--series-3:#00b894}
@media (prefers-color-scheme:dark){.viz-root{color-scheme:dark;--surface-1:#191919;--text-primary:#efefef;
--text-secondary:#9c9c9c;--grid:#303030;--axis:#474747;--series-1:#338ced;--series-2:#e76624;--series-3:#00a888}}
body{margin:0;font:14px/1.45 system-ui,sans-serif}
.viz-root{background:var(--surface-1);color:var(--text-primary);padding:24px;max-width:760px;margin:auto}
h1{font-size:20px;margin:0 0 4px}h2{font-size:16px;margin:28px 0 2px}p{color:var(--text-secondary);margin:0 0 8px}
figure{margin:0;position:relative}svg{width:100%;height:auto;display:block}
.grid{stroke:var(--grid);stroke-width:1}.axis{stroke:var(--axis);stroke-width:1}
.ref{stroke:var(--text-secondary);stroke-width:1;stroke-dasharray:4 4}
.tick,.label{fill:var(--text-secondary);font-size:11px}.label{fill:var(--text-primary);font-size:12px}
.line{fill:none;stroke-width:2;stroke-linejoin:round}.s1{stroke:var(--series-1)}.s2{stroke:var(--series-2)}
.s3{stroke:var(--series-3)}.dot{stroke:var(--surface-1);stroke-width:2}.dot.s1{fill:var(--series-1)}
.dot.s2{fill:var(--series-2)}.dot.s3{fill:var(--series-3)}.cross{stroke:var(--axis);stroke-width:1}
.hit{fill:transparent;cursor:crosshair}
.tip{position:absolute;pointer-events:none;background:var(--surface-1);border:1px solid var(--axis);border-radius:6px;
padding:6px 8px;font-size:12px;display:none;white-space:nowrap;box-shadow:0 2px 8px rgba(0,0,0,.15)}
.tip i{display:inline-block;width:10px;height:2px;margin-right:6px;vertical-align:middle}
.legend{display:flex;gap:16px;font-size:12px;color:var(--text-secondary);margin:4px 0}
.legend i{display:inline-block;width:14px;height:2px;margin-right:6px;vertical-align:middle}
table{border-collapse:collapse;font-size:12px;margin:6px 0}td,th{padding:2px 10px;text-align:right;
border-bottom:1px solid var(--grid)}summary{cursor:pointer;color:var(--text-secondary);font-size:12px}`;

const HOVER = `
for (const svg of document.querySelectorAll('svg[data-chart]')) {
  const data = JSON.parse(svg.dataset.chart), plot = JSON.parse(svg.dataset.plot);
  const tip = svg.parentNode.querySelector('.tip'), cross = svg.querySelector('.cross');
  const innerWidth = plot.width - plot.left - plot.right;
  svg.querySelector('.hit').addEventListener('mousemove', (event) => {
    const box = svg.getBoundingClientRect(), scale = box.width / plot.width;
    const plotX = (event.clientX - box.left) / scale;
    const xValue = plot.xLow + ((plotX - plot.left) / innerWidth) * (plot.xHigh - plot.xLow);
    let nearest = 0;
    data.xs.forEach((x, step) => { if (Math.abs(x - xValue) < Math.abs(data.xs[nearest] - xValue)) nearest = step; });
    const snapX = plot.left + ((data.xs[nearest] - plot.xLow) / (plot.xHigh - plot.xLow)) * innerWidth;
    cross.setAttribute('x1', snapX); cross.setAttribute('x2', snapX); cross.setAttribute('visibility', 'visible');
    tip.innerHTML = '<b>' + data.xs[nearest] + '</b>' + data.series.map((series, index) =>
      '<div><i style="background:var(--series-' + (index + 1) + ')"></i>' + series.name + ': ' +
      series.values[nearest] + '</div>').join('');
    tip.style.display = 'block';
    tip.style.left = Math.min(snapX * scale + 12, box.width - tip.offsetWidth) + 'px';
    tip.style.top = '8px';
  });
  svg.querySelector('.hit').addEventListener('mouseleave', () => {
    tip.style.display = 'none'; cross.setAttribute('visibility', 'hidden');
  });
}`;

const legend = (chart) =>
  chart.series.length < 2
    ? ''
    : '<div class="legend">' +
      chart.series
        .map((series, index) => `<span><i style="background:var(--series-${index + 1})"></i>${series.name}</span>`)
        .join('') +
      '</div>';

const page = `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>139 - Friendship Charts</title><style>${STYLE}</style></head><body><div class="viz-root">
<h1>Friendship and fatigue, 8c grilling</h1>
<p>Generated by tools/friendship-sim.js. R ${MODEL.gainPerFieldMinute}/field min, bench ${MODEL.benchShare},
faint -${MODEL.faintFlatLoss}, fainted D ${MODEL.faintedShare}, c ${MODEL.fatigueGainCut}, b ${MODEL.fatigueLossBoost}.
Hover a chart for values.</p>
${CHARTS.map(
  (chart) =>
    `<h2>${chart.title}</h2><p>${chart.note}</p>${legend(chart)}<figure>${chartSvg(chart)}<div class="tip"></div></figure>` +
    chartTable(chart)
).join('\n')}
</div><script>${HOVER}</script></body></html>`;
fs.writeFileSync(OUT_PAGE, page);

// ---------- the Markdown tables ----------
const row = (cells) => '| ' + cells.join(' | ') + ' |';
const table = (head, rows) => [row(head), row(head.map(() => '---')), ...rows.map(row)].join('\n');
const LINES = [
  ['Chansey 140 to 160', 140, 160],
  ['common 70 to 160', 70, 160],
  ['Snom 50 to 160', 50, 160],
  ['Pichu 70 to 220', 70, 220],
  ['Buneary 0 to 160', 0, 160],
];
console.log('### Runs to evolve, team of 3, no faints\n');
console.log(
  table(
    ['line', '30 min back to back', '60 min back to back', '120 min back to back', '60 min, sits out 1 run each'],
    LINES.map(([name, base, threshold]) => [
      name,
      ...[30, 60, 120].map((runLength) =>
        runsToReach(career({ base, runLength, teamSize: 3, restRuns: 0, runs: 60 }), threshold)
      ),
      runsToReach(career({ base, runLength: 60, teamSize: 3, restRuns: 1, runs: 60 }), threshold),
    ])
  )
);
console.log('\n### One run, no fatigue: change\n');
console.log(
  table(
    ['run min', 'team', 'no faint', 'faints halfway', 'faints at 2 min'],
    [30, 60, 120].flatMap((runLength) =>
      [1, 3, 6].map((teamSize) => [
        runLength,
        teamSize,
        ...[null, runLength / 2, 2].map((faintMinute) =>
          friendshipChange(runMinutes(runLength, teamSize, faintMinute), 0).toFixed(1)
        ),
      ])
    )
  )
);
console.log('\nwrote ' + path.relative(process.cwd(), OUT_PAGE));
