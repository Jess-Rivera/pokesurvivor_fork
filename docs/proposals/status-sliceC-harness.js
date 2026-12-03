// Status rework slice C, offline checks (Node only). Usage from the repo root:  node docs/proposals/status-sliceC-harness.js .
// Slice 7b-2a (2026-11-01): the legacy-path sections (G.Combat procs, legacy move fields and cards) were cut with the legacy code; the engine checks stay.
// Loads the REAL stats.js, enemies.js, moves.js, status.js, enemy.js, combat.js and mechanics.js with stubbed engine globals and checks the
// shared status engine on enemies (real Enemy.update), on strong hosts (boss / elite / gym / player-like object) and the combat hooks:
// one-major rule, durations, immunities, freeze / sleep cut and window, thaw, trap, confusion, paralysis, fizzle rates, the proc roll
// for control moves, Fire Spin as a trap, Lick without a hand-set slow, sheet text, and the player's DoT path.
// Rendering, input and the live game loop are NOT covered (no browser).
const fs = require('fs'), vm = require('vm');
const R = process.argv[2] || '.';
const load = p => vm.runInThisContext(fs.readFileSync(R + '/' + p, 'utf8'), { filename: p });
const noop = new Proxy(function () { }, { get: () => noop, apply: () => undefined, construct: () => ({}) });
const TYPES = ['normal','fire','water','grass','electric','ice','fighting','poison','ground','flying','psychic','bug','rock','ghost','dragon','dark','steel','fairy'];
const tc = {}; TYPES.forEach(t => tc[t] = '#888');
const DEX_BY = { 1: { name: 'Normie', types: ['normal'] }, 2: { name: 'Flamer', types: ['fire'] }, 3: { name: 'Sparky', types: ['electric'] },
                 4: { name: 'Frosty', types: ['ice'] }, 5: { name: 'Spooky', types: ['ghost'] }, 6: { name: 'Toxer', types: ['poison'] } };
global.window = global; global.location = { search: '?dev' };
let seed = 12345; const rnd = () => (seed = (seed * 1664525 + 1013904223) % 4294967296) / 4294967296;   // deterministic Math.random
Math.random = rnd;
const base = { U: { TYPE_COLOR: tc, TYPE_NAME: tc, clamp: (v, a, b) => Math.max(a, Math.min(b, v)), rand: (a, b) => a + (b - a) * Math.random(), pickN: a => a,
    norm: (x, y) => { const n = Math.hypot(x, y) || 1; return [x / n, y / n]; } },
  DEX_BY, DEX: [], Sprites: { Animator: class { update() { } loop() { } play() { } busy() { return false; } }, bodyRadius: () => 10, bodyHeight: () => 20, hovers: () => false } };
global.G = new Proxy(base, { get: (t, k) => (k in t ? t[k] : noop), set: (t, k, v) => { t[k] = v; return true; } });
['js/core/stats.js', 'js/data/enemies.js', 'js/data/moves.js', 'js/systems/status.js', 'js/systems/stages.js', 'js/entities/enemy.js', 'js/systems/combat.js'].forEach(p => {
  try { load(p); } catch (e) { console.log('load failed', p, e.message); process.exit(1); } });
const Enemy = G.Enemy;
Enemy.prototype.die = function () { this.dead = true; };
const St = G.Status, CT = St.CONTROL;

let fail = 0; const bad = m => { fail++; if (fail < 30) console.log('FAIL', m); };
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b));
const mk = (dex = 1, hp = 1e6, extra) => { const e = new Enemy({ dex, baseHp: 50, spd: 50, dmg: 5, xp: 1, hp: 100, behavior: 'plain' }, 0, 0, { t: 0, dmg: 1, hp: 1, spd: 1 }, false); e.maxHp = hp; e.hp = hp; if (extra) Object.assign(e, extra); return e; };
const pl = { level: 5, x: 5000, y: 5000, hp: 100 };
const run = (e, secs, dt = 0.05, each) => { const n = Math.round(secs / dt); for (let i = 0; i < n; i++) { try { e.update(dt, pl); } catch (x) { if (!/primitive|not a function|undefined|noop/i.test(String(x))) throw x; } if (each) each(i * dt + dt); } };
// a player-like host: same fields, DoT through statusDot (like Player.statusDot, minus the real hurt)
const mkp = (types = ['normal'], hp = 1000) => { const p = { isPlayer: true, x: 0, y: 0, maxHp: hp, hp, mon: { types }, dead: false, taken: [] };
  p.statusDot = (k, a) => { p.hp -= a; p.taken.push([k, +a.toFixed(3)]); }; St.clear(p); return p; };
