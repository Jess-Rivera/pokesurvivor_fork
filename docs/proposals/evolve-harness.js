// Evolve offline checks (#139 8b; Node only), the slice's end-goal test. Usage from the repo root:
//   node docs/proposals/evolve-harness.js .
// Written first, before the build (red until js/systems/evolution.js and js/data/evolutions.js exist). It loads the real
// species-traits, pokedex, growth curves, copies, candy, evo-items, the evolution table and G.Evolution, and the real
// db.js newSave / migrate (pulled out with a test hook; the file on disk is not changed). Expected outcomes are relations
// read from decision 2026-11-29-139-8b-evolve-rulings, spec section 6 (docs/AI Outputs/Issue-128/Acquisition v2 -
// Spec.txt) and decision 2026-11-21-139-candy-opening-rulings (D8), never values copied from the code. pokeapi is read on
// its own here, so the evolution table is checked against the source.
// The contract it tests (named in the 8b build plan):
//   G.Evolution.branches(save, uid) -> [{ to: dex, ready: bool, missing: [text], spends: [item ids] }], one per next
//     species with a route (a regional-form line has none; Wurmple lists only its own branch), and one per item where
//     either of two items leads to the same species (Pots, Teacups, Scrolls; decision 2026-11-29-139-8b-evolve-rulings)
//   G.Evolution.isReady(save, uid) -> bool, true when some branch is ready
//   G.Evolution.evolve(save, uid, to, item) -> { ok: true, from, to, spent } | { ok: false, error: 'none' | 'not-ready' |
//     'pick' }; item names the alternative when two ready branches share a species
// Not covered here (tools/smoke-evolve.js): the Evolve button, its tooltip text, the ready mark, the toast, the confirm,
// the evolve sequence and the save written before it, the branch popup.
const fs = require('fs'), vm = require('vm'), path = require('path');
const R = process.argv[2] || '.';
// FRIEND_<FILE> points a file at a mutated copy (docs/proposals/friendship-mutate.js)
const MUTATED = { 'js/systems/evolution.js': 'FRIEND_EVOLUTION', 'js/systems/evo-flags.js': 'FRIEND_EVO_FLAGS',
  'js/systems/copies.js': 'FRIEND_COPIES', 'js/game.js': 'FRIEND_GAME' };
const read = p => fs.readFileSync((MUTATED[p] && process.env[MUTATED[p]]) || R + '/' + p, 'utf8');
const load = (p, tweak) => vm.runInThisContext(tweak ? tweak(read(p)) : read(p), { filename: p });
const noop = new Proxy(function () { }, { get: () => noop, apply: () => undefined, construct: () => ({}) });
global.window = global; global.location = { search: '' };
global.localStorage = { getItem: () => null, setItem() { }, removeItem() { } };
global.G = new Proxy({}, { get: (t, k) => (k in t ? t[k] : noop), set: (t, k, v) => { t[k] = v; return true; } });
let fail = 0; const bad = m => { fail++; if (fail < 60) console.log('FAIL', m); };
for (const p of ['js/core/stats.js', 'js/data/species-traits.js', 'js/data/pokedex.js', 'js/data/growth-curves.js', 'js/systems/copies.js',
  'js/systems/candy.js', 'js/data/pokesprite-index.js', 'js/systems/evo-items.js', 'js/data/evolutions.js', 'js/systems/evolution.js'])
  try { load(p); } catch (e) { console.log('load failed', p, e.message); process.exit(1); }
let T = null;
try {
  load('js/core/db.js', src => { src = src.replace(/\r\n/g, '\n'); const k = '  return {\n    ready,\n    register'; if (!src.includes(k)) throw new Error('db.js export block moved'); return src.replace(k, '  G.__t = { newSave, migrate, sanitize };\n' + k); });
  T = G.__t;
} catch (e) { bad('db.js did not load for the test: ' + e.message); }
const EV = G.Evolution;
if (!EV || typeof EV.branches !== 'function' || typeof EV.evolve !== 'function' || typeof EV.isReady !== 'function') {
  console.log('FAIL G.Evolution.branches / isReady / evolve are missing'); process.exit(1);
}

// ---------- pokeapi, read on its own ----------
const CSV = name => { const lines = fs.readFileSync(path.join(R, 'pokeapi-master/data/v2/csv', name), 'utf8').trim().split(/\r?\n/); const h = lines[0].split(',');
  return lines.slice(1).map(l => { const c = l.split(','); const o = {}; h.forEach((k, i) => (o[k] = c[i])); return o; }); };
const species = {}, dexOf = {}; for (const r of CSV('pokemon_species.csv')) { species[r.id] = r; dexOf[r.identifier] = +r.id; }
const itemName = {}; for (const r of CSV('items.csv')) itemName[r.id] = r.identifier;
const formName = {}; for (const r of CSV('pokemon_forms.csv')) formName[r.id] = r.form_identifier || '';
const inDex = new Set((Array.isArray(G.DEX) ? G.DEX : Object.values(G.DEX)).map(p => +p.dex));
// Regional forms are not in the game (decision 2026-11-29-139-8b-evolve-rulings D8; White-Striped Basculin counted with them)
const REGIONAL = /^(galar|alola|hisui|paldea|white-striped)/;
const STONES = new Set(['fire-stone', 'water-stone', 'thunder-stone', 'leaf-stone', 'moon-stone', 'sun-stone', 'shiny-stone',
  'dusk-stone', 'dawn-stone', 'ice-stone']); // gym drops (#162), not in 8b
const idOf = name => name.replace(/-/g, ''); // an item id is its pokeapi name without hyphens (decision 2026-11-29 #140)
const BOX_LINK = 'pokemonboxlink';
const LEVEL = '1', TRADE = '2', USE_ITEM = '3';
// The plain-form rows of each (from, to), newest game first, as spec section 6 "Data" says.
const has = (r, k) => r[k] !== undefined && r[k] !== '' && r[k] !== '0';
const routes = {}; // to dex -> rows at the newest version group among its plain-form rows
for (const r of CSV('pokemon_evolution.csv')) {
  const to = +r.evolved_species_id;
  if (!inDex.has(to) || !species[to].evolves_from_species_id || !inDex.has(+species[to].evolves_from_species_id)) continue;
  // a regional form's row: required or evolved form, or a region-only row (Cubone's newest row is Alolan Marowak's)
  if ([r.required_pokemon_form_id, r.evolved_pokemon_form_id].some(f => f && REGIONAL.test(formName[f] || '')) || has(r, 'region_id')) continue;
  (routes[to] = routes[to] || []).push(r);
}
for (const to in routes) {
  const newest = Math.max(...routes[to].map(r => +r.version_group_id || 0));
  routes[to] = routes[to].filter(r => (+r.version_group_id || 0) === newest);
}
const fromOf = to => +species[to].evolves_from_species_id;
// A row 8b covers (decision D1 b): plain level with gender / Atk vs Def / nature / the Wurmple roll, a held item (its time
// of day dropped), a trade (Box Link, optional held item), a non-stone use-item (its time of day dropped).
const OUT_FIELDS = ['minimum_happiness', 'known_move_id', 'known_move_type_id', 'party_species_id', 'party_type_id',
  'minimum_beauty', 'minimum_affection', 'location_id', 'used_move_id', 'minimum_move_count', 'minimum_steps', 'minimum_damage_taken'];
