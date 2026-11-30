/* ============ copies.js, unique copies of a Pokemon (G.Copies) ============
 * Every Pokemon a player owns is one copy with its own UUID, rolled once when it is created (docs/proposals/pokebox-plan.md).
 * save.box holds them in a compact form and this module is the only code that reads that form; the rest of the game
 * gets the full field names from read(). A copy's IVs, EVs and nature set its stats in a run (profileOf, G.Stats.profile; pokebox steps 4 and 5).
 *
 * Compact keys; a value at its default is left out:
 *   u UUID in 22 characters   d dex   t obtained, seconds   m method letter   n nature, pokeapi id   i IVs, one character each
 *   g 0 male 1 female 2 none  x y height and weight scale   a ability slot    s shiny   e EVs   k nickname   h friendship
 *   v starting move override  p upgrades (id -> level, G.Upgrades)  f favorite   l locked   o original trainer, if not this save   r form
 *   b box, counted from 0, left out for the first box
 *   j TMs learned for good (#149 149f): move ids, bought in the Main Menu Shop; in a run they join its Move Trainer pool
 *   c Exp Candy XP (#139 8a, G.Candy), at most the species' level 100 total; its out-of-run level comes from it
 *   w fatigue (#139 8c, G.Friendship) in hundredths of a percent, 0 to 10000   q the ball it was caught in (a
 *   G.BALL_CATALOG id; starters and Lost Pokemon a Poke Ball, R6), left out when unknown
 *   z in-run evolution flags (#139 8c part 4, G.EvoFlags): the species each met flag unlocks, kept for life
 * Stat order everywhere: HP, Atk, Def, SpA, SpD, Spe (the game's stats array and pokeapi).
 */