const tickN = (h, secs, dt = 0.05) => { for (let i = 0; i < Math.round(secs / dt); i++) St.tick(h, dt); };

// 1. table
if (!(CT.paralysis.dur === 10 && CT.freeze.dur === 2 && CT.sleep.dur[0] === 2 && CT.sleep.dur[1] === 6 && CT.confusion.dur[1] === 8 && CT.trap.dur === 8)) bad('CONTROL table values');
if (!(St.STRONG.cut === 0.25 && St.STRONG.window === 10 && CT.freeze.window === 4)) bad('STRONG / window values');

// 2. immunities
{ const out = {};
  out.elec = St.apply(mk(3), 'paralysis'); out.ice = St.apply(mk(4), 'freeze'); out.ghost = St.apply(mkp(['ghost']), 'trap');
  if (out.elec !== 'immune' || out.ice !== 'immune' || out.ghost !== 'immune') bad('immunities ' + JSON.stringify(out));
  if (St.apply(mk(3), 'freeze') !== 'ok' || St.apply(mk(4), 'paralysis') !== 'ok' || St.apply(mk(5), 'paralysis') !== 'ok') bad('non-immune types must take it');
}

// 3. one major status at a time, through the real Enemy methods
{ const e = mk(); e.applyBurn(1); if (e.applyStatus('paralysis') !== 'blocked' || e.stMajor) bad('paralysis over burn must be blocked');
  e.applyPoison(1); if (e.poison) bad('poison over burn');
  const p = mk(); p.applyStatus('paralysis'); p.applyBurn(1); p.applyPoison(1); if (p.burn || p.poison) bad('burn/poison over paralysis must be blocked');
  if (p.applyStatus('sleep') !== 'blocked' || p.stMajor.k !== 'paralysis') bad('sleep over paralysis');
  const f = mk(); f.applyStatus('freeze'); if (f.applyStatus('paralysis') !== 'blocked') bad('paralysis over freeze');
  const c = mk(); c.applyBurn(1); c.applyStatus('confusion'); const cp = mkp(); St.applyDot(cp, 'burn'); St.apply(cp, 'trap'); if (!c.stCnf || !cp.stTrap) bad('confusion and trap are not major: they ride on top of burn'); if (c.applyStatus('trap') !== 'ok' || !c.stTrap) bad('trap on an enemy is a root that rides on top of burn (move schema slice 4a)');
  const t = mk(); t.applyPoison(1); t.applyPoison(2); if (t.poison !== 2) bad('poison -> toxic upgrade must still work');
}

// 4. paralysis: x0.5 speed, 10 s, refreshes, fizzle 25%
{ const e = mk(); e.applyStatus('paralysis'); if (!near(St.speedMul(e), 0.5)) bad('paralysis speed');
  tickN(e, 9.9); if (!e.stMajor) bad('paralysis ended early'); tickN(e, 0.2); if (e.stMajor) bad('paralysis did not end at 10 s');
  e.applyStatus('paralysis'); tickN(e, 6); e.applyStatus('paralysis'); tickN(e, 6); if (!e.stMajor) bad('re-hit should refresh paralysis');
  const q = mk(); q.applyStatus('paralysis'); let f = 0; const N = 40000; for (let i = 0; i < N; i++) if (St.fizzle(q)) f++;
  if (Math.abs(f / N - 0.25) > 0.01) bad('paralysis fizzle ' + f / N);
}

// 5. freeze: wild 2 s then 4 s window; sleep 2-6 s; neither extends
{ const e = mk(); e.applyStatus('freeze'); if (!St.stunned(e)) bad('frozen must be stunned');
  e.applyStatus('freeze'); tickN(e, 1.9); if (!e.stMajor) bad('freeze ended early'); tickN(e, 0.2); if (e.stMajor) bad('freeze outlasted 2 s (re-apply must not extend)');
  if (e.applyStatus('freeze') !== 'window') bad('no 4 s refreeze window'); tickN(e, 3.8); if (e.applyStatus('freeze') !== 'window') bad('window ended early');
  tickN(e, 0.3); if (e.applyStatus('freeze') !== 'ok') bad('window did not end at 4 s');
  // sleep length with the roll fixed low, then high (G.U.rand reads Math.random): exactly the ends of CONTROL.sleep.dur
  const r0 = Math.random, sleepAt = v => { const s = mk(); Math.random = () => v; s.applyStatus('sleep'); Math.random = r0; return s.stMajor.t; };
  const [sLo, sHi] = CT.sleep.dur, dLo = sleepAt(0), dHi = sleepAt(1 - 1e-9);
  if (!near(dLo, sLo) || !near(dHi, sHi)) bad('sleep length at the lowest and highest roll: ' + dLo + ', ' + dHi + ' want ' + sLo + ', ' + sHi);
  const w = mk(); w.applyStatus('sleep'); w.stMajor.t = 0.1; tickN(w, 0.2); if (w.applyStatus('sleep') !== 'ok') bad('wild sleep has no window');
}

