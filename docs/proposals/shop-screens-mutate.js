// Mutation check for Move Shop step 4, the shop screens (Node only; not a harness, so tools/check.js does not run it).
// Usage from the repo root:  node docs/proposals/shop-screens-mutate.js
// Each mutation breaks shops.js, player.js, game.js, dev.html, main.js or ui.js in one deliberate way, writes the copy to a temp
// folder, and runs docs/proposals/shop-screens-harness.js against it (SS_<FILE> env vars). The harness must fail every time; a
// mutation it misses is a gap.
// Not mutated, with the reason: js/ui/shop-ui.js drawing (DOM, checked by tools/smokes/shop/ and feel-tested; every rule it shows comes
// from G.Shops.check, which is mutated here); only its step 4b confirm wiring is mutated. G.Debug.trainer / mart (dev only, no game path).
const path = require('path');
const root = path.resolve(__dirname, '../..');
const SRC = { shops: ['js/systems/shops.js', 'SS_SHOPS'], player: ['js/entities/player.js', 'SS_PLAYER'], game: ['js/game.js', 'SS_GAME'],
  dev: ['dev.html', 'SS_DEV'], main: ['js/main.js', 'SS_MAIN'], ui: ['js/ui/ui.js', 'SS_UI'], shopui: ['js/ui/shop-ui.js', 'SS_SHOPUI'],
  levelup: ['js/systems/levelup.js', 'SS_LEVELUP'] };