G.Copies = (() => {
  const IV_MAX = 31,
    EV_MAX = 252,
    EV_TOTAL = 510,
    SCALE_MAX = 255,
    NICK_MAX = 16, // pokebox 3b-2 E1 (was 12)
    FRIEND_MAX = 255,
    FATIGUE_UNITS = 10000, // fatigue is saved in hundredths of a percent: 10000 is 100%
    BOX_SIZE = 500,
    BOX_START = 2,
    BOX_MAX = 5;
  const BOX_PRICES = { 3: 10000, 4: 25000, 5: 60000 }; // pokebox-plan "Rulings for step 3", bought in order
  const SELL_PRICE = { 1: 15, 2: 30, 3: 60, 4: 120, 5: 300 }; // by the species' rarity, pokebox-plan "Rulings for step 3"
  const SHINY_SELL = 3; // a shiny sells for 3 times its rarity's price
  // The star tier's name and colour (moved here from the retired gacha, #133). The Spanish names are G.T() keys.
  const RARITY_NAME = { 1: 'Común', 2: 'Poco común', 3: 'Rara', 4: 'Épica', 5: 'Legendaria' };
  const RARITY_COLOR = { 1: '#9fb1c9', 2: '#5fe08a', 3: '#4fb4ff', 4: '#c47bff', 5: '#ffcb3d' };
  // A species' BST as 3 to 7 stars (100 BST per star): the Pokedex and Team screens' filter bands, and the Shop's TMs
  // Pokemon filter (#149 149f). Moved here from js/ui/menu.js so both read one list.
  const BST_BANDS = [
    { k: 'lo', label: '≤300', lo: 0, hi: 300, stars: 3 },
    { k: 'mid', label: '301-400', lo: 301, hi: 400, stars: 4 },
    { k: 'hi', label: '401-500', lo: 401, hi: 500, stars: 5 },
    { k: 'vhi', label: '501-600', lo: 501, hi: 600, stars: 6 },
    { k: 'top', label: '600+', lo: 601, hi: 9999, stars: 7 },
  ];
  // EVs (pokebox step 5, docs/proposals/ev-progression.md): a defeated enemy adds its species' typed EV yield x its class rate to
  // the run's six banks, counted in whole thousandths of an EV so the banks stay exact. TUNE (BALANCE.md "EVs").
  const EV_RATE = { wild: 1, elite: 2, gym: 1000 }; // thousandths per yield point: wild 1/1000, elite 1/500, gym the full yield
  const SHINY_EV = 2; // a shiny counts double its class
  const EV_UNIT = 1000; // thousandths in one whole EV
  const HIDDEN_CHANCE = 0.05;
  const IV_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; // position = the IV, so a saved IV can never pass 31
  const GENDERS = ['male', 'female', 'none'];
  const titled = (s) => s.charAt(0).toUpperCase() + s.slice(1);
  const METHODS = { starter: 's', wild: 'w', rescue: 'r', debug: 'd', other: 'o' };
  const METHOD_BALL = { starter: 'poke' }; // #139 8c R6: the ball a method's copies are in when no throw names one
  const METHOD_NAME = {};
  for (const name in METHODS) METHOD_NAME[METHODS[name]] = name;

  const traitsOf = (dex) => G.SpeciesTraits.SPECIES[dex];
  const pick = (n, rnd) => Math.floor(rnd() * n);

  // ---------------- UUID ----------------

  /** UUID v4. crypto.randomUUID only exists on secure pages, so build it from getRandomValues (fine on file://). */
  function uuid() {
    const b = new Uint8Array(16);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(b);
    else for (let i = 0; i < 16; i++) b[i] = Math.random() * 256;
    b[6] = (b[6] & 0x0f) | 0x40;
    b[8] = (b[8] & 0x3f) | 0x80;
    const h = [...b].map((v) => v.toString(16).padStart(2, '0')).join('');
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  }
  function shortId(id) {
    const bytes = id
      .replace(/-/g, '')
      .match(/../g)
      .map((h) => parseInt(h, 16));
    return btoa(String.fromCharCode(...bytes))
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/, '');
  }
  function longId(s) {
    const h = [...atob(s.replace(/-/g, '+').replace(/_/g, '/'))]
      .map((c) => c.charCodeAt(0).toString(16).padStart(2, '0'))
      .join('');
    return `${h.slice(0, 8)}-${h.slice(8, 12)}-${h.slice(12, 16)}-${h.slice(16, 20)}-${h.slice(20)}`;
  }

  // ---------------- rolls ----------------

  /** Most copies land near the middle and extremes are rare: the sum of two even rolls, 0 to 255. */
  const rollScale = (rnd) => pick(129, rnd) + pick(128, rnd);

  function rollGender(dex, rnd) {
    const rate = traitsOf(dex)[0];
    if (rate < 0) return 2;
    return rnd() * 8 < rate ? 1 : 0;
  }

  /** 5% hidden when the species has one, the rest split evenly between its normal abilities. */
  function rollAbility(dex, rnd) {
    const a = traitsOf(dex)[1];
    if (a[2] && rnd() < HIDDEN_CHANCE) return 3;
    return a[1] && rnd() < 0.5 ? 2 : 1;
  }

  /** A fresh compact copy. @param o { dex, shiny, at (ms), from (method name), ball (G.BALL_CATALOG id; optional) } */
  function roll(o, rnd = Math.random) {
    const c = {
      u: shortId(uuid()),
      d: o.dex,
      t: Math.floor((o.at || Date.now()) / 1000),
      m: METHODS[o.from] || METHODS.other,
      n: o.nature >= 1 && o.nature <= 25 ? Math.floor(o.nature) : 1 + pick(25, rnd), // #136: a rescue keeps its nature
      i: Array.from({ length: 6 }, () => IV_CHARS[pick(IV_MAX + 1, rnd)]).join(''),
      g: rollGender(o.dex, rnd),
      x: rollScale(rnd),
      y: rollScale(rnd),
      a: rollAbility(o.dex, rnd),
    };
    if (o.shiny) c.s = 1;
    setCaughtIn(c, o.ball || METHOD_BALL[o.from]);
    return c;
  }

  // ---------------- read ----------------

  const scaled = (value, scale) => value * (0.8 + (0.4 * scale) / SCALE_MAX);

  /** The slot whose ability copy `c` shows: its saved slot, or slot 1 when its species has nothing there. The saved slot
   *  is kept through evolving, so a later stage that has it shows it again (mainline; decision D9 in
   *  2026-11-29-139-8b-evolve-rulings: a hidden Caterpie is Shed Skin as Metapod, Tinted Lens as Butterfree). */
  const shownAbilitySlot = (c, traits) => (traits[1][c.a - 1] ? c.a : 1);

  /** The full copy from a compact record (a new object: writing to it does not change the save). */
  function read(c, save) {
    const t = traitsOf(c.d),
      nature = G.SpeciesTraits.NATURES[c.n - 1],
      abilitySlotShown = shownAbilitySlot(c, t);
    return {
      pokemonUUID: longId(c.u),
      speciesID: c.d,
      form: c.r || 'base',
      originalTrainerID: c.o || (save && save.trainerId) || null,
      nickname: c.k || '',
      dateObtained: c.t * 1000,
      obtainedMethod: METHOD_NAME[c.m] || 'other',
      nature: nature[0],
      natureUp: nature[1],
      natureDown: nature[2],
      natureName: titled(nature[0]),
      box: c.b || 0,
      iv: [...c.i].map((ch) => IV_CHARS.indexOf(ch)),
      gender: GENDERS[c.g],
      heightScale: c.x,
      weightScale: c.y,
      heightM: scaled(t[2], c.x) / 10,
      weightKg: scaled(t[3], c.y) / 10,
      abilitySlot: c.a,
      ability: t[1][abilitySlotShown - 1],
      abilityName: G.SpeciesTraits.ABILITY_NAMES[t[1][abilitySlotShown - 1]],
      abilityHidden: abilitySlotShown === 3,
      isShiny: !!c.s,
      ev: c.e ? c.e.slice() : [0, 0, 0, 0, 0, 0],
      evTotal: c.e ? c.e.reduce((a, v) => a + v, 0) : 0,
      friendship: c.h != null ? c.h : t[4],
      startingMove: c.v || null,
      upgrades: Object.assign({}, c.p),
      isFavorite: !!c.f,
      isLocked: !!c.l,
      tmsLearned: Array.isArray(c.j) ? c.j.map(currentMoveId) : [],
      candyXp: c.c || 0,
      fatigue: (c.w || 0) / FATIGUE_UNITS, // 0 to 1
      caughtIn: c.q || null,
      evoFlags: Array.isArray(c.z) ? c.z.slice() : [],
    };
  }

  /** The most candy XP a species holds: its level 100 total (0 for a dex with no curve). Without the curve data loaded
   *  nothing is capped, so a save is never cut by a missing file. */
  function candyXpCap(dex) {
    if (!G.GrowthCurves) return Number.MAX_SAFE_INTEGER;
    const curve = G.GrowthCurves.curveOf(dex);
    return curve ? curve[curve.length - 1] : 0;
  }

  /** Adds `amount` candy XP to copy `id`, up to its species' level 100 total (G.Candy owns when candy may be given).
   *  Returns the copy's new candy XP, or null when the copy is gone. The caller saves. */
  function addCandyXp(save, id, amount) {
    if (!isId(id)) return null;
    const u = shortId(id),
      c = (save.box || []).find((x) => x.u === u);
    if (!c) return null;
    c.c = Math.min(candyXpCap(c.d), (c.c || 0) + wholeUpTo(amount, Number.MAX_SAFE_INTEGER));
    if (!c.c) delete c.c;
    return c.c || 0;
  }

  /** Copy `id` becomes species `dex` (#139 8b: G.Evolution owns when). Everything else it holds stays; only its candy
   *  XP is cut to the new species' level 100 total. The ability slot is kept even when the new species lacks it (it then
   *  shows slot 1, see shownAbilitySlot). False when the copy is gone or `dex` has no traits. The caller saves. */
  function setSpecies(save, id, dex) {
    if (!isId(id) || !traitsOf(dex)) return false;
    const u = shortId(id),
      c = (save.box || []).find((x) => x.u === u);
    if (!c) return false;
    c.d = dex;
    if (c.c) c.c = Math.min(c.c, candyXpCap(dex));
    return true;
  }

  /** A saved move id as it plays now: a retired move (G.Moves.RETIRED) reads as its replacement. */
  function currentMoveId(id) {
    const retired = G.Moves && G.Moves.RETIRED;
    return (retired && retired[id]) || id;
  }

  /** Copy `id` learns TM move `moveId` for good (#149 149f; the rules, coins included, are G.TMs.teach's). False when the
   *  copy is gone or already knows it. The caller saves. */
  function learnTm(save, id, moveId) {
    if (!isId(id) || typeof moveId !== 'string') return false;
    const u = shortId(id),
      c = (save.box || []).find((x) => x.u === u);
    if (!c) return false;
    const learned = Array.isArray(c.j) ? c.j : [];
    if (learned.map(currentMoveId).includes(moveId)) return false;
    c.j = [...learned, moveId];
    return true;
  }

  /** Sets copy `id`'s level of upgrade `upgradeId` (G.Upgrades owns prices and caps; a level of 0 removes it). False when
   *  the copy is gone. The caller saves. */
  function setUpgradeLevel(save, id, upgradeId, level) {
    if (!isId(id)) return false;
    const u = shortId(id),
      c = (save.box || []).find((x) => x.u === u);
    if (!c) return false;
    c.p = Object.assign({}, c.p, { [upgradeId]: level });
    cleanUpgrades(c);
    return true;
  }

  /** A copy's upgrade levels as the save may hold them: whole, each at most its upgrade's own maximum, unknown ids and
   *  zeros dropped. Without the upgrade data loaded, levels are only made whole, so a save is never cut by a missing
   *  file. */
  function cleanUpgrades(c) {
    if (!c.p || typeof c.p !== 'object') {
      delete c.p;
      return;
    }
    for (const id of Object.keys(c.p)) {
      const upgrade = G.Upgrades && G.Upgrades.BY[id];
      if (G.Upgrades && !upgrade) delete c.p[id];
      else c.p[id] = wholeUpTo(c.p[id], upgrade ? upgrade.levels : Number.MAX_SAFE_INTEGER);
      if (c.p[id] === 0) delete c.p[id];
    }
    if (!Object.keys(c.p).length) delete c.p;
  }

  const all = (save) => (save.box || []).map((c) => read(c, save));

  function get(save, id) {
    const u = shortId(id),
      c = (save.box || []).find((x) => x.u === u);
    return c ? read(c, save) : null;
  }

  /** The stat profile (G.Stats.profile: IVs and nature) of a team slot's copy. A missing copy, a malformed id, or a copy of
   *  another species plays neutral (pokebox step 4 D4). */
  function profileOf(save, id, dex) {
    let c = null;
    try {
      c = typeof id === 'string' && save ? get(save, id) : null;
    } catch (e) {
      c = null; // a malformed id plays neutral too
    }
    return G.Stats.profile(c && (dex == null || c.speciesID === dex) ? c : null);
  }

  /** Debug only (G.Debug.ivs): set a copy's six IVs to `iv` (0 to 31) and, when given, its nature by name. The caller saves.
   *  Returns the read copy, { error: 'nature' } for an unknown nature name (nothing changes), or null when the copy is gone. */
  function setIvNature(save, id, iv, natureName) {
    const u = shortId(id),
      c = (save.box || []).find((x) => x.u === u);
    if (!c) return null;
    let n = 0;
    if (natureName != null) {
      n = G.SpeciesTraits.NATURES.findIndex((x) => x[0] === String(natureName).toLowerCase()) + 1;
      if (!n) return { error: 'nature' };
    }
    if (iv != null) c.i = IV_CHARS[Math.min(IV_MAX, Math.max(0, Math.floor(+iv) || 0))].repeat(6);
    if (n) c.n = n;
    return read(c, save);
  }

  // ---------------- EVs (pokebox step 5) ----------------

  /** A species' mainline EV yield, six numbers in stat order (pokeapi effort, species-traits.js). No data: all 0. */
  function evYieldOf(dex) {
    const t = traitsOf(dex);
    return t && Array.isArray(t[5]) ? t[5].slice() : [0, 0, 0, 0, 0, 0];
  }
  /** The EV class of a defeated enemy: a gym mon, an elite, or wild (golden, thief and minion units included). */
  const evClassOf = (e) => (e && e.gym ? 'gym' : e && e.elite ? 'elite' : 'wild');
  /** What one defeated enemy adds to the run's six banks, in thousandths: typed yield x class rate, x2 for a shiny. */
  function killEvs(e) {
    const y = evYieldOf(e && e.dex),
      r = EV_RATE[evClassOf(e)] * (e && e.shiny ? SHINY_EV : 1);
    return y.map((v) => v * r);
  }
  /** The whole EVs six banks (in thousandths) can give; the fractions are dropped. */
  const wholeEvs = (bank) => bank.map((v) => Math.floor(Math.max(0, v) / EV_UNIT));
  /** v made a whole number from 0 to max; anything that is not a number is 0 (save cleaning and the EV cap). */
  const wholeUpTo = (v, max) => (Number.isFinite(+v) ? Math.max(0, Math.min(max, Math.floor(+v))) : 0);
  /** Six EVs as a copy may hold them: whole, at most 252 in a stat and 510 in all (later stats are cut first). */
  function cappedEvs(six) {
    let left = EV_TOTAL;
    return [0, 1, 2, 3, 4, 5].map((k) => {
      const v = Math.min(left, wholeUpTo(Array.isArray(six) ? six[k] : 0, EV_MAX));
      left -= v;
      return v;
    });
  }
  /** Set a copy's six EVs outright, capped as cappedEvs (debug and test tools; play adds through addEvs). All zero
   *  removes the field, as clean() does. Returns the six saved, or null when the copy is gone. The caller saves. */
  function setEvs(save, id, six) {
    if (!isId(id)) return null;
    const u = shortId(id),
      c = (save.box || []).find((x) => x.u === u);
    if (!c) return null;
    const e = cappedEvs(six);
    if (e.some((v) => v > 0)) c.e = e;
    else delete c.e;
    return e;
  }
  /** Add n EVs in stat k to a copy, up to 252 in the stat and 510 in total. Returns how many landed (0 when the copy is gone). */
  function addEvs(save, id, k, n) {
    if (!isId(id) || !(k >= 0 && k <= 5)) return 0;
    const u = shortId(id),
      c = (save.box || []).find((x) => x.u === u);
    if (!c) return 0;
    const e = c.e ? c.e.slice() : [0, 0, 0, 0, 0, 0],
      total = e.reduce((a, v) => a + v, 0),
      put = Math.max(0, Math.min(Math.floor(+n) || 0, EV_MAX - e[k], EV_TOTAL - total));
    if (!put) return 0;
    e[k] += put;
    c.e = e;
    return put;
  }
  /** Give a run's whole EVs out: plan = [{ uid, stat, n }] in order, never more of a stat than the run banked (whole =
   *  wholeEvs(bank)) and never across stats. Returns { given, left }, six numbers each. The caller saves. */
  function applyEvPlan(save, whole, plan) {
    const left = whole.slice(),
      given = [0, 0, 0, 0, 0, 0];
    for (const p of plan || []) {
      const k = p && p.stat;
      if (!(k >= 0 && k <= 5)) continue;
      const got = addEvs(save, p.uid, k, Math.min(Math.floor(+p.n) || 0, left[k]));
      left[k] -= got;
      given[k] += got;
    }
    return { given, left };
  }

  /** What every copy of a species shares: its possible abilities and its real size (the Pokedex tab). */
  function species(dex) {
    const t = traitsOf(dex);
    return {
      abilities: t[1]
        .map((id, i) => (id ? { name: G.SpeciesTraits.ABILITY_NAMES[id], hidden: i === 2 } : null))
        .filter(Boolean),
      heightM: t[2] / 10,
      weightKg: t[3] / 10,
    };
  }

  // ---------------- boxes ----------------

  const boxCount = (save) => Math.max(BOX_START, Math.min(BOX_MAX, Math.floor(+save.boxCount) || BOX_START));
  const inBox = (save, box) => (save.box || []).filter((c) => (c.b || 0) === box).length;

  /** PokeCoins for box number n (counted from 1), or null for a box that is never sold (1, 2, past the max). */
  const boxPrice = (n) => BOX_PRICES[n] || null;

  /**
   * Buys the next box, in order (3, then 4, then 5).
   * @returns { ok: true, boxes, price } | { ok: false, error: 'max' | 'poor' }
   */
  function buyBox(save) {
    const n = boxCount(save);
    if (n >= BOX_MAX) return { ok: false, error: 'max' };
    const price = boxPrice(n + 1);
    if (!(save.coins >= price)) return { ok: false, error: 'poor' };
    save.coins -= price;
    save.boxCount = n + 1;
    return { ok: true, boxes: n + 1, price };
  }

  /** The first box with room, or -1 when every box is full (pokebox 3a-4: a new Pokemon is then sold on arrival). */
  function freeBox(save) {
    const n = boxCount(save);
    for (let b = 0; b < n; b++) if (inBox(save, b) < BOX_SIZE) return b;
    return -1;
  }

  /** Free places across the boxes you have (500 each, minus what they hold). */
  function freePlaces(save) {
    const n = boxCount(save),
      per = new Array(n).fill(0);
    for (const c of save.box || []) {
      const b = c.b || 0;
      if (b < n) per[b]++;
    }
    return per.reduce((a, k) => a + Math.max(0, BOX_SIZE - k), 0);
  }

  /** An already rolled compact copy (a held catch, #173) in the first box with room. Returns it, or null when every
   *  box is full (nothing is saved). */
  function place(save, c) {
    const b = freeBox(save);
    if (b < 0) return null;
    if (b) c.b = b;
    else delete c.b;
    save.box.push(c);
    return c;
  }

  /** A new copy in the first box with room. Returns the compact record, or null when every box is full (nothing is saved). */
  function add(save, o, rnd = Math.random) {
    return freeBox(save) < 0 ? null : place(save, roll(o, rnd));
  }

  /** Move a copy to another box. @returns 'ok' | 'full' | 'none' */
  function move(save, id, box) {
    const u = shortId(id),
      c = (save.box || []).find((x) => x.u === u);
    if (!c || box < 0 || box >= boxCount(save)) return 'none';
    if ((c.b || 0) === box) return 'ok';
    if (inBox(save, box) >= BOX_SIZE) return 'full';
    if (box) c.b = box;
    else delete c.b;
    return 'ok';
  }

  // ---------------- selling (step 3a-3) ----------------

  /** PokeCoins a species sells for: its rarity price, x3 for a shiny. A species with no rarity sells as 1 star. */
  function priceFor(dex, shiny) {
    const p = G.DEX_BY && G.DEX_BY[dex],
      r = p && SELL_PRICE[p.rarity] ? p.rarity : 1;
    return SELL_PRICE[r] * (shiny ? SHINY_SELL : 1);
  }

  /** What a compact copy sells for. */
  const priceOf = (c) => priceFor(c.d, !!c.s);

  const isId = (id) => typeof id === 'string' && /^[0-9a-f-]{36}$/.test(id);

  /** What copy `id` sells for, or null if the save has no such copy. */
  function sellPrice(save, id) {
    if (!isId(id)) return null;
    const u = shortId(id),
      c = (save.box || []).find((x) => x.u === u);
    return c ? priceOf(c) : null;
  }

  /**
   * Sells copy `id`: it leaves save.box and its price goes to save.coins. Never a copy on save.team, in `also`
   * (the Team screen's uncommitted edits, as UUIDs), or locked. The Pokedex record (save.owned) is not touched.
   * @returns { ok: true, coins, last } (last: no copy of the species is left) | { ok: false, error: 'team' | 'locked' | 'none' }
   */
  function sell(save, id, also = []) {
    if (!isId(id)) return { ok: false, error: 'none' };
    const u = shortId(id),
      i = (save.box || []).findIndex((x) => x.u === u);
    if (i < 0) return { ok: false, error: 'none' };
    const c = save.box[i];
    if ((save.team || []).some((t) => t && t.uid === id) || also.includes(id)) return { ok: false, error: 'team' };
    if (c.l) return { ok: false, error: 'locked' };
    const coins = priceOf(c);
    save.box.splice(i, 1);
    save.coins = (Math.floor(+save.coins) || 0) + coins;
    return { ok: true, coins, last: !save.box.some((x) => x.d === c.d) };
  }

  // ---------------- friendship, fatigue and the caught-in ball (#139 8c) ----------------

  /** Sets copy `id`'s friendship: whole, 0 to 255; its species' base is the default, so that value is left out.
   *  Returns the friendship saved, or null when the copy is gone. The caller saves. */
  function setFriendship(save, id, friendship) {
    const c = isId(id) && (save.box || []).find((x) => x.u === shortId(id));
    if (!c) return null;
    const value = wholeUpTo(Math.round(+friendship), FRIEND_MAX);
    if (value === traitsOf(c.d)[4]) delete c.h;
    else c.h = value;
    return value;
  }

  /** Sets copy `id`'s fatigue as a share from 0 to 1, saved in hundredths of a percent (0 is left out). Returns the
   *  share saved, or null when the copy is gone. The caller saves. */
  function setFatigue(save, id, share) {
    const c = isId(id) && (save.box || []).find((x) => x.u === shortId(id));
    if (!c) return null;
    const units = wholeUpTo(Math.round(+share * FATIGUE_UNITS), FATIGUE_UNITS);
    if (units) c.w = units;
    else delete c.w;
    return units / FATIGUE_UNITS;
  }

  const isBall = (ball) =>
    typeof ball === 'string' && !!ball && (!G.BALL_CATALOG || G.BALL_CATALOG.some((entry) => entry.id === ball));

  /** The ball compact copy `c` was caught in (a held catch's copy is rolled before the throw, #173); an unknown id
   *  leaves it out. */
  function setCaughtIn(c, ball) {
    if (isBall(ball)) c.q = ball;
    else delete c.q;
  }

  /** Adds the in-run evolution flag for species `dex` to copy `id` (#139 8c part 4), once. Returns true when it is
   *  set (new or already there), or null when the copy is gone. The caller saves. */
  function addEvoFlag(save, id, dex) {
    const c = isId(id) && (save.box || []).find((x) => x.u === shortId(id));
    if (!c) return null;
    if (!Array.isArray(c.z)) c.z = [];
    if (!c.z.includes(dex)) c.z.push(dex);
    return true;
  }

  // ---------------- lock and favorite (step 3b-1) ----------------

  /** Turns a copy's one-letter flag on (1) or off (the key is removed, the compact form's default). False if no such copy. */
  function setFlag(save, id, key, on) {
    if (!isId(id)) return false;
    const u = shortId(id),
      c = (save.box || []).find((x) => x.u === u);
    if (!c) return false;
    if (on) c[key] = 1;
    else delete c[key];
    return true;
  }

  /** Locked: never sold (box, bulk). It still moves between boxes and goes on the team. */
  const setLocked = (save, id, on) => setFlag(save, id, 'l', on);
  /** Favorite: a mark that bulk sell skips (3b-3); a single sale still works. */
  const setFavorite = (save, id, on) => setFlag(save, id, 'f', on);

  // ---------------- nicknames (step 3b-2) ----------------

  /** Characters that could break out of markup, an attribute or a string, dropped even though the font has them (3b-2 E2). */
  const NICK_DROP = new Set(['<', '>', '&', '"', "'", '`', '\\', '=', '{', '}']);

  /**
   * A nickname made safe (3b-2 D6 and E2): only the trimmed game font's Latin set (U+0020 to U+007E, U+00A0 to U+024F),
   * no markup characters, no-break spaces as spaces, no soft hyphen; then spaces squeezed and trimmed, at most 16.
   * Used as you type (typing = true: no squeeze or trim yet, so a space can be typed) and on save and every load.
   */
  function cleanNickname(text, typing = false) {
    let out = '';
    for (const ch of String(text == null ? '' : text)) {
      const cp = ch.codePointAt(0);
      if (cp === 0xad) continue;
      const c = cp === 0xa0 ? ' ' : ch;
      const inFont = (cp >= 0x20 && cp <= 0x7e) || (cp >= 0xa0 && cp <= 0x24f);
      if (!inFont || NICK_DROP.has(c)) continue;
      out += c;
    }
    if (!typing) out = out.replace(/ {2,}/g, ' ').trim();
    out = [...out].slice(0, NICK_MAX).join('');
    return typing ? out : out.trim();
  }

  /** Sets copy `id`'s nickname, cleaned. Empty after cleaning clears it (the species name shows). @returns the stored name ('' when cleared), or null if no such copy. */
  function setNickname(save, id, text) {
    if (!isId(id)) return null;
    const u = shortId(id),
      c = (save.box || []).find((x) => x.u === u);
    if (!c) return null;
    const k = cleanNickname(text);
    if (k) c.k = k;
    else delete c.k;
    return k;
  }

  // ---------------- bulk sell (step 3b-3) ----------------

  /**
   * Sells every copy in `ids` that may be sold, each once: never one on save.team or in `also` (the uncommitted team
   * edits), a locked one, or a favorite (bulk sell skips favorites, 3b D2).
   * @returns { sold, coins, ids (the ones sold), skipped: { team, locked, favorite, none } }
   */
  function sellMany(save, ids, also = []) {
    const out = { sold: 0, coins: 0, ids: [], skipped: { team: 0, locked: 0, favorite: 0, none: 0 } };
    for (const id of new Set(ids || [])) {
      const c = isId(id) ? (save.box || []).find((x) => x.u === shortId(id)) : null;
      if (!c) {
        out.skipped.none++;
        continue;
      }
      if (c.f) {
        out.skipped.favorite++;
        continue;
      }
      const r = sell(save, id, also);
      if (r.ok) {
        out.sold++;
        out.coins += r.coins;
        out.ids.push(id);
      } else out.skipped[r.error]++;
    }
    return out;
  }

  /**
   * "Select repeats" (3b D10): in box `box` (from 0), every copy of a species beyond the one kept. Normal and shiny copies
   * are counted apart, so a shiny is never sold to keep a normal one. Kept, in order: on the team (save.team or `also`),
   * locked, favorite, most EVs (pokebox step 5 F9), highest IV total, oldest, then box order. Never returns a team, locked or favorite copy. Other boxes
   * do not count.
   */
  function repeatsIn(save, box, also = []) {
    const team = new Set(
      (save.team || [])
        .filter((t) => t && t.uid)
        .map((t) => t.uid)
        .concat(also)
    );
    const groups = new Map();
    for (const c of save.box || []) {
      if ((c.b || 0) !== box) continue;
      const k = c.d + (c.s ? 's' : 'n');
      if (!groups.has(k)) groups.set(k, []);
      groups.get(k).push(c);
    }
    const ivSum = (c) => [...c.i].reduce((a, ch) => a + IV_CHARS.indexOf(ch), 0);
    const evSum = (c) => (c.e ? c.e.reduce((a, v) => a + v, 0) : 0); // pokebox step 5 F9: most EVs before best IVs
    const out = [];
    for (const list of groups.values()) {
      if (list.length < 2) continue;
      const ranked = list
        .map((c, i) => ({
          c,
          i,
          s: [team.has(longId(c.u)) ? 1 : 0, c.l ? 1 : 0, c.f ? 1 : 0, evSum(c), ivSum(c), -c.t],
        }))
        .sort((a, b) => {
          for (let k = 0; k < a.s.length; k++) if (a.s[k] !== b.s[k]) return b.s[k] - a.s[k];
          return a.i - b.i;
        });
      for (const { c } of ranked.slice(1)) {
        const id = longId(c.u);
        if (!team.has(id) && !c.l && !c.f) out.push(id);
      }
    }
    return out;
  }

  // ---------------- keeping the save right ----------------

  /** Point each team slot at a copy: it keeps a copy that still matches its species and shiny flag, otherwise it takes the first free match. */
  function linkTeam(save) {
    const byId = new Map((save.box || []).map((c) => [c.u, c]));
    const fits = (c, t) => c.d === t.dex && !!c.s === !!t.shiny;
    const used = new Set();
    for (const t of save.team) {
      if (!t || !t.uid) continue;
      const u = /^[0-9a-f-]{36}$/.test(t.uid) ? shortId(t.uid) : null,
        c = u && byId.get(u);
      if (c && fits(c, t) && !used.has(u)) used.add(u);
      else delete t.uid;
    }
    for (const t of save.team) {
      if (!t || t.uid) continue;
      const c = (save.box || []).find((x) => fits(x, t) && !used.has(x.u));
      if (!c) continue;
      used.add(c.u);
      t.uid = longId(c.u);
    }
  }

  /** Removes the impossible from a hand-edited box (same job as DB sanitize): bad records go, out-of-range values are clamped. */
  function clean(save) {
    if (!Array.isArray(save.box)) {
      save.box = [];
      return;
    }
    const seen = new Set();
    save.boxCount = boxCount(save);
    save.box = save.box.filter((c) => cleanRecord(c, save, seen));
    // the keep-or-sell list's held copies (#173): cleaned the same way; one past cleaning is dropped and its catch
    // is placed with a fresh roll, as an old save's is
    if (!Array.isArray(save.heldCatches)) return;
    for (const held of save.heldCatches)
      if (held && held.copy && !(held.copy.d === held.dex && cleanRecord(held.copy, save, seen))) delete held.copy;
  }

  /** Cleans one compact record in place (see clean). False when it cannot be kept: a bad or repeated UUID, or no
   *  such species. `seen` holds the UUIDs already kept. */
  function cleanRecord(c, save, seen) {
    if (!c || typeof c.u !== 'string' || !/^[A-Za-z0-9_-]{22}$/.test(c.u) || seen.has(c.u)) return false;
    const t = traitsOf(c.d);
    if (!t || (G.DEX_BY && !G.DEX_BY[c.d])) return false;
    seen.add(c.u);
    c.t = wholeUpTo(c.t, Number.MAX_SAFE_INTEGER);
    if (!METHOD_NAME[c.m]) c.m = METHODS.other;
    c.n = Math.max(1, Math.min(25, wholeUpTo(c.n, 25)));
    const iv = typeof c.i === 'string' ? [...c.i] : [];
    c.i = [0, 1, 2, 3, 4, 5].map((k) => (IV_CHARS.includes(iv[k]) ? iv[k] : IV_CHARS[0])).join('');
    const sexed = t[0] >= 0;
    if (!sexed) c.g = 2;
    else if (t[0] === 0 || t[0] === 8) c.g = t[0] === 8 ? 1 : 0;
    else if (c.g !== 0 && c.g !== 1) c.g = 0;
    c.x = wholeUpTo(c.x, SCALE_MAX);
    c.y = wholeUpTo(c.y, SCALE_MAX);
    if (![1, 2, 3].includes(c.a)) c.a = 1; // a slot the species lacks is kept (D9); it shows slot 1
    if (c.s) c.s = 1;
    else delete c.s;
    if (c.e) {
      c.e = cappedEvs(c.e);
      if (!c.e.some((v) => v > 0)) delete c.e;
    }
    const nick = typeof c.k === 'string' ? cleanNickname(c.k) : ''; // a hand-edited or old save is cleaned like typed text
    if (nick) c.k = nick;
    else delete c.k;
    if (c.h != null) c.h = wholeUpTo(c.h, FRIEND_MAX);
    c.w = wholeUpTo(c.w, FATIGUE_UNITS); // #139 8c: fatigue, a non-number is 0
    if (!c.w) delete c.w;
    if (c.q != null) setCaughtIn(c, c.q);
    // #139 8c part 4: flags are species ids in the dex, each once
    const flags = Array.isArray(c.z) ? c.z.filter((dex) => Number.isInteger(dex) && G.DEX_BY && G.DEX_BY[dex]) : [];
    if (flags.length) c.z = [...new Set(flags)];
    else delete c.z;
    if (c.v != null && (typeof c.v !== 'string' || (G.MoveDefs && !G.MoveDefs[c.v]))) delete c.v;
    cleanUpgrades(c);
    for (const flag of ['f', 'l'])
      if (c[flag]) c[flag] = 1;
      else delete c[flag];
    if (Array.isArray(c.j)) {
      // TMs learned: a retired move becomes its replacement, an unknown one is dropped, each once
      const learned = c.j.filter((moveId) => typeof moveId === 'string').map(currentMoveId);
      c.j = [...new Set(learned)].filter((moveId) => !G.MoveDefs || G.MoveDefs[moveId]);
      if (!c.j.length) delete c.j;
    } else delete c.j;
    if (c.c != null) c.c = wholeUpTo(c.c, candyXpCap(c.d)); // candy XP: whole, at most the level 100 total
    if (!c.c) delete c.c;
    if (typeof c.o !== 'string' || !c.o) delete c.o;
    if (typeof c.r !== 'string' || !c.r) delete c.r;
    if (c.b != null) c.b = wholeUpTo(c.b, save.boxCount - 1);
    if (!c.b) delete c.b;
    return true;
  }

  return {
    uuid,
    shortId,
    longId,
    roll,
    place,
    read,
    all,
    get,
    profileOf,
    setIvNature,
    evYieldOf,
    evClassOf,
    killEvs,
    wholeEvs,
    addEvs,
    setEvs,
    applyEvPlan,
    EV_RATE,
    SHINY_EV,
    EV_UNIT,
    species,
    add,
    move,
    boxCount,
    inBox,
    freePlaces,
    boxPrice,
    buyBox,
    priceFor,
    sellPrice,
    sell,
    setLocked,
    setFavorite,
    sellMany,
    repeatsIn,
    cleanNickname,
    setNickname,
    NICK_MAX,
    SELL_PRICE,
    RARITY_NAME,
    RARITY_COLOR,
    BST_BANDS,
    learnTm,
    setUpgradeLevel,
    addCandyXp,
    setSpecies,
    setFriendship,
    setFatigue,
    FATIGUE_UNITS,
    setCaughtIn,
    addEvoFlag,
    linkTeam,
    clean,
    IV_MAX,
    EV_MAX,
    EV_TOTAL,
    BOX_SIZE,
    BOX_START,
    BOX_MAX,
  };
})();