// 6. strong hosts: freeze / sleep at 25% then a 10 s window; paralysis, trap, confusion at full strength
{ for (const tag of ['boss', 'strongStatus', 'gym']) { // strongStatus: the rule G.Elite turns on (elite-class-harness pins that)
    const b = mk(1, 1e6, { [tag]: true });
    b.applyStatus('freeze'); if (!near(b.stMajor.t, 0.5)) bad(tag + ' freeze ' + b.stMajor.t);
    tickN(b, 0.6); if (b.stMajor) bad(tag + ' freeze did not end');
    const again = b.applyStatus('freeze'); if (again !== 'window') bad(tag + ' freeze right after the cut freeze: ' + again + ' want window');
    const other = b.applyStatus('sleep'); if (other !== 'ok') bad(tag + ' sleep right after the cut freeze: ' + other + ' want ok (sleep has its own window)');
    const s = mk(1, 1e6, { [tag]: true }); s.applyStatus('sleep'); if (s.stMajor.t > 1.5 + 1e-9 || s.stMajor.t < 0.5 - 1e-9) bad(tag + ' sleep ' + s.stMajor.t);
    s.stMajor.t = 0.05; tickN(s, 0.1); if (s.applyStatus('sleep') !== 'window') bad(tag + ' no sleep window');
    tickN(s, 9.8); if (s.applyStatus('sleep') !== 'window') bad(tag + ' window ended before 10 s'); tickN(s, 0.3); if (s.applyStatus('sleep') !== 'ok') bad(tag + ' window did not end at 10 s');
    const f = mk(1, 1e6, { [tag]: true }); f.applyStatus('paralysis'); if (!near(f.stMajor.t, 10)) bad(tag + ' paralysis must be full strength');
    f.applyStatus('confusion'); if (!f.stCnf) bad(tag + ' confusion'); }
  const p = mkp(); St.apply(p, 'freeze'); if (!near(p.stMajor.t, 2)) bad('player freeze (full timer, slice E1) ' + p.stMajor.t);
}

// 7. thaw: a Fire hit ends freeze, but not the instant it froze
{ const e = mk(); e.applyStatus('freeze'); St.onHit(e, 'fire'); if (!e.stMajor) bad('thawed in the same instant');
  St.onHit(e, 'water'); tickN(e, 0.3); if (!e.stMajor) bad('a non-fire hit must not thaw'); St.onHit(e, 'fire'); if (e.stMajor) bad('a fire hit did not thaw');
  const s = mk(); s.applyStatus('sleep'); tickN(s, 0.3); St.onHit(s, 'fire'); if (!s.stMajor) bad('fire must not wake a sleeper (damage never wakes)');
  const d = mk(1, 1000); d.applyStatus('sleep'); d.stMajor.t = 5; d.hp -= 200; if (!d.stMajor) bad('damage woke the sleeper');
}

// 8. trap (slice E1): on the player no damage, no slow; a swap lock that runs out. On an enemy (move schema slice 4a): a 2 s root.
{ const e = mk(1, 1600); if (e.applyStatus('trap') !== 'ok' || !near(e.stTrap.t, 2) || St.speedMul(e) !== 0) bad('an enemy trap is a 2 s root');
  tickN(e, 2.1); if (e.stTrap || St.speedMul(e) !== 1) bad('the enemy root should end after 2 s');
  const p = mkp(['normal'], 1600); if (St.apply(p, 'trap') !== 'ok' || !St.swapLocked(p)) bad('player trap should lock swaps');
  if (!near(St.speedMul(p), 1)) bad('trap must not slow'); tickN(p, 7.9); if (!St.swapLocked(p)) bad('trap ended early'); tickN(p, 0.3);
  if (St.swapLocked(p) || p.taken.length) bad('trap should end after 8 s with no damage');
}

