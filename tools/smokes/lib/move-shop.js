// tools/smokes/lib/move-shop.js: steps the in-run Move Trainer and TR Shop tests share (G.ShopUI, #213, #228).
// The #228 screen: each item the cursor can sit on carries data-cursor-id ('row-<n>', 'card-<n>', 'reroll', 'leave',
// 'slot-<n>', 'forget-cancel'); a refused item carries data-refusal.
'use strict';
const { startTestRun, waitUntil } = require('./setup.js');

const MOVE_SHOP = Object.freeze({
  silver: 9999999, // enough for every purchase a test makes
  heldMove: 'tackle',
});

/** Starts a run whose Pokemon knows one loose move, with Silver to spend, and opens the shop of that kind
 *  ('trainer' or 'mart') by the dev command. In the Move Trainer it then chooses the first Pokemon (step 2), so its
 *  offers show. bonds: the bond levels held back for later (default none). */
async function openMoveShop(page, kind = 'trainer', { bonds = 0 } = {}) {
  await startTestRun(page);
  const opened = await page.evaluate(
    ({ shopKind, heldBonds, settings }) => {
      const player = G.Game.player;
      player.moves = [G.Moves.instance(settings.heldMove)];
      player.slots = [player.moves.slice()];
      player.active = 0;
      player.bonds = heldBonds;
      G.Debug.silver(settings.silver);
      return shopKind === 'mart' ? G.Debug.mart() : G.Debug.trainer();
    },
    { shopKind: kind, heldBonds: bonds, settings: MOVE_SHOP }
  );
  if (opened !== true) throw new Error('the dev command did not open the ' + kind);
  await waitUntil(page, () => G.UI.isOpen('scr-shop'));
  if (kind === 'trainer') await page.evaluate(() => G.ShopUI.pickMember(0));
}

/** The player's move slots as one string ("tackle,ember+growl"), to see whether a purchase changed them. */
const readSlots = (page) =>
  page.evaluate(() => G.Game.player.slots.map((group) => group.map((move) => move.id).join('+')).join(','));

/** The card names as shown ("Ember|Growl|...", empty cards left out), and whether Reroll is refused. */
const readOffers = (page) =>
  page.evaluate(() => {
    const reroll = document.querySelector('#scr-shop [data-cursor-id="reroll"]');
    return {
      offers: [...document.querySelectorAll('#scr-shop .run-shop-card:not(.is-empty) .run-shop-card-name')]
        .map((name) => name.textContent)
        .join('|'),
      rerollRefused: !!(reroll && reroll.dataset.refusal),
    };
  });

/** Answers the open "Replace X with Y?" dialog (Replace or Go Back) and waits for it to close. */
async function answerAsk(page, replace) {
  await waitUntil(page, () => G.UI.isOpen('scr-ask'));
  await page.click(replace ? '#ask-ok' : '#ask-no');
  await waitUntil(page, () => !G.ShopUI.asking);
}

/** Picks offer `index`, which buys it at once into a free slot. */
const buyOffer = (page, index) => page.evaluate((offer) => G.ShopUI.pickOffer(offer), index);

/** Buys the first Trainer offer until the player holds `count` move slots (a bought move leaves the offers, so the
 *  first offer is always one not yet known). */
async function fillSlots(page, count) {
  while ((await page.evaluate(() => G.Game.player.slots.length)) < count) await buyOffer(page, 0);
}

/** With every slot full, picks the first offer, which opens the forget popup. */
async function openForgetStep(page) {
  await page.evaluate(() => G.ShopUI.pickOffer(0));
  await waitUntil(page, () => G.ShopUI.forgetting);
}

/** On the forget popup, picks the last loose slot, which opens the confirm dialog. */
async function pickSlotToForget(page) {
  await page.evaluate(() => {
    for (let slot = 3; slot >= 0 && !G.ShopUI.asking; slot--) G.ShopUI.pickSlot(slot);
  });
  await waitUntil(page, () => G.ShopUI.asking);
}

/** Clicks Leave and waits until the shop is closed (a held bond may open its screen at once after it). */
async function leaveShop(page) {
  await page.click('#scr-shop [data-cursor-id="leave"]');
  await waitUntil(page, () => !G.UI.isOpen('scr-shop'));
}

// The look tests (#228): the board's sample team, its Silver, and fixed offers, so each image is the same every run
const SHOP_LOOK = Object.freeze({
  team: [25, 4, 7, 1, 94, 130], // Pikachu, Charmander, Squirtle, Bulbasaur, Gengar, Gyarados
  silver: 320,
  offerCount: 4,
  heldMove: 'tackle',
  fullSlotCount: 4,
});

/** Starts a run with the sample team and Silver, fixes the Trainer's and the TR Shop's offers to the first four of
 *  their pools, and opens the shop of that kind. fullSlots: the active Pokemon first fills its slots (the popup). */
async function openShopForLook(page, kind, { fullSlots = false } = {}) {
  await startTestRun(page, { team: SHOP_LOOK.team });
  const opened = await page.evaluate(
    ({ shopKind, settings, fill }) => {
      const player = G.Game.player,
        realPool = G.Moves.poolFor,
        realTrs = G.Moves.tmList();
      G.Moves.poolFor = (mon) => realPool(mon).slice().sort();
      G.Moves.tmList = () => realTrs.slice().sort();
      G.U.pickN = (list, count) => list.slice(0, count);
      player.moves = [G.Moves.instance(settings.heldMove)];
      player.slots = [player.moves.slice()];
      player.active = 0;
      if (fill) {
        for (const id of G.Moves.poolFor(player.mon).filter((moveId) => moveId !== settings.heldMove)) {
          if (player.slots.length >= settings.fullSlotCount) break;
          player.addMove(id, true);
        }
      }
      G.Debug.silver(settings.silver);
      return shopKind === 'mart' ? G.Debug.mart() : G.Debug.trainer();
    },
    { shopKind: kind, settings: SHOP_LOOK, fill: fullSlots }
  );
  if (opened !== true) throw new Error('the dev command did not open the ' + kind);
  await waitUntil(page, () => G.UI.isOpen('scr-shop'));
}

/** The look test's screenshot options: the map behind the shop hidden; the run clock and the HUD's Silver count
 *  (it counts up to the set amount) masked. */
const shopLookOptions = (page) => ({
  style: '#game { visibility: hidden !important; }',
  mask: [page.locator('.hud-timer'), page.locator('.hud-silver-count')],
});

module.exports = {
  openShopForLook,
  shopLookOptions,
  openMoveShop,
  readSlots,
  readOffers,
  answerAsk,
  buyOffer,
  fillSlots,
  openForgetStep,
  pickSlotToForget,
  leaveShop,
};