function covered(r) {
  if (OUT_FIELDS.some(k => has(r, k)) || has(r, 'needs_overworld_rain') || has(r, 'turn_upside_down')) return false;
  if (r.evolution_trigger_id === LEVEL) return !has(r, 'time_of_day') || has(r, 'held_item_id');
  if (r.evolution_trigger_id === TRADE) return true;
  if (r.evolution_trigger_id === USE_ITEM) return !STONES.has(itemName[r.trigger_item_id]);
  return false;
}
// relative_physical_stats 0 (Hitmontop: Atk equal to Def) is a condition, although has() reads a 0 as absent
const plainLevelOnly = r => r.evolution_trigger_id === LEVEL && has(r, 'minimum_level') && !r.relative_physical_stats &&
  !Object.keys(r).some(k => !['id', 'evolved_species_id', 'evolution_trigger_id', 'version_group_id', 'is_default', 'minimum_level'].includes(k) && has(r, k));

// ---------- helpers ----------
const IV_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; // the save's IV alphabet (copies.js), position = IV
const fresh = () => { const s = T ? T.newSave('Tester') : { box: [], team: [null, null, null, null, null, null], owned: {}, evoItems: {}, stats: {} }; s.box = []; s.evoItems = {}; return s; };
const make = (save, dex, set = {}) => {
  const rec = G.Copies.add(save, { dex, from: 'debug' });
  if (set.level) { const xp = G.Candy.xpForLevel(dex, set.level); if (xp) rec.c = xp; else delete rec.c; }
  if (set.gender != null) rec.g = set.gender; // 0 male, 1 female, 2 none
  if (set.iv) rec.i = set.iv.map(v => IV_CHARS[v]).join('');
  if (set.nature) rec.n = set.nature;
  if (set.friendship != null) rec.h = set.friendship; // #139 8c F8
  return G.Copies.longId(rec.u);
};
const give = (save, id, n = 1) => { save.evoItems[id] = (save.evoItems[id] || 0) + n; };
const giveAll = save => { for (const item of G.EvoItems.LIST) give(save, item.id, 3); };
const branch = (save, uid, to) => EV.branches(save, uid).find(b => b.to === to) || null;
const readyTo = (save, uid) => EV.branches(save, uid).filter(b => b.ready).map(b => b.to).sort((a, b) => a - b);
const D = name => { if (!dexOf[name]) throw new Error('no species ' + name); return dexOf[name]; };
const snapshot = save => JSON.stringify({ box: save.box, evoItems: save.evoItems, team: save.team });
const MALE = 0, FEMALE = 1, NEUTRAL_NATURE = 1; // pokeapi nature 1 is Hardy (no stat up or down)

// ---------- 1. E1 offered at the level, E7 never outside 8b (a sweep over pokeapi) ----------
{
  let levelLines = 0, outLines = 0;
  for (const to in routes) {
    const from = fromOf(+to), rows = routes[to];
    if (from === D('nincada') || from === D('wurmple')) continue; // their own checks below (D7, D6)
    if (from === D('feebas')) continue; // its newest rows are Beauty only; the Prism Scale trade is checked in E3 (D1 b)
    if (rows.length === 1 && plainLevelOnly(rows[0])) {
      const level = +rows[0].minimum_level, save = fresh();
      if (!G.Candy.xpForLevel(from, level)) continue; // no growth curve for that dex
      if (level > 1) { const low = make(save, from, { level: level - 1 }); const b = branch(save, low, +to);
        if (!b) bad(species[from].identifier + ' lists no branch to ' + species[to].identifier);
        else if (b.ready) bad(species[from].identifier + ' is ready for ' + species[to].identifier + ' one level early'); }
      const at = make(save, from, { level }); const b = branch(save, at, +to);
      if (!b || !b.ready) bad(species[from].identifier + ' at OOR ' + level + ' is not ready for ' + species[to].identifier);
      levelLines++;
    } else if (!rows.some(covered) && from !== D('inkay')) { // Inkay: OOR 30 alone since 8c part 4 (F12 below)
      const save = fresh(); giveAll(save);
      const top = make(save, from, { level: 100 });
      const b = branch(save, top, +to);
      if (b && b.ready) bad(species[from].identifier + ' > ' + species[to].identifier + ' is outside 8b but offers Evolve');
      outLines++;
    }
  }
  if (levelLines < 250) bad('too few plain level lines swept: ' + levelLines);
  if (outLines < 40) bad('too few lines outside 8b swept: ' + outLines);
  console.log('E1/E7 sweep: ' + levelLines + ' plain level lines ready at their level and not before; ' + outLines + ' lines outside 8b never ready');
}
// named cases outside 8b (E7): stones, flags, Nincada (D7), Kingambit, Alcremie, Hydrapple (friendship: F8 below)
{
  const save = fresh(); giveAll(save);
  const cases = [['eevee', null], ['pikachu', 'raichu'], ['nincada', 'ninjask'], ['nincada', 'shedinja'],
    ['bisharp', 'kingambit'], ['milcery', 'alcremie'], ['dipplin', 'hydrapple'], ['kirlia', 'gallade']];
  for (const [from, to] of cases) {
    if (!inDex.has(D(from))) continue;
    const uid = make(save, D(from), { level: 100, gender: MALE });
    const list = EV.branches(save, uid).filter(b => b.ready && (to === null || b.to === D(to)));
    if (list.length) bad(from + (to ? ' > ' + to : '') + ' offers Evolve, but it waits on a later slice');
  }
  if (inDex.has(D('nincada')) && EV.isReady(save, make(save, D('nincada'), { level: 100 }))) bad('Nincada is ready, but it waits for #142 (D7)');
  console.log('E7: stones, flags, Nincada, Kingambit, Alcremie and Hydrapple never offer Evolve');
}
// D8: a regional-form line has no route at all
{
  const save = fresh(); giveAll(save);
  for (const [from, to] of [['yamask', 'runerigus'], ['meowth', 'perrserker'], ['linoone', 'obstagoon'], ['sneasel', 'sneasler'],
    ['wooper', 'clodsire'], ['farfetchd', 'sirfetchd'], ['corsola', 'cursola'], ['mr-mime', 'mr-rime'], ['qwilfish', 'overqwil'],
    ['basculin', 'basculegion']]) {
    if (!inDex.has(D(from))) continue;
    const uid = make(save, D(from), { level: 100 });
    if (branch(save, uid, D(to))) bad(from + ' lists a branch to ' + to + ', a regional-form line with no route (D8)');
  }
  const slowpoke = make(save, D('slowpoke'), { level: 100 });
  const slowbro = branch(save, slowpoke, D('slowbro'));
  if (!slowbro || !slowbro.ready || slowbro.spends.length) bad('Slowpoke > Slowbro is the plain level 37 line, not the Galarica Cuff');
  console.log('D8: the ten regional-form lines list no branch; Slowpoke keeps its plain level line');
}

