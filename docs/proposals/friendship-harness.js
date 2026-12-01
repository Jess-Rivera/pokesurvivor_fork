// Friendship and fatigue offline checks (#139 8c parts 1 to 3; Node only), the end-goal test F1 to F7, F9 to F11. Usage from
// the repo root:  node docs/proposals/friendship-harness.js .
// Written first, before the build (red until js/systems/friendship.js exists). It loads the real data files, copies.js,
// db.js (a guest save, never stored), catch.js and friendship.js. Expected outcomes are hand derived from decision
// 2026-11-29-139-8c-friendship-fatigue-model and the slice opening's test table (docs/AI Outputs/Issue-139/139 - 8c
// Friendship Slice Opening.md), never read back from the code. F8 (friendship evolutions) is in evolve-harness.js.
// The contract it tests (named in docs/AI Outputs/Issue-139/139 - 8c Build Plan Part 1.md):
//   G.Friendship.settleRun(save, { runSeconds, team: [{ uid, fieldSeconds, faintedSeconds, faints }] })
//     -> [{ uid, friendshipBefore, friendshipAfter, fatigueBefore, fatigueAfter }], one per team copy; every owned
//     copy not on the team recovers fatigue
//   G.Copies.read(...).fatigue (0 to 1) and .caughtIn (a ball id or null); G.Copies.setFriendship(save, uid, n) and
//   G.Copies.setFatigue(save, uid, share) -> the saved value, or null for a missing copy
const fs = require('fs'),
  vm = require('vm');
const R = process.argv[2] || '.';
// FRIEND_<FILE> points a file at a mutated copy (docs/proposals/friendship-mutate.js)
const SRC = {
  'js/systems/friendship.js': 'FRIEND_FRIENDSHIP',
  'js/systems/copies.js': 'FRIEND_COPIES',
  'js/systems/catch.js': 'FRIEND_CATCH',
  'js/core/db.js': 'FRIEND_DB',
  'js/game.js': 'FRIEND_GAME',
  'js/systems/fatigue-items.js': 'FRIEND_FATIGUE_ITEMS',
};
const read = (p) => fs.readFileSync((SRC[p] && process.env[SRC[p]]) || R + '/' + p, 'utf8');
const load = (p) => vm.runInThisContext(read(p), { filename: p });
global.window = global;
global.G = { Audio: { sfx() {} }, Coop: { active: false } };
for (const p of ['js/core/simbus.js', 'js/data/pokedex.js', 'js/data/sprites-meta.js', 'js/data/species-traits.js', 'js/data/balls.js',
  'js/systems/copies.js', 'js/core/db.js', 'js/systems/catch.js'])
  load(p);
try {
  load('js/systems/friendship.js');
} catch (e) {
  console.log('FAIL js/systems/friendship.js did not load: ' + e.message);
  process.exit(1);
}
if (!G.Friendship || typeof G.Friendship.settleRun !== 'function') {
  console.log('FAIL G.Friendship.settleRun is missing');
  process.exit(1);
}
G.DB.playAsGuest();
const Copies = G.Copies;
let fail = 0;
const bad = (message) => {
  fail++;
  if (fail < 40) console.log('FAIL', message);
};
const near = (a, b, tolerance = 0.00011) => Math.abs(a - b) <= tolerance;

// ---------- the rules, from the decision ----------
const RULE = {
  gainPerFieldMinute: 0.75,
  benchShare: 0.5,
  lossPerFaintedMinute: 0.375,
  lossPerFaint: 10,
  gainCut: 0.5,
  exhaustedFrom: 0.8,
  exhaustedAtStart: 0.5,
  exhaustedAtFull: 0.1,
  lossBoost: 0.5,
  fatiguePerFieldMinute: 0.004,
  fatiguePerBenchMinute: 0.002,
  recoveryPerMinute: 0.004,
};
function gainMultiplier(fatigue) {
  if (fatigue < RULE.exhaustedFrom) return 1 - RULE.gainCut * fatigue;
  const into = (fatigue - RULE.exhaustedFrom) / (1 - RULE.exhaustedFrom);
  return RULE.exhaustedAtStart - (RULE.exhaustedAtStart - RULE.exhaustedAtFull) * into;
}
/** The friendship after a run, minutes in, by the decision's formula. */
function expectedFriendship(friendship, fatigue, { field, bench, fainted, faints }) {
  const gain = RULE.gainPerFieldMinute * (field + RULE.benchShare * bench) * gainMultiplier(fatigue);
  const loss = (RULE.lossPerFaintedMinute * fainted + RULE.lossPerFaint * faints) * (1 + RULE.lossBoost * fatigue);
  return Math.max(0, Math.min(255, friendship + Math.round(gain - loss)));
}
const expectedFatigue = (fatigue, { field, bench }) =>
  Math.min(1, fatigue + RULE.fatiguePerFieldMinute * field + RULE.fatiguePerBenchMinute * bench);

