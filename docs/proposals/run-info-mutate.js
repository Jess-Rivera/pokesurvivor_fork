// Mutation check for #91-2 parts D and E, the Run Info panel and the Run Stats box (Node only; not a harness, so tools/check.js
// does not run it). Usage from the repo root:  node docs/proposals/run-info-mutate.js
// Each mutation breaks pause-run-info.js, util.js or pause-pokemon.js in one deliberate way, writes the copy to a temp folder,
// and runs docs/proposals/run-info-harness.js against it (RI_<FILE> env vars).
// The harness must fail every time; a mutation it misses is a gap.
// Not mutated, with the reason: the Preact view and CSS (drawn, feel-tested and covered by tools/smokes/run-info/), the
// snapshot() reads (they need a running game; the smoke reads every row through the debug calls), and the debug seeds' numbers.
const path = require('path');
const root = path.resolve(__dirname, '../..');
const SRC = {
  panel: ['js/ui/pause-run-info.js', 'RI_PANEL'],
  util: ['js/core/util.js', 'RI_UTIL'],
  pokemon: ['js/ui/pause-pokemon.js', 'RI_POKEMON'],
};
const M = [
  // ---- the panel's rules ----
  ['Kills per minute shows a number before 1:00', 'panel', [["snap.time < 60 ? '--'", "snap.time < 0 ? '--'"]]],
  ['the Faints lines show with no faint', 'panel', [['    if (snap.faints > 0) {', '    if (snap.faints >= 0) {']]],
  ['a status at 0 is listed', 'panel', [['(kind) => counts[kind] > 0', '(kind) => counts[kind] >= 0']]],
  ['"None yet" never shows', 'panel', [["      : [{ label: 'None yet', value: '' }];", '      : [];']]],
  ['ticks count below the super effective line', 'panel', [['const hitDamage = snap.teamDamage - snap.dotDamage;', 'const hitDamage = snap.teamDamage;']]],
  ['ahead reads red', 'panel', [["clock(pace.delta), tone: 'ahead' }", "clock(pace.delta), tone: 'behind' }"]]],
  ['the Best wordings are swapped', 'panel', [['    if (best.fighting)\n      bestText', '    if (!best.fighting)\n      bestText']]],
  ["the in-fight Best names the gym before the fight", 'panel', [["', Gym ' + (gyms + 1) + ', reached it '", "', Gym ' + gyms + ', reached it '"]]],
  ['behind reads as ahead', 'panel', [['value: "You\'re behind by " + clock', 'value: "You\'re ahead by " + clock']]],
  ['the badges keep " Badge"', 'panel', [["String(badge).replace(/ Badge$/, '')", 'String(badge)']]],
  // ---- #91-3: the Run Stats box ----
  ['compact starts at 1,000', 'util', [['compact(n, shortFrom = 10000)', 'compact(n, shortFrom = 1000)']]],
  ['compact drops the decimal', 'util', [['Math.round((value / step) * 10) / 10', 'Math.round(value / step)']]],
  ['Share divides by its own damage', 'pokemon', [['percent(numbers.damage, numbers.teamDamage)', 'percent(numbers.damage, numbers.damage)']]],
  ['Super eff. counts ticks', 'pokemon', [['const hitDamage = numbers.damage - numbers.dotDamage;', 'const hitDamage = numbers.damage;']]],
  ['Down reads only closed faints', 'pokemon', [['down: G.RunStats.downTime(record, slot, now),', 'down: counters.downTime,']]],
  ['Statuses counts kinds, not landings', 'pokemon', [['compact(statusTotal)', 'compact(statuses.length)']]],
  ['the box skips the shared status list', 'pokemon', [['const statuses = G.PauseRunInfo.statusList(numbers.statuses);', 'const statuses = Object.keys(numbers.statuses).map((kind) => ({ name: kind, count: numbers.statuses[kind] }));']]],
  ['Statuses at 0 gets a hover', 'pokemon', [['tip: statusTip || null', "tip: statusTip || 'None'"]]],
];

require('../../tools/mutate-runner.js')({
  label: 'run-info-mutate',
  root,
  harnesses: ['docs/proposals/run-info-harness.js'],
  args: [root],
  crlf: true,
  mutants: M.map(([name, which, edits]) => ({ name, file: SRC[which][0], edits, env: { [SRC[which][1]]: '<out>' } })),
});
