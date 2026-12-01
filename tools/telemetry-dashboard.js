// tools/telemetry-dashboard.js: builds the run telemetry dashboard from saved run traces (#166, dev only).
// Plan: docs/AI Outputs/Issue-166/166 - Run Telemetry Plan.md; the trace shape: js/core/debug-run-trace.js.
//
//   node tools/telemetry-dashboard.js [folder]
//
// Reads every run-trace-*.json (format 2) in the folder (default out/telemetry/, committed) and writes
// dashboard.html beside them: one self-contained page (inline SVG, works on file://) answering the five #166 questions:
//   1 PokeCoins per run and from which part   2 when each shop pair comes and with how much Silver
//   3 which moves do the damage               4 where and why runs end   5 which level-up cards get picked
// The numbers behind the page are also embedded as JSON (<script id="summary">) for tools/smoke-run-trace.js.
'use strict';
const fs = require('fs');
const path = require('path');

const DEFAULT_DIR = path.join(__dirname, '..', 'out', 'telemetry');
const FORMAT = 2;
const PARTS = ['time', 'kills', 'bosses', 'pickups'];
// The validated categorical slots 1 to 4 (dataviz reference palette), light and dark; payout parts in this order.
const SERIES = {
  light: ['#257de0', '#f47230', '#00b894', '#f2a600'],
  dark: ['#338ced', '#e76624', '#00a888', '#d28e05'],
};
const CHART = Object.freeze({ width: 640, barHeight: 18, gap: 6, labelWidth: 150, valueWidth: 70, round: 4 });

const average = (values) => (values.length ? values.reduce((sum, v) => sum + v, 0) / values.length : 0);
const shown = (value) => (Number.isFinite(value) ? Math.round(value * 10) / 10 : '');
const escapeHtml = (text) =>
  String(text).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

function readTraces(dir) {
  if (!fs.existsSync(dir)) return [];
  return fs
    .readdirSync(dir)
    .filter((name) => /^run-trace-.*\.json$/.test(name))
    .sort()
    .map((name) => ({ file: name, data: JSON.parse(fs.readFileSync(path.join(dir, name), 'utf8')) }))
    .filter((trace) => {
      if (trace.data.format === FORMAT) return true;
      console.warn(
        'telemetry-dashboard: skipped ' + trace.file + ' (format ' + trace.data.format + ', not ' + FORMAT + ')'
      );
      return false;
    });
}

const rowsOf = (trace, kind) => trace.data.rows.filter((row) => row.row === kind);
const firstRow = (trace, kind) => trace.data.rows.find((row) => row.row === kind) || null;
const lastRow = (trace) => trace.data.rows[trace.data.rows.length - 1] || {};

/** Section 1: each run's PokeCoin payout by part. */
function coinRows(traces) {
  return traces.map((trace) => {
    const payout = firstRow(trace, 'payout'),
      end = firstRow(trace, 'end') || lastRow(trace),
      minutes = (end.t || 0) / 60,
      row = { file: trace.file, minutes: shown(minutes), total: payout ? payout.total : 0 };
    for (const part of PARTS) row[part] = payout ? payout.parts[part] : 0;
    row.multiplier = payout ? payout.multiplier : 1;
    row.perMinute = shown(minutes > 0 ? row.total / minutes : 0);
    return row;
  });
}

/** Section 2: the nth shop pair across runs: when it came, Silver earned since the last pair, balance on arrival. */
function shopPairRows(traces) {
  const lists = traces.map((trace) => rowsOf(trace, 'shops')),
    longest = Math.max(0, ...lists.map((list) => list.length)),
    out = [];
  for (let index = 0; index < longest; index++) {
    const present = lists.map((list) => list[index]).filter(Boolean);
    out.push({
      pair: index + 1,
      runs: present.length,
      arrival: shown(average(present.map((row) => row.t))),
      earnedSince: shown(average(present.map((row) => row.earnedSincePair))),
      balance: shown(average(present.map((row) => row.balance))),
    });
  }
  return out;
}