// ---------- helpers ----------
const BULBASAUR = 1;
function freshSave() {
  const save = JSON.parse(JSON.stringify(G.DB.save));
  save.box = [];
  return save;
}
function newCopy(save, { friendship = null, fatigue = null, dex = BULBASAUR } = {}) {
  const uid = Copies.longId(Copies.add(save, { dex, from: 'debug' }).u);
  if (friendship != null) Copies.setFriendship(save, uid, friendship);
  if (fatigue != null) Copies.setFatigue(save, uid, fatigue);
  return uid;
}
const copy = (save, uid) => Copies.get(save, uid);
/** One team copy's run: minutes in, seconds to settleRun; the run lasts field + bench + fainted. */
function runOne(save, uid, minutes) {
  const runSeconds = 60 * (minutes.field + minutes.bench + minutes.fainted);
  const team = [{ uid, fieldSeconds: 60 * minutes.field, faintedSeconds: 60 * minutes.fainted, faints: minutes.faints }];
  return G.Friendship.settleRun(save, { runSeconds, team });
}

// ---------- F1 the run-end change equals the formula, whole, clamped 0 to 255 ----------
{
  const fatigues = [0, 0.3, 0.79, 0.8, 0.9, 1];
  const friendships = [0, 50, 200, 250];
  const runs = [
    { field: 120, bench: 0, fainted: 0, faints: 0 },
    { field: 30, bench: 50, fainted: 7, faints: 2 },
    { field: 3, bench: 1, fainted: 40, faints: 6 },
    { field: 0, bench: 0, fainted: 25, faints: 1 },
    { field: 61, bench: 13, fainted: 0, faints: 0 },
  ];
  let cases = 0;
  for (const fatigue of fatigues)
    for (const friendship of friendships)
      for (const minutes of runs) {
        const save = freshSave(),
          uid = newCopy(save, { friendship, fatigue });
        const out = runOne(save, uid, minutes),
          after = copy(save, uid).friendship,
          want = expectedFriendship(friendship, fatigue, minutes);
        const label = 'friendship ' + friendship + ', fatigue ' + fatigue + ', ' + JSON.stringify(minutes);
        if (after !== want) bad('F1 ' + label + ': saved ' + after + ', the formula gives ' + want);
        if (!Number.isInteger(after) || after < 0 || after > 255) bad('F1 ' + label + ': ' + after + ' is not whole in 0 to 255');
        const entry = Array.isArray(out) && out.find((e) => e.uid === uid);
        if (!entry) bad('F1 ' + label + ': settleRun returns no entry for the team copy');
        else if (entry.friendshipBefore !== friendship || entry.friendshipAfter !== after)
          bad('F1 ' + label + ': the returned change ' + entry.friendshipBefore + ' > ' + entry.friendshipAfter + ' is not the saved one');
        cases++;
      }
  console.log('F1: ' + cases + ' run ends match the formula, whole and inside 0 to 255');
}

