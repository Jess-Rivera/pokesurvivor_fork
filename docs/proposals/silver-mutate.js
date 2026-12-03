// Mutation check for Move Shop step 2, Silver (Node only; not a harness, so tools/check.js does not run it).
// Usage from the repo root:  node docs/proposals/silver-mutate.js
// Each mutation breaks silver.js in one deliberate way, writes the copy to a temp folder, and runs
// docs/proposals/silver-harness.js against it (the SV_SILVER env var). The harness must fail every time; a mutation it misses is a gap.
// Not mutated, with the reason: the HUD pop and roll (drawn per frame, feel-tested); G.Debug.silver (dev only, no game path);
// the game wiring (run start, kill loop, end of run, HUD, load order: the harness no longer greps it, #213).
const path = require('path');
const root = path.resolve(__dirname, '../..');
const SRC = { silver: ['js/systems/silver.js', 'SV_SILVER'] };
const M = [
  // ---- pay (#124: a kill pays 1, at any run time) ----
  ['a kill pays 2', 'silver', [['KILL_PAY = 1;', 'KILL_PAY = 2;']]],
  ['the count rounds instead of rounding down', 'silver', [['return Math.floor(amount + 1e-9);', 'return Math.round(amount);']]],
  // ---- balance ----
  ['a run starts at 100', 'silver', [['const START = 0,', 'const START = 100,']]],
  ['a spend can overdraw', 'silver', [['if (!(n >= 0) || n > this.whole) return false;', 'if (!(n >= 0)) return false;']]],
  ['the balance can go negative', 'silver', [['amount = Math.max(0, +n || 0);', 'amount = +n || 0;']]],
  // ---- #91-2 run totals (DS1) ----
  ['reset() sets earned to the kill pay', 'silver', [['      earned = 0;\n      spent = 0;', '      earned = KILL_PAY;\n      spent = 0;']]],
  ['reset keeps what was earned', 'silver', [['      earned = 0;\n      spent = 0;', '      spent = 0;']]],
  ['a refused spend counts as spent', 'silver', [['      if (!(n >= 0) || n > this.whole) return false;\n      amount -= n;\n      spent += n;', '      spent += n;\n      if (!(n >= 0) || n > this.whole) return false;\n      amount -= n;']]],
];

require('../../tools/mutate-runner.js')({
  label: 'silver-mutate',
  root,
  harnesses: ['docs/proposals/silver-harness.js'],
  args: [root],
  crlf: true,
  mutants: M.map(([name, which, edits]) => ({ name, file: SRC[which][0], edits, env: { [SRC[which][1]]: '<out>' } })),
});
