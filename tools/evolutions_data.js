// tools/evolutions_data.js: regenerates js/data/evolutions.js (#139 8b: Evolve in the Team menu) from pokeapi.
// One entry per species in the game that can evolve into another species in the game: each next species with what it
// needs, or why it cannot evolve yet. Rules: decision 2026-11-29-139-8b-evolve-rulings; plan
// docs/AI Outputs/Issue-139/139 - 8b Evolve Build Plan.md part A; spec section 6 "Data" (Acquisition v2 - Spec.txt).
// Usage from the repo root:  node tools/evolutions_data.js          (writes js/data/evolutions.js)
//                            node tools/evolutions_data.js --check  (exit 1 if the file is out of date)
const fs = require('fs'),
  path = require('path'),
  vm = require('vm');
const root = path.resolve(__dirname, '..');
const OUT = path.join(root, 'js', 'data', 'evolutions.js');
const CSV_DIR = path.join(root, 'pokeapi-master', 'data', 'v2', 'csv');

/** A pokeapi CSV as a list of { column: text } rows. */
function readCsv(name) {
  const lines = fs.readFileSync(path.join(CSV_DIR, name), 'utf8').trim().split(/\r?\n/);
  const header = lines[0].split(',');
  return lines.slice(1).map((line) => {
    const cells = line.split(',');
    const row = {};
    header.forEach((column, index) => (row[column] = cells[index]));
    return row;
  });
}

// The game's dex and its evolution items, read from the real data files.
const sandbox = { window: {}, G: {} };
sandbox.window = sandbox;
vm.createContext(sandbox);
for (const file of ['js/data/pokedex.js', 'js/systems/evo-items.js'])
  vm.runInContext(fs.readFileSync(path.join(root, file), 'utf8'), sandbox, { filename: file });
const inGame = new Set(sandbox.G.DEX.map((species) => +species.dex));
const evoItemIds = new Set(sandbox.G.EvoItems.LIST.map((item) => item.id));

const speciesById = {};
for (const row of readCsv('pokemon_species.csv')) speciesById[row.id] = row;
const itemName = {};
for (const row of readCsv('items.csv')) itemName[row.id] = row.identifier;
const formName = {};
for (const row of readCsv('pokemon_forms.csv')) formName[row.id] = row.form_identifier || '';
const moveName = {};
for (const row of readCsv('moves.csv')) moveName[row.id] = row.identifier;
const typeName = {};
for (const row of readCsv('types.csv')) typeName[row.id] = row.identifier;

const TRIGGER = { level: '1', trade: '2', useItem: '3', shed: '4', bisharp: '15' };
const GENDER = { 1: 1, 2: 0 }; // pokeapi genders.csv (1 female, 2 male) -> the copy's gender (0 male, 1 female)
const ALL_NATURES = (1 << 25) - 1; // nature_bitmask with every one of the 25 natures set
const BOX_LINK = 'pokemonboxlink'; // every trade evolution spends one (decision 2026-11-29-140-pokemon-box-link-replaces-link-cable)
// D8: a regional form's evolution (required or evolved form, or a region-only row) has no route. White-Striped Basculin
// is counted with them.
const REGIONAL = /^(galar|alola|hisui|paldea|white-striped)/;
// In-run flags (#139 8c part 4, G.EvoFlags): the pokeapi column a move or party line names its condition in, as the
// route's `needs` (R2, R3; decision 2026-11-30-139-8c-part-4-rulings).
const NEEDS_COLUMNS = [
  ['known_move_id', (row) => ({ move: moveName[row.known_move_id] })],
  ['known_move_type_id', (row) => ({ moveType: typeName[row.known_move_type_id] })],
  ['party_species_id', (row) => ({ partner: +row.party_species_id })],
  ['party_type_id', (row) => ({ partnerType: typeName[row.party_type_id] })],
];
// The feat lines adapted for a run (decision 2026-11-29-139-8c-feat-lines), by the species they evolve into: a G.EvoFlags
// feat id, or null where the feat is dropped (the route's level alone). Feats not listed stay "later".
const FEATS = { goodra: 'rain', pawmot: 'moving', maushold: 'runLevel', palafin: 'swapBack', malamar: null };
// Requirements not built yet, by pokeapi column: the reason the tooltip prints (G.Evolution.LATER holds the text).
// Friendship is built (#139 8c): minimum_happiness becomes the route's friendship threshold, not a reason.
// minimum_affection is only on Sylveon's older row, which also needs a known move; routeOf stops on one without it.
const LATER_COLUMNS = [
  ['minimum_beauty', 'feat'],
  ['location_id', 'feat'],
  ['used_move_id', 'feat'],
  ['minimum_move_count', 'feat'],
  ['minimum_steps', 'feat'],
  ['minimum_damage_taken', 'feat'],
  ['needs_overworld_rain', 'feat'],
  ['turn_upside_down', 'feat'],
  ['needs_multiplayer', 'feat'],
  ['near_special_rock', 'feat'],
];
const STONES = new Set([
  'fire-stone',
  'water-stone',
  'thunder-stone',
  'leaf-stone',
  'moon-stone',
  'sun-stone',
  'shiny-stone',
  'dusk-stone',
  'dawn-stone',
  'ice-stone',
]); // gym drops (#162), not in 8b
const has = (row, column) => row[column] !== undefined && row[column] !== '' && row[column] !== '0';
const itemId = (name) => name.replace(/-/g, ''); // decision 2026-11-29-140: the pokeapi name without hyphens
const titled = (name) => name.replace(/(^|-)(\w)/g, (match, dash, letter) => (dash ? ' ' : '') + letter.toUpperCase());
const dexOf = (identifier) => +Object.values(speciesById).find((row) => row.identifier === identifier).id;