// ---------- F2 more alive minutes never lower it; one more faint never raises it ----------
{
  for (const fatigue of [0, 0.5, 0.85, 1])
    for (let field = 0; field <= 90; field += 15)
      for (const faints of [0, 1, 3]) {
        const base = { field, bench: 20, fainted: 5, faints };
        const result = (minutes) => {
          const save = freshSave(),
            uid = newCopy(save, { friendship: 120, fatigue });
          runOne(save, uid, minutes);
          return copy(save, uid).friendship;
        };
        const now = result(base);
        if (result({ ...base, field: field + 1 }) < now) bad('F2 one more field minute lowered friendship (fatigue ' + fatigue + ')');
        if (result({ ...base, bench: base.bench + 1 }) < now) bad('F2 one more bench minute lowered friendship (fatigue ' + fatigue + ')');
        if (result({ ...base, faints: faints + 1 }) > now) bad('F2 one more faint raised friendship (fatigue ' + fatigue + ')');
      }
  console.log('F2: more alive minutes never lower friendship, one more faint never raises it');
}

// ---------- F3 the change uses the fatigue at run start ----------
{
  // 79% at the start; 60 field minutes take it past 80%, where the exhausted line would cut gains
  const save = freshSave(),
    uid = newCopy(save, { friendship: 100, fatigue: 0.79 }),
    minutes = { field: 60, bench: 0, fainted: 0, faints: 0 };
  runOne(save, uid, minutes);
  const atStart = expectedFriendship(100, 0.79, minutes),
    atEnd = expectedFriendship(100, expectedFatigue(0.79, minutes), minutes);
  if (atStart === atEnd) bad('F3 the case does not tell run-start from run-end fatigue');
  if (copy(save, uid).friendship !== atStart) bad('F3 friendship ' + copy(save, uid).friendship + ' did not use the run-start fatigue (' + atStart + ')');
  console.log('F3: the friendship change reads the fatigue saved at the run start');
}

// ---------- F4 win, loss and quit give the same change (every end calls it, outside the EV and death guards) ----------
{
  const source = read('js/game.js').replace(/\r\n/g, '\n');
  const start = source.indexOf('  function endRun(');
  const body = start < 0 ? '' : source.slice(start, source.indexOf('\n  }\n', start));
  const lines = body.split('\n'),
    at = lines.findIndex((line) => line.includes('G.Friendship.settleRun('));
  if (at < 0) bad('F4 endRun does not call G.Friendship.settleRun');
  else {
    const guard = lines.slice(Math.max(0, at - 1), at + 1).join(' ');
    if (/keepsEvs|\bdead\b/.test(guard)) bad('F4 the settleRun call depends on how the run ended: ' + guard.trim());
    const commit = lines.findIndex((line) => line.includes("G.DB.commit('run')"));
    if (commit >= 0 && commit < at) bad('F4 settleRun runs after the run-end commit, so its changes are not saved with it');
    const settle = lines.findIndex((line) => line.includes('G.Catch.settle('));
    if (settle >= 0 && settle > at) bad("F4 settleRun runs before this run's catches become copies (they would not recover)");
  }
  console.log('F4: every run end (fall, win, quit) settles friendship the same way');
}

// ---------- F5 fatigue on the team ----------
{
  const runs = [
    { field: 60, bench: 0, fainted: 0, faints: 0 },
    { field: 20, bench: 70, fainted: 15, faints: 1 },
    { field: 0, bench: 0, fainted: 30, faints: 1 },
    { field: 200, bench: 100, fainted: 0, faints: 0 },
  ];
  for (const fatigue of [0, 0.25, 0.99, 1])
    for (const minutes of runs) {
      const save = freshSave(),
        uid = newCopy(save, { friendship: 70, fatigue });
      const out = runOne(save, uid, minutes),
        after = copy(save, uid).fatigue,
        want = expectedFatigue(fatigue, minutes);
      if (!near(after, want)) bad('F5 fatigue ' + fatigue + ' after ' + JSON.stringify(minutes) + ': ' + after + ', expected ' + want);
      if (after > 1) bad('F5 fatigue passed 100%: ' + after);
      const entry = Array.isArray(out) && out.find((e) => e.uid === uid);
      if (entry && (!near(entry.fatigueBefore, fatigue) || entry.fatigueAfter !== after))
        bad('F5 the returned fatigue change is not the saved one');
    }
  // bench is what is left of the run: never below 0 when the field and down records overlap by a second
  const save = freshSave(),
    uid = newCopy(save, { friendship: 70, fatigue: 0 });
  G.Friendship.settleRun(save, { runSeconds: 600, team: [{ uid, fieldSeconds: 600, faintedSeconds: 30, faints: 1 }] });
  const want = RULE.fatiguePerFieldMinute * 10;
  if (!near(copy(save, uid).fatigue, want)) bad('F5 an overlap gave bench time a negative share: ' + copy(save, uid).fatigue + ', expected ' + want);
  console.log('F5: team fatigue +0.4% a field minute, +0.2% a bench minute, none while fainted, capped at 100%');
}