/** Section 3: damage, casts, hits and kills per move over every run's end totals, plus the unattributed share. */
function moveRows(traces) {
  const byMove = new Map();
  let other = 0;
  for (const trace of traces) {
    const end = firstRow(trace, 'end');
    if (!end || !end.heavy) continue;
    for (const member of end.heavy.members) {
      other += member.otherDamage || 0;
      for (const [moveId, tally] of Object.entries(member.moves || {})) {
        const sum = byMove.get(moveId) || { move: moveId, damage: 0, casts: 0, hits: 0, kills: 0 };
        for (const key of ['damage', 'casts', 'hits', 'kills']) sum[key] += tally[key] || 0;
        byMove.set(moveId, sum);
      }
    }
  }
  const rows = [...byMove.values()].sort((a, b) => b.damage - a.damage);
  const total = rows.reduce((sum, row) => sum + row.damage, 0) + other;
  for (const row of rows) {
    row.damage = Math.round(row.damage);
    row.share = shown(total > 0 ? (100 * row.damage) / total : 0);
  }
  return { rows, other: Math.round(other), otherShare: shown(total > 0 ? (100 * other) / total : 0) };
}

/** A heavy snapshot's damage so far per top move. */
function damageTotals(heavy, top) {
  const totals = Object.fromEntries(top.map((id) => [id, 0]));
  for (const member of heavy.members)
    for (const id of top) totals[id] += member.moves && member.moves[id] ? member.moves[id].damage : 0;
  return totals;
}

/** One run's damage so far per top move at each heavy row's minute, and its final totals (the end row's snapshot
 *  when the trace was saved at the end, else its last heavy row). */
function runDamageByMinute(trace, top) {
  const byMinute = new Map(rowsOf(trace, 'heavy').map((heavy) => [heavy.at / 60, damageTotals(heavy, top)])),
    end = firstRow(trace, 'end');
  const final = end && end.heavy ? damageTotals(end.heavy, top) : [...byMinute.values()].pop();
  return { byMinute, final };
}

/** Section 3, over time: each move's damage so far at every minute, summed over all runs. A run that ended earlier
 *  counts with its end-of-run totals, so the sum never drops; `running` is how many runs were still going. */
function moveDamageByMinute(traces, moves) {
  const top = moves.slice(0, 5).map((row) => row.move),
    perRun = traces.map((trace) => runDamageByMinute(trace, top)),
    minutes = [...new Set(perRun.flatMap((run) => [...run.byMinute.keys()]))].sort((a, b) => a - b);
  const rows = minutes.map((minute) => {
    const row = Object.fromEntries([['minute', minute], ['running', 0], ...top.map((id) => [id, 0])]);
    for (const run of perRun) {
      const totals = run.byMinute.has(minute) ? run.byMinute.get(minute) : run.final;
      if (run.byMinute.has(minute)) row.running++;
      if (!totals) continue;
      for (const id of top) row[id] += totals[id];
    }
    return Object.fromEntries(Object.entries(row).map(([key, value]) => [key, shown(value)]));
  });
  return { moves: top, rows };
}

/** Who caused a faint: "Geodude (wild)"; traces from before byClass show the name only. */
function faintedBy(faint) {
  const who = faint.byName || faint.byKind || 'unknown';
  return faint.byClass ? who + ' (' + faint.byClass + ')' : who;
}

/** Section 4: how and where each run ended. */
function endRows(traces) {
  return traces.map((trace) => {
    const end = firstRow(trace, 'end') || {},
      faints = trace.data.rows.filter((row) => row.kind === 'member:faint'),
      lastFaint = faints[faints.length - 1];
    return {
      file: trace.file,
      reason: end.reason || 'not saved at end',
      minutes: shown((end.t || lastRow(trace).t || 0) / 60),
      gymsWon: rowsOf(trace, 'gym').filter((row) => row.result === 'won').length,
      gymLost: rowsOf(trace, 'gym').some((row) => row.result === 'lost') ? 'yes' : '',
      worldLevel: end.worldLevel != null ? shown(end.worldLevel) : '',
      kills: end.kills != null ? end.kills : '',
      lastFaintBy: lastFaint ? faintedBy(lastFaint) : '',
    };
  });
}

/** Section 5: each level-up card: times offered, times picked, pick rate. */
function cardRows(traces) {
  const byKey = new Map(),
    entry = (key) => byKey.get(key) || byKey.set(key, { card: key, offered: 0, picked: 0 }).get(key);
  for (const trace of traces)
    for (const row of trace.data.rows) {
      if (row.kind === 'card:offer') for (const key of row.options) entry(key).offered++;
      if (row.kind === 'card:pick') entry(row.key).picked++;
    }
  return [...byKey.values()]
    .map((row) => Object.assign(row, { rate: shown(row.offered ? (100 * row.picked) / row.offered : 0) }))
    .sort((a, b) => b.picked - a.picked || b.offered - a.offered);
}