/** The route one pokeapi row gives: { to, level, friendship, gender, physical, items, later }, fields left out when
 *  unused. A friendship row that also needs a time of day or a known move keeps that as its later (#139 8c D1, D2). */
function routeOf(row) {
  const route = { to: +row.evolved_species_id };
  if (has(row, 'minimum_level')) route.level = +row.minimum_level;
  if (has(row, 'minimum_happiness')) route.friendship = +row.minimum_happiness;
  if (has(row, 'minimum_affection') && !has(row, 'known_move_type_id'))
    throw new Error('affection with no known move on ' + speciesById[route.to].identifier + ' (no rule for it)');
  if (has(row, 'gender_id')) route.gender = GENDER[row.gender_id];
  if (row.relative_physical_stats !== '') route.physical = +row.relative_physical_stats; // 1 Atk > Def, -1 Def > Atk, 0 equal
  if (has(row, 'nature_bitmask')) route.natures = +row.nature_bitmask;
  const needs = NEEDS_COLUMNS.find(([column]) => has(row, column));
  const target = speciesById[route.to].identifier;
  const later = LATER_COLUMNS.find(([column]) => has(row, column));
  const trigger = row.evolution_trigger_id;
  if (needs) route.needs = needs[1](row);
  else if (target in FEATS) {
    if (FEATS[target]) route.needs = { feat: FEATS[target] };
  } else if (later) route.later = later[1];
  else if (trigger === TRIGGER.shed) route.later = 'nincada';
  else if (trigger === TRIGGER.bisharp) route.later = 'kingambit';
  else if (trigger === TRIGGER.level && has(row, 'time_of_day') && !has(row, 'held_item_id')) route.later = 'time';
  else if (trigger === TRIGGER.useItem && STONES.has(itemName[row.trigger_item_id]))
    route.later = 'stone:' + titled(itemName[row.trigger_item_id]);
  else if (![TRIGGER.level, TRIGGER.trade, TRIGGER.useItem].includes(trigger)) route.later = 'feat';
  const items = [];
  if (trigger === TRIGGER.trade) items.push(BOX_LINK);
  if (has(row, 'held_item_id')) items.push(itemId(itemName[row.held_item_id])); // its time of day dropped (spec section 6)
  if (trigger === TRIGGER.useItem && !route.later) items.push(itemId(itemName[row.trigger_item_id])); // time dropped too
  if (!route.later) {
    for (const id of items) if (!evoItemIds.has(id)) throw new Error('no evolution item ' + id + ' (G.EvoItems)');
    if (items.length) route.items = items;
  }
  // a flag line's roll only picks a form (Maushold's family of three or four, Dudunsparce's segments), one species here
  if (has(row, 'condition_expression') && !route.later && !route.needs) {
    // Wurmple is the only covered line with a roll; anything else is new data this tool does not know
    if (speciesById[speciesById[route.to].evolves_from_species_id].identifier !== 'wurmple')
      throw new Error('unknown condition on ' + speciesById[route.to].identifier + ': ' + row.condition_expression);
    route.uidHalf = speciesById[route.to].identifier === 'silcoon' ? 0 : 1; // D6: a fixed split of the copy's uid
  }
  return route;
}

/** Routes to one species that differ only by gender or nature, together covering every copy, become one plain route
 *  (Espurr, Lechonk, Toxel: one species here whatever the form). Then exact repeats (form-only rows) are dropped. */
