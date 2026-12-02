// Evolution items offline checks (#140; Node only). Usage from the repo root:  node docs/proposals/evo-items-harness.js .
// Real js/systems/evo-items.js, js/data/pokesprite-index.js, js/data/pokedex.js and the real db.js newSave / migrate /
// sanitize (pulled out with a test hook; the file on disk is not changed). Expected outcomes are relations read from
// decision 2026-11-29-140-evolution-items-shop-rulings and decision 2026-11-29-140-pokemon-box-link-replaces-link-cable,
// never values copied from the code. pokeapi is read on its own here, so the item list is checked against the source.
// Not covered: the Team Items tab (tools/smokes/shop/) and spending items (#139 8b).
const fs = require('fs'), vm = require('vm'), path = require('path');
const R = process.argv[2] || '.';
const read = p => fs.readFileSync(R + '/' + p, 'utf8');
const load = (p, tweak) => vm.runInThisContext(tweak ? tweak(read(p)) : read(p), { filename: p });
const noop = new Proxy(function () { }, { get: () => noop, apply: () => undefined, construct: () => ({}) });
global.window = global; global.location = { search: '' };
global.localStorage = { getItem: () => null, setItem() { }, removeItem() { } };
global.G = new Proxy({}, { get: (t, k) => (k in t ? t[k] : noop), set: (t, k, v) => { t[k] = v; return true; } });
let fail = 0; const bad = m => { fail++; if (fail < 40) console.log('FAIL', m); };
for (const p of ['js/data/pokedex.js', 'js/data/pokesprite-index.js', 'js/systems/evo-items.js'])
  try { load(p); } catch (e) { console.log('load failed', p, e.message); process.exit(1); }
let T = null;
try {
  load('js/core/db.js', src => { src = src.replace(/\r\n/g, '\n'); const k = '  return {\n    ready,\n    register'; if (!src.includes(k)) throw new Error('db.js export block moved'); return src.replace(k, '  G.__t = { newSave, migrate, sanitize };\n' + k); });
  T = G.__t;
} catch (e) { bad('db.js did not load for the test: ' + e.message); }
const E = G.EvoItems;
if (!E || !Array.isArray(E.LIST)) { console.log('FAIL G.EvoItems.LIST is missing'); process.exit(1); }
const SOLD = new Set(E.LIST.map(item => item.id));
// an item id is its pokeapi name without the hyphens (metal-coat -> metalcoat, the run item's id; decision 2026-11-29)
const idOf = name => name.replace(/-/g, '');

// ---------- 1. pokeapi: every item or trade evolution has a sold item (the end-goal test) ----------
const CSV = name => { const lines = fs.readFileSync(path.join(R, 'pokeapi-master/data/v2/csv', name), 'utf8').trim().split(/\r?\n/); const h = lines[0].split(',');
  return lines.slice(1).map(l => { const c = l.split(','); const o = {}; h.forEach((k, i) => (o[k] = c[i])); return o; }); };
const itemName = {}; for (const r of CSV('items.csv')) itemName[r.id] = r.identifier;
const speciesName = {}; for (const r of CSV('pokemon_species.csv')) speciesName[r.id] = r.identifier;
const formName = {}; for (const r of CSV('pokemon_forms.csv')) formName[r.id] = r.form_identifier || '';
const inDex = new Set((Array.isArray(G.DEX) ? G.DEX : Object.values(G.DEX)).map(p => String(p.dex)));
const REGIONAL = /^(galar|alola|hisui|paldea)/; // regional forms are not in the game (decision: Galarica skipped)
const STONES = new Set(['fire-stone', 'water-stone', 'thunder-stone', 'leaf-stone', 'moon-stone', 'sun-stone', 'shiny-stone',
  'dusk-stone', 'dawn-stone', 'ice-stone']); // the classic stones drop from gyms (#162), never sold
const TRADE = '2';
let rowsChecked = 0, tradeRows = 0;
const needed = new Set();
for (const r of CSV('pokemon_evolution.csv')) {
  if (!inDex.has(r.evolved_species_id)) continue;
  if (r.required_pokemon_form_id && REGIONAL.test(formName[r.required_pokemon_form_id] || '')) continue;
  const names = [itemName[r.trigger_item_id], itemName[r.held_item_id]].filter(Boolean).filter(n => !STONES.has(n));
  const trade = r.evolution_trigger_id === TRADE;
  if (!names.length && !trade) continue;
  rowsChecked++;
  if (trade) { tradeRows++; needed.add('pokemon-box-link'); }
  for (const n of names) needed.add(n);
  for (const n of names) if (!SOLD.has(idOf(n))) bad(speciesName[r.evolved_species_id] + ' needs ' + n + ', which the Shop does not sell');
}
if (tradeRows && !SOLD.has('pokemonboxlink')) bad('trade evolutions exist but the Pokemon Box Link is not sold');
if (!SOLD.has('shedshell')) bad('Karrablast to Accelgor needs the Shed Shell (spec one-off), which is not sold');
if (rowsChecked < 40) bad('too few item or trade evolution rows read from pokeapi: ' + rowsChecked);
// the other direction: nothing sold that no evolution here needs (Shed Shell is the spec's own rule)
for (const id of SOLD) if (id !== 'shedshell' && ![...needed].some(n => idOf(n) === id)) bad(id + ' is sold but no evolution in the game needs it');
for (const n of STONES) if (SOLD.has(idOf(n))) bad(n + ' is a classic stone (a gym drop) but the Shop sells it');
if (SOLD.has('sachet')) bad('Sachet is sold, but Aromatisse is not in the dex');
if (SOLD.has('galaricacuff') || SOLD.has('galaricawreath')) bad('a Galarica item is sold, but regional forms are not in the game');
console.log('pokeapi: ' + rowsChecked + ' item or trade evolutions (' + tradeRows + ' trades) each have a sold item; ' + SOLD.size + ' items sold');

