/* ============ evolution.js, evolving a copy (G.Evolution; #139 8b) ============
 * What a copy can evolve into, whether it is ready, and evolving it. The routes are G.EvolutionData (generated from
 * pokeapi by tools/evolutions_data.js); this module checks them against the copy and the save. Evolving changes only the
 * copy's species and spends the route's items; the evolved species counts as caught. The Team menu draws it
 * (js/ui/menu-team-evolve.js); this module never reads the UI.
 * Friendship routes (#139 8c part 1) need the copy's friendship at the route's threshold; no candy (decision
 * 2026-11-21-139-candy-opening-rulings D8). Friendship itself changes at each run end (G.Friendship).
 * In-run flag routes (#139 8c part 4) need the flag G.EvoFlags saved on the copy for the route's species.
 * Rules: decision 2026-11-29-139-8b-evolve-rulings; plan docs/AI Outputs/Issue-139/139 - 8b Evolve Build Plan.md part B;
 * spec section 6 (docs/AI Outputs/Issue-128/Acquisition v2 - Spec.txt). No save field of its own: the species is the
 * copy's, and stats.evolutions counts each evolve.
 */
G.Evolution = (() => {
  // Why a route cannot evolve yet (the generated table's `later`); a stone's own name follows "stone:".
  const LATER = Object.freeze({
    time: 'Needs the day and night cycle (comes in a later update)',
    feat: 'Needs a feat in a run (comes in a later update)',
    nincada: "Nincada's evolution comes in a later update",
    kingambit: 'Kingambit comes in a later update',
  });
  const PHYSICAL = Object.freeze({ 1: 'Needs Attack higher than Defense', '-1': 'Needs Defense higher than Attack' });
  const PHYSICAL_EQUAL = 'Needs Attack equal to Defense';
  const GENDER_NAME = ['male', 'female'];
  const ATTACK = 1,
    DEFENSE = 2; // stat indexes (HP, Atk, Def, SpA, SpD, Spe)

  const article = (name) => (/^[AEIOU]/i.test(name) ? 'an ' : 'a ') + name;
  const speciesName = (dex) => (G.DEX_BY && G.DEX_BY[dex] ? G.DEX_BY[dex].name : '#' + dex);

  /** The copy (G.Copies.read shape), or null for a missing copy or a malformed id. */
  function copyOf(save, uid) {
    try {
      return typeof uid === 'string' ? G.Copies.get(save, uid) : null;
    } catch (e) {
      return null;
    }
  }

  /** D6: Wurmple's branch, fixed per copy, from the first 32 bits of its uid (0 or 1, about half each). */
  const uidHalf = (uid) => parseInt(uid.replace(/-/g, '').slice(0, 8), 16) % 2;

  /** The copy's real Attack minus its Defense at its OOR level (its IVs, EVs and nature count). */
  function attackOverDefense(copy, level) {
    const base = G.DEX_BY[copy.speciesID].stats,
      profile = G.Stats.profile(copy);
    const stat = (index, formula) =>
      formula(base[index], level, profile.iv[index], profile.ev[index], profile.nat[index]);
    return stat(ATTACK, G.Stats.attack) - stat(DEFENSE, G.Stats.defense);
  }

  /** #139 8c F8: the friendship a route needs, the copy's now and the points to go. */
  const friendshipLine = (needed, now) =>
    'Needs friendship ' + needed + ' (now ' + now + ', ' + (needed - now) + ' to go)';

  /** What the copy still lacks for `route`, as English lines (empty: it is ready). */
  function missingFor(save, copy, route) {
    const missing = [];
    if (route.later) {
      const stone = route.later.startsWith('stone:') && route.later.slice('stone:'.length);
      missing.push(stone ? 'Needs ' + article(stone) + ' (stones come in a later update)' : LATER[route.later]);
    }
    const level = G.Candy.levelFor(copy.speciesID, copy.candyXp);
    if (route.level && level < route.level) missing.push('Reach OOR level ' + route.level + ' (now ' + level + ')');
    if (route.needs && !copy.evoFlags.includes(route.to)) missing.push(G.EvoFlags.needText(route.needs));
    if (route.friendship && copy.friendship < route.friendship)
      missing.push(friendshipLine(route.friendship, copy.friendship));
    if (route.gender != null && copy.gender !== GENDER_NAME[route.gender])
      missing.push('Only a ' + GENDER_NAME[route.gender] + ' ' + speciesName(copy.speciesID) + ' evolves this way');
    if (route.physical != null) {
      const difference = Math.sign(attackOverDefense(copy, level));
      if (difference !== route.physical) missing.push(route.physical ? PHYSICAL[route.physical] : PHYSICAL_EQUAL);
    }
    for (const id of route.items || [])
      if (!G.EvoItems.count(save, id)) missing.push('Needs ' + article(G.EvoItems.BY[id].name) + ' (Shop)');
    return missing;
  }

  /**
   * Every next species copy `uid` has a route to, one entry per route (an either-item line gives one per item).
   * @returns [{ to, ready, missing: [English lines], spends: [G.EvoItems ids] }] ([] for a missing copy)
   */
  const branches = (save, uid) => branchesOf(save, copyOf(save, uid));

  /** branches for a copy already read (G.Copies.read shape; null gives []). */
  function branchesOf(save, copy) {
    if (!copy) return [];
    const routes = (G.EvolutionData.FROM[copy.speciesID] || []).filter(
      (route) => route.uidHalf == null || route.uidHalf === uidHalf(copy.pokemonUUID)
    );
    return routes.map((route) => {
      const missing = missingFor(save, copy, route);
      return { to: route.to, ready: !missing.length, missing, spends: (route.items || []).slice() };
    });
  }

  /** True when some branch of copy `uid` is ready. */
  const isReady = (save, uid) => branches(save, uid).some((branch) => branch.ready);
  /** isReady for a copy already read (the box grid's portraits). */
  const copyIsReady = (save, copy) => branchesOf(save, copy).some((branch) => branch.ready);
  /** The uids of every ready copy in the save (a Shop buy compares them before and after). */
  const readyUids = (save) =>
    new Set(
      G.Copies.all(save)
        .filter((copy) => copyIsReady(save, copy))
        .map((copy) => copy.pokemonUUID)
    );

  /** The uids ready now that are not in `before` (a readyUids set taken earlier): the run end's ready toasts (F13). */
  const newlyReady = (save, before) => [...readyUids(save)].filter((uid) => !before.has(uid));

  const nameOf = (copy) => copy.nickname || speciesName(copy.speciesID);

  /** The toast's note for copies an action just made ready: " Bulbasaur can evolve!" (" and 2 more"), or '' for none. */
  function readyText(save, uids) {
    const first = uids.length && copyOf(save, uids[0]);
    if (!first) return '';
    const more = uids.length > 1 ? ' and ' + (uids.length - 1) + ' more' : '';
    return ' ' + nameOf(first) + more + ' can evolve!';
  }

  /** One run-end ready toast (decision 2026-11-30-139-8c-part-4-rulings): "Bulbasaur is ready to evolve!", or ''. */
  function readyNotice(save, uid) {
    const copy = copyOf(save, uid);
    return copy ? nameOf(copy) + ' is ready to evolve!' : '';
  }

  /** The evolved species counts as caught (E9), shiny too for a shiny copy. */
  function markCaught(save, dex, shiny) {
    const record = { at: Date.now(), from: 'evolve' };
    save.owned = save.owned || {};
    if (!save.owned[dex]) save.owned[dex] = record;
    if (!shiny) return;
    save.shiny = save.shiny || {};
    if (!save.shiny[dex]) save.shiny[dex] = record;
  }

  /** The team slot holding the copy shows its new species; slot 1 is the lead, so the partner follows it. */
  function followOnTeam(save, uid, dex) {
    (save.team || []).forEach((slot, index) => {
      if (!slot || slot.uid !== uid) return;
      slot.dex = dex;
      if (index === 0) save.partner = dex;
    });
  }

  /**
   * Evolves copy `uid` into `to` (may be left out when exactly one branch is ready), spending `item`'s branch where two
   * ready branches lead to the same species. Refused with nothing changed when the copy is missing, the target is not a
   * ready branch, or the pick is open. The caller saves.
   * @returns { ok: true, from, to, spent } | { ok: false, error: 'none' | 'not-ready' | 'pick' }
   */
  function evolve(save, uid, to, item) {
    const copy = copyOf(save, uid);
    if (!copy) return { ok: false, error: 'none' };
    let ready = branches(save, uid).filter((branch) => branch.ready);
    if (to != null) ready = ready.filter((branch) => branch.to === to);
    if (item != null) ready = ready.filter((branch) => branch.spends.includes(item));
    if (!ready.length) return { ok: false, error: 'not-ready' };
    if (ready.length > 1) return { ok: false, error: 'pick' };
    const chosen = ready[0];
    for (const id of chosen.spends) G.EvoItems.spend(save, id);
    G.Copies.setSpecies(save, uid, chosen.to);
    followOnTeam(save, uid, chosen.to);
    markCaught(save, chosen.to, copy.isShiny);
    save.stats = save.stats || {};
    save.stats.evolutions = (Math.floor(+save.stats.evolutions) || 0) + 1;
    return { ok: true, from: copy.speciesID, to: chosen.to, spent: chosen.spends };
  }

  return {
    LATER,
    branches,
    isReady,
    copyIsReady,
    readyUids,
    newlyReady,
    readyText,
    readyNotice,
    evolve,
    speciesName,
  };
})();
