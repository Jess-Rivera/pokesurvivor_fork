// tools/smokes/lib/move-shop.js: steps the in-run Move Trainer and TR Shop tests share (G.ShopUI, #213).
'use strict';
const { startTestRun, waitUntil } = require('./setup.js');

const MOVE_SHOP = Object.freeze({
  silver: 9999999, // enough for every purchase a test makes
  heldMove: 'tackle',
});

/** Starts a run whose Pokemon knows one loose move, with Silver to spend, and opens the shop of that kind
 *  ('trainer' or 'mart') by the dev command. bonds: the bond levels held back for later (default none). */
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
}

/** The player's move slots as one string ("tackle,ember+growl"), to see whether a purchase changed them. */
const readSlots = (page) =>
  page.evaluate(() => G.Game.player.slots.map((group) => group.map((move) => move.id).join('+')).join(','));

/** The offer names as shown ("Ember|Growl|..."), and whether the Reroll button is greyed. */
const readOffers = (page) =>
  page.evaluate(() => ({
    offers: [...document.querySelectorAll('#mshop-offers .card .nm')]
      .map((name) => name.firstChild.textContent)
      .join('|'),
    rerollGreyed: document.getElementById('mshop-reroll').disabled,
  }));

/** Answers the open confirm dialog (Buy or Cancel) and waits for it to close. */
async function answerAsk(page, buy) {
  await waitUntil(page, () => G.UI.isOpen('scr-ask'));
  await page.click(buy ? '#ask-ok' : '#ask-no');
  await waitUntil(page, () => !G.ShopUI.asking);
}

/** Picks offer `index` and confirms the purchase. */
async function buyOffer(page, index) {
  await page.evaluate((offer) => G.ShopUI.pickOffer(offer), index);
  await answerAsk(page, true);
}

/** Buys the first Trainer offer until the player holds `count` move slots (a bought move leaves the offers, so the
 *  first offer is always one not yet known). */
async function fillSlots(page, count) {
  while ((await page.evaluate(() => G.Game.player.slots.length)) < count) await buyOffer(page, 0);
}

/** With every slot full, picks the first offer, which opens the forget step. */
async function openForgetStep(page) {
  await page.evaluate(() => G.ShopUI.pickOffer(0));
  await waitUntil(page, () => G.ShopUI.forgetting);
}

/** On the forget step, picks the last loose slot, which opens the confirm dialog. */
async function pickSlotToForget(page) {
  await page.evaluate(() => {
    for (let slot = 3; slot >= 0 && !G.ShopUI.asking; slot--) G.ShopUI.pickSlot(slot);
  });
  await waitUntil(page, () => G.ShopUI.asking);
}

module.exports = {
  openMoveShop,
  readSlots,
  readOffers,
  answerAsk,
  buyOffer,
  fillSlots,
  openForgetStep,
  pickSlotToForget,
};
