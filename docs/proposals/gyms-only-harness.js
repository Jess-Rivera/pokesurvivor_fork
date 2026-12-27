// Gyms-only offline checks (slice 7a-0, commit A; Node only). Usage from the repo root:  node docs/proposals/gyms-only-harness.js .
// Real util, stats, pokedex, sprite meta, moves, enemies, gyms, enemy, elites, spawner, events, weather, gym-arena, gym, gym-present,
// achievements, missions, progress and goals-ui files, with stubbed engine globals and a stub DOM. Checks: spawner, events and weather pause inside the gym
// arena (with a control run outside it); no removed achievement or mission id; an old save holding those ids loads, keeps its fields,
// and a public profile renders (the Missions and Achievements screen is Preact since #240: tools/smokes/goals/ covers it); legendaries never reach the wild cast, the boss slots, an elite or the lost-Pokemon
// event; a gym win still pays the level, revive, badge and Bond. The mutation runner (gyms-only-mutate.js) points GYMSONLY_<FILE> at
// altered copies. The live game, the HUD and the arena visuals are NOT covered (no browser).
const fs = require('fs'), vm = require('vm');
const R = process.argv[2] || '.';
const SRC = { 'js/systems/gym-arena.js': 'GYMSONLY_ARENA', 'js/systems/spawner.js': 'GYMSONLY_SPAWNER', 'js/data/enemies.js': 'GYMSONLY_ENEMIES',
  'js/data/achievements.js': 'GYMSONLY_ACH', 'js/ui/goals-ui.js': 'GYMSONLY_GOALS' };
const load = p => { const f = (SRC[p] && process.env[SRC[p]]) || R + '/' + p; vm.runInThisContext(fs.readFileSync(f, 'utf8'), { filename: p }); };
const noop = new Proxy(function () { }, { get: () => noop, apply: () => undefined, construct: () => ({}) });
global.window = global; global.location = { search: '?dev' };
// a stub DOM: enough for goals-ui.js and the progress toast
const made = [], els = {};
const mkEl = tag => { const e = { tag, children: [], className: '', dataset: {}, style: {}, innerHTML: '', textContent: '', title: '', onclick: null,
  classList: { add() { }, remove() { }, toggle() { }, contains: () => false },
  appendChild(c) { this.children.push(c); return c; }, prepend(c) { this.children.unshift(c); }, insertAdjacentHTML() { } }; made.push(e); return e; };
global.document = { querySelectorAll: () => [], createElement: mkEl, getElementById: id => els[id] || (els[id] = mkEl('div')), body: mkEl('body'), addEventListener() { } };
let clock = 300;
const log = { levels: 0, revives: 0, boosts: [], bondOffers: 0, preloads: 0, bossChecks: 0 };
const pl = { x: 50, y: 50, r: 10, level: 8, bonds: 0, dead: false, hp: 40, maxHp: 80, bodyH: 20, mon: { name: 'Butterfree', types: ['bug'] }, myTypes: ['bug'], revive() { this.dead = false; } };
const base = { U: null, Sprites: { Animator: class { update() { } loop() { } play() { } busy() { return false; } }, bodyRadius: () => 10, bodyHeight: () => 20, hovers: () => false, preload() { log.preloads++; }, animMeta: () => ({ ay: 40 }), PX: 2, dirFromAngle: () => 0 },
  Camera: { sees: () => true, outerRadius: () => 400, kick() { } }, Tiles: { T: 16, arenaBiome: () => 0, ARENA_THEMES: { rock: {} } },
  World: { isFree: () => true, biome: 1, setArena() { }, setBiome() { } }, Coop: { active: false, isHost: false, scaleRate: () => 1, scaleHp: () => 1 }, LIFT: 0,
  Game: { player: pl, st: { get time() { return clock; } }, everyone: () => [pl], grantLevels: n => { log.levels += n; }, reviveTeam: () => { log.revives++; }, badgeBoost: (st, pc) => log.boosts.push(st + ':' + pc), offerBond: () => { log.bondOffers++; }, flash() { } },
  Pickups: { drop() { }, dropXp() { }, pullAll() { } }, Items: { roll: () => 'x' }, Log: { on: false },
  UI: { $: id => document.getElementById(id), show() { }, spriteCanvas: () => mkEl('canvas'), toast() { }, isOpen: () => false },
  Icons: { html: () => '' },
  Social: { me: null, profileData: () => ({ name: 'Tester', best: {}, medals: [] }) }, DB: { save: null, online: false, commit() { } } };