// ---------- 2. the table: names, lines, sprites ----------
const ids = new Set();
for (const item of E.LIST) {
  if (ids.has(item.id)) bad('two table entries share the id ' + item.id);
  ids.add(item.id);
  if (!item.name || typeof item.name !== 'string') bad(item.id + ' has no name');
  if (!item.line || typeof item.line !== 'string') bad(item.id + ' has no line saying what it evolves');
  const cell = String(item.icon || '').replace(/^ps:/, '');
  if (!G.PokeSprite[cell]) bad(item.id + ' draws ' + item.icon + ', which is not a cell in the sprite index');
}
const runIds = ['metalcoat', 'razorclaw'];
for (const id of runIds) if (!ids.has(id)) bad(id + ' must keep its run item id in the table (#176 shares the stock)');
if (!(E.PRICE > 0)) bad('the placeholder price is a positive number');
console.log('table: every item has a name, a line and a sprite cell; Metal Coat and Razor Claw keep their run ids');

// ---------- 3. buying ----------
const fresh = () => (T ? T.newSave('Tester') : { coins: 0 });
{
  const save = fresh(), id = E.LIST[0].id;
  save.coins = E.PRICE * 2 + 1;
  const before = E.count(save, id), coinsBefore = save.coins;
  const first = E.buy(save, id);
  if (!first.ok || E.count(save, id) !== before + 1 || save.coins !== coinsBefore - E.PRICE) bad('a buy with enough coins takes exactly the price and adds exactly one');
  E.buy(save, id);
  if (E.count(save, id) !== before + 2) bad('buying again adds one more (a count, not a one-time unlock)');
  const poorCoins = save.coins, poorCount = E.count(save, id);
  if (poorCoins >= E.PRICE) bad('the test set up too many coins');
  const poor = E.buy(save, id);
  if (poor.ok || save.coins !== poorCoins || E.count(save, id) !== poorCount) bad('a buy with too few coins changes nothing');
  save.coins = E.PRICE * 3;
  const unknown = E.buy(save, 'not-an-item');
  if (unknown.ok || save.coins !== E.PRICE * 3 || E.count(save, 'not-an-item') !== 0) bad('an unknown id changes nothing');
  if (E.count(save, E.LIST[1].id) !== 0) bad('an item never bought counts 0');
  console.log('buying: takes the price and adds one, repeats, refuses when poor or unknown');
}

// ---------- 4. old saves, hand-edited saves, the round trip ----------
if (T) {
  const fresh0 = T.newSave('New');
  if (E.LIST.some(item => E.count(fresh0, item.id) !== 0)) bad('a new save owns no evolution item');
  const old = T.newSave('Old'); delete old.evoItems;
  const m = T.migrate(JSON.parse(JSON.stringify(old)), 'Old');
  if (!m.evoItems || E.LIST.some(item => E.count(m, item.id) !== 0)) bad('an old save loads with an empty bag');
  const hand = T.newSave('Hand'), a = E.LIST[0].id, b = E.LIST[1].id, c = E.LIST[2].id, d = E.LIST[3].id;
  hand.evoItems = { [a]: -3, [b]: '2', [c]: 1.7, [d]: 'abc', bogus: 9 };
  T.sanitize(hand);
  if ('bogus' in hand.evoItems) bad('a hand-edited bag loses unknown ids');
  if (E.count(hand, a) !== 0 || E.count(hand, d) !== 0) bad('a negative or non-number count reads 0');
  if (E.count(hand, b) !== 2 || E.count(hand, c) !== 1) bad('a hand-edited count keeps its whole part: ' + JSON.stringify(hand.evoItems));
  const trip = T.newSave('Trip'); trip.coins = E.PRICE * 3; E.buy(trip, a); E.buy(trip, a); E.buy(trip, b);
  const back = T.migrate(JSON.parse(JSON.stringify(trip)), 'Trip');
  if (E.count(back, a) !== 2 || E.count(back, b) !== 1 || E.count(back, c) !== 0) bad('the bag survives a save round trip');
  console.log('saves: a new or old save owns none, hand edits are cleaned, a round trip keeps the counts');
}

console.log(fail ? 'evo-items-harness: ' + fail + ' FAILED' : 'evo-items-harness: all passed');
process.exit(fail ? 1 : 0);
