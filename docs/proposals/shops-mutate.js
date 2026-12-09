// Mutation check for Move Shop step 3, the shop buildings (Node only; not a harness, so tools/check.js does not run it).
// Usage from the repo root:  node docs/proposals/shops-mutate.js
// Each mutation breaks shops.js in one deliberate way, writes the copy to a temp folder, and runs docs/proposals/shops-harness.js
// against it (SH_SHOPS). The harness must fail every time; a mutation it misses is a gap.
// Not mutated, with the reason: the wiring in game.js, gym.js, dev.html, main.js and hud.js (its source greps were cut, #213);
// the co-op skip (a co-op only path, cut, #213); the arrow and marker drawing (drawn per frame, feel-tested); the building art
// and shadow (drawn, feel-tested); G.Debug.shops (dev only, no game path); the mask baking (its own --check in tools/check.js
// compares the data to the PNGs).
const path = require('path');
const root = path.resolve(__dirname, '../..');
const SRC = { shops: ['js/systems/shops.js', 'SH_SHOPS'] };
const M = [
  // ---- placement ----
  ['the 90 degree rule is gone', 'shops', [['a0 + (100 + Math.random() * 160) * DEG', 'Math.random() * 360 * DEG']]],
  ['a building can spawn on screen', 'shops', [['d = R0 + NEAR + Math.random() * (FAR - NEAR),', 'd = Math.random() * (FAR - NEAR),']]],
  ['the retry never comes', 'shops', [['else nextAt = t + RETRY;', 'else nextAt = null;']]],
  // ---- life and schedule ----
  ['the minute never ends', 'shops', [['shops = shops.filter((s) => s.t < LIFE);', '']]],
  ['the 2:00 pair repeats', 'shops', [['        nextAt = null;\n        G.SimBus.emit(', '        nextAt = t + LIFE;\n        G.SimBus.emit(']]],
  ['shops spawn and age in an arena', 'shops', [['if (G.GymArena.inArena) return; // hidden in an arena, and their minute stops', '']]],
  // ---- entering ----
  ['entering again without stepping off', 'shops', [['if (on && !s.on && !enter(s)) continue;', 'if (on && !enter(s)) continue;']]],
  ['a refused entry is used up', 'shops', [['if (on && !s.on && !enter(s)) continue;', 'if (on && !s.on) enter(s);']]],
];

require('../../tools/mutate-runner.js')({
  label: 'shops-mutate',
  root,
  harnesses: ['docs/proposals/shops-harness.js'],
  args: [root],
  crlf: true,
  mutants: M.map(([name, which, edits]) => ({ name, file: SRC[which][0], edits, env: { [SRC[which][1]]: '<out>' } })),
});