global.G = new Proxy(base, { get: (t, k) => (k in t ? t[k] : noop), set: (t, k, v) => { t[k] = v; return true; } });
try { load('js/ui/lib/tokens/tokens.js'); load('js/core/util.js'); } catch (e) { }
if (!G.U || !G.U.TYPE_NAME) { console.log('util did not load'); process.exit(1); }
['js/core/stats.js', 'js/core/simbus.js', 'js/data/pokedex.js', 'js/data/sprites-meta.js', 'js/data/moves.js', 'js/data/enemy-classes.js',
 'js/data/enemies.js', 'js/data/move-attributes.js', 'js/data/moves-generated.js', 'js/data/move-overrides.js', 'js/data/move-handler.js', 'js/data/move-resolver.js',
 'js/data/gyms.js', 'js/systems/stages.js', 'js/systems/team-cards.js', 'js/entities/enemy.js', 'js/entities/boss-ai.js', 'js/systems/elites.js', 'js/systems/spawner.js', 'js/systems/events.js', 'js/systems/weather.js',
 'js/systems/gym-arena.js', 'js/systems/gym.js', 'js/ui/gym-present.js', 'js/data/achievements.js', 'js/data/missions.js', 'js/systems/progress.js', 'js/ui/goals-ui.js'].forEach(p => {
  try { load(p); } catch (e) { console.log('load failed', p, e.message); process.exit(1); } });
// Entity model close-out (2026-11-07): Brock is on G.GymLeader now; this harness pins the OLD brain, so it runs his data with
// the switch off (gym-leader.js is not loaded here). The switched Brock is pinned in gym-leader-harness.js. Retires at slice 12.
G.Gyms.KANTO[0].playerEntity = false;
let fail = 0, n = 0; const ok = (c, m) => { n++; if (!c) { fail++; if (fail < 40) console.log('FAIL', m); } };
const near = (a, b, e = 1e-6) => Math.abs(a - b) <= e * Math.max(1, Math.abs(b));

// 1. (cut, #213: module registration, deleted files, main.js NEED and dev.html load order)

// 2. (cut, #213: the source search guard over js/ and dev.html, and the db.js text check)

// 3. achievement and mission lists
{ const A = G.AchDefs.LIST, M = G.MissionDefs.daily.concat(G.MissionDefs.weekly);
  const badA = A.filter(a => /^(rift|leg|judge)/.test(a.id) || a.id === 'arenas' || a.dex || ['grietas', 'legendarios'].includes(a.cat));
  ok(!badA.length, 'removed achievements back: ' + badA.map(a => a.id));
  ok(!G.AchDefs.CATS.some(c => ['grietas', 'legendarios'].includes(c[0])), 'removed achievement categories back');
  ok(!M.some(m => m.id === 'wrift' || ['rift', 'judge', 'judgeEnd'].includes(m.ev)) && !G.MissionDefs.BY.wrift, 'removed mission back'); }

// 3b. the mission ids keep the text saves already store (#262: taken from the old ranking.js code), across a Madrid midnight,
// a week and a year
for (const [moment, day, week] of [['2026-12-27T22:59:00Z','d20261227','w2026-52'],
  ['2026-12-27T23:00:00Z','d20261228','w2026-53'],
  ['2027-01-03T12:00:00Z','d20270103','w2026-53'],
  ['2027-01-04T12:00:00Z','d20270104','w2027-01'],
  ['2026-07-05T21:59:00Z','d20260705','w2026-27'],
  ['2026-07-05T22:00:00Z','d20260706','w2026-28']]) {
  const ids = G.Progress.periodIds(new Date(moment));
  ok(ids.d === day && ids.w === week, 'mission ids at ' + moment + ': ' + JSON.stringify(ids)); }