function merge(routes) {
  const key = (route) => JSON.stringify({ ...route, gender: undefined, natures: undefined });
  const groups = new Map();
  for (const route of routes) groups.set(key(route), [...(groups.get(key(route)) || []), route]);
  const out = [];
  for (const group of groups.values()) {
    const genders = new Set(group.map((route) => route.gender));
    const natures = group.reduce((mask, route) => mask | (route.natures == null ? ALL_NATURES : route.natures), 0);
    if (natures !== ALL_NATURES) throw new Error('a nature-only route is not supported: dex ' + group[0].to);
    const plain = { ...group[0] };
    delete plain.natures;
    if (genders.size > 1) delete plain.gender;
    out.push(plain);
  }
  return out;
}

// Plain rows only (D8), then per species the newest game's rows (several rows in that game are alternatives).
const rowsByTarget = {};
for (const row of readCsv('pokemon_evolution.csv')) {
  const to = +row.evolved_species_id,
    from = +speciesById[to].evolves_from_species_id;
  if (!inGame.has(to) || !inGame.has(from)) continue;
  const forms = [formName[row.required_pokemon_form_id], formName[row.evolved_pokemon_form_id]];
  if (forms.some((form) => REGIONAL.test(form || '')) || has(row, 'region_id')) continue;
  (rowsByTarget[to] = rowsByTarget[to] || []).push(row);
}
const routesByFrom = {};
for (const to of Object.keys(rowsByTarget).map(Number)) {
  const rows = rowsByTarget[to],
    newest = Math.max(...rows.map((row) => +row.version_group_id));
  const chosen = rows.filter((row) => +row.version_group_id === newest);
  // Feebas: its newest rows are Beauty only (ORAS lists Beauty again), but the Prism Scale trade still works in every game
  // since Gen 5 and the #140 Shop sells the Prism Scale for it (decision 2026-11-29-139-8b-evolve-rulings D1 b)
  if (to === dexOf('milotic')) chosen.push(...rows.filter((row) => row.held_item_id && +row.version_group_id < newest));
  const from = +speciesById[to].evolves_from_species_id;
  routesByFrom[from] = [...(routesByFrom[from] || []), ...merge(chosen.map(routeOf))];
}
// Karrablast: Shelmet is not in the game, so the trade for it is a Box Link, and Accelgor (Shelmet's evolution) is the
// Box Link and a Shed Shell (spec section 6 one-offs; decision 2026-11-29-140-evolution-items-shop-rulings)
{
  const karrablast = dexOf('karrablast');
  if (inGame.has(karrablast) && inGame.has(dexOf('accelgor'))) {
    routesByFrom[karrablast] = routesByFrom[karrablast].map((route) => {
      const { to, items } = route;
      return { to, items };
    });
    routesByFrom[karrablast].push({ to: dexOf('accelgor'), items: [BOX_LINK, 'shedshell'] });
  }
}
// Nincada: Ninjask and Shedinja come together in #142 (D7)
for (const route of routesByFrom[dexOf('nincada')] || []) {
  for (const key of Object.keys(route)) if (key !== 'to') delete route[key];
  route.later = 'nincada';
}

const fromList = Object.keys(routesByFrom)
  .map(Number)
  .sort((a, b) => a - b);
const lines = fromList.map((from) => '    ' + from + ': ' + JSON.stringify(routesByFrom[from]) + ',');
const body = [
  '/* ============ evolutions.js, what each species evolves into (G.EvolutionData; #139 8b) ============',
  ' * GENERATED by tools/evolutions_data.js from pokeapi pokemon_evolution.csv. Do not edit by hand.',
  ' * FROM: dex -> its routes, one per way to evolve. A route: to (dex), level (OOR level; absent: none), friendship',
  ' * (the threshold, 0 to 255; #139 8c), gender (0 male, 1 female), physical (Atk vs Def: 1 higher, -1 lower, 0',
  ' * equal), uidHalf (Wurmple: 0 or 1 of the uid split), items (G.EvoItems ids it spends), needs (an in-run flag, #139',
  ' * 8c part 4: move, moveType, partner, partnerType or feat; G.EvoFlags sets it), later (why it cannot evolve yet: a',
  ' * reason G.Evolution.LATER names). G.Evolution reads it.',
  ' */',
  'G.EvolutionData = (() => {',
  '  const FROM = {',
  ...lines,
  '  };',
  '  return { FROM };',
  '})();',
  '',
].join('\n');

if (process.argv.includes('--check')) {
  const current = fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8').replace(/\r\n/g, '\n') : '';
  if (current !== body) {
    console.log('js/data/evolutions.js is out of date: run node tools/evolutions_data.js');
    process.exit(1);
  }
  console.log('js/data/evolutions.js is current (' + fromList.length + ' species)');
} else {
  fs.writeFileSync(OUT, body);
  console.log('wrote js/data/evolutions.js (' + fromList.length + ' species)');
}
