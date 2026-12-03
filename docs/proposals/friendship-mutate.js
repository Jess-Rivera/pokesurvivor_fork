// Mutation check for #139 8c parts 1 to 4, friendship and fatigue at the run end and the fatigue items (Node only;
// not a harness, so tools/check.js does not run it). Usage from the repo root:  node docs/proposals/friendship-mutate.js
// Each mutation breaks one file in one deliberate way and runs friendship-harness.js and evolve-harness.js against the
// copy (FRIEND_<FILE> points at it). Either harness failing catches it; a miss is a gap.
// #213: the two js/game.js mutants ('only a fall settles friendship', 'only a fall keeps the flags') are gone with the
// endRun greps that caught them (friendship F4, evolve F12); no harness loads game.js.
const path = require('path');
const root = path.resolve(__dirname, '..', '..');
const FRIENDSHIP = 'js/systems/friendship.js',
  COPIES = 'js/systems/copies.js',
  CATCH = 'js/systems/catch.js',
  EVOLUTION = 'js/systems/evolution.js',
  ITEMS = 'js/systems/fatigue-items.js',
  DB = 'js/core/db.js',
  FLAGS = 'js/systems/evo-flags.js';
const ENV = {
  [FRIENDSHIP]: 'FRIEND_FRIENDSHIP',
  [COPIES]: 'FRIEND_COPIES',
  [CATCH]: 'FRIEND_CATCH',
  [EVOLUTION]: 'FRIEND_EVOLUTION',
  [ITEMS]: 'FRIEND_FATIGUE_ITEMS',
  [DB]: 'FRIEND_DB',
  [FLAGS]: 'FRIEND_EVO_FLAGS',
};
const M = [
  ['field gain 0.75 becomes 0.8', FRIENDSHIP, 'gainPerFieldMinute: 0.75,', 'gainPerFieldMinute: 0.8,'],
  ['bench counts in full', FRIENDSHIP, 'benchShare: 0.5,', 'benchShare: 1,'],
  ['fainted minute loss 0.375 becomes 0.5', FRIENDSHIP, 'lossPerFaintedMinute: 0.375,', 'lossPerFaintedMinute: 0.5,'],
  ['a faint costs 5', FRIENDSHIP, 'lossPerFaint: 10,', 'lossPerFaint: 5,'],
  ['the gain cut is 0.4', FRIENDSHIP, 'gainCut: 0.5,', 'gainCut: 0.4,'],
  ['the exhausted line starts at 90%', FRIENDSHIP, 'exhaustedFrom: 0.8,', 'exhaustedFrom: 0.9,'],
  ['the exhausted line starts at x0.6', FRIENDSHIP, 'exhaustedAtStart: 0.5,', 'exhaustedAtStart: 0.6,'],
  ['the exhausted line ends at x0', FRIENDSHIP, 'exhaustedAtFull: 0.1,', 'exhaustedAtFull: 0,'],
  ['the loss boost is 0.25', FRIENDSHIP, 'lossBoost: 0.5,', 'lossBoost: 0.25,'],
  ['field fatigue 0.5% a minute', FRIENDSHIP, 'fatiguePerFieldMinute: 0.004,', 'fatiguePerFieldMinute: 0.005,'],
  ['recovery 0.2% a minute', FRIENDSHIP, 'recoveryPerMinute: 0.004,', 'recoveryPerMinute: 0.002,'],
  ['no exhausted line', FRIENDSHIP, 'if (fatigue < TUNE.exhaustedFrom) return 1 - TUNE.gainCut * fatigue;', 'return 1 - TUNE.gainCut * fatigue;'],
  ['the loss multiplier ignores fatigue', FRIENDSHIP, 'const lossMultiplier = (fatigue) => 1 + TUNE.lossBoost * fatigue;', 'const lossMultiplier = (fatigue) => 1;'],
  ['fainted time builds fatigue', FRIENDSHIP, '(minutes.field + TUNE.benchShare * minutes.bench);', '(minutes.field + TUNE.benchShare * minutes.bench + minutes.fainted);'],
  ['bench may go negative', FRIENDSHIP, 'bench = Math.max(0, runSeconds - field - fainted);', 'bench = runSeconds - field - fainted;'],
  ['exhausted only above 80%', FRIENDSHIP, 'return !!copy && copy.fatigue >= TUNE.exhaustedFrom;', 'return !!copy && copy.fatigue > TUNE.exhaustedFrom;'],
  ['exhausted reads a fixed 90%', FRIENDSHIP, 'return !!copy && copy.fatigue >= TUNE.exhaustedFrom;', 'return !!copy && copy.fatigue >= 0.9;'],
  ['bench ignores fainted time', FRIENDSHIP, 'bench = Math.max(0, runSeconds - field - fainted);', 'bench = Math.max(0, runSeconds - field);'],
  ['the team recovers too', FRIENDSHIP, 'if (copy.fatigue > 0 && !teamUids.has(copy.pokemonUUID))', 'if (copy.fatigue > 0)'],
  [
    'run-end fatigue sets the friendship change',
    FRIENDSHIP,
    'const friendship = friendshipAfter(copy.friendship, copy.fatigue, minutes, Math.max(0, +member.faints || 0));',
    'const friendship = friendshipAfter(copy.friendship, fatigueAfter(copy.fatigue, minutes), minutes, Math.max(0, +member.faints || 0));',
  ],
  ['faints are ignored', FRIENDSHIP, 'Math.max(0, +member.faints || 0)', '0'],
  ['setFriendship rounds down', COPIES, 'const value = wholeUpTo(Math.round(+friendship), FRIEND_MAX);', 'const value = wholeUpTo(+friendship, FRIEND_MAX);'],
  ['setFatigue has no floor', COPIES, 'const units = wholeUpTo(Math.round(+share * FATIGUE_UNITS), FATIGUE_UNITS);', 'const units = Math.min(FATIGUE_UNITS, Math.round(+share * FATIGUE_UNITS));'],
  ['setFriendship has no floor', COPIES, 'const value = wholeUpTo(Math.round(+friendship), FRIEND_MAX);', 'const value = Math.min(FRIEND_MAX, Math.round(+friendship));'],
  ['setFriendship has no cap', COPIES, 'const value = wholeUpTo(Math.round(+friendship), FRIEND_MAX);', 'const value = Math.max(0, Math.round(+friendship));'],
  ['setFatigue has no cap', COPIES, 'const units = wholeUpTo(Math.round(+share * FATIGUE_UNITS), FATIGUE_UNITS);', 'const units = Math.max(0, Math.round(+share * FATIGUE_UNITS));'],
  ['a hand-edited fatigue is not clamped', COPIES, 'c.w = wholeUpTo(c.w, FATIGUE_UNITS); // #139 8c: fatigue, a non-number is 0', ''],
  ['a hand-edited ball is not checked', COPIES, 'if (c.q != null) setCaughtIn(c, c.q);', ''],
  ['starters have no ball', COPIES, 'setCaughtIn(c, o.ball || METHOD_BALL[o.from]);', 'setCaughtIn(c, o.ball);'],
  ['a catch forgets its ball', CATCH, 'hold(c, ballId);', 'hold(c);'],
  ['a Lost Pokemon has no ball', CATCH, "function hold(mon, ball = 'poke') {", 'function hold(mon, ball) {'],
  ['friendship is never needed', EVOLUTION, 'if (route.friendship && copy.friendship < route.friendship)', 'if (false)'],
  ['friendship one short is enough', EVOLUTION, 'if (route.friendship && copy.friendship < route.friendship)', 'if (route.friendship && copy.friendship < route.friendship - 1)'],
  // part 2: the fatigue items (F7)
  ['Moomoo Milk takes 25%', ITEMS, "'medicine.moomoo-milk', 0.2, 1000]", "'medicine.moomoo-milk', 0.25, 1000]"],
  ['Lava Cookie takes 20%', ITEMS, "'medicine.lava-cookie', 0.3, 2000]", "'medicine.lava-cookie', 0.2, 2000]"],
  ['Old Gateau takes 60%', ITEMS, "'medicine.old-gateau', 0.5, 4000]", "'medicine.old-gateau', 0.6, 4000]"],
  ['Moomoo Milk costs 2,000', ITEMS, "'medicine.moomoo-milk', 0.2, 1000]", "'medicine.moomoo-milk', 0.2, 2000]"],
  ['Lava Cookie costs 1,000', ITEMS, "'medicine.lava-cookie', 0.3, 2000]", "'medicine.lava-cookie', 0.3, 1000]"],
  ['Old Gateau costs 2,000', ITEMS, "'medicine.old-gateau', 0.5, 4000]", "'medicine.old-gateau', 0.5, 2000]"],
  // No mutant on FLOOR_UNITS: with every share at 50% or less, rounding alone keeps 0.01% from reaching 0, so the
  // floor only bites if a share over 50% is added. It guards the rule, and a mutant on it cannot be caught.
  ['items round down', ITEMS, 'Math.round(units * (1 - share))', 'Math.floor(units * (1 - share))'],
  ['a use never stops early', ITEMS, 'while (used < most && afterOne(now, BY[id].share) < now) {', 'while (used < most) {'],
  ['Shift takes one', ITEMS, 'most = Math.min(whole(howMany), count(save, id));', 'most = Math.min(1, count(save, id));'],
  ['more than held may be used', ITEMS, 'most = Math.min(whole(howMany), count(save, id));', 'most = whole(howMany);'],
  ['a rested copy is not refused', ITEMS, "if (!used) return { ok: false, error: 'rested' };", ''],
  ['only one is spent', ITEMS, 'for (let spent = 0; spent < used; spent++) spend(save, id);', 'spend(save, id);'],
  ['buying is free', ITEMS, 'save.coins -= BY[id].price;', ''],
  ['too poor still buys', ITEMS, "if (!(save.coins >= BY[id].price)) return { ok: false, error: 'poor' };", ''],
  ['clean keeps junk', ITEMS, 'if (whole(stored[item.id])) save.fatigueItems[item.id] = whole(stored[item.id]);', 'save.fatigueItems = stored;'],
  // part 4: the in-run evolution flags (F12) and the ready toast (F13)
  ['moving needs 179 s', FLAGS, 'movingSeconds: 180,', 'movingSeconds: 179,'],
  ['run level 24 is enough', FLAGS, 'runLevel: 25,', 'runLevel: 24,'],
  ['the bench is left out', FLAGS, 'frame.members.filter((other) => other !== member);', 'frame.members.filter((other) => other !== member && other.onField);'],
  ['rain counts on the bench', FLAGS, "if (needs.feat === 'rain') return member.onField && frame.raining;", "if (needs.feat === 'rain') return frame.raining;"],
  ['any field entry is a swap back', FLAGS, 'return member.onField && tracker.leftField.has(member.uid);', 'return member.onField;'],
  ['a move type never counts', FLAGS, 'member.moves.some((move) => move.type === needs.moveType);', 'false;'],
  ['the flags are not saved', FLAGS, 'for (const [uid, species] of tracker.met) for (const dex of species) G.Copies.addEvoFlag(save, uid, dex);', ''],
  ['flags are never needed', EVOLUTION, 'if (route.needs && !copy.evoFlags.includes(route.to))', 'if (false)'],
  ['every ready copy toasts', EVOLUTION, '.filter((uid) => !before.has(uid));', ';'],
  ['a hand-edited flag list is kept as is', COPIES, 'if (flags.length) c.z = [...new Set(flags)];', 'if (flags.length) c.z = c.z;'],
  ['a new save has no bag', DB, '      fatigueItems: {}, // #139 8c: the fatigue item bag, id -> count (G.FatigueItems); an absent id is 0', ''],
];

require('../../tools/mutate-runner.js')({
  label: 'friendship-mutate',
  root,
  baseline: true,
  crlf: true,
  harnesses: ['docs/proposals/friendship-harness.js', 'docs/proposals/evolve-harness.js'],
  args: [root],
  mutants: M.map(([name, file, a, b, extra]) => ({
    name,
    file,
    edits: extra ? [[a, b], extra] : [[a, b]],
    env: { [ENV[file]]: '<out>' },
  })),
});