// ---------- 2. E2 kept, team slot, E9 caught, the counter ----------
{
  const save = fresh();
  const uid = make(save, D('bulbasaur'), { level: 20, gender: FEMALE, iv: [1, 2, 3, 4, 5, 6], nature: 7 });
  const rec = save.box.find(c => G.Copies.longId(c.u) === uid);
  rec.e = [4, 0, 0, 0, 0, 252]; rec.k = 'Sprout'; rec.p = { baseHp: 2 }; rec.f = 1;
  save.team = [{ dex: D('bulbasaur'), shiny: false, uid }, null, null, null, null, null];
  delete save.owned[D('ivysaur')];
  const before = G.Copies.get(save, uid), count = (save.stats && save.stats.evolutions) || 0;
  const result = EV.evolve(save, uid, D('ivysaur'));
  const after = G.Copies.get(save, uid);
  if (!result.ok || !after || after.speciesID !== D('ivysaur')) bad('a ready Bulbasaur evolves into Ivysaur');
  else {
    for (const k of ['pokemonUUID', 'iv', 'ev', 'nature', 'gender', 'nickname', 'candyXp', 'upgrades', 'isFavorite', 'isShiny', 'abilitySlot', 'box'])
      if (JSON.stringify(before[k]) !== JSON.stringify(after[k])) bad('evolving changed ' + k + ': ' + JSON.stringify(before[k]) + ' > ' + JSON.stringify(after[k]));
    if (G.Candy.levelFor(after.speciesID, after.candyXp) !== G.Candy.levelFor(before.speciesID, before.candyXp)) bad('evolving changed the OOR level');
    if (save.box.length !== 1) bad('evolving adds or removes a copy (box ' + save.box.length + ')');
    if (!save.team[0] || save.team[0].dex !== D('ivysaur') || save.team[0].uid !== uid) bad('the team slot holding it shows the new species and keeps its copy');
    if (!save.owned[D('ivysaur')]) bad('the evolved species reads as caught (E9)');
    if (((save.stats && save.stats.evolutions) || 0) !== count + 1) bad('stats.evolutions counts the evolve');
    if (result.from !== D('bulbasaur') || result.to !== D('ivysaur')) bad('evolve reports from and to');
  }
  // Applin into Dipplin changes growth rate: the candy XP is kept, so the OOR level may read lower (decision 1a)
  const apple = make(save, D('applin'), { level: 50 }); give(save, 'syrupyapple');
  const xpBefore = G.Copies.get(save, apple).candyXp;
  EV.evolve(save, apple, D('dipplin'));
  const dipplin = G.Copies.get(save, apple);
  if (dipplin.speciesID !== D('dipplin') || dipplin.candyXp !== Math.min(xpBefore, G.Candy.xpForLevel(D('dipplin'), 100))) bad('Applin into Dipplin keeps its candy XP');
  console.log('E2/E9: only the species changes; the team slot follows; the new species is caught; the counter counts');
}

// ---------- 3. E3 items: spent exactly once, or nothing ----------
{
  // Onix + Box Link + Metal Coat: no level needed (D8)
  const save = fresh(); const onix = make(save, D('onix'), { level: 1 });
  give(save, BOX_LINK);
  const only = branch(save, onix, D('steelix'));
  if (!only || only.ready) bad('Onix with only a Box Link is not ready for Steelix');
  else if (!only.missing.some(t => t.includes('Metal Coat'))) bad('Onix not ready names the missing Metal Coat: ' + JSON.stringify(only.missing));
  const snap = snapshot(save), refused = EV.evolve(save, onix, D('steelix'));
  if (refused.ok || snapshot(save) !== snap) bad('a refused evolve changes nothing (no item spent, species kept)');
  give(save, 'metalcoat', 2); give(save, BOX_LINK, 1);
  const done = EV.evolve(save, onix, D('steelix'));
  if (!done.ok || G.Copies.get(save, onix).speciesID !== D('steelix')) bad('Onix at OOR 1 with a Box Link and a Metal Coat becomes Steelix');
  if ((save.evoItems[BOX_LINK] || 0) !== 1 || (save.evoItems.metalcoat || 0) !== 1) bad('Steelix spends exactly one Box Link and one Metal Coat: ' + JSON.stringify(save.evoItems));
  // Kadabra: a Box Link alone
  const kadabra = make(save, D('kadabra'), { level: 1 });
  const k = branch(save, kadabra, D('alakazam'));
  if (!k || !k.ready || JSON.stringify(k.spends) !== JSON.stringify([BOX_LINK])) bad('Kadabra with a Box Link is ready for Alakazam and spends only the Box Link');
  // Happiny + Oval Stone (its time of day dropped)
  const happiny = make(save, D('happiny'), { level: 1 });
  if (EV.isReady(save, happiny)) bad('Happiny with no Oval Stone is not ready');
  give(save, 'ovalstone');
  if (!EV.isReady(save, happiny)) bad('Happiny with an Oval Stone is ready (no time of day)');
  // Sinistea: either Pot; with both held, each Pot is its own choice (decision 2b) and only the chosen one is spent
  const sinistea = make(save, D('sinistea'), { level: 1 }); give(save, 'chippedpot');
  const potBranches = () => EV.branches(save, sinistea).filter(b => b.ready && b.to === D('polteageist'));
  if (potBranches().length !== 1 || JSON.stringify(potBranches()[0].spends) !== JSON.stringify(['chippedpot'])) bad('Sinistea with only a Chipped Pot has one ready choice, spending it');
  give(save, 'crackedpot');
  if (potBranches().length !== 2) bad('Sinistea with both Pots has two ready choices, one per Pot');
  const potSnap = snapshot(save), unchosen = EV.evolve(save, sinistea, D('polteageist'));
  if (unchosen.ok || unchosen.error !== 'pick' || snapshot(save) !== potSnap) bad('with both Pots nothing evolves until a Pot is chosen');
  EV.evolve(save, sinistea, D('polteageist'), 'crackedpot');
  if (G.Copies.get(save, sinistea).speciesID !== D('polteageist') || save.evoItems.crackedpot || save.evoItems.chippedpot !== 1) bad('the chosen Pot is the one spent');
  // Feebas + Box Link + Prism Scale: a #140 item line (D1 b), although pokeapi's newest Feebas rows are Beauty only
  const feebas = make(save, D('feebas'), { level: 1 }); give(save, BOX_LINK); give(save, 'prismscale');
  const milotic = EV.branches(save, feebas).find(b => b.to === D('milotic') && b.ready);
  if (!milotic || !milotic.spends.includes('prismscale')) bad('Feebas with a Box Link and a Prism Scale is ready for Milotic');
  // Ursaring + Peat Block (the full moon dropped)
  const ursaring = make(save, D('ursaring'), { level: 1 }); give(save, 'peatblock');
  if (!EV.isReady(save, ursaring)) bad('Ursaring with a Peat Block is ready');
  console.log('E3: an item evolution spends exactly its items once; a refusal spends nothing; either-item lines spend one');
}

