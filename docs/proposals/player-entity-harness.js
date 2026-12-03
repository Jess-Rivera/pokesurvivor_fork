// G.PlayerEntity and G.HumanPlayer offline checks (Node only), entity model slice 3. Usage from the repo root:
//   node docs/proposals/player-entity-harness.js
// Under test: js/entities/player.js (the base class, the human subclass, the IDLE and KEYBOARD controllers) and
// js/entities/player-sim-pass.js (the movement steps). #213: the source-text checks (class layout, game.js controller reads, the NEED
// entry, the isPlayer site counts) and the co-op follow check are cut; what is left runs the entities.
// Plan: docs/proposals/host-model-plan.md slice 3; map: docs/AI Outputs/Gym Leader AI/Entity Model Slice 3 - PlayerEntity and HumanPlayer.txt.
// Real util.js and stats.js; the engine around the entity is stubbed, and the input, camera and sound stubs record every call.
// Expected values are worked out by hand (DODGE 150 px in 0.5 s, Medium Fast XP 3L^2 + 3L + 1, the pre-slice field values),
// never copied from output. The mutation runner (player-entity-mutate.js) points the PE3_* variables at altered copies.
const fs = require('fs'),
  vm = require('vm'),
  path = require('path');
const R = path.resolve(__dirname, '..', '..');
const SRC = {
  'js/entities/player.js': 'PE3_PLAYER',
  'js/entities/player-sim-pass.js': 'PE3_SIMPASS', // #43: the movement steps
};
const read = (p) => fs.readFileSync(process.env[SRC[p]] || path.join(R, p), 'utf8');
const load = (p) => vm.runInThisContext(read(p), { filename: p });
const noop = new Proxy(function () {}, { get: () => noop, apply: () => undefined, construct: () => ({}) });
global.window = global;
global.location = { search: '?dev' };

const rec = { input: [], cam: [], sfx: [] };
let keyAxis = [0, 1],
  pressed = new Set(),
  ENEMIES = [];
const ROCK = { x: 50, y: 50, rock: true };
const base = {
  Sprites: {
    hasShiny: () => false,
    Animator: class {
      update() {}
      loop() {}
      play() {}
      _start() {}
    },
    bodyRadius: () => 10,
    bodyHeight: () => 20,
    dirFromAngle: () => 0,
  },
  Status: { tick() {}, stunned: () => false, swapLocked: (h) => !!h.stTrap, clear() {}, speedMul: () => 1 },
  Stages: { teamTick() {}, tick() {}, teamSum: () => 0, clear() {}, mul: () => 1, stage: () => 0, speedMul: () => 1 },
  World: { collide() {}, isLiquid: () => false, isFree: () => true, liquidEffect: () => ({}), nearestBreakable: () => ROCK },
  Projectiles: {
    nearest(list, x, y, r) {
      let best = null,
        bd = r * r;
      for (const e of list) {
        const d = (e.x - x) ** 2 + (e.y - y) ** 2;
        if (!e.dead && d <= bd) {
          bd = d;
          best = e;
        }
      }
      return best;
    },
  },
  EnemyMgr: { all: () => ENEMIES },
  Input: {
    axis() {
      rec.input.push('axis');
      return keyAxis;
    },
    action(n) {
      rec.input.push(n);
      return pressed.has(n);
    },
  },
  Camera: { kick: (k) => rec.cam.push(k) },
  Audio: { sfx: (k) => rec.sfx.push(k) },
  Log: { on: false },
  MoveDefs: {},
  MoveEffects: { skillOf: () => null, skillFx: () => null },
};
global.G = new Proxy(base, {
  get: (t, k) => (k in t ? t[k] : noop),
  set: (t, k, v) => {
    t[k] = v;
    return true;
  },
});
for (const p of ['js/ui/lib/tokens/tokens.js', 'js/core/util.js', 'js/core/stats.js', 'js/entities/player.js', 'js/entities/player-sim-pass.js']) {
  try {
    load(p);
  } catch (e) {
    console.log('FAIL load ' + p + ': ' + e.message);
    process.exit(1);
  }
}

let fail = 0,
  n = 0;