// ---------- F6 every copy off the team recovers ----------
{
  const save = freshSave(),
    onTeam = newCopy(save, { fatigue: 0.5 }),
    resting = newCopy(save, { fatigue: 0.5 }),
    nearlyRested = newCopy(save, { fatigue: 0.03 }),
    rested = newCopy(save, { fatigue: 0 }),
    otherBox = newCopy(save, { fatigue: 0.9 });
  Copies.move(save, otherBox, 1);
  G.Friendship.settleRun(save, { runSeconds: 30 * 60, team: [{ uid: onTeam, fieldSeconds: 30 * 60, faintedSeconds: 0, faints: 0 }] });
  const drop = RULE.recoveryPerMinute * 30;
  if (!near(copy(save, resting).fatigue, 0.5 - drop)) bad('F6 a resting copy: ' + copy(save, resting).fatigue + ', expected ' + (0.5 - drop));
  if (!near(copy(save, otherBox).fatigue, 0.9 - drop)) bad('F6 a copy in box 2 did not recover');
  if (copy(save, nearlyRested).fatigue !== 0) bad('F6 recovery went below 0: ' + copy(save, nearlyRested).fatigue);
  if (copy(save, rested).fatigue !== 0) bad('F6 a rested copy changed: ' + copy(save, rested).fatigue);
  if (!(copy(save, onTeam).fatigue > 0.5)) bad('F6 the team copy recovered instead of building fatigue');
  if (copy(save, resting).friendship !== copy(save, rested).friendship) bad('F6 sitting out changed friendship');
  console.log('F6: every copy off the team drops 0.4% a run minute, floored at 0');
}

// ---------- setters ----------
{
  const save = freshSave(),
    uid = newCopy(save);
  if (Copies.setFriendship(save, uid, 300) !== 255 || copy(save, uid).friendship !== 255) bad('setFriendship does not cap at 255');
  if (Copies.setFriendship(save, uid, -4) !== 0 || copy(save, uid).friendship !== 0) bad('setFriendship does not floor at 0');
  if (Copies.setFatigue(save, uid, 1.5) !== 1 || copy(save, uid).fatigue !== 1) bad('setFatigue does not cap at 100%');
  if (Copies.setFatigue(save, uid, -1) !== 0 || copy(save, uid).fatigue !== 0) bad('setFatigue does not floor at 0');
  const missing = Copies.longId('A'.repeat(22));
  if (Copies.setFriendship(save, missing, 100) !== null || Copies.setFatigue(save, missing, 0.5) !== null)
    bad('a setter on a missing copy does not return null');
}