// 4. an old save holding the removed ids and fields
{ const ids = G.Progress.periodIds();
  const save = { created: 1, coins: 0, tickets: { t1: 0, t10: 0 }, owned: { 1: 1 }, shiny: {}, legends: { 150: 1, 249: 2 }, arenas: { rock: 1 },
    stats: { runs: 3, bestTime: 400, bestLevel: 12, totalKills: 900, pulls: 0, coinsEarned: 0, shinies: 0, bossesTotal: 2, riftWins: 7, judged: 1, judgeTime: 40, judgeBosses: 2, evolutions: 0, missionsDone: 0, groupRuns: 0 },
    ach: { own1: 1, rift1: 1, rift10: 1, arenas: 1, leg10: 1, leg_150: 1, legAll: 1, judge: 1, judge60: 1 },
    missions: { day: ids.d, rerolled: false, daily: [], week: ids.w, weekly: [{ id: 'wrift', goal: 1, param: null, prog: 1, claimed: false, told: true }, { id: 'wkill', goal: 4000, param: null, prog: 10, claimed: false, told: false }] },
    profile: { favs: [], title: 'Valiente' } };
  base.DB.save = save;
  let err = null;
  try {
    G.Progress.ensure(save);
    G.Progress.event('kill', { types: ['rock'], boss: true });
    G.Progress.checkAch();
    G.ProfileUI.showData({ name: 'Old', best: { legends: 3, bosses: 2 }, favs: [], medals: Object.keys(save.ach) });
  } catch (e) { err = e; }
  ok(!err, 'old save: the progress loads and a public profile renders (' + (err ? err.message : '') + ')');
  ok(!save.missions.weekly.some(m => m.id === 'wrift') && save.missions.weekly.length === 2, 'the old weekly portal mission is dropped and topped up: ' + JSON.stringify(save.missions.weekly.map(m => m.id)));
  ok(save.legends[150] === 1 && Object.keys(save.legends).length === 2 && save.arenas.rock === 1 && save.stats.riftWins === 7 && save.stats.judged === 1 && save.ach.rift1 === 1,
    'old save fields are kept and never written: ' + JSON.stringify({ legends: save.legends, riftWins: save.stats.riftWins }));
  ok(!G.Progress.titles().includes('Valiente'), 'a title from a removed medal is not offered'); }

// 5. legendaries never reach the wild cast, the boss slots, an elite or the lost-Pokemon event
{ const leg = d => !!(G.DEX_BY[d] && G.DEX_BY[d].leg);
  let castLeg = 0, eliteLeg = 0, draws = 0;
  for (const reg of [null, 1, 4]) {
    G.Enemies.setRegion(reg);
    for (let k = 0; k < 40; k++) {
      const run = G.Enemies.rollRun();
      for (const tier of run.cast) for (const d of tier.list) if (leg(d.dex)) castLeg++;
    }
    const used = new Set();
    for (const t of [0, 300, 600, 900, 1200, 1500, 1800, 2400, 3000, 3600]) { const d = G.Enemies.eliteDef(t, used); if (d) { used.add(d.dex); draws++; if (leg(d.dex)) eliteLeg++; } }
  }
  G.Enemies.setRegion(null); G.Enemies.rollRun();
  ok(!castLeg && !eliteLeg, 'legendaries drawn: cast ' + castLeg + ', elites ' + eliteLeg); // the timed boss slots were removed 2026-11-04
  // #138: the lost-Pokemon pool, G.Events.pool() (its full rule is checked by lost-pokemon-harness.js T1), on made-up entries:
  // the same species twice, once plain and once flagged legendary; the stage and evolve lists are stubbed to let both through
  const keep = { DEX: G.DEX, StageOne: base.StageOne, Evolvable: base.Evolvable }, dx = +Object.keys(G.SPRITE_META)[0];
  const plain = { dex: dx, rarity: 2 }, legend = { dex: dx, rarity: 2, leg: true };
  G.DEX = [plain, legend]; G.StageOne = { has: () => true }; G.Evolvable = { has: () => true };
  let got; try { got = G.Events.pool(); } catch (e) { got = e.message; }
  G.DEX = keep.DEX; for (const k of ['StageOne', 'Evolvable']) { if (keep[k] === undefined) delete base[k]; else base[k] = keep[k]; }
  ok(Array.isArray(got) && got.length === 1 && got[0] === plain, 'the lost-Pokemon pool keeps the plain entry and drops the legendary one: ' + (Array.isArray(got) ? JSON.stringify(got) : got) + ' want [' + JSON.stringify(plain) + ']'); }

