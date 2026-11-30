// Mutation check for #139 8c part 1, friendship and fatigue at the run end (Node only; not a harness, so tools/check.js
// does not run it). Usage from the repo root:  node docs/proposals/friendship-mutate.js
// Each mutation breaks one file in one deliberate way and runs friendship-harness.js and evolve-harness.js against the
// copy (FRIEND_<FILE> points at it). Either harness failing catches it; a miss is a gap.
const path = require('path');
const root = path.resolve(__dirname, '..', '..');
const FRIENDSHIP = 'js/systems/friendship.js',
  COPIES = 'js/systems/copies.js',
  CATCH = 'js/systems/catch.js',
  GAME = 'js/game.js',
  EVOLUTION = 'js/systems/evolution.js';
const ENV = {
  [FRIENDSHIP]: 'FRIEND_FRIENDSHIP',
  [COPIES]: 'FRIEND_COPIES',
  [CATCH]: 'FRIEND_CATCH',
  [GAME]: 'FRIEND_GAME',
  [EVOLUTION]: 'FRIEND_EVOLUTION',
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
  [
    'only a fall settles friendship',
    GAME,
    'if (!coop) G.Friendship.settleRun(save, { runSeconds: time, team: friendshipTeam() });',
    'if (!coop && keepsEvs) G.Friendship.settleRun(save, { runSeconds: time, team: friendshipTeam() });',
  ],
  ['friendship is never needed', EVOLUTION, 'if (route.friendship && copy.friendship < route.friendship)', 'if (false)'],
  ['friendship one short is enough', EVOLUTION, 'if (route.friendship && copy.friendship < route.friendship)', 'if (route.friendship && copy.friendship < route.friendship - 1)'],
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