// ---------- F10 caught in: the ball is recorded, kept through evolving and a save round trip ----------
{
  const save = G.DB.save,
    C = G.Catch;
  save.box = [];
  const added = (before) => save.box.filter((c) => !before.has(c.u)).map((c) => Copies.longId(c.u));
  // a starter is in a Poke Ball (R6)
  const starter = G.DB.obtain(BULBASAUR, false, 'starter', save).uid;
  if (!starter || copy(save, starter).caughtIn !== 'poke') bad('F10 a starter is not in a Poke Ball: ' + (starter && copy(save, starter).caughtIn));
  // a recruited Lost Pokemon is in a Poke Ball (R6)
  let before = new Set(save.box.map((c) => c.u));
  C.startRun(save);
  C.hold({ dex: 133, name: 'Eevee', nature: 11, natureName: 'Timid' });
  C.settle(true, save);
  const lost = added(before);
  if (lost.length !== 1 || copy(save, lost[0]).caughtIn !== 'poke') bad('F10 a recruited Lost Pokemon is not in a Poke Ball');
  // a catch keeps the ball thrown
  before = new Set(save.box.map((c) => c.u));
  C.startRun(save);
  save.belt.slots = Array(save.belt.size).fill('great');
  C.begin({ dex: 147, name: 'Dratini', nature: 3, natureName: 'Adamant', timeFraction: 0.5 });
  const outcome = C.throwBall('great', () => 0);
  C.settle(true, save);
  const caught = added(before);
  if (outcome !== 'caught' || caught.length !== 1) bad('F10 the test catch did not land (' + outcome + ')');
  else {
    const uid = caught[0];
    if (copy(save, uid).caughtIn !== 'great') bad('F10 a Great Ball catch reads caught in ' + copy(save, uid).caughtIn);
    Copies.setFatigue(save, uid, 0.37);
    Copies.setSpecies(save, uid, 148);
    if (copy(save, uid).caughtIn !== 'great') bad('F10 evolving lost the caught-in ball');
    const roundTrip = JSON.parse(JSON.stringify(save));
    Copies.clean(roundTrip);
    const back = copy(roundTrip, uid);
    if (!back || back.caughtIn !== 'great') bad('F10 a save round trip lost the caught-in ball');
    if (!back || !near(back.fatigue, 0.37)) bad('F10 a save round trip lost fatigue: ' + (back && back.fatigue));
  }
  console.log('F10: starters and Lost Pokemon in Poke Balls, a catch keeps its ball through evolving and saving');
}

// ---------- F11 missing or hand-edited fields default safely ----------
{
  const save = freshSave(),
    uid = newCopy(save);
  const record = save.box[0];
  delete record.w;
  delete record.q;
  delete record.h;
  const plain = copy(save, uid);
  if (plain.fatigue !== 0) bad('F11 a copy without fatigue reads ' + plain.fatigue);
  if (plain.caughtIn !== null) bad('F11 a copy without a ball reads ' + plain.caughtIn);
  if (plain.friendship !== G.SpeciesTraits.SPECIES[BULBASAUR][4]) bad("F11 a copy without friendship does not read its species' base");
  try {
    runOne(save, uid, { field: 10, bench: 5, fainted: 0, faints: 0 });
  } catch (e) {
    bad('F11 settling a copy with no new fields threw: ' + e.message);
  }
  const edited = freshSave(),
    [high, low, junk, unknown] = [newCopy(edited), newCopy(edited), newCopy(edited), newCopy(edited)];
  const recordOf = (id) => edited.box.find((c) => c.u === Copies.shortId(id));
  recordOf(high).w = 99999;
  recordOf(low).w = -5;
  recordOf(junk).w = 'tired';
  recordOf(junk).q = 42;
  recordOf(unknown).q = 'notaball';
  Copies.clean(edited);
  if (copy(edited, high).fatigue !== 1) bad('F11 a hand-edited fatigue above 100% is not clamped');
  if (copy(edited, low).fatigue !== 0 || copy(edited, junk).fatigue !== 0) bad('F11 a negative or non-number fatigue is not 0');
  if (copy(edited, junk).caughtIn !== null || copy(edited, unknown).caughtIn !== null) bad('F11 a bad ball id is kept');
  console.log('F11: missing or hand-edited fatigue and ball fields read as safe defaults');
}