function summarize(traces) {
  const times = traces.map((trace) => trace.data.startedAt).sort(),
    moves = moveRows(traces);
  return {
    runs: traces.length,
    minutes: shown(traces.reduce((sum, trace) => sum + ((firstRow(trace, 'end') || lastRow(trace)).t || 0), 0) / 60),
    oldest: times[0] || null,
    newest: times[times.length - 1] || null,
    coins: coinRows(traces),
    shopPairs: shopPairRows(traces),
    moves: moves.rows,
    otherDamage: moves.other,
    otherShare: moves.otherShare,
    moveTimeline: moveDamageByMinute(traces, moves.rows),
    ends: endRows(traces),
    cards: cardRows(traces),
  };
}

// ---- drawing ----

function table(rows, columns) {
  if (!rows.length) return '<p class="empty">No data yet.</p>';
  const head = columns.map((col) => '<th>' + escapeHtml(col) + '</th>').join(''),
    body = rows
      .map(
        (row) =>
          '<tr>' +
          columns.map((col) => '<td>' + escapeHtml(row[col] != null ? row[col] : '') + '</td>').join('') +
          '</tr>'
      )
      .join('');
  return '<table><thead><tr>' + head + '</tr></thead><tbody>' + body + '</tbody></table>';
}

/** Horizontal bars, one series (the title names it); a native tooltip on each bar. */
function barChart(rows, labelKey, valueKey, unit) {
  if (!rows.length) return '';
  const max = Math.max(...rows.map((row) => row[valueKey]), 1),
    plot = CHART.width - CHART.labelWidth - CHART.valueWidth,
    height = rows.length * (CHART.barHeight + CHART.gap);
  const bars = rows
    .map((row, i) => {
      const y = i * (CHART.barHeight + CHART.gap),
        w = Math.max(1, (plot * row[valueKey]) / max),
        tip = escapeHtml(row[labelKey] + ': ' + row[valueKey] + unit);
      return (
        '<text class="label" x="' +
        (CHART.labelWidth - 8) +
        '" y="' +
        (y + CHART.barHeight - 5) +
        '" text-anchor="end">' +
        escapeHtml(row[labelKey]) +
        '</text>' +
        '<rect class="s1" x="' +
        CHART.labelWidth +
        '" y="' +
        y +
        '" width="' +
        w +
        '" height="' +
        CHART.barHeight +
        '" rx="' +
        CHART.round +
        '"><title>' +
        tip +
        '</title></rect>' +
        '<text class="value" x="' +
        (CHART.labelWidth + w + 6) +
        '" y="' +
        (y + CHART.barHeight - 5) +
        '">' +
        escapeHtml(row[valueKey] + unit) +
        '</text>'
      );
    })
    .join('');
  return '<svg viewBox="0 0 ' + CHART.width + ' ' + height + '" role="img">' + bars + '</svg>';
}

/** Section 1: one stacked bar per run, the four payout parts (before the multiplier), a 2 px gap between parts. */
function payoutChart(rows) {
  if (!rows.length) return '';
  const max = Math.max(...rows.map((row) => PARTS.reduce((sum, part) => sum + row[part], 0)), 1),
    plot = CHART.width - CHART.labelWidth - CHART.valueWidth,
    height = rows.length * (CHART.barHeight + CHART.gap);
  const bars = rows
    .map((row, i) => {
      const y = i * (CHART.barHeight + CHART.gap);
      let x = CHART.labelWidth,
        marks = '';
      PARTS.forEach((part, p) => {
        const w = (plot * row[part]) / max;
        if (w <= 0) return;
        marks +=
          '<rect class="s' +
          (p + 1) +
          '" x="' +
          x +
          '" y="' +
          y +
          '" width="' +
          Math.max(1, w - 2) +
          '" height="' +
          CHART.barHeight +
          '" rx="' +
          CHART.round +
          '"><title>' +
          escapeHtml(part + ': ' + row[part]) +
          '</title></rect>';
        x += w;
      });
      return (
        '<text class="label" x="' +
        (CHART.labelWidth - 8) +
        '" y="' +
        (y + CHART.barHeight - 5) +
        '" text-anchor="end">Run ' +
        (i + 1) +
        '</text>' +
        marks +
        '<text class="value" x="' +
        (x + 6) +
        '" y="' +
        (y + CHART.barHeight - 5) +
        '">' +
        row.total +
        '</text>'
      );
    })
    .join('');
  const legend = PARTS.map((part, p) => '<span><i class="s' + (p + 1) + '"></i>' + part + '</span>').join('');
  return (
    '<div class="legend">' +
    legend +
    '</div><svg viewBox="0 0 ' +
    CHART.width +
    ' ' +
    height +
    '" role="img">' +
    bars +
    '</svg>'
  );
}

