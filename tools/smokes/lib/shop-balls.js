// tools/smokes/lib/shop-balls.js: steps the Main Menu Shop's Pokeballs tab tests share (#149e, #137, #213).
'use strict';
const { openShopTab, useKeys, setSave } = require('./shop.js');
const { pokeBelt } = require('./catch.js');

/** The tab as drawn against the catalog and the save: each card's label and looks, the belts, the balls drawn. */
function readBalls(page) {
  return page.evaluate(() => {
    const cards = [...document.querySelectorAll('#shop-balls .shop-card')],
      belts = [...document.querySelectorAll('#shop-balls .shop-belt')];
    return {
      catalog: G.BALL_CATALOG.map((ball) => ({
        id: ball.id,
        name: ball.name,
        price: ball.price,
        unlockPrice: ball.unlockPrice,
        unlocked: G.Catch.isUnlocked(ball.id),
      })),
      coins: G.DB.save.coins,
      belt: JSON.parse(JSON.stringify(G.DB.save.belt)),
      counts: Object.fromEntries(G.Catch.BALLS.map((ball) => [ball.id, G.Catch.count(ball.id)])),
      cards: cards.map((card) => ({
        id: card.dataset.item,
        name: card.querySelector('.shop-card-name').textContent.trim(),
        label: card.querySelector('button').textContent.trim(),
        dimmed: card.classList.contains('is-dimmed') || card.classList.contains('is-dimmed-but-button'),
        buttonLit: card.classList.contains('is-dimmed-but-button'),
        refused: card.querySelector('.shop-button').classList.contains('refused'),
        pictured: !!card.querySelector('.shop-card-icon .catch-ball'),
      })),
      beltSlots: belts.map((belt) => belt.querySelectorAll('.shop-belt-slot').length),
      beltWells: belts.map((belt) => belt.querySelectorAll('.shop-belt-slot > .well').length),
      lockedBelts: belts.filter((belt) => belt.classList.contains('is-locked')).length,
      boughtBelts: G.Catch.beltsBought(),
      nextBeltPrice: G.Catch.nextBeltPrice(),
      ballsDrawn: document.querySelectorAll('#shop-balls .shop-belt .catch-ball').length,
      ballsOnBelt: belts.map((belt) => belt.querySelectorAll('.catch-ball').length),
      ballsOwned: G.Catch.total(),
      beltBuys: [...document.querySelectorAll('#shop-balls .shop-belt-buy button')].map((button) =>
        button.textContent.trim()
      ),
      asking: G.UI.isOpen('scr-ask'),
    };
  });
}

/** Opens the Pokeballs tab with `coins` and the given belt (default one belt holding 4 Poke Balls), keys in use. */
async function openBalls(page, coins, belt = pokeBelt(6, 4)) {
  await page.evaluate((beltSlots) => (G.DB.save.belt = beltSlots), belt);
  await openShopTab(page, 'balls', coins);
  await useKeys(page);
}

/** Sets coins and the belt on the open tab. */
const setBallSave = (page, coins, belt) => setSave(page, { coins, belt });

/** The save's belt slots as one string (",poke,great,,,"), to see a move or a sale. */
const readLayout = (page) => page.evaluate(() => G.DB.save.belt.slots.join());

/** The centre of belt slot `position` (0 to 17) or of another element of the tab, on screen. */
const centreOf = (page, selector) =>
  page.evaluate((target) => {
    const rect = document.querySelector(target).getBoundingClientRect();
    return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
  }, selector);
const slotCentre = (page, position) => centreOf(page, '#shop-balls [data-ball-slot="' + position + '"]');

// ---- selling (#137c): each sale test sells one ball off the same belt ----
/** The sale tests' start: a Great, a Poke and an Ultra Ball in the first three slots of a 12-slot belt (Great and
 *  Ultra unlocked), and the coins before any sale. */
const SALE = Object.freeze({
  coins: 100,
  belt: { size: 12, slots: ['great', 'poke', 'ultra', ...Array(9).fill(null)], unlocked: ['great', 'ultra'] },
});
/** Opens the Pokeballs tab on the sale belt, keys in use. */
const openSaleBelt = (page) => openBalls(page, SALE.coins, SALE.belt);
/** The coins and the belt layout, to compare before and after a sale. */
const readSale = async (page) => ({
  coins: await page.evaluate(() => G.DB.save.coins),
  layout: await readLayout(page),
});
/** Each ball's sell share by ball id: G.BALL_SELL_SHARE of its price, rounded down (read off the game). */
const readSellShares = (page) =>
  page.evaluate(() =>
    Object.fromEntries(G.Catch.BALLS.map((ball) => [ball.id, Math.floor(ball.price * G.BALL_SELL_SHARE)]))
  );
/** What readSale should show once the ball in slot `position` is sold: its share added, only its slot emptied. */
function saleAfter(position, shares) {
  const slots = SALE.belt.slots;
  return {
    coins: SALE.coins + shares[slots[position]],
    layout: slots.map((ball, index) => (index === position ? null : ball)).join(),
  };
}

/** Drags with the mouse from one point to another in steps, as a hand does. */
async function dragBetween(page, from, to) {
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(from.x + 20, from.y + 20, { steps: 4 });
  await page.mouse.move(to.x, to.y, { steps: 8 });
  await page.mouse.up();
}

module.exports = {
  readBalls,
  openBalls,
  setBallSave,
  readLayout,
  centreOf,
  slotCentre,
  dragBetween,
  SALE,
  openSaleBelt,
  readSale,
  readSellShares,
  saleAfter,
};