// ---------- F7 fatigue items (part 2): each cuts its share of current fatigue, spends one, never reaches 0 ----------
// Rules: decision 2026-11-29-139-8c-friendship-fatigue-model (Moomoo Milk 20%, Lava Cookie 30%, Old Gateau 50% of
// current fatigue, never 0; prices 1,000 / 2,000 / 4,000) and part 2's plan (Shift uses up to 10, one at a time, and
// stops at the first that would not lower fatigue). Fatigue is saved in hundredths of a percent (part 1).
// Contract: G.FatigueItems.use(save, uid, id, howMany = 1) -> { ok: true, used, before, after } or
//   { ok: false, error: 'unknown' | 'none' | 'empty' | 'rested' }; count, buy (-> { ok, count } or error 'poor'),
//   clean, LIST, BY, as G.EvoItems.
{
  try {
    load('js/systems/fatigue-items.js');
  } catch (e) {
    bad('F7 js/systems/fatigue-items.js did not load: ' + e.message);
  }
  const Items = G.FatigueItems;
  if (!Items || typeof Items.use !== 'function') bad('F7 G.FatigueItems.use is missing');
  else {
    const UNITS = 10000;
    const SHARE = { moomoomilk: 0.2, lavacookie: 0.3, oldgateau: 0.5 };
    const PRICE = { moomoomilk: 1000, lavacookie: 2000, oldgateau: 4000 };
    /** One item on `units` hundredths of a percent: the share off, rounded, never below 1 from above 0. */
    const cut = (units, share) => Math.max(1, Math.round(units * (1 - share)));
    const unitsOf = (save, uid) => Math.round(copy(save, uid).fatigue * UNITS);
    for (const id of Object.keys(SHARE)) {
      if (!Items.BY[id]) {
        bad('F7 ' + id + ' is not a fatigue item');
        continue;
      }
      for (const units of [5000, 3700, 10000, 7, 3]) {
        const save = freshSave(),
          uid = newCopy(save, { fatigue: units / UNITS });
        save.fatigueItems = { [id]: 1 };
        const result = Items.use(save, uid, id),
          want = cut(units, SHARE[id]),
          after = unitsOf(save, uid);
        const lowers = want < units;
        if (lowers && (!result || !result.ok)) bad('F7 ' + id + ' at ' + units + ' was refused: ' + JSON.stringify(result));
        if (after !== (lowers ? want : units)) bad('F7 ' + id + ' at ' + units + ' left ' + after + ', the rule gives ' + want);
        if (Items.count(save, id) !== (lowers ? 0 : 1)) bad('F7 ' + id + ' at ' + units + ' left ' + Items.count(save, id) + ' in the bag');
        if (lowers && result && (!near(result.before, units / UNITS) || !near(result.after, want / UNITS)))
          bad('F7 ' + id + ' at ' + units + ': the result says ' + result.before + ' > ' + result.after);
      }
    }
    // never 0 from above 0, refused at 0 and at the floor, none held, unknown id, missing copy
    {
      const save = freshSave(),
        floor = newCopy(save, { fatigue: 1 / UNITS }),
        rested = newCopy(save, { fatigue: 0 });
      save.fatigueItems = { oldgateau: 3 };
      const atFloor = Items.use(save, floor, 'oldgateau'),
        atZero = Items.use(save, rested, 'oldgateau');
      if (unitsOf(save, floor) !== 1) bad('F7 an Old Gateau took a copy at 0.01% to ' + unitsOf(save, floor));
      if (atFloor.ok || atFloor.error !== 'rested') bad('F7 an item at the 0.01% floor is not refused as rested');
      if (atZero.ok || atZero.error !== 'rested' || unitsOf(save, rested) !== 0) bad('F7 an item at 0% is not refused');
      if (Items.count(save, 'oldgateau') !== 3) bad('F7 a refused item was spent');
      const tired = newCopy(save, { fatigue: 0.5 });
      const empty = Items.use(save, tired, 'lavacookie');
      if (empty.ok || empty.error !== 'empty' || unitsOf(save, tired) !== 5000) bad('F7 an item not held is not refused');
      const unknown = Items.use(save, tired, 'rarecandy');
      if (unknown.ok || unknown.error !== 'unknown') bad('F7 an unknown item id is not refused');
      const gone = Items.use(save, 'no-such-copy', 'oldgateau');
      if (gone.ok || gone.error !== 'none') bad('F7 a missing copy is not refused');
      if (Items.count(save, 'oldgateau') !== 3) bad('F7 a refused use spent an item');
    }
    // Shift: up to 10, one at a time, stopping at the first that would not lower fatigue
    for (const [id, units, held] of [['oldgateau', 5, 10], ['moomoomilk', 9000, 10], ['lavacookie', 6000, 2]]) {
      const save = freshSave(),
        uid = newCopy(save, { fatigue: units / UNITS });
      save.fatigueItems = { [id]: held };
      let want = units,
        used = 0;
      while (used < Math.min(10, held) && cut(want, SHARE[id]) < want) {
        want = cut(want, SHARE[id]);
        used++;
      }
      const result = Items.use(save, uid, id, 10);
      if (!result.ok || result.used !== used) bad('F7 ten ' + id + ' at ' + units + ' used ' + (result && result.used) + ', the rule uses ' + used);
      if (unitsOf(save, uid) !== want) bad('F7 ten ' + id + ' at ' + units + ' left ' + unitsOf(save, uid) + ', the rule gives ' + want);
      if (Items.count(save, id) !== held - used) bad('F7 ten ' + id + ' spent ' + (held - Items.count(save, id)) + ', not ' + used);
    }
    // the Shop: each price, too poor changes nothing
    for (const id of Object.keys(PRICE)) {
      const save = freshSave();
      save.coins = PRICE[id];
      const bought = Items.buy(save, id);
      if (!bought.ok || save.coins !== 0 || Items.count(save, id) !== 1) bad('F7 ' + id + ' does not cost ' + PRICE[id]);
      const poor = Items.buy(save, id);
      if (poor.ok || poor.error !== 'poor' || Items.count(save, id) !== 1) bad('F7 buying ' + id + ' with 0 coins is not refused');
    }
    // the save: a new save has an empty bag, counts survive a round trip, a missing or hand-edited bag cleans up
    {
      if (!G.DB.save.fatigueItems || Object.keys(G.DB.save.fatigueItems).length) bad('F7 a new save has no empty fatigueItems');
      const save = freshSave();
      save.fatigueItems = { moomoomilk: 2, oldgateau: 1 };
      const roundTrip = JSON.parse(JSON.stringify(save));
      Items.clean(roundTrip);
      if (Items.count(roundTrip, 'moomoomilk') !== 2 || Items.count(roundTrip, 'oldgateau') !== 1) bad('F7 a round trip lost item counts');
      const missing = freshSave();
      delete missing.fatigueItems;
      Items.clean(missing);
      if (!missing.fatigueItems || Items.count(missing, 'moomoomilk') !== 0) bad('F7 a save with no bag does not clean to an empty one');
      const edited = freshSave();
      edited.fatigueItems = { moomoomilk: -2, lavacookie: 'many', oldgateau: 2.7, rarecandy: 5 };
      Items.clean(edited);
      if (JSON.stringify(edited.fatigueItems) !== '{"oldgateau":2}') bad('F7 a hand-edited bag cleans to ' + JSON.stringify(edited.fatigueItems));
    }
    console.log('F7: fatigue items cut their share, spend one, never reach 0, stop when spent, sell at their prices');
  }
}