function page(summary) {
  const json = JSON.stringify(summary).replace(/</g, '\\u003c');
  const css = `
:root { --surface: #ffffff; --text: #191919; --muted: #666666; --line: #e3e3e3;
  --s1: ${SERIES.light[0]}; --s2: ${SERIES.light[1]}; --s3: ${SERIES.light[2]}; --s4: ${SERIES.light[3]}; }
@media (prefers-color-scheme: dark) { :root { --surface: #191919; --text: #efefef; --muted: #9c9c9c; --line: #383838;
  --s1: ${SERIES.dark[0]}; --s2: ${SERIES.dark[1]}; --s3: ${SERIES.dark[2]}; --s4: ${SERIES.dark[3]}; } }
body { background: var(--surface); color: var(--text); font: 14px/1.45 system-ui, sans-serif; margin: 24px; max-width: 980px; }
h1 { font-size: 20px; margin: 0 0 4px; } h2 { font-size: 16px; margin: 28px 0 6px; } p.meta, p.empty { color: var(--muted); }
table { border-collapse: collapse; margin: 8px 0; font-variant-numeric: tabular-nums; }
th, td { padding: 3px 10px; border-bottom: 1px solid var(--line); text-align: right; }
th:first-child, td:first-child { text-align: left; } th { color: var(--muted); font-weight: 600; }
svg { width: 100%; max-width: ${CHART.width}px; display: block; margin: 6px 0; }
svg text { font: 12px system-ui, sans-serif; fill: var(--text); } svg text.value { fill: var(--muted); }
.s1 { fill: var(--s1); background: var(--s1); } .s2 { fill: var(--s2); background: var(--s2); }
.s3 { fill: var(--s3); background: var(--s3); } .s4 { fill: var(--s4); background: var(--s4); }
.legend span { margin-right: 14px; color: var(--muted); } .legend i { display: inline-block; width: 10px; height: 10px; border-radius: 2px; margin-right: 5px; }`;
  const timeline = summary.moveTimeline;
  return `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Run telemetry</title><style>${css}</style></head><body>
<h1>Run telemetry</h1>
<p class="meta">${summary.runs} run(s), ${summary.minutes} minutes played, ${escapeHtml(summary.oldest || '')} to ${escapeHtml(summary.newest || '')}.
Generated by node tools/telemetry-dashboard.js from out/telemetry/ (#166).</p>

<h2>1. What does a run pay in PokeCoins, and from which part?</h2>
${payoutChart(summary.coins)}
${table(summary.coins, ['file', 'minutes', 'time', 'kills', 'bosses', 'pickups', 'multiplier', 'total', 'perMinute'])}

<h2>2. When does each shop pair come, and with how much Silver?</h2>
${table(summary.shopPairs, ['pair', 'runs', 'arrival', 'earnedSince', 'balance'])}

<h2>3. Which moves do the damage?</h2>
<p class="meta">Damage share by move, all runs. Not credited to a move (damage over time, contact): ${summary.otherDamage} (${summary.otherShare}%).</p>
${barChart(summary.moves.slice(0, 12), 'move', 'share', '%')}
${table(summary.moves, ['move', 'damage', 'share', 'casts', 'hits', 'kills'])}
<p class="meta">Damage so far at each minute (top moves, all runs; a run that ended earlier counts with its end-of-run totals,
running is how many were still going).</p>
${table(timeline.rows, ['minute', 'running', ...timeline.moves])}

<h2>4. Where do runs end, and why?</h2>
${table(summary.ends, ['file', 'reason', 'minutes', 'gymsWon', 'gymLost', 'worldLevel', 'kills', 'lastFaintBy'])}

<h2>5. Which level-up cards get picked?</h2>
${barChart(summary.cards.slice(0, 12), 'card', 'rate', '%')}
${table(summary.cards, ['card', 'offered', 'picked', 'rate'])}

<script id="summary" type="application/json">${json}</script>
</body></html>
`;
}

function main() {
  const dir = path.resolve(process.argv[2] || DEFAULT_DIR),
    traces = readTraces(dir);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  const out = path.join(dir, 'dashboard.html');
  fs.writeFileSync(out, page(summarize(traces)));
  console.log('telemetry-dashboard: ' + traces.length + ' run(s) -> ' + path.relative(process.cwd(), out));
}

main();