const ok = (c, m) => {
  n++;
  if (!c) {
    fail++;
    console.log('FAIL ' + m);
  }
};
const near = (a, b) => typeof a === 'number' && Math.abs(a - b) < 1e-9;
const clear = () => {
  rec.input.length = rec.cam.length = rec.sfx.length = 0;
};
const MON = { dex: 1, name: 'Bulbasaur', stats: [45, 49, 49, 65, 65, 45], types: ['grass', 'poison'], hp: 45, spd: 45, atk: 49 };
const speed100 = (e) => Object.defineProperty(e, 'spd', { value: 100 }); // a known speed, so a step is hand-checkable
const script = (o = {}) =>
  Object.assign({ axis: () => [0, 0], dodge: () => false, shake: () => false, swapSlot: () => -1, swapDir: () => 0, slots: () => [], cycles: () => [] }, o);
const PE = G.PlayerEntity,
  HP = G.HumanPlayer;

// 1. the class constants (#213: the class, prototype and method-list layout checks are cut). The rule values are read, not pinned:
// each is set and the human sees the same one; xpFor is the XP formula on made-up levels, worked out by hand.
ok(PE.DODGE && PE.DODGE.dist > 0 && PE.DODGE.dur > 0 && JSON.stringify(HP.DODGE) === JSON.stringify(PE.DODGE), 'DODGE is set and the human has the same one (' + JSON.stringify(PE.DODGE) + ', human ' + JSON.stringify(HP.DODGE) + ')');
{
  const K = ['SWAP_LOCK', 'BOND_MAX', 'REVIVE_TIME'],
    bad = K.filter((k) => !(PE[k] > 0) || HP[k] !== PE[k]);
  ok(!bad.length, 'slot hold, moves per bond and revive time are set and the same on both' + (bad.length ? ' (' + bad.map((k) => k + ' ' + PE[k] + ' / ' + HP[k]).join(', ') + ')' : ''));
}
ok(PE.xpFor(1) === 7 && HP.xpFor(1) === 7 && PE.xpFor(5) === 91, 'xpFor: 7 to level 2, 91 from 5 to 6, on both (' + [PE.xpFor(1), HP.xpFor(1), PE.xpFor(5)] + ')');

// 2. the human fields: on the human only, with the pre-slice values
const HUMAN = ['magnet', 'itemMagnet', 'xpMul', 'coinMul', 'xp', 'xpNext', 'kills', 'bosses', 'rerollBonus', 'coins'];
{
  const e = new PE(MON, { magnetMul: 2, xpMul: 1.5, coinMul: 2, rerolls: 1 }),
    h = new HP(MON),
    hp = new HP(MON, { magnetMul: 2, xpMul: 1.5, coinMul: 2, rerolls: 1 });
  const onBase = HUMAN.filter((k) => Object.prototype.hasOwnProperty.call(e, k));
  ok(!onBase.length, 'a bare Player entity has none of the human fields' + (onBase.length ? ' (has: ' + onBase.join(' ') + ')' : ''));
  const v = HUMAN.map((k) => h[k]).join();
  ok(v === '120,78,1,1,0,7,0,0,0,0', 'human defaults: magnets 120 and 78, x1 XP and coins, 7 XP to level 2, all counts 0 (' + v + ')');
  ok(HUMAN.map((k) => hp[k]).join() === v, 'old perks are no longer read (#97): a human built with them has the defaults');
  ok(e.level === 1 && h.level === 1 && e.rerolls === 0 && e.maxHp === h.maxHp && e.maxHp > 0, 'level, rerolls used and max HP stay on the base, equal on both');
  ok(e.bonds === 0 && h.bonds === 0, 'links start at 0 on both');
}

// 3. XP and level sync
{
  const h = new HP(MON);
  const lv = h.gainXp(7);
  ok(lv === 1 && h.level === 2 && near(h.xp, 0) && h.xpNext === 19, 'gainXp(7): one level, xp 0, 19 to the next (' + [lv, h.level, h.xp, h.xpNext] + ')');
  const h2 = new HP(MON);
  h2.syncLevel(5);
  ok(h2.level === 5 && h2.xpNext === 91, 'human syncLevel(5): level 5 and 91 XP to the next');
  const e = new PE(MON);
  e.syncLevel(5);
  ok(e.level === 5 && !Object.prototype.hasOwnProperty.call(e, 'xpNext'), 'base syncLevel(5): level 5, no XP field');
  const h3 = new HP(MON),
    m1 = h3.maxHp;
  h3.syncLevel(5);
  ok(h3.maxHp > m1 && h3.hp === h3.maxHp, 'syncLevel raises max HP and keeps the full-HP fraction');
}