// ---------- 4. E4 branches: a pick, and the pick decides ----------
{
  const save = fresh(); const applin = make(save, D('applin'), { level: 1 });
  give(save, 'tartapple');
  if (JSON.stringify(readyTo(save, applin)) !== JSON.stringify([D('flapple')])) bad('Applin with only a Tart Apple has Flapple as its one ready branch');
  give(save, 'sweetapple');
  if (readyTo(save, applin).length !== 2) bad('Applin with two apples has two ready branches');
  const snap = snapshot(save), unpicked = EV.evolve(save, applin);
  if (unpicked.ok || unpicked.error !== 'pick' || snapshot(save) !== snap) bad('with two ready branches nothing evolves until one is picked');
  const picked = EV.evolve(save, applin, D('appletun'));
  if (!picked.ok || G.Copies.get(save, applin).speciesID !== D('appletun')) bad('the pick decides the species');
  if ((save.evoItems.sweetapple || 0) !== 0 || (save.evoItems.tartapple || 0) !== 1) bad('the pick spends only its own apple');
  // Slowpoke: level 37 and the King's Rock trade open at once
  const slowpoke = make(save, D('slowpoke'), { level: 37 }); give(save, BOX_LINK); give(save, 'kingsrock');
  if (readyTo(save, slowpoke).length !== 2) bad('Slowpoke at 37 with a Box Link and King\'s Rock has two ready branches');
  EV.evolve(save, slowpoke, D('slowbro'));
  if ((save.evoItems[BOX_LINK] || 0) !== 1 || (save.evoItems.kingsrock || 0) !== 1) bad('evolving to Slowbro spends no item');
  // Karrablast: Box Link alone is Escavalier, Box Link and Shed Shell is Accelgor (spec one-off)
  const karrablast = make(save, D('karrablast'), { level: 1 });
  if (JSON.stringify(readyTo(save, karrablast)) !== JSON.stringify([D('escavalier')])) bad('Karrablast with a Box Link is ready for Escavalier only');
  give(save, 'shedshell');
  if (!readyTo(save, karrablast).includes(D('accelgor'))) bad('Karrablast with a Box Link and a Shed Shell is ready for Accelgor');
  EV.evolve(save, karrablast, D('accelgor'));
  if ((save.evoItems.shedshell || 0) !== 0) bad('Accelgor spends the Shed Shell');
  // the pick must be a ready branch
  const kadabra = make(save, D('kadabra'), { level: 1 });
  const snap2 = snapshot(save), wrong = EV.evolve(save, kadabra, D('bulbasaur'));
  if (wrong.ok || snapshot(save) !== snap2) bad('a pick that is not one of its ready branches changes nothing');
  console.log('E4: two ready branches wait for the pick; the pick decides the species and spends only its items');
}

// ---------- 5. E5 the copy's own data ----------
{
  const save = fresh();
  const combeeF = make(save, D('combee'), { level: 21, gender: FEMALE }), combeeM = make(save, D('combee'), { level: 100, gender: MALE });
  if (!EV.isReady(save, combeeF)) bad('a female Combee at 21 is ready for Vespiquen');
  if (EV.isReady(save, combeeM)) bad('a male Combee never evolves');
  const burmyF = make(save, D('burmy'), { level: 20, gender: FEMALE }), burmyM = make(save, D('burmy'), { level: 20, gender: MALE });
  if (JSON.stringify(readyTo(save, burmyF)) !== JSON.stringify([D('wormadam')])) bad('a female Burmy is ready for Wormadam only');
  if (JSON.stringify(readyTo(save, burmyM)) !== JSON.stringify([D('mothim')])) bad('a male Burmy is ready for Mothim only');
  const flat = [15, 15, 15, 15, 15, 15];
  const lee = make(save, D('tyrogue'), { level: 20, iv: [15, 31, 0, 15, 15, 15], nature: NEUTRAL_NATURE });
  const chan = make(save, D('tyrogue'), { level: 20, iv: [15, 0, 31, 15, 15, 15], nature: NEUTRAL_NATURE });
  const top = make(save, D('tyrogue'), { level: 20, iv: flat, nature: NEUTRAL_NATURE });
  if (JSON.stringify(readyTo(save, lee)) !== JSON.stringify([D('hitmonlee')])) bad('a Tyrogue with Atk above Def is ready for Hitmonlee only');
  if (JSON.stringify(readyTo(save, chan)) !== JSON.stringify([D('hitmonchan')])) bad('a Tyrogue with Def above Atk is ready for Hitmonchan only');
  if (JSON.stringify(readyTo(save, top)) !== JSON.stringify([D('hitmontop')])) bad('a Tyrogue with Atk equal to Def is ready for Hitmontop only');
  console.log('E5: gender and Atk vs Def pick the branch from the copy, never a roll');
}

// ---------- 6. E6 Wurmple by uid ----------
{
  const save = fresh(); const silcoon = D('silcoon'), cascoon = D('cascoon');
  let silcoons = 0, total = 0, unstable = 0;
  for (let i = 0; i < 400; i++) {
    const uid = make(save, D('wurmple'), { level: 7 });
    const list = EV.branches(save, uid);
    if (list.length !== 1 || ![silcoon, cascoon].includes(list[0].to) || !list[0].ready) { bad('a Wurmple at 7 lists exactly one ready branch, Silcoon or Cascoon'); break; }
    if (EV.branches(save, uid)[0].to !== list[0].to) unstable++;
    total++; if (list[0].to === silcoon) silcoons++;
    if (save.box.length > 300) save.box.length = 0;
  }
  if (unstable) bad('a Wurmple copy changed branch between two reads: ' + unstable);
  if (T) { const s2 = fresh(); const uid = make(s2, D('wurmple'), { level: 7 }); const first = EV.branches(s2, uid)[0].to;
    const back = T.migrate(JSON.parse(JSON.stringify(s2)), 'Tester'); if (EV.branches(back, uid)[0].to !== first) bad('a Wurmple keeps its branch through a save round trip'); }
  const share = silcoons / Math.max(1, total);
  if (share < 0.4 || share > 0.6) bad('Wurmple branches split about half over many uids (Silcoon ' + Math.round(share * 100) + '%)');
  console.log('E6: a Wurmple copy always gets the same branch; over ' + total + ' uids Silcoon is ' + Math.round(share * 100) + '%');
}

