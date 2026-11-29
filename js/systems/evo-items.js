/* ============ evo-items.js, evolution items (G.EvoItems; #140, S9 of #128) ============
 * The items a non-stone item evolution or a trade evolution needs, sold in the Shop's Team Items tab, and the account
 * bag that holds them. #139 8b's Evolve (G.Evolution) spends them, and every one is used up there.
 * An item's id is its pokeapi name without the hyphens, so Metal Coat and Razor Claw keep their run item ids (#176).
 * Rules: decision 2026-11-29-140-evolution-items-shop-rulings and decision 2026-11-29-140-pokemon-box-link-replaces-link-cable;
 * plan docs/AI Outputs/Issue-140/140 - Evolution Items Build Plan.md. Save: save.evoItems = { id: count } (absent is 0).
 */
G.EvoItems = (() => {
  // PLACEHOLDER until the economy pass (decision 2026-11-29-140-evolution-items-shop-rulings).
  const PRICE = 100000;
  const BOX_LINK = ' (with a Pokemon Box Link)';
  const ANY_SWEET = 'Milcery into Alcremie (any Sweet works)';

  // Shop order: the Box Link, the trade held items, hold and level, the one-off, the Sweets, the use-items.
  const LIST = Object.freeze(
    [
      ['pokemonboxlink', 'Pokemon Box Link', 'key-item.pokemon-box-link', 'Every trade evolution, used up by one'],
      ['metalcoat', 'Metal Coat', 'evo-item.metal-coat', 'Onix into Steelix, Scyther into Scizor' + BOX_LINK],
      ['dragonscale', 'Dragon Scale', 'evo-item.dragon-scale', 'Seadra into Kingdra' + BOX_LINK],
      ['kingsrock', "King's Rock", 'evo-item.kings-rock', 'Poliwhirl into Politoed, Slowpoke into Slowking' + BOX_LINK],
      ['upgrade', 'Up-Grade', 'evo-item.up-grade', 'Porygon into Porygon2' + BOX_LINK],
      ['dubiousdisc', 'Dubious Disc', 'evo-item.dubious-disc', 'Porygon2 into Porygon-Z' + BOX_LINK],
      ['prismscale', 'Prism Scale', 'evo-item.prism-scale', 'Feebas into Milotic' + BOX_LINK],
      ['deepseatooth', 'Deep Sea Tooth', 'evo-item.deep-sea-tooth', 'Clamperl into Huntail' + BOX_LINK],
      ['deepseascale', 'Deep Sea Scale', 'evo-item.deep-sea-scale', 'Clamperl into Gorebyss' + BOX_LINK],
      ['protector', 'Protector', 'evo-item.protector', 'Rhydon into Rhyperior' + BOX_LINK],
      ['electirizer', 'Electirizer', 'evo-item.electirizer', 'Electabuzz into Electivire' + BOX_LINK],
      ['magmarizer', 'Magmarizer', 'evo-item.magmarizer', 'Magmar into Magmortar' + BOX_LINK],
      ['reapercloth', 'Reaper Cloth', 'evo-item.reaper-cloth', 'Dusclops into Dusknoir' + BOX_LINK],
      ['whippeddream', 'Whipped Dream', 'evo-item.whipped-dream', 'Swirlix into Slurpuff' + BOX_LINK],
      ['ovalstone', 'Oval Stone', 'evo-item.oval-stone', 'Happiny into Chansey'],
      ['razorclaw', 'Razor Claw', 'evo-item.razor-claw', 'Sneasel into Weavile'],
      ['razorfang', 'Razor Fang', 'evo-item.razor-fang', 'Gligar into Gliscor'],
      ['shedshell', 'Shed Shell', 'hold-item.shed-shell', 'Karrablast into Accelgor' + BOX_LINK],
      ['strawberrysweet', 'Strawberry Sweet', 'evo-item.strawberry-sweet', ANY_SWEET],
      ['berrysweet', 'Berry Sweet', 'evo-item.berry-sweet', ANY_SWEET],
      ['lovesweet', 'Love Sweet', 'evo-item.love-sweet', ANY_SWEET],
      ['starsweet', 'Star Sweet', 'evo-item.star-sweet', ANY_SWEET],
      ['cloversweet', 'Clover Sweet', 'evo-item.clover-sweet', ANY_SWEET],
      ['flowersweet', 'Flower Sweet', 'evo-item.flower-sweet', ANY_SWEET],
      ['ribbonsweet', 'Ribbon Sweet', 'evo-item.ribbon-sweet', ANY_SWEET],
      ['tartapple', 'Tart Apple', 'evo-item.tart-apple', 'Applin into Flapple'],
      ['sweetapple', 'Sweet Apple', 'evo-item.sweet-apple', 'Applin into Appletun'],
      ['chippedpot', 'Chipped Pot', 'evo-item.chipped-pot', 'Sinistea into Polteageist (either Pot works)'],
      ['crackedpot', 'Cracked Pot', 'evo-item.cracked-pot', 'Sinistea into Polteageist (either Pot works)'],
      // No sprite of their own: a mail cell matched by colour or name stands in (table in the plan).
      ['blackaugurite', 'Black Augurite', 'mail.bead-mail', 'Scyther into Kleavor'],
      ['syrupyapple', 'Syrupy Apple', 'mail.glitter-mail', 'Applin into Dipplin'],
      ['auspiciousarmor', 'Auspicious Armor', 'mail.flame-mail', 'Charcadet into Armarouge'],
      ['maliciousarmor', 'Malicious Armor', 'mail.space-mail', 'Charcadet into Ceruledge'],
      [
        'unremarkableteacup',
        'Unremarkable Teacup',
        'mail.thanks-mail',
        'Poltchageist into Sinistcha (either Teacup works)',
      ],
      [
        'masterpieceteacup',
        'Masterpiece Teacup',
        'mail.tropic-mail',
        'Poltchageist into Sinistcha (either Teacup works)',
      ],
      ['peatblock', 'Peat Block', 'mail.brick-mail', 'Ursaring into Ursaluna'],
      ['metalalloy', 'Metal Alloy', 'mail.steel-mail', 'Duraludon into Archaludon'],
      ['scrollofdarkness', 'Scroll of Darkness', 'mail.shadow-mail', 'Kubfu into Urshifu (either Scroll works)'],
      ['scrollofwaters', 'Scroll of Waters', 'mail.wave-mail', 'Kubfu into Urshifu (either Scroll works)'],
    ].map(([id, name, cell, line]) => Object.freeze({ id, name, icon: 'ps:' + cell, line }))
  );
  const BY = Object.freeze(Object.fromEntries(LIST.map((item) => [item.id, item])));
  const whole = (value) => (Number.isFinite(+value) && +value > 0 ? Math.floor(+value) : 0);

  /** How many of item `id` the save holds (0 when absent or unknown). */
  function count(save, id) {
    return BY[id] && save && save.evoItems ? whole(save.evoItems[id]) : 0;
  }

  /** Buys one of item `id` with PokeCoins. The caller saves.
   *  @returns { ok: true, count } | { ok: false, error: 'unknown' | 'poor' } */
  function buy(save, id) {
    if (!save || !BY[id]) return { ok: false, error: 'unknown' };
    if (!(save.coins >= PRICE)) return { ok: false, error: 'poor' };
    save.coins -= PRICE;
    save.evoItems = save.evoItems && typeof save.evoItems === 'object' ? save.evoItems : {};
    save.evoItems[id] = whole(save.evoItems[id]) + 1;
    return { ok: true, count: save.evoItems[id] };
  }

  /** Uses up one of item `id` (#139 8b: an evolution). False, with nothing changed, when none is held. The caller saves. */
  function spend(save, id) {
    if (!count(save, id)) return false;
    save.evoItems[id] = whole(save.evoItems[id]) - 1;
    if (!save.evoItems[id]) delete save.evoItems[id];
    return true;
  }

  /** The items the save holds, in Shop order, as { item, count }. */
  function owned(save) {
    return LIST.filter((item) => count(save, item.id)).map((item) => ({ item, count: count(save, item.id) }));
  }

  /** Cleans a hand-edited bag: whole, non-negative counts of known ids only. */
  function clean(save) {
    const stored = save.evoItems && typeof save.evoItems === 'object' ? save.evoItems : {};
    save.evoItems = {};
    for (const item of LIST) if (whole(stored[item.id])) save.evoItems[item.id] = whole(stored[item.id]);
  }

  return { PRICE, LIST, BY, count, buy, spend, owned, clean };
})();