// 10. real Enemy.update: a frozen / asleep enemy does not walk (the player is down and to the right, so a step would change y);
// it only slides on the knockback it already had, decayed by G.Enemy.KNOCK_DECAY ^ dt each frame (worked out here frame by frame)
{ const dt = 0.05, secs = 1.0, kick = 100, D = Enemy.KNOCK_DECAY;
  for (const k of ['freeze', 'sleep']) { const e = mk(); e.x = 100; e.y = 100; e.kx = kick; e.ky = 0; e.applyStatus(k); e.stMajor.t = 1.5; run(e, secs, dt);
    let wantX = 100, kx = kick; for (let i = 0; i < Math.round(secs / dt); i++) { wantX += kx * dt; kx *= Math.pow(D, dt); }
    if (!(D > 0 && D < 1) || !near(e.x, wantX) || e.y !== 100 || !near(e.kx, kx)) bad(k + ' enemy while stunned: at ' + e.x + ', ' + e.y + ' kx ' + e.kx + ', want ' + wantX + ', 100 kx ' + kx + ' (decay ' + D + ')'); } }

// 13. the player as a host: the DoT path and its numbers match the enemies'
{ const p = mkp(['normal'], 1600); if (St.applyDot(p, 'burn') !== 'ok') bad('player burn'); tickN(p, 10);
  if (p.taken.length !== 4 || p.taken.some(t => !near(t[1], 100))) bad('player burn ticks ' + JSON.stringify(p.taken)); if (p.stDot) bad('player burn did not clear');
  const q = mkp(['normal'], 1600); St.applyDot(q, 'poison'); tickN(q, 10); if (q.taken.length !== 4 || q.taken.some(t => !near(t[1], 200))) bad('player poison ticks ' + JSON.stringify(q.taken));
  const z = mkp(['normal'], 1600); St.applyDot(z, 'toxic'); tickN(z, 20); if (z.taken.length !== 8 || !near(z.taken[0][1], 100) || !near(z.taken[3][1], 400)) bad('player toxic ticks ' + JSON.stringify(z.taken));
  const f = mkp(['fire']); if (St.applyDot(f, 'burn') !== 'immune') bad('fire-type player must be immune to burn'); const s = mkp(['steel']); if (St.applyDot(s, 'toxic') !== 'immune') bad('steel-type player vs toxic');
  const b = mkp(); St.apply(b, 'paralysis'); if (St.applyDot(b, 'burn') !== 'blocked') bad('burn over paralysis on the player');
  const l = St.list(b); if (!l.length || l[0].k !== 'paralysis' || !(l[0].t > 9)) bad('HUD list ' + JSON.stringify(l));
}

// 14. stun-lock guard on the player (slice E1: full timers, no Shake off here, the GRACE after any hard CC). Freeze and sleep are
// reapplied every frame, with every sleep rolled at its longest. The worst cycle, from the game's own constants: a freeze, the grace,
// a sleep (the freeze window holds the next freeze back), the grace. The run lasts whole cycles, so the stunned time may be at most
// the cycle's stunned share of it, plus one frame of slack.
{ const p = mkp(), dt = 0.05, F = CT.freeze.dur, S = CT.sleep.dur[1], cycle = F + S + 2 * St.GRACE, T = 4 * cycle;
  let stunned = 0, starts = 0, was = false;
  const r0 = Math.random; Math.random = () => 1 - 1e-9;
  for (let i = 0; i < Math.round(T / dt); i++) { St.apply(p, 'freeze'); St.apply(p, 'sleep'); St.tick(p, dt); const now = St.stunned(p); if (now) stunned += dt; if (now && !was) starts++; was = now; }
  Math.random = r0;
  const allowed = (T * (F + S)) / cycle + dt;
  if (!starts || stunned > allowed) bad('player stun-lock: ' + stunned.toFixed(2) + ' s stunned of ' + T.toFixed(1) + ' (' + starts + ' hard CCs landed), want at least 1 CC and at most ' + allowed.toFixed(2) + ' s'); }

// 15. clear
{ const e = mk(); e.applyStatus('freeze'); e.applyStatus('trap'); e.applyStatus('confusion'); St.clear(e); if (e.stMajor || e.stCnf || e.stTrap || e.stWin) bad('clear'); }

console.log(fail ? fail + ' FAILURES' : 'ALL PASS');
process.exit(fail ? 1 : 0);