// ---------- 7. E8 old saves ----------
if (T) {
  const save = fresh();
  make(save, D('bulbasaur'), { level: 30 }); make(save, D('kadabra'), { level: 50 }); make(save, D('wurmple'), { level: 9 });
  give(save, BOX_LINK, 2);
  const old = JSON.parse(JSON.stringify(save)); delete old.evoItems;
  const before = JSON.stringify(old.box);
  const loaded = T.migrate(JSON.parse(JSON.stringify(old)), 'Tester');
  if (JSON.stringify(loaded.box) !== before) bad('an old save loads with every copy unchanged; nothing evolves on load');
  const trip = T.migrate(JSON.parse(JSON.stringify(save)), 'Tester');
  if (JSON.stringify(trip.box) !== JSON.stringify(save.box)) bad('a save with ready copies loads unchanged (evolving is a choice)');
  console.log('E8: old and current saves load with every copy unchanged');
}

// ---------- 8. E10 readiness and E12 what is missing ----------
{
  const save = fresh();
  const bulbasaur = make(save, D('bulbasaur'), { level: 15 });
  if (EV.isReady(save, bulbasaur)) bad('Bulbasaur at 15 is not ready');
  const b = branch(save, bulbasaur, D('ivysaur'));
  if (!b || !b.missing.length || !b.missing.some(t => t.includes('16'))) bad('Bulbasaur not ready names OOR level 16: ' + JSON.stringify(b && b.missing));
  G.Copies.addCandyXp(save, bulbasaur, G.Candy.xpForLevel(D('bulbasaur'), 16) - G.Copies.get(save, bulbasaur).candyXp);
  if (!EV.isReady(save, bulbasaur)) bad('candy to OOR 16 makes Bulbasaur ready');
  const ready = branch(save, bulbasaur, D('ivysaur'));
  if (!ready || ready.missing.length) bad('a ready branch lists nothing missing');
  const kadabra = make(save, D('kadabra'), { level: 100 });
  const k = branch(save, kadabra, D('alakazam'));
  if (!k || k.ready || !k.missing.some(t => t.includes('Pokemon Box Link'))) bad('Kadabra with no Box Link names the Box Link as missing');
  const eevee = make(save, D('eevee'), { level: 100 });
  const vaporeon = branch(save, eevee, D('vaporeon'));
  if (!vaporeon || vaporeon.ready || !vaporeon.missing.some(t => /water stone/i.test(t))) bad('Eevee > Vaporeon is listed, not ready, and names the Water Stone');
  for (let i = 0; i < 60; i++) {
    const dex = [...inDex][i * 7 % inDex.size];
    const uid = make(save, dex, { level: 1 + (i * 13) % 100 });
    if (EV.isReady(save, uid) !== EV.branches(save, uid).some(x => x.ready)) { bad('isReady equals "some branch is ready" (dex ' + dex + ')'); break; }
    if (EV.branches(save, uid).some(x => !x.ready && !x.missing.length)) { bad('a branch not ready names what is missing (dex ' + dex + ')'); break; }
  }
  console.log('E10/E12: ready exactly when a branch is; a branch not ready names its level, item or later slice');
}

// ---------- D9: the ability slot survives a stage that lacks it (mainline) ----------
// Expected: the copy shows the current species' ability in its slot, or that species' slot 1 when the slot is empty
// (then not marked hidden); the saved slot never changes, through evolving or a reload (decision D9).
{
  const SLOT_ONE = 1, HIDDEN_SLOT = 3;
  const abilities = dex => G.SpeciesTraits.SPECIES[dex][1];
  const shownSlot = (dex, slot) => (abilities(dex)[slot - 1] ? slot : SLOT_ONE);
  const checkShown = (copy, slot, label) => {
    const expectedSlot = shownSlot(copy.speciesID, slot);
    const expectedAbility = abilities(copy.speciesID)[expectedSlot - 1];
    if (copy.abilitySlot !== slot) bad(label + ': the saved slot stays ' + slot + ' (reads ' + copy.abilitySlot + ')');
    if (copy.ability !== expectedAbility) bad(label + ': shows ' + copy.ability + ', the species has ' + expectedAbility);
    if (copy.abilityName !== G.SpeciesTraits.ABILITY_NAMES[expectedAbility]) bad(label + ': the ability name follows the shown ability');
    if (copy.abilityHidden !== (expectedSlot === HIDDEN_SLOT)) bad(label + ': marked hidden only when the hidden ability shows');
  };
  const walk = (line, slot) => {
    const middle = line[1], last = line[2];
    if (abilities(middle)[slot - 1] || !abilities(last)[slot - 1]) bad('precondition: only the middle stage of ' + line + ' lacks slot ' + slot);
    const save = fresh(), uid = make(save, line[0], { level: 60 }); // past every stage here (Tyranitar 55)
    save.box.find(c => G.Copies.longId(c.u) === uid).a = slot;
    for (const to of [middle, last]) {
      const result = EV.evolve(save, uid, to);
      if (!result.ok) { bad(line + ': evolving into ' + to + ' failed (' + result.error + ')'); return; }
      checkShown(G.Copies.get(save, uid), slot, 'slot ' + slot + ' ' + line[0] + ' into ' + to);
      const reloaded = JSON.parse(JSON.stringify(save)); G.Copies.clean(reloaded);
      checkShown(G.Copies.get(reloaded, uid), slot, 'slot ' + slot + ' ' + line[0] + ' into ' + to + ' after a reload');
    }
  };
  walk([D('caterpie'), D('metapod'), D('butterfree')], HIDDEN_SLOT);
  walk([D('weedle'), D('kakuna'), D('beedrill')], HIDDEN_SLOT);
  walk([D('larvitar'), D('pupitar'), D('tyranitar')], HIDDEN_SLOT);
  walk([D('scatterbug'), D('spewpa'), D('vivillon')], 2);
  // A slot that is not 1, 2 or 3 is broken data: the load still clamps it to 1
  const save = fresh(), uid = make(save, D('caterpie'));
  save.box[0].a = 9; G.Copies.clean(save);
  if (G.Copies.get(save, uid).abilitySlot !== SLOT_ONE) bad('a slot outside 1 to 3 is clamped to 1 on load');
  console.log('D9: the ability slot survives a middle stage and a reload; the shown ability falls back to slot 1');
}