// 4. controllers
ok(PE.prototype.controller === PE.IDLE, 'a Player entity defaults to the IDLE controller');
ok(HP.prototype.controller === HP.KEYBOARD, 'the human defaults to the KEYBOARD controller');
{
  const I = PE.IDLE;
  ok(I.axis().join() === '0,0' && !I.dodge() && !I.shake() && I.swapSlot() === -1 && I.swapDir() === 0 && !I.slots().length && !I.cycles().length, 'IDLE presses nothing');
  const K = HP.KEYBOARD,
    with_ = (...k) => (pressed = new Set(k));
  with_();
  ok(K.swapSlot() === -1 && K.swapDir() === 0 && !K.slots().length && !K.cycles().length && !K.shake() && !K.dodge(), 'KEYBOARD with no keys: nothing');
  keyAxis = [0.6, 0.8];
  ok(K.axis() === keyAxis, 'KEYBOARD axis is G.Input.axis()');
  with_('attack_3');
  ok(K.slots().join() === '2', 'attack 3 picks slot index 2');
  with_('attack_1', 'attack_3');
  ok(K.slots().join() === '0,2', 'two attack keys in one frame: both, in key order (as before)');
  with_('cycle_prev');
  ok(K.cycles().join() === '-1', 'cycle previous is -1');
  with_('cycle_next');
  ok(K.cycles().join() === '1', 'cycle next is +1');
  with_('cycle_prev', 'cycle_next');
  ok(K.cycles().join() === '-1,1', 'both cycle keys: previous then next (as before)');
  with_('swap_2');
  ok(K.swapSlot() === 1, 'swap key 2 is slot index 1');
  with_('swap_2', 'swap_5');
  ok(K.swapSlot() === 1, 'two swap keys: the lowest wins (as before)');
  with_('swap_next');
  ok(K.swapDir() === 1, 'swap next is +1');
  with_('swap_prev');
  ok(K.swapDir() === -1, 'swap previous is -1');
  with_('swap_next', 'swap_prev');
  ok(K.swapDir() === 1, 'both swap direction keys: next wins (as before)');
  with_('shake_off');
  ok(K.shake() === true && K.dodge() === false, 'Shake off reads its own key, not the dodge key');
  with_('dodge');
  ok(K.dodge() === true && K.shake() === false, 'dodge reads its own key, not Shake off');
  pressed = new Set();
  keyAxis = [0, 1];
}

// 5. a Player entity on a scripted controller: moves, dodges, never touches input, camera or the hurt sound
{
  const e = speed100(new PE(MON));
  clear();
  e.update(0.05);
  ok(e.x === 0 && e.y === 0 && !rec.input.length, 'IDLE: it stands still and reads no input');
  e.controller = script({ axis: () => [1, 0] });
  clear();
  e.update(0.05);
  ok(near(e.x, 5) && near(e.y, 0), 'scripted axis (1, 0) at 100 px/s for 0.05 s: 5 px right (' + e.x + ', ' + e.y + ')');
  ok(e.walking === true && near(e.moveAngle, 0), 'it walks, heading 0');
  ok(!rec.input.length && !rec.cam.length && !rec.sfx.length, 'no input, camera or sound calls');
  const d = speed100(new PE(MON));
  d.controller = script({ axis: () => [1, 0], dodge: () => true });
  clear();
  d.update(0.05);
  ok(near(d.x, 15), 'scripted dodge: 300 px/s for 0.05 s, 15 px (' + d.x + ')');
  ok(near(d.dodgeT, 0.45) && near(d.r, 2) && d.dodges.cd[0] === 7, 'the dodge runs: 0.45 s left, body at 20%, a charge on its 7 s cooldown');
  ok(!rec.input.length, 'the dodge came from the controller, not the keys');
  const h = speed100(new HP(MON));
  keyAxis = [0, 1];
  clear();
  h.update(0.05);
  ok(near(h.y, 5) && rec.input.includes('axis') && rec.input.includes('dodge'), 'the human with no controller set walks from the keyboard (axis and dodge read)');
}

