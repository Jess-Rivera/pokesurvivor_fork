/* ============ fatigue-items.js, the three fatigue items (G.FatigueItems; #139 8c part 2) ============
 * Moomoo Milk, Lava Cookie and Old Gateau, sold in the Shop's Team Items tab and used from the Team menu's Items Bag,
 * outside runs only. Each takes its share off a copy's current fatigue, so they shrink with it and never reach 0.
 * Rules: decision 2026-11-29-139-8c-friendship-fatigue-model; plan
 * docs/issue-files/issue-139/139-8c-build-plan-part-2.md. Tuning: docs/specs/progression/balance.md "Friendship and
 * fatigue". Save: save.fatigueItems = { id: count } (absent is 0).
 * The bag keeps G.EvoItems' shape (count, buy, spend, owned, clean); a third counted kind (#165) is the time to share it.
 */
G.FatigueItems = (() => {
  // id (the pokeapi name without hyphens), name, icon cell, share of current fatigue taken off, price in PokeCoins.
  // Prices are TUNE until #166 shows PokeCoin income.
  const LIST = Object.freeze(
    [
      ['moomoomilk', 'Moomoo Milk', 'medicine.moomoo-milk', 0.2, 1000],
      ['lavacookie', 'Lava Cookie', 'medicine.lava-cookie', 0.3, 2000],
      ['oldgateau', 'Old Gateau', 'medicine.old-gateau', 0.5, 4000],
    ].map(([id, name, cell, share, price]) =>
      Object.freeze({
        id,
        name,
        icon: 'ps:' + cell,
        share,
        price,
        line: `Takes ${Math.round(share * 100)}% off a Pokemon's fatigue. Use it from the Items Bag in the Team menu.`,
      })
    )
  );
  const BY = Object.freeze(Object.fromEntries(LIST.map((item) => [item.id, item])));
  // 0.01%: an item never takes fatigue from above 0 to 0 (rounding already sees to it while every share is 50% or less)
  const FLOOR_UNITS = 1;
  const whole = (value) => (Number.isFinite(+value) && +value > 0 ? Math.floor(+value) : 0);

  /** How many of item `id` the save holds (0 when absent or unknown). */
  function count(save, id) {
    return BY[id] && save && save.fatigueItems ? whole(save.fatigueItems[id]) : 0;
  }

  /** Buys one of item `id` with PokeCoins. The caller saves.
   *  @returns { ok: true, count } | { ok: false, error: 'unknown' | 'poor' } */
  function buy(save, id) {
    if (!save || !BY[id]) return { ok: false, error: 'unknown' };
    if (!(save.coins >= BY[id].price)) return { ok: false, error: 'poor' };
    save.coins -= BY[id].price;
    save.fatigueItems = save.fatigueItems && typeof save.fatigueItems === 'object' ? save.fatigueItems : {};
    save.fatigueItems[id] = whole(save.fatigueItems[id]) + 1;
    return { ok: true, count: save.fatigueItems[id] };
  }

  /** Uses up one of item `id`. False, with nothing changed, when none is held. The caller saves. */
  function spend(save, id) {
    if (!count(save, id)) return false;
    save.fatigueItems[id] = whole(save.fatigueItems[id]) - 1;
    if (!save.fatigueItems[id]) delete save.fatigueItems[id];
    return true;
  }

  /** The items the save holds, in Shop order, as { item, count }. */
  function owned(save) {
    return LIST.filter((item) => count(save, item.id)).map((item) => ({ item, count: count(save, item.id) }));
  }

  /** Cleans a hand-edited or missing bag: whole, non-negative counts of known ids only. */
  function clean(save) {
    const stored = save.fatigueItems && typeof save.fatigueItems === 'object' ? save.fatigueItems : {};
    save.fatigueItems = {};
    for (const item of LIST) if (whole(stored[item.id])) save.fatigueItems[item.id] = whole(stored[item.id]);
  }

  /** Fatigue (in G.Copies units) after one item with `share`, never below the floor from above 0. */
  const afterOne = (units, share) => Math.max(FLOOR_UNITS, Math.round(units * (1 - share)));

  /**
   * Uses up to `howMany` of item `id` on copy `uid`, one at a time, stopping at the first that would not lower its
   * fatigue (at 0, or at the floor). Refused with nothing changed when not even one would. The caller saves.
   * @returns { ok: true, used, before, after } (fatigue 0 to 1)
   *   | { ok: false, error: 'unknown' | 'none' | 'empty' | 'rested' }
   */
  function use(save, uid, id, howMany = 1) {
    if (!BY[id]) return { ok: false, error: 'unknown' };
    const copy = G.Copies.get(save, uid);
    if (!copy) return { ok: false, error: 'none' };
    if (!count(save, id)) return { ok: false, error: 'empty' };
    const units = G.Copies.FATIGUE_UNITS,
      before = Math.round(copy.fatigue * units),
      most = Math.min(whole(howMany), count(save, id));
    let now = before,
      used = 0;
    while (used < most && afterOne(now, BY[id].share) < now) {
      now = afterOne(now, BY[id].share);
      used++;
    }
    if (!used) return { ok: false, error: 'rested' };
    for (let spent = 0; spent < used; spent++) spend(save, id);
    G.Copies.setFatigue(save, uid, now / units);
    return { ok: true, used, before: before / units, after: now / units };
  }

  return { LIST, BY, count, buy, spend, owned, clean, use };
})();