// ---------- F8 (#139 8c part 1): friendship routes open at the pokeapi threshold, with no candy ----------
// A friendship-only route (no time of day, no known move) is ready exactly at its row's minimum_happiness; one point
// below it names friendship, the threshold and the points missing. The time lines (D1) and Sylveon (D2) stay "later"
// even at 255. Evolving on friendship spends nothing.
{
  let lines = 0;
  for (const to in routes) {
    const from = fromOf(+to), rows = routes[to];
    const row = rows.length === 1 ? rows[0] : null;
    if (!row || !has(row, 'minimum_happiness') || has(row, 'time_of_day') || has(row, 'known_move_type_id')) continue;
    const others = OUT_FIELDS.filter(k => k !== 'minimum_happiness').some(k => has(row, k));
    if (others || row.evolution_trigger_id !== LEVEL) continue;
    const threshold = +row.minimum_happiness, save = fresh();
    const below = branch(save, make(save, from, { friendship: threshold - 1 }), +to);
    if (!below || below.ready) bad('F8 ' + species[from].identifier + ' at friendship ' + (threshold - 1) + ' is ready for ' + species[to].identifier);
    else if (!below.missing.some(t => /friendship/i.test(t) && t.includes(String(threshold)) && /\b1\b/.test(t.replace(String(threshold - 1), ''))))
      bad('F8 ' + species[from].identifier + ' one point short does not name friendship, ' + threshold + ' and 1 point missing: ' + JSON.stringify(below.missing));
    const at = branch(save, make(save, from, { friendship: threshold }), +to);
    if (!at || !at.ready) bad('F8 ' + species[from].identifier + ' at friendship ' + threshold + ' is not ready for ' + species[to].identifier + ': ' + JSON.stringify(at && at.missing));
    else if (at.spends.length) bad('F8 a friendship evolve spends items: ' + at.spends.join(', '));
    lines++;
  }
  if (lines < 8) bad('F8 too few friendship lines swept: ' + lines);
  // named thresholds from the spec: 160, and 220 for Pichu and Swadloon
  const save = fresh();
  for (const [from, to, threshold] of [['golbat', 'crobat', 160], ['pichu', 'pikachu', 220], ['swadloon', 'leavanny', 220]]) {
    if (!inDex.has(D(from))) continue;
    if (EV.isReady(save, make(save, D(from), { friendship: threshold - 1 }))) bad('F8 ' + from + ' ready below ' + threshold);
    if (!readyTo(save, make(save, D(from), { friendship: threshold })).includes(D(to))) bad('F8 ' + from + ' not ready for ' + to + ' at ' + threshold);
  }
  // the D1 time lines and Sylveon wait, even at 255
  for (const [from, to] of [['eevee', 'espeon'], ['eevee', 'umbreon'], ['eevee', 'sylveon'], ['budew', 'roselia'],
    ['chingling', 'chimecho'], ['riolu', 'lucario'], ['snom', 'frosmoth']]) {
    if (!inDex.has(D(from)) || !inDex.has(D(to))) continue;
    const b = branch(save, make(save, D(from), { friendship: 255, level: 100 }), D(to));
    if (!b) bad('F8 ' + from + ' lists no branch to ' + to);
    else if (b.ready) bad('F8 ' + from + ' > ' + to + ' is ready, but it waits (D1 time, D2 Sylveon)');
  }
  // evolving on friendship spends no candy and keeps the friendship
  const golbat = make(save, D('golbat'), { friendship: 200, level: 30 }), xpBefore = G.Copies.get(save, golbat).candyXp;
  const done = EV.evolve(save, golbat, D('crobat'));
  if (!done.ok) bad('F8 Golbat at 200 friendship did not evolve: ' + JSON.stringify(done));
  else {
    const after = G.Copies.get(save, golbat);
    if (after.friendship !== 200 || after.candyXp !== xpBefore) bad('F8 a friendship evolve changed friendship or candy');
  }
  console.log('F8: ' + lines + ' friendship lines ready exactly at their threshold with no candy; time lines and Sylveon wait');
}