const M = [
  // ---- price and paying ----
  ['the price follows your level again', 'shops', [['cost = price(shop.kind, f.slots.length, replacing);', 'cost = price(shop.kind, f.slots.length, replacing) * Math.max(1, (G.Game.player && G.Game.player.level) || 1);']]],
  ['the price follows the run time again', 'shops', [['cost = price(shop.kind, f.slots.length, replacing);', 'cost = price(shop.kind, f.slots.length, replacing) + Math.floor(G.Game.st.time / 60);']]],
  ['a replacement gets the discount', 'shops', [['discount = replacing ? 0 : rule.', 'discount = rule.']]],
  ['the Mart is priced as the Trainer', 'shops', [['const rule = PRICES[kind] || PRICES.trainer,', 'const rule = PRICES.trainer,']]],
  ['the discount counts one slot too few', 'shops', [['[Math.max(1, slotsFilled) - 1]', '[Math.max(1, slotsFilled - 1) - 1]']]],
  ['the Trainer base is 250', 'shops', [['trainer: Object.freeze({ base: 300,', 'trainer: Object.freeze({ base: 250,']]],
  ['a buy is free', 'shops', [['    G.Silver.spend(c.cost);\n', '']]],
  ['a forgotten move is refunded', 'shops', [['if (!f.replaceMove(f.slots[slot][0].id, id)) return false;', 'if (!f.replaceMove(f.slots[slot][0].id, id)) return false;\n      G.Silver.set(G.Silver.amount + c.cost);']]],
  ['a refused or cancelled pick still charges', 'shops', [['const c = check(shop, f, id);\n    if (!c.ok) return false;', 'const c = check(shop, f, id);\n    if (c.ok) G.Silver.spend(c.cost);\n    if (!c.ok) return false;']]],
  // ---- stock ----
  ['known moves are offered', 'shops', [['trainerPool(f).filter((id) => !f.hasMove(id)),\n          STOCK', 'trainerPool(f),\n          STOCK'], ['return ids.filter((id) => !f.hasMove(id));', 'return ids;']]],
  ['learned TMs never join the Trainer pool (#149 149f)', 'shops', [['return learned.length ? [...new Set([...pool, ...learned])] : pool;', 'return pool;']]],
  ['a reroll ignores learned TMs (#149 149f)', 'shops', [['pool = mart ? G.Moves.tmList() : trainerPool(f).filter', 'pool = mart ? G.Moves.tmList() : G.Moves.poolFor(f.mon).filter']]],
  ['the stock rerolls on reopen', 'shops', [['if (!ids)\n      shop.stock.set(\n        f,', 'shop.stock.set(\n        f,']]],
  // ---- the rules ----
  ['a purchase switches the active slot', 'shops', [['} else if (!f.addMove(id, true)) return false;', '} else if (!f.addMove(id)) return false;']]],
  ['the 2-buff limit is gone', 'shops', [['capped = isBuff(id) && f.moves.filter((m) => isBuff(m.id)).length >= 2,', 'capped = false,']]],
  ['a fainted member can buy', 'shops', [["if (!f || f.dead) return { ok: false, why: 'Fainted', cost: price(shop.kind, 0, true) };", "if (!f) return { ok: false, why: 'Fainted', cost: price(shop.kind, 0, true) };"]]],
  ['a bond slot is on the forget list', 'shops', [['if (g.length === 1 && (!capped || isBuff(g[0].id))) allowed.push(i);', 'if (!capped || isBuff(g[0].id)) allowed.push(i);']]],
  ['a TM anyone can learn', 'shops', [["if (shop.kind === 'mart' && !G.Moves.canUseTm(f.mon, id)) return { ok: false, why: \"Can't learn\", cost };", '']]],
  // ---- the player ----
  ['replaceMove accepts a bonded move', 'player', [['const i = this.slots.findIndex((g) => g.length === 1 && g[0].id === oldId);', 'const i = this.slots.findIndex((g) => g.some((m) => m.id === oldId));']]],
  ['replace appends instead of taking the slot', 'player', [['    this.slots[i] = [m];\n', '    this.slots.splice(i, 1);\n    this.slots.push([m]);\n']]],
  ['addMove stay is ignored', 'player', [['    if (stay) return true;\n', '']]],
  // ---- wiring ----
  ['the shop opens over another screen', 'game', [["    if (['scr-bond', 'scr-pause', 'scr-item', 'scr-levelup', 'scr-shop'].some(G.UI.isOpen)) return false;\n", '']]],
  ['the shop no longer holds back the bond screen', 'game', [["if (['scr-bond', 'scr-pause', 'scr-item', 'scr-levelup', 'scr-shop'].some(G.UI.isOpen)) return; // a shop holds it back until you leave", "if (['scr-bond', 'scr-pause', 'scr-item', 'scr-levelup'].some(G.UI.isOpen)) return;"]]],
  ['the shop screen gets no keys', 'game', [["    if (G.UI.isOpen('scr-shop')) {\n      G.ShopUI.keys();\n      return;\n    }\n", '']]],
  ['the script tag is missing', 'dev', [['<script defer src="js/ui/shop-ui.js"></script>', '']]],
  ['the NEED array misses ShopUI', 'main', [["    'ShopUI',\n", '']]],
  ['SCREENS misses scr-shop', 'ui', [["    'scr-shop', // Move Shop step 4 (js/ui/shop-ui.js), so hideAll closes it too\n", '']]],
  // ---- step 4b: the purchase confirm ----
  ['a pick buys without asking', 'shopui', [['G.UI.ask(msg, opts).then(', 'Promise.resolve(true).then(']]],
  ['keys work under the dialog', 'shopui', [['const busy = () => !cur || cur.asking;', 'const busy = () => !cur;']]],
  ['Cancel on a forget drops the list', 'shopui', [['if (slot == null) cur.forget = null;', 'cur.forget = null;']]],
  // ---- step 4c: Shop Rerolls ----
  ['a reroll is free forever', 'shops', [['    shop.rerolls--;\n', '']]],
  ['a reroll can show the same 4', 'shops', [['pool.filter((id) => !shown.includes(id)),', 'pool,']]],
  ['a reroll offers known moves', 'shops', [['pool = mart ? G.Moves.tmList() : trainerPool(f).filter((id) => !f.hasMove(id)),', 'pool = mart ? G.Moves.tmList() : trainerPool(f),']]],
  ['the count is per member', 'shops', [['    if (!(shop.rerolls > 0)) return false;\n', "    const rk = f ? 'rr' + f.dex : 'rerolls';\n    if (shop[rk] == null) shop[rk] = shop.rerolls;\n    if (!(shop[rk] > 0)) return false;\n"], ['    shop.rerolls--;\n', '    shop[rk]--;\n']]],
  ['a reroll costs Silver', 'shops', [['    shop.rerolls--;\n', '    shop.rerolls--;\n    G.Silver.spend(1);\n']]],
  ['rerolls work under the dialog', 'shopui', [['function rerollNow() {\n    if (busy() || cur.forget) return;', 'function rerollNow() {\n    if (cur.forget) return;']]],
  // 'bans still filter the level-up pool' removed (#56, Jess 2026-11-13): level-up offers no moves since the New Move cards
  // retired, so there is no filter to break. The harness still checks levelup.js never reads bans.
  ['bans still filter Starting Moves', 'game', [['    f.addMove(G.startMoveOf(mon.dex));\n', '    f.addMove(G.startMoveOf(mon.dex));\n    f.banned = new Set((save.pban && save.pban[mon.dex]) || []);\n']]],
];

require('../../tools/mutate-runner.js')({
  label: 'shop-screens-mutate',
  root,
  harnesses: ['docs/proposals/shop-screens-harness.js'],
  args: [root],
  crlf: true,
  mutants: M.map(([name, which, edits]) => ({ name, file: SRC[which][0], edits, env: { [SRC[which][1]]: '<out>' } })),
});