// 6. aiming
{
  const A = { x: 100, y: 0, dead: false },
    B = { x: 0, y: -100, dead: false };
  const e = new PE(MON);
  e.aimTargets = () => [A];
  ENEMIES = [B];
  e.update(0.05);
  ok(e.target === A && near(e.aim, 0), 'a scripted foe list wins over the enemy list (aims at A, angle 0)');
  const b = new PE(MON);
  b.update(0.05);
  ok(b.target === null && near(b.aim, Math.PI / 2), 'a bare Player entity has no foes and no fallback: no target, aim unchanged');
  const h = new HP(MON);
  h.controller = script();
  h.update(0.05);
  ok(h.target === B && near(h.aim, -Math.PI / 2), 'the human aims at the enemy list (B, angle -90)');
  ENEMIES = [];
  const r = new HP(MON);
  r.controller = script();
  r.update(0.05);
  ok(r.target === ROCK && near(r.aim, Math.PI / 4), 'with no enemies the human aims at the nearest rock or chest (angle 45)');
}

// 7. hurt feedback
{
  const h = new HP(MON),
    hp0 = h.hp;
  clear();
  h.hurt(10, null, true);
  ok(h.hp === hp0 - 10, 'the human takes 10');
  ok(rec.sfx.join() === 'hurt' && rec.cam.join() === '0.28', 'the human: one hurt sound and one 0.28 camera kick (' + rec.sfx + ' / ' + rec.cam + ')');
  const e = new PE(MON),
    e0 = e.hp;
  clear();
  e.hurt(10, null, true);
  ok(e.hp === e0 - 10 && !rec.sfx.length && !rec.cam.length, 'a bare Player entity takes 10 with no sound and no camera kick');
  const bh = new HP(MON),
    b0 = bh.hp;
  bh.benched = true;
  clear();
  bh.hurt(10, null, true);
  ok(bh.hp === b0 - 10 && !rec.sfx.length && !rec.cam.length, 'a benched human takes it silently');
}

// 8. cut (#213): the text checks (the base update and class layout, game.js controller reads, the NEED array, the isPlayer counts).

// #97 slice C2: the copy's upgrades travel in statProf. Profiles are built by hand here (G.Upgrades.summary has its own
// checks in upgrades-harness.js); the relations are the design's: a raised base never lowers a stat, Critical Hit adds
// chance, Reflexes cuts move cooldowns, Regeneration++ heals a fraction of max HP a second on the field and the bench.
{
  const upgraded = { ...G.Stats.NEUTRAL_PROFILE, baseMul: [1.15, 1.15, 1.15, 1.15, 1.15, 1.15], critChance: 0.1, cooldownMul: 0.9, regenPerSecond: 0.005 };
  const plain = new PE(MON),
    raised = new PE(MON, {}, false, upgraded),
    hit = { dmg: 60, cat: 'physical' },
    special = { dmg: 60, cat: 'special' };
  ok(raised.maxHp >= plain.maxHp && raised.maxHpAt(50) > plain.maxHpAt(50), '#97: a raised HP base never lowers max HP and raises it at level 50');
  ok(raised.baseSpd >= plain.baseSpd && raised.speciesDodgeRate >= plain.speciesDodgeRate, '#97: a raised Speed base never lowers movement or dodge recharge');
  raised.level = plain.level = 50;
  ok(raised.moveFactor(hit) > plain.moveFactor(hit) && raised.moveFactor(special) > plain.moveFactor(special), '#97: raised Atk and SpA bases raise the attacker factor');
  ok(plain.critChance === 0 && near(raised.critChance, 0.1), '#97: Critical Hit is the base crit chance of the copy');
  ok(plain.cdMul === 1 && near(raised.cdMul, 0.9), '#97: Reflexes sets the move cooldown multiplier');
  ok(plain.regen === 0 && near(raised.regen, raised.maxHp * 0.005), '#97: Regeneration++ on the field is a fraction of max HP a second');
  raised.hp = raised.maxHp - 50;
  plain.hp = plain.maxHp - 50;
  const before = raised.hp;
  raised.benchUpdate(1);
  plain.benchUpdate(1);
  ok(near(raised.hp - before, raised.maxHp * 0.005) && plain.hp === plain.maxHp - 50, '#97: Regeneration++ heals on the bench; no upgrade, no heal');
  ok(new PE(MON, {}, false, G.Stats.NEUTRAL_PROFILE).maxHp === plain.maxHp, '#97: the neutral profile plays as no profile');
}

console.log(fail ? 'player-entity harness: ' + fail + ' of ' + n + ' checks FAILED' : 'player-entity harness: ' + n + '/' + n + ' checks passed');
process.exit(fail ? 1 : 0);