// ---------- F12 (#139 8c part 4): in-run evolution flags ----------
// Rules: the slice opening's R2 to R4 (docs/AI Outputs/Issue-139/139 - 8c Friendship Slice Opening.md), decision
// 2026-11-29-139-8c-feat-lines and decision 2026-11-30-139-8c-part-4-rulings (a quit keeps flags, Alcremie stubbed,
// the bench counts). Contract (named in 139 - 8c Build Plan Part 4.md):
//   a route's `needs`: { move } | { moveType } | { partner: dex } | { partnerType } | { feat: 'rain' | 'moving' |
//     'runLevel' | 'swapBack' }; Inkay's route has none (OOR 30 alone); Rage Fist, Psyshield Bash, Alcremie, Meltan and
//     Feebas's Beauty row keep `later`
//   G.Copies read(...).evoFlags (species ids, [] when missing) and G.Copies.addEvoFlag(save, uid, dex)
//   G.EvoFlags.create() -> a run's tracker; step(tracker, { raining, runLevel, members: [{ uid, dex, moves: [{ id,
//     type }], onField, walking }] }, dt); settle(save, tracker) writes each met flag to its copy; needText(needs)
//   G.Evolution.newlyReady(save, before) -> the uids ready now and not in `before`; readyNotice(save, uid) ->
//     "<Name> is ready to evolve!"
{
  try { load('js/systems/evo-flags.js'); } catch (e) { bad('F12 js/systems/evo-flags.js did not load: ' + e.message); }
  const Flags = G.EvoFlags && typeof G.EvoFlags.create === 'function' ? G.EvoFlags : null;
  if (!Flags) bad('F12 G.EvoFlags.create is missing');
  const moveName = {}; for (const r of CSV('moves.csv')) moveName[r.id] = r.identifier;
  const typeName = {}; for (const r of CSV('types.csv')) typeName[r.id] = r.identifier;
  const routeTo = (from, to) => (G.EvolutionData.FROM[from] || []).find(route => route.to === to) || null;
  const FEATS = { goodra: 'rain', pawmot: 'moving', maushold: 'runLevel', palafin: 'swapBack' };
  const STUBBED = ['annihilape', 'wyrdeer', 'alcremie', 'melmetal'];
  const FLAG_COLUMNS = ['known_move_id', 'known_move_type_id', 'party_species_id', 'party_type_id'];
  // the data: each move, party and built feat line names its condition, read against pokeapi
  let flagged = 0;
  for (const to in routes) {
    const row = routes[to].find(r => FLAG_COLUMNS.some(k => has(r, k)));
    const name = species[to].identifier, route = routeTo(fromOf(+to), +to);
    let want = FEATS[name] ? { feat: FEATS[name] } : null;
    if (row && has(row, 'known_move_id')) want = { move: moveName[row.known_move_id] };
    else if (row && has(row, 'known_move_type_id')) want = { moveType: typeName[row.known_move_type_id] };
    else if (row && has(row, 'party_species_id')) want = { partner: +row.party_species_id };
    else if (row && has(row, 'party_type_id')) want = { partnerType: typeName[row.party_type_id] };
    if (!want) continue;
    if (!route) { bad('F12 ' + name + ' has no route'); continue; }
    if (JSON.stringify(route.needs) !== JSON.stringify(want)) bad('F12 ' + name + ' needs ' + JSON.stringify(route.needs) + ', pokeapi says ' + JSON.stringify(want));
    if (route.later) bad('F12 ' + name + ' still waits on "' + route.later + '"');
    flagged++;
  }
  if (flagged < 20) bad('F12 too few flag lines: ' + flagged);
  const malamar = routeTo(D('inkay'), D('malamar'));
  if (!malamar || malamar.later || malamar.needs || malamar.level !== 30) bad('F12 Inkay is not OOR 30 alone: ' + JSON.stringify(malamar));
  // the Evolve button: a flag line waits on its flag and names it; with the flag it is ready (route level, friendship met)
  let checked = 0;
  for (const from in G.EvolutionData.FROM) for (const route of G.EvolutionData.FROM[from]) {
    if (!route.needs) continue;
    const save = fresh(); giveAll(save);
    const uid = make(save, +from, { level: 100, friendship: 255 });
    const before = branch(save, uid, route.to);
    if (!before || before.ready) { bad('F12 ' + species[from].identifier + ' > ' + species[route.to].identifier + ' is ready with no flag'); continue; }
    if (Flags && !before.missing.includes(Flags.needText(route.needs))) bad('F12 the greyed tooltip of ' + species[route.to].identifier + ' does not name its flag: ' + JSON.stringify(before.missing));
    if (typeof G.Copies.addEvoFlag !== 'function') { bad('F12 G.Copies.addEvoFlag is missing'); break; }
    G.Copies.addEvoFlag(save, uid, route.to);
    const after = branch(save, uid, route.to);
    if (!after || !after.ready) bad('F12 ' + species[route.to].identifier + ' is not ready with its flag: ' + JSON.stringify(after && after.missing));
    checked++;
  }
  if (checked < 20) bad('F12 too few flag routes checked: ' + checked);
  // the stubs stay "later" even with a flag
  for (const name of STUBBED) {
    const to = D(name), from = fromOf(to);
    if (!inDex.has(to) || !inDex.has(from)) continue;
    const save = fresh(); giveAll(save);
    const uid = make(save, from, { level: 100, friendship: 255 });
    if (typeof G.Copies.addEvoFlag === 'function') G.Copies.addEvoFlag(save, uid, to);
    const b = branch(save, uid, to);
    if (b && b.ready) bad('F12 ' + name + ' is ready, but it stays stubbed');
  }
  // tooltip text (decision 2026-11-30-139-8c-part-4-rulings, Q5)
  if (Flags) for (const [needs, text] of [
    [{ move: 'ancient-power' }, 'Needs Ancient Power in its moveset during a run'],
    [{ moveType: 'fairy' }, 'Needs a Fairy-type move in its moveset during a run'],
    [{ partner: D('remoraid') }, 'Needs a Remoraid on the team during a run'],
    [{ partnerType: 'dark' }, 'Needs a Dark-type teammate during a run'],
    [{ feat: 'rain' }, 'Needs to be on the field in the rain during a run'],
    [{ feat: 'moving' }, 'Needs 3 minutes of moving on the field in one run'],
    [{ feat: 'runLevel' }, 'Needs to be on the team when the run reaches level 25'],
    [{ feat: 'swapBack' }, 'Needs to be swapped out and back in during a run']])
    if (Flags.needText(needs) !== text) bad('F12 needText ' + JSON.stringify(needs) + ' reads "' + Flags.needText(needs) + '"');
  // the tracker: each condition sets its flag exactly when met, any moment of a run; the bench counts for the team
  if (Flags && typeof G.Copies.addEvoFlag === 'function') {
    const member = (uid, dex, set = {}) => Object.assign({ uid, dex, moves: [], onField: false, walking: false }, set);
    const runOf = (save, frames, dt = 1) => {
      const tracker = Flags.create();
      for (const frame of frames) Flags.step(tracker, Object.assign({ raining: false, runLevel: 1 }, frame), dt);
      Flags.settle(save, tracker);
    };
    const flagsOf = (save, uid) => G.Copies.get(save, uid).evoFlags || [];
    // frames name members as 'self' (the copy under test) or a species name (a teammate copy made once)
    const expect = (label, from, to, frames, want, dt) => {
      const save = fresh(), uid = make(save, D(from)), others = {};
      const resolve = m => {
        if (m.dex === 'self') return member(uid, D(from), m.set);
        if (!others[m.dex]) others[m.dex] = make(save, D(m.dex));
        return member(others[m.dex], D(m.dex), m.set);
      };
      runOf(save, frames.map(frame => Object.assign({}, frame, { members: frame.members.map(resolve) })), dt);
      if (flagsOf(save, uid).includes(D(to)) !== want) bad('F12 ' + label + ': flag ' + (want ? 'not set' : 'set'));
      return { save, uid };
    };
    const self = set => ({ dex: 'self', set });
    const mate = (dex, set = {}) => ({ dex, set });
    const AP = { id: 'ancient-power', type: 'rock' };
    const frames = (n, frame) => Array.from({ length: n }, () => frame);
    expect('Tangela with Ancient Power for one moment', 'tangela', 'tangrowth', [{ members: [self({ moves: [AP] })] }, { members: [self({})] }], true);
    expect('Tangela without Ancient Power', 'tangela', 'tangrowth', [{ members: [self({ moves: [{ id: 'tackle', type: 'normal' }] })] }], false);
    expect('Eevee with a Fairy-type move', 'eevee', 'sylveon', [{ members: [self({ moves: [{ id: 'disarming-voice', type: 'fairy' }] })] }], true);
    expect('Eevee with no Fairy-type move', 'eevee', 'sylveon', [{ members: [self({ moves: [AP] })] }], false);
    expect('Mantyke with a Remoraid on the bench', 'mantyke', 'mantine', [{ members: [self({ onField: true }), mate('remoraid')] }], true);
    expect('Mantyke with no Remoraid', 'mantyke', 'mantine', [{ members: [self({ onField: true }), mate('bulbasaur')] }], false);
    expect('Pancham with a Dark-type teammate on the bench', 'pancham', 'pangoro', [{ members: [self({ onField: true }), mate('umbreon')] }], true);
    expect('Pancham with no Dark-type teammate', 'pancham', 'pangoro', [{ members: [self({ onField: true }), mate('bulbasaur')] }], false);
    expect('Sliggoo on the field in the rain', 'sliggoo', 'goodra', [{ raining: true, members: [self({ onField: true })] }], true);
    expect('Sliggoo on the bench in the rain', 'sliggoo', 'goodra', [{ raining: true, members: [self({}), mate('bulbasaur', { onField: true })] }], false);
    expect('Sliggoo on the field, dry', 'sliggoo', 'goodra', [{ members: [self({ onField: true })] }], false);
    const walking = { members: [self({ onField: true, walking: true })] }, standing = { members: [self({ onField: true })] };
    expect('Pawmo 179.5 s moving', 'pawmo', 'pawmot', frames(359, walking), false, 0.5);
    expect('Pawmo 180 s moving', 'pawmo', 'pawmot', frames(360, walking), true, 0.5);
    expect('Pawmo 180 s moving, split by a rest', 'pawmo', 'pawmot', [...frames(180, walking), standing, ...frames(180, walking)], true, 0.5);
    expect('Pawmo 180 s on the field standing still', 'pawmo', 'pawmot', frames(360, standing), false, 0.5);
    expect('Pawmo 180 s walking on the bench', 'pawmo', 'pawmot', frames(360, { members: [self({ walking: true })] }), false, 0.5);
    expect('Tandemaus on the bench at run level 25', 'tandemaus', 'maushold', [{ runLevel: 25, members: [self({}), mate('bulbasaur', { onField: true })] }], true);
    expect('Tandemaus at run level 24', 'tandemaus', 'maushold', [{ runLevel: 24, members: [self({ onField: true })] }], false);
    const onField = { members: [self({ onField: true })] }, benched = { members: [self({})] };
    expect('Finizen out and back in', 'finizen', 'palafin', [onField, benched, onField], true);
    expect('Finizen out only', 'finizen', 'palafin', [onField, benched], false);
    expect('Finizen in from the bench only', 'finizen', 'palafin', [benched, onField], false);
    // for life: a second run without the condition keeps it; a save round trip keeps it
    const { save, uid } = expect('Tangela for life', 'tangela', 'tangrowth', [{ members: [self({ moves: [AP] })] }], true);
    runOf(save, [{ members: [member(uid, D('tangela'))] }]);
    if (!flagsOf(save, uid).includes(D('tangrowth'))) bad('F12 a second run without Ancient Power dropped the flag');
    const back = JSON.parse(JSON.stringify(save));
    if (T) { try { T.sanitize(back); } catch (e) { bad('F12 sanitize threw: ' + e.message); } }
    if (!flagsOf(back, uid).includes(D('tangrowth'))) bad('F12 a save round trip lost the flag');
    // after evolving, the flag is kept but matches no route of the new species
    const tangela = make(save, D('tangela'), { level: 100 });
    G.Copies.addEvoFlag(save, tangela, D('tangrowth'));
    if (!EV.evolve(save, tangela, D('tangrowth')).ok) bad('F12 Tangela with its flag did not evolve');
    else if (EV.branches(save, tangela).some(b => b.ready)) bad('F12 Tangrowth reads ready after evolving');
    // missing or bad fields
    const plain = make(save, D('bulbasaur'));
    if (JSON.stringify(G.Copies.get(save, plain).evoFlags) !== '[]') bad('F12 a copy without flags reads ' + JSON.stringify(G.Copies.get(save, plain).evoFlags));
    if (T) {
      const edited = fresh(), junk = make(edited, D('tangela'));
      edited.box[0].z = ['x', -3, D('tangrowth'), D('tangrowth'), 99999];
      T.sanitize(edited);
      const cleaned = JSON.stringify(G.Copies.get(edited, junk).evoFlags);
      if (cleaned !== '[' + D('tangrowth') + ']') bad('F12 hand-edited flags are not cleaned: ' + cleaned);
    }
    if (G.Copies.addEvoFlag(save, 'no-such-copy', D('tangrowth')) != null) bad('F12 addEvoFlag on a missing copy did not return null');
  }
  // every run end settles the flags (a quit too: decision 2026-11-30-139-8c-part-4-rulings), before the commit
  {
    const source = read('js/game.js').replace(/\r\n/g, '\n');
    const start = source.indexOf('  function endRun('), end = source.indexOf('\n  }\n', start);
    const body = source.slice(start, end), at = body.indexOf('G.EvoFlags.settle(');
    if (at < 0) bad('F12 endRun does not call G.EvoFlags.settle');
    else {
      const line = body.slice(body.lastIndexOf('\n', at), at);
      if (/keepsEvs|\bdead\b/.test(line)) bad('F12 the flags depend on how the run ended: ' + line.trim());
      const commit = body.indexOf("G.DB.commit('run')");
      if (commit >= 0 && commit < at) bad('F12 the flags settle after the run-end commit');
    }
  }
  console.log('F12: ' + flagged + ' flag lines named from pokeapi, ' + checked + ' wait on their flag; the tracker sets each exactly when met and for life');
}

