// Move Shop step 2 (Silver, the run's shop currency) offline checks (Node only). Usage from the repo root:
//   node docs/proposals/silver-harness.js .
// Under test: js/systems/silver.js (G.Silver) over the real js/core/stats.js: the start balance, the pay per kill, whole coins,
// spending and the run totals. Plan: docs/AI Outputs/Move Shop step 2 - Silver.txt sections 2 and 5; spec
// docs/proposals/move-shop-plan.md "Silver", changed by #124 (start 0, a kill pays 1). Expected numbers are hand-derived from the
// spec, never read from the code under test. The game wiring (run start, kill loop, end of run, HUD, load order, coin sheet) is not
// checked here: source greps of it were cut (#213).
// The mutation runner (silver-mutate.js) points SV_SILVER (SRC below) at an altered copy; every mutation must make this fail.
const fs = require('fs'), vm = require('vm');
const R = process.argv[2] || '.';
const SRC = { 'js/systems/silver.js': 'SV_SILVER' };
const pathOf = p => process.env[SRC[p]] || R + '/' + p;
const read = p => fs.readFileSync(pathOf(p), 'utf8');
let fail = 0, n = 0;
const ok = (c, m) => { n++; if (!c) { fail++; console.log('FAIL ' + m); } };
const near = (a, b) => Math.abs(a - b) < 1e-6;
// The gym offset is stubbed non-zero so a pay that read the gym level instead of the run level would show in the numbers.
global.window = global;
global.G = { U: { clamp: (v, a, b) => Math.max(a, Math.min(b, v)) }, Gyms: { LEVEL_OFFSET: 4 } };
for (const p of ['js/core/stats.js', 'js/systems/silver.js']) vm.runInThisContext(read(p), { filename: p });
const S = G.Silver;

// #124 (decision 2026-11-15-124-move-price-by-slots-filled, Jess): a run starts with 0 and each defeated Pokemon pays 1,
// whatever the run time. The relations: the start is 0 and the same every run; every kill adds the same amount, at any time.

// 1. a run starts with 0, and a second run starts with 0 again
{ S.reset();
  ok(S.whole === 0 && near(S.amount, 0), 'a run starts with 0 Silver: ' + S.amount);
  S.kill(); S.kill();
  S.reset();
  ok(S.whole === 0 && near(S.amount, 0), 'a second run starts with 0 again, nothing carries over: ' + S.amount); }

// 2. pay per kill: one defeated Pokemon is one Silver, at any run time (the world level plays no part)
{ ok(S.KILL_PAY === 1, 'one kill pays 1 Silver: ' + S.KILL_PAY);
  ok(S.kill.length === 0, 'the pay takes no run time argument: kill() has ' + S.kill.length + ' parameter(s), expected 0');
  S.set(0); for (let i = 0; i < 25; i++) S.kill();
  ok(S.whole === 25 && near(S.amount, 25), '25 kills pay 25: ' + S.amount); }

// 3. a fraction (only set() can make one) is kept inside, the count shows whole coins
{ S.set(4.5); S.kill();
  ok(near(S.amount, 5.5) && S.whole === 5, 'a kill on 4.5 keeps 5.5 inside and shows 5: ' + S.amount + ' / ' + S.whole); }

// 4. spending (for the shop screens, step 4): whole coins only, never below zero
{ S.set(10.9);
  ok(S.spend(11) === false && near(S.amount, 10.9), 'a price above the whole count is refused and nothing is spent');
  ok(S.spend(10) === true && near(S.amount, 0.9) && S.whole === 0, 'paying the whole count leaves the fraction: ' + S.amount);
  ok(S.spend(-1) === false && near(S.amount, 0.9), 'a negative price is refused');
  S.set(-5);
  ok(S.amount === 0, 'the balance never goes below zero'); }

// 4b. #91-2 run totals (DS1, Jess 2026-11-12): earned is kill pay only (not set()), spent is successful spends only, reset()
// zeroes both.
{ S.reset();
  ok(S.earned === 0 && S.spent === 0, 'a run starts with 0 earned and 0 spent');
  S.kill(); S.kill();
  ok(S.earned === 2 && S.amount === 2, 'two kills: 2 earned, 2 held: ' + S.earned + ' / ' + S.amount);
  S.set(50);
  ok(S.earned === 2 && S.spent === 0, 'set() (G.Debug.silver) is neither earned nor spent');
  ok(S.spend(60) === false && S.spent === 0, 'a refused spend counts nothing as spent');
  ok(S.spend(20) === true && S.spend(5) === true && S.spent === 25, 'successful spends add what they took (20 + 5): ' + S.spent);
  S.reset();
  ok(S.earned === 0 && S.spent === 0 && S.whole === 0, 'reset() zeroes both totals'); }

console.log(fail ? 'silver: ' + fail + ' of ' + n + ' checks FAILED' : 'silver: all ' + n + ' checks passed');
process.exitCode = fail ? 1 : 0;