// ---------- F9 the exhausted line (part 3): 80% or more, the one rule every portrait's down arrow reads ----------
// Rules: decision 2026-11-29-139-8c-opening-rulings (D8) and part 3's plan (docs/AI Outputs/Issue-139/139 - 8c Build
// Plan Part 3.md). Contract: G.Friendship.isExhausted(save, uid) -> true from 8000 hundredths of a percent; a missing
// copy is false. The hearts, the bar and the arrows on screen are checked headless in tools/smokes/team-menu/.
{
  if (typeof G.Friendship.isExhausted !== 'function') bad('F9 G.Friendship.isExhausted is missing');
  else {
    const save = freshSave();
    for (const [units, want] of [[0, false], [7999, false], [8000, true], [8001, true], [10000, true]]) {
      const uid = newCopy(save, { fatigue: units / 10000 });
      if (G.Friendship.isExhausted(save, uid) !== want) bad('F9 a copy at ' + units + ' units reads exhausted ' + !want);
      if (G.Friendship.copyIsExhausted(Copies.get(save, uid)) !== want)
        bad('F9 the read copy at ' + units + ' units reads exhausted ' + !want);
    }
    if (G.Friendship.copyIsExhausted(null) !== false) bad('F9 no copy is not false');
    if (G.Friendship.isExhausted(save, 'no-such-copy') !== false) bad('F9 a missing copy is not false');
    if (G.Friendship.isExhausted(save, null) !== false) bad('F9 a null uid is not false');
    console.log('F9: exhausted exactly from 80% fatigue; a missing copy is not exhausted');
  }
}

if (fail) {
  console.log('friendship-harness: ' + fail + ' FAIL');
  process.exit(1);
}
console.log('friendship-harness: all passed');