// ---------- F13 (#139 8c part 4): the ready toast names exactly the copies that became ready ----------
{
  if (typeof EV.newlyReady !== 'function' || typeof EV.readyNotice !== 'function') bad('F13 G.Evolution.newlyReady / readyNotice are missing');
  else if (typeof G.Copies.addEvoFlag !== 'function') bad('F13 needs G.Copies.addEvoFlag');
  else {
    const save = fresh();
    const tangela = make(save, D('tangela'), { level: 100 }), golbat = make(save, D('golbat'), { friendship: 159 }),
      crobatReady = make(save, D('golbat'), { friendship: 200 }), bulbasaur = make(save, D('bulbasaur'));
    const before = EV.readyUids(save);
    G.Copies.addEvoFlag(save, tangela, D('tangrowth'));
    G.Copies.setFriendship(save, golbat, 160);
    const caught = make(save, D('golbat'), { friendship: 220 }); // a catch this run, ready at once
    const newly = EV.newlyReady(save, before), want = [tangela, golbat, caught];
    if (newly.length !== want.length || want.some(uid => !newly.includes(uid))) bad('F13 newly ready lists ' + JSON.stringify(newly) + ', not exactly Tangela, the 160 Golbat and the catch');
    if (newly.includes(crobatReady) || newly.includes(bulbasaur)) bad('F13 an already-ready or unchanged copy is listed');
    if (EV.readyNotice(save, tangela) !== 'Tangela is ready to evolve!') bad('F13 the notice reads "' + EV.readyNotice(save, tangela) + '"');
    G.Copies.setNickname(save, golbat, 'Batty');
    if (EV.readyNotice(save, golbat) !== 'Batty is ready to evolve!') bad('F13 a nickname is not used: "' + EV.readyNotice(save, golbat) + '"');
    console.log('F13: the ready list is exactly the copies that became ready; the notice names each');
  }
}

console.log(fail ? 'evolve-harness: ' + fail + ' FAILED' : 'evolve-harness: all passed');
process.exit(fail ? 1 : 0);