// 6. spawner, events and weather pause inside the gym arena (a control run outside it first, so the checks are not vacuous)
const mgr = G.EnemyMgr, alive0 = mgr.bossAlive;
mgr.bossAlive = function () { log.bossChecks++; return alive0.apply(this, arguments); };
const runSpawner = () => { G.Spawner.reset(); const p0 = log.preloads; try { G.Spawner.update(11, pl, 400); } catch (e) { } return log.preloads - p0; };
const runEvents = () => { G.Events.reset(); const b0 = log.bossChecks; try { G.Events.update(400, [pl], 400); } catch (e) { } return log.bossChecks - b0; };
const runWeather = () => { G.Weather.reset(); G.Weather.clear(); const r0 = Math.random; Math.random = () => 0;
  try { G.Weather.update(61, 500, pl); G.Weather.update(1, 501, pl); } catch (e) { } Math.random = r0; const on = !!G.Weather.current; G.Weather.clear(); return on; };
{ G.GymArena.reset(); G.Gym.reset(); G.Elites.reset();
  const out = { spawner: runSpawner(), events: runEvents(), weather: runWeather() };
  ok(out.spawner > 0 && out.events > 0 && out.weather, 'control run outside the arena: ' + JSON.stringify(out));
  clock = 240; G.Gym.update(0.1, pl, 240); const gate = G.GymArena.gate;
  ok(gate && gate.gym && gate.gym === G.Gym.gate && gate.gym.leader === 'Brock', 'the gym gate opens at 4:00');
  for (let i = 0; i < 50; i++) G.GymArena.update(5, pl, 240 + i * 5);
  ok(G.GymArena.gate === gate && !G.GymArena.inArena, 'the gate never times out');
  pl.x = gate.x; pl.y = gate.y - 10; G.GymArena.update(0.05, pl, 500);
  ok(G.GymArena.inArena && !G.GymArena.gate && G.GymArena.arena.gym === gate.gym, 'walking into the gate enters the gym arena');
  const inA = { spawner: runSpawner(), events: runEvents(), weather: runWeather() };
  ok(inA.spawner === 0, 'the spawner pauses in the gym arena'); ok(inA.events === 0, 'events pause in the gym arena'); ok(!inA.weather, 'no random weather in the gym arena'); }

// 7. a gym win still pays the level, revive, badge and Bond, then the return to the map
{ const leader = G.EnemyMgr.all().find(e => e.gym); ok(leader && leader.boss, 'the leader spawned as a boss');
  if (leader) {
    clock = 520; leader.hurt(50); G.GymArena.update(0.05, pl, 520); ok(G.GymArena.inArena && !log.levels, 'still fighting while the leader stands');
    leader.hurt(1e9); G.GymArena.update(0.05, pl, 540);
    ok(log.levels === 1 && log.revives === 1 && pl.bonds === 1 && G.Gym.badges.join() === 'Boulder Badge' && log.boosts.join() === 'atk:0.1',
      'win package: ' + JSON.stringify({ levels: log.levels, revives: log.revives, bonds: pl.bonds, badges: G.Gym.badges, boosts: log.boosts }));
    G.GymArena.update(5.1, pl, 546);
    ok(!G.GymArena.inArena && G.Gym.beaten === 1 && log.bondOffers === 1, 'back on the map, gym counted, the Bond offered');
  }
}

console.log(fail ? fail + ' FAILED' : 'ALL OK (' + n + ' checks)');
process.exit(fail ? 1 : 0);
