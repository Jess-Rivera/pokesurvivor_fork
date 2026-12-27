/* ============ db.js: the save (G.DB), kept in this browser ============
 * ALL access to persistent data goes through here. The rest of the game only
 * uses G.DB.*.
 *
 * Accounts and saves live in localStorage:
 *   ps.accounts      { key: { name, salt, hash, created } }
 *   ps.save.<key>    that account's save
 *   ps.session       last signed-in account
 *
 * Guest mode plays with an in-memory save that is not stored.
 */
G.DB = (() => {
  const K_ACC = 'ps.accounts',
    K_SES = 'ps.session',
    K_SAVE = 'ps.save.';
  // #132: a save from before the acquisition rework (below VERSION 4, pre-Pokebox saves included), kept whole when a
  // clean one replaces it. Backups an earlier build wrote under ps.backup.prebox. stay where they are.
  const K_BACKUP_PRE_ACQUISITION = 'ps.backup.preacq.';
  // 4: the acquisition rework's new save (#128, #132). Settings (ps.settings) are a separate key and are kept.
  const VERSION = 4;
  const START_COINS = 500;

  let user = null; // visible name
  let key = null; // the account's storage key (its name in lowercase)
  let guest = false;
  let save = null;
  let storageOk = true;
  let resetNotice = false; // this load replaced a save from before the acquisition rework; the game says so once

  // ---------------- safe local storage ----------------

  function read(k) {
    try {
      const v = localStorage.getItem(k);
      return v ? JSON.parse(v) : null;
    } catch (e) {
      storageOk = false;
      return null;
    }
  }
  function write(k, v) {
    const s = JSON.stringify(v);
    try {
      localStorage.setItem(k, s);
      return true;
    } catch (e) {
      // Browser full: the leaderboard cache an older build left (ps.rk.c.*) is freed, and it retries.
      try {
        for (let i = localStorage.length - 1; i >= 0; i--) {
          const key = localStorage.key(i);
          if (key && /^ps\.rk\.c\./.test(key)) localStorage.removeItem(key);
        }
        localStorage.setItem(k, s);
        return true;
      } catch (e2) {
        storageOk = false;
        return false;
      }
    }
  }
  function remove(k) {
    try {
      localStorage.removeItem(k);
    } catch (e) {
      /* nothing */
    }
  }

  // ---------------- save ----------------

  function newSave(name) {
    const save = {
      v: VERSION,
      name,
      created: Date.now(),
      updated: Date.now(), // last change
      coins: START_COINS,
      owned: {}, // dex -> { at, from: 'starter'|'wild'|'rescue' }
      shiny: {}, // dex -> { at, from } — shiny variants obtained
      partner: null, // dex of the Pokemon you play with
      partnerShiny: false, // play with its shiny version (if you have it)
      team: [null, null, null, null, null, null], // 6 FIXED slots, each { dex, shiny } or null (slot 0 = lead = partner)
      starter: null, // dex you got in the test
      personality: null, // { trait, scores }
      upgrades: {}, // (old) account upgrades; now they go per Pokemon
      pupg: {}, // dex -> { id -> level }: each Pokemon's upgrades
      legends: {}, // dex -> date (old saves only: no longer written since the gyms-only change, 2026-10-31)
      arenas: {}, // type -> date (old saves only: no longer written since the gyms-only change)
      itemsFound: {}, // id -> date: equippable items found
      evoMoves: {}, // id -> date: moves ever evolved
      ach: {}, // id -> date: achievements earned
      missions: {}, // daily / weekly missions (systems/progress.js)
      profile: { favs: [], title: '' }, // public profile: 3 favorites and title
      stats: {
        runs: 0,
        bestTime: 0,
        bestLevel: 0,
        totalKills: 0,
        pulls: 0,
        coinsEarned: 0,
        shinies: 0,
        bossesTotal: 0,
        riftWins: 0,
        evolutions: 0,
        missionsDone: 0,
        groupRuns: 0,
        bestGroupTime: 0,
      },
      regionBest: {}, // #91-2: region key ('1' to '9', 'all') -> the furthest solo, clean run there (map 91-2C)
      teamItems: {}, // F3d-2: id -> { at, from }: unlocked team items (run tier). Old saves get this (with the starters) from migrate
      teamLoadout: [], // F3d-2: team item ids equipped at the start of a run, by slot (an empty slot in the middle is null)
      box: [], // every Pokemon owned, as compact copies (only G.Copies reads them)
      boxCount: 2, // boxes this player has
      candy: {}, // #139 8a: the Exp Candy bag, size -> count (G.Candy); an absent size is 0
      evoItems: {}, // #140: the evolution item bag, id -> count (G.EvoItems); an absent id is 0
      fatigueItems: {}, // #139 8c: the fatigue item bag, id -> count (G.FatigueItems); an absent id is 0
      belt: { size: 6, slots: Array(6).fill('poke'), unlocked: [] }, // #136, #137b: the ball belt, slot by slot (G.Catch)
      trainerId: G.Copies ? G.Copies.uuid() : null, // this save's original trainer id, never changes
    };
    if (G.Items) G.Items.grantStarters(save); // Lucky Egg + Amulet Coin
    return save;
  }

  /** Fills in missing fields in saves from earlier versions. */
  function migrate(s, name) {
    const base = newSave(name || s.name);
    for (const k in base) if (s[k] == null) s[k] = base[k];
    for (const k in base.stats) if (s.stats[k] == null) s.stats[k] = base.stats[k];
    // v2 -> v3: upgrades belonged to the account; they pass to the companion of that time.
    if (!s.pupgDone) {
      if (s.partner && Object.values(s.upgrades || {}).some((v) => v > 0)) {
        s.pupg[s.partner] = Object.assign({}, s.upgrades);
      }
      s.pupgDone = true;
    }
    sanitize(s);
    s.v = VERSION;
    return s;
  }

  /**
   * Removes the impossible from a hand-edited save (the browser copy
   * can be tampered with): negative or odd numbers, upgrades above the
   * maximum and Pokemon that do not exist.
   */
  function sanitize(s) {
    const n = (v) => (Number.isFinite(+v) && +v > 0 ? Math.floor(+v) : 0);
    s.coins = n(s.coins);
    // F3d-2 team items: keep only real team-tier ids, then a clean loadout (unlocked, no duplicates, one per group, within the unlocked slots).
    if (G.Items) {
      if (!s.teamItems || typeof s.teamItems !== 'object') s.teamItems = {};
      for (const id of Object.keys(s.teamItems))
        if (!G.Items.BY[id] || G.Items.BY[id].tier !== 'run') delete s.teamItems[id];
      G.Items.cleanLoadout(s);
    }
    if (G.DEX_BY)
      for (const coll of ['owned', 'shiny']) {
        for (const d of Object.keys(s[coll] || {})) if (!G.DEX_BY[d]) delete s[coll][d];
      }
    if (G.Copies) G.Copies.clean(s);
    if (G.Candy) G.Candy.clean(s);
    if (G.EvoItems) G.EvoItems.clean(s);
    if (G.FatigueItems) G.FatigueItems.clean(s);
    // Shortcuts: 4 slots with a move that exists (or null), no repeats.
    if (s.pbind && typeof s.pbind === 'object') {
      for (const d of Object.keys(s.pbind)) {
        const l = Array.isArray(s.pbind[d]) ? s.pbind[d].slice(0, 4) : [];
        const seen = new Set();
        s.pbind[d] = [0, 1, 2, 3].map((i) => {
          // A retired move (Bubble, Hail) loads as its replacement, unless the list already binds that move itself (slice 7b).
          const r = G.Moves && G.Moves.RETIRED[l[i]],
            id = r ? (l.includes(r) ? null : r) : l[i];
          if (typeof id !== 'string' || (G.MoveDefs && !G.MoveDefs[id]) || seen.has(id)) return null;
          seen.add(id);
          return id;
        });
      }
    } else s.pbind = {};
    // Veto: lists of moves that exist, no repeats, 3 at most.
    if (s.pban && typeof s.pban === 'object') {
      for (const d of Object.keys(s.pban)) {
        const l = Array.isArray(s.pban[d]) ? s.pban[d] : [];
        s.pban[d] = [
          ...new Set(
            l.filter(
              (id) => typeof id === 'string' && (!G.MoveDefs || (G.MoveDefs[id] && !(G.Moves && G.Moves.RETIRED[id])))
            )
          ),
        ].slice(0, 3); // a retired move's veto is dropped
      }
    } else s.pban = {};
    // save.pupg (the old per-species upgrades) is kept as it is and no longer read (#97, Jess 2026-11-26).
    normalizeTeam(s);
  }

  const TEAM_SIZE = 6;

  /**
   * Keeps save.team a clean list of 6 FIXED slots, each { dex, shiny, uid } or null (uid = the copy in the slot, G.Copies).
   *   - older saves (a short, compact list or nothing at all) load into the
   *     first slots, padded with empty ones;
   *   - a Pokemon that does not exist, or a copy already in another slot, becomes an empty slot;
   *   - the same species can fill several slots, as long as each slot has its own copy;
   *   - slot 0 is always the lead: it mirrors the chosen companion
   *     (partner / partnerShiny), which wins if the two ever disagree.
   * Safe to call as often as needed (it is called on load and on commit).
   */
  function normalizeTeam(s) {
    const src = Array.isArray(s.team) ? s.team : [];
    const seen = new Set();
    const out = [];
    for (let i = 0; i < TEAM_SIZE; i++) {
      const t = src[i];
      const ok = t && t.dex != null && !(t.uid && seen.has(t.uid)) && (!G.DEX_BY || G.DEX_BY[t.dex]);
      if (!ok) {
        out.push(null);
        continue;
      }
      if (t.uid) seen.add(t.uid);
      out.push(t.uid ? { dex: t.dex, shiny: !!t.shiny, uid: t.uid } : { dex: t.dex, shiny: !!t.shiny });
    }
    if (s.partner != null) {
      const fits = (t) => t && t.dex === s.partner && !!t.shiny === !!s.partnerShiny;
      const lead = { dex: s.partner, shiny: !!s.partnerShiny };
      if (fits(out[0])) {
        if (out[0].uid) lead.uid = out[0].uid;
      } else {
        // The lead changed: if that Pokemon is already in another slot, it moves up.
        const i = out.findIndex(fits);
        if (i > 0) {
          if (out[i].uid) lead.uid = out[i].uid;
          out[i] = null;
        }
      }
      out[0] = lead;
    }
    s.team = out;
    if (G.Copies) G.Copies.linkTeam(s);
    // A species with no copy of its own for this slot cannot repeat.
    out.forEach((t, i) => {
      if (t && !t.uid && out.some((x, j) => j < i && x && x.dex === t.dex)) out[i] = null;
    });
  }

  const VALID = /^[A-Za-z0-9_ñÑáéíóúÁÉÍÓÚ]{3,16}$/;
  const PASSWORD_MIN = 4;

  // =====================================================================
  //                             LOCAL ACCOUNTS
  // =====================================================================

  async function hash(pass, salt) {
    const text = salt + ':' + pass;
    if (window.crypto && crypto.subtle) {
      const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
      return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
    }
    let h1 = 0xdeadbeef,
      h2 = 0x41c6ce57;
    for (let i = 0; i < text.length; i++) {
      const c = text.charCodeAt(i);
      h1 = Math.imul(h1 ^ c, 2654435761);
      h2 = Math.imul(h2 ^ c, 1597334677);
    }
    return 'f' + (h1 >>> 0).toString(16) + (h2 >>> 0).toString(16);
  }

  function randomSalt() {
    const a = new Uint8Array(12);
    if (window.crypto && crypto.getRandomValues) crypto.getRandomValues(a);
    else for (let i = 0; i < a.length; i++) a[i] = Math.random() * 256;
    return [...a].map((b) => b.toString(16).padStart(2, '0')).join('');
  }

  function loadLocal(k, name) {
    const s = read(K_SAVE + k);
    if (!s) return newSave(name);
    if (Array.isArray(s.box) && s.v >= VERSION) return migrate(s, name);
    // Clean save checkpoints: a save from before the Pokebox (Jess, 2026-11-03) or from before the acquisition rework
    // (#132, decision 2026-11-15-132-new-save-live-settings-kept) is not migrated. It is kept aside once and the player starts over.
    if (!read(K_BACKUP_PRE_ACQUISITION + k)) write(K_BACKUP_PRE_ACQUISITION + k, s);
    resetNotice = true;
    const fresh = newSave(name);
    write(K_SAVE + k, fresh);
    return fresh;
  }

  function beginLocal(k, name) {
    key = k;
    user = name;
    guest = false;
    save = loadLocal(k, name);
    write(K_SES, k);
  }

  async function registerLocal(name, pass) {
    const accs = read(K_ACC) || {};
    const k = name.toLowerCase();
    if (accs[k]) return { ok: false, error: 'Ese nombre ya existe.' };
    const salt = randomSalt();
    accs[k] = { name, salt, hash: await hash(pass, salt), created: Date.now() };
    if (!write(K_ACC, accs)) return { ok: false, error: 'El navegador no deja guardar datos (¿modo incógnito?).' };
    beginLocal(k, name);
    write(K_SAVE + k, save);
    return { ok: true, isNew: true };
  }

  async function loginLocal(name, pass) {
    const accs = read(K_ACC) || {};
    const acc = accs[name.toLowerCase()];
    if (!acc || acc.hash !== (await hash(pass || '', acc.salt))) {
      return { ok: false, error: 'Usuario o contraseña incorrectos.' };
    }
    beginLocal(name.toLowerCase(), acc.name);
    return { ok: true, isNew: !save.partner };
  }

  function restoreLocal() {
    const k = read(K_SES);
    if (!k) return false;
    const accs = read(K_ACC) || {};
    if (!accs[k]) {
      remove(K_SES);
      return false;
    }
    beginLocal(k, accs[k].name);
    return true;
  }

  // =====================================================================
  //                           PUBLIC API
  // =====================================================================

  let readyP = null;

  /** Restores the previous session. → true if there is a session. */
  function ready() {
    if (!readyP) readyP = Promise.resolve().then(restoreLocal);
    return readyP;
  }

  async function register(name, pass) {
    name = (name || '').trim();
    if (!VALID.test(name)) return { ok: false, error: 'The name must be 3-16 letters, numbers or _.' };
    if ((pass || '').length < PASSWORD_MIN)
      return { ok: false, error: `The password must be at least ${PASSWORD_MIN} characters long.` };
    return registerLocal(name, pass);
  }

  async function login(name, pass) {
    return loginLocal((name || '').trim(), pass);
  }

  function playAsGuest() {
    user = 'Invitado';
    key = null;
    guest = true;
    save = newSave('Invitado');
    remove(K_SES);
    return { ok: true, isNew: true };
  }

  /** The top bar shows the coins: redraw it after every save write while it shows, so a coin change anywhere appears at once. */
  function redrawCoins() {
    if (typeof document === 'undefined' || !G.UI || !G.UI.refreshCoins) return;
    const bar = document.getElementById('topbar');
    if (!bar || bar.classList.contains('hidden')) return;
    try {
      G.UI.refreshCoins();
    } catch (e) {
      /* the bar is not built yet */
    }
  }

  /** Screens that show save values (the Team screen price tabs, the Shop buttons) redraw on every save write; each one checks it is open. */
  const saveHooks = [];
  function onSave(fn) {
    saveHooks.push(fn);
  }
  function redrawScreens() {
    for (const fn of saveHooks) {
      try {
        fn();
      } catch (e) {
        /* one screen failing never stops a save or the others */
      }
    }
  }

  /** Writes the save to this browser at once (a guest's save is never written). */
  function commit() {
    if (save) normalizeTeam(save); // before the guest check: guests play with a team too
    redrawCoins();
    redrawScreens();
    if (guest || !key || !save) return false;
    save.updated = Date.now();
    return write(K_SAVE + key, save);
  }

  async function logout() {
    if (!guest) {
      commit();
      remove(K_SES);
    }
    user = key = save = null;
    guest = false;
  }

  /** Deletes the account and its save from this browser. */
  async function deleteAccount() {
    if (guest || !key) return { ok: false, error: 'No hay cuenta que borrar.' };
    const accs = read(K_ACC) || {};
    delete accs[key];
    write(K_ACC, accs);
    remove(K_SAVE + key);
    remove(K_SES);
    user = key = save = null;
    return { ok: true };
  }

  // ---------------- save helpers ----------------

  function owns(dex) {
    return !!(save && save.owned[dex]);
  }

  function grant(dex, from) {
    if (!save.owned[dex]) save.owned[dex] = { at: Date.now(), from };
  }

  function ownsShiny(dex) {
    return !!(save && save.shiny && save.shiny[dex]);
  }

  /** Grants the shiny version (and the normal one, if not owned). Returns true if new. */
  function grantShiny(dex, from) {
    grant(dex, from);
    if (save.shiny[dex]) return false;
    save.shiny[dex] = { at: Date.now(), from };
    return true;
  }

  /**
   * A Pokemon the player just got (rescue, wild shiny, starter, debug): the Pokedex record, then one new copy, every time.
   * A repeat is a copy too. A shiny gives only the shiny copy; the record still marks the species owned (pokebox 3a-2, D4).
   * With every box full there is no copy: it is sold on arrival and the coins go to this save (pokebox 3a-4, D3 and D4).
   * @param s  the save to write (default: the loaded one)
   * @param nature  the copy's nature as a pokeapi id (1 to 25), kept from a rescue (#136); absent: rolled
   * @param rolled  an already rolled compact copy to place as it is (a held catch, #173); absent: one is rolled
   * @returns { isNew, uid, box, sold }  isNew: new to the Pokedex, or a first shiny. uid, box (from 0): the new copy, null if none.
   *   sold: the PokeCoins paid when it was sold on arrival (absent otherwise).
   */
  function obtain(dex, shiny, from, s = save, nature = null, rolled = null) {
    if (!s) return { isNew: false, uid: null, box: null };
    s.owned = s.owned || {};
    s.shiny = s.shiny || {};
    const now = Date.now(),
      isNew = shiny ? !s.shiny[dex] : !s.owned[dex];
    if (!s.owned[dex]) s.owned[dex] = { at: now, from };
    if (shiny && !s.shiny[dex]) s.shiny[dex] = { at: now, from };
    if (!G.Copies || !G.SpeciesTraits || !G.SpeciesTraits.SPECIES[dex]) return { isNew, uid: null, box: null };
    if (!Array.isArray(s.box)) s.box = [];
    const c = rolled ? G.Copies.place(s, rolled) : G.Copies.add(s, { dex, shiny: !!shiny, from, at: now, nature });
    if (!c) {
      const sold = G.Copies.priceFor(dex, !!shiny);
      s.coins = (Math.floor(+s.coins) || 0) + sold;
      return { isNew, uid: null, box: null, sold };
    }
    return { isNew, uid: G.Copies.longId(c.u), box: c.b || 0 };
  }

  return {
    ready,
    register,
    login,
    playAsGuest,
    logout,
    commit,
    deleteAccount,
    owns,
    grant,
    ownsShiny,
    grantShiny,
    obtain,
    onSave,
    normalizeTeam,
    /** True once if this load replaced a save from before the acquisition rework with a clean one. */
    takeResetNotice() {
      const v = resetNotice;
      resetNotice = false;
      return v;
    },
    get user() {
      return user;
    },
    get guest() {
      return guest;
    },
    get save() {
      return save;
    },
    get loggedIn() {
      return !!save;
    },
    get storageOk() {
      return storageOk;
    },
    START_COINS,
  };
})();
