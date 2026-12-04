// tools/smokes/lib/shop.js: steps the Shop (G.GachaUI, #scr-gacha) tests share (#213).
'use strict';
const { waitUntil, waitFrames, tapKey } = require('./setup.js');
const { NEWEST_TOAST_TEXT, closeShownToasts } = require('./toast.js');

const SHOP = Object.freeze({
  rich: 10000000, // PokeCoins for any purchase a test makes
  awayPoint: { x: 5, y: 5 }, // a spot on no control
  mouseSteps: 5,
  cursorStepLimit: 40, // arrow presses cursorTo may spend reaching a control
  settleFrames: 2,
});

/** Sets the save's PokeCoins, opens the Shop and switches to the given tab. */
async function openShopTab(page, tab, coins) {
  await page.evaluate((amount) => {
    G.DB.save.coins = amount;
    G.GachaUI.open();
  }, coins);
  await page.click('.shop-tab[data-tab="' + tab + '"]');
  await waitUntil(page, (name) => !!document.querySelector('.shop-tab.is-selected[data-tab="' + name + '"]'), tab);
}

/** Opens the Shop the player's way: the Main Menu's Shop row (the Main Menu stays under it). */
async function openShopFromMenu(page) {
  await page.evaluate(() => G.MenuUI.open());
  await page.click('#scr-menu [data-go="gacha"]');
  await waitUntil(page, () => G.UI.isOpen('scr-gacha'));
}

/** Assigns fields to the save, commits it, and lets the Shop redraw. */
async function setSave(page, fields) {
  await page.evaluate((values) => {
    Object.assign(G.DB.save, values);
    G.DB.commit(true);
  }, fields);
  await waitFrames(page, SHOP.settleFrames);
}

/** Opens the shared confirm dialog by clicking a button, and returns its message. */
async function clickToConfirm(page, selector) {
  await page.click(selector);
  await page.waitForSelector('#scr-ask:not(.hidden)');
  return (await page.textContent('#ask-msg')).trim();
}

/** Clicks a Buy and answers its confirm with OK. */
async function clickAndConfirm(page, selector) {
  await clickToConfirm(page, selector);
  await page.click('#ask-ok');
  await waitUntil(page, () => !G.UI.isOpen('scr-ask'));
}

/**
 * What the Shop shows: open screens, the shown panes, the selected tab, where the keys' cursor shows (the button's
 * action or the item's cursor id: the item its corners sit on, one that draws its own cursor and marks itself
 * data-cursor-shown, or a search bar showing it by its green rim; '' when it shows nowhere, always so with the
 * mouse), and which button shows its focus (by keys or under the mouse).
 */
function readShop(page) {
  return page.evaluate(() => {
    const corner = document.querySelector('#scr-gacha .hud-cursor');
    const host = corner
      ? corner.closest('[data-cursor-id]')
      : document.querySelector('#scr-gacha [data-cursor-shown]') ||
        document.querySelector('.shop-search-host.is-cursor');
    const button = host && host.querySelector('button');
    const focused = document.querySelector('#scr-gacha .hud-team-button.focused, #scr-gacha .glitch-button.focused');
    return {
      shop: G.UI.isOpen('scr-gacha'),
      menu: G.UI.isOpen('scr-menu'),
      panes: [...document.querySelectorAll('#scr-gacha .shop-pane')]
        .filter((pane) => !pane.classList.contains('hidden'))
        .map((pane) => pane.id),
      selected: [...document.querySelectorAll('.shop-tab.is-selected')].map((tab) => tab.dataset.tab),
      cursorOn: (button && button.dataset.action) || (host && host.dataset.cursorId) || '',
      greenOn: (focused && focused.dataset.action) || '',
    };
  });
}

/** Presses a key as a player does and returns where the keys' cursor shows after it. */
async function shopKey(page, key) {
  await tapKey(page, key);
  return (await readShop(page)).cursorOn;
}

/** Moves the mouse off every control, then a key press shows the keys' cursor again. */
async function useKeys(page) {
  await page.mouse.move(SHOP.awayPoint.x, SHOP.awayPoint.y);
  await tapKey(page, 'Shift');
}

/** Moves the mouse onto the centre of an element in steps, as a hand does. */
async function mouseOnto(page, selector) {
  const box = await (await page.$(selector)).boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2, { steps: SHOP.mouseSteps });
  await waitFrames(page, SHOP.settleFrames);
}

/**
 * Walks the keys' cursor onto one control of the open tab by the arrow keys, as a player would: each step tries the
 * keys toward the control's place on screen (the longer way first), then the two away from it, and takes the first
 * that reaches a control not visited yet (Up never leaves an area, so the way into the belts can go through the
 * cards). Returns whether it got there.
 */
async function cursorTo(page, cursorId) {
  const visited = new Set();
  for (let step = 0; step < SHOP.cursorStepLimit; step++) {
    const where = await page.evaluate((target) => {
      const centre = (element) => {
        const rect = element.getBoundingClientRect();
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      };
      // a control is named as readShop names it: its cursor id, or its button's action (Exit, Inventory)
      const goal =
          document.querySelector('#scr-gacha [data-cursor-id="' + target + '"]') ||
          document.querySelector('#scr-gacha [data-action="' + target + '"]'),
        corner = document.querySelector('#scr-gacha .hud-cursor'),
        host = corner ? corner.closest('[data-cursor-id]') : document.querySelector('#scr-gacha [data-cursor-shown]');
      if (!goal) return null;
      if (!host) return { hidden: true };
      const from = centre(host),
        to = centre(goal);
      return { dx: to.x - from.x, dy: to.y - from.y };
    }, cursorId);
    if (!where) return false;
    if (where.hidden) {
      await tapKey(page, 'Shift');
      continue;
    }
    const now = (await readShop(page)).cursorOn;
    if (now === cursorId) return true;
    visited.add(now);
    const horizontal = where.dx > 0 ? 'ArrowRight' : 'ArrowLeft',
      vertical = where.dy > 0 ? 'ArrowDown' : 'ArrowUp',
      opposite = { ArrowRight: 'ArrowLeft', ArrowLeft: 'ArrowRight', ArrowUp: 'ArrowDown', ArrowDown: 'ArrowUp' };
    const toward = Math.abs(where.dx) >= Math.abs(where.dy) ? [horizontal, vertical] : [vertical, horizontal];
    for (const key of [...toward, opposite[toward[1]], opposite[toward[0]]]) {
      const reached = await shopKey(page, key);
      if (reached === cursorId || !visited.has(reached)) break;
    }
  }
  return (await readShop(page)).cursorOn === cursorId;
}

/** The controls of `ids` the keys' cursor cannot reach by cursorTo, in order (none: every one was reached). */
async function controlsNotReached(page, ids) {
  const missed = [];
  for (const id of ids) if (!(await cursorTo(page, id))) missed.push(id);
  return missed;
}

/** Team Items by keys, from a fresh tab (cursor on Exit): Up to the owned panel's search bar, Down into its first
 *  square. Returns where the cursor ends. */
async function cursorToFirstOwned(page) {
  await shopKey(page, 'ArrowUp');
  return shopKey(page, 'ArrowDown');
}

/** Closes the shown toasts, presses Enter on the item under the cursor, and returns the toast it shows and whether a
 *  dialog asked (answered No if it did). */
async function enterForRefusal(page) {
  await closeShownToasts(page);
  await tapKey(page, 'Enter');
  const result = await page.evaluate(
    (newestText) => ({
      toast: (document.querySelector(newestText) || { textContent: '' }).textContent.trim(),
      asked: G.UI.isOpen('scr-ask'),
    }),
    NEWEST_TOAST_TEXT
  );
  if (result.asked) await page.click('#ask-no');
  return result;
}

/** The Team Items pane (#149c): the team items' sale cards (the evolution items' block apart), the owned grid's
 *  squares, and the save's coins and unlocks. */
function readTeamItems(page) {
  return page.evaluate(() => {
    const save = G.DB.save,
      teamItems = G.Items.LIST.filter((item) => item.tier === 'run'),
      ownedSquares = [...document.querySelectorAll('.shop-owned-grid .hud-grid-slot')];
    return {
      coins: save.coins,
      total: teamItems.length,
      ownedInSave: teamItems.filter((item) => G.Items.unlocked(save, item.id)).length,
      cards: [...document.querySelectorAll('#shop-items .shop-card:not(.shop-evo-card)')].map((card) => ({
        id: card.dataset.item,
        name: card.querySelector('.shop-card-name').textContent.trim(),
        label: card.querySelector('button').textContent.trim(),
        disabled: card.querySelector('button').disabled,
        // #151, #152: a Buy that refuses keeps its rim (no dimming) and greys only its label
        refused: card.querySelector('.shop-button').classList.contains('refused'),
        labelGreyed: getComputedStyle(card.querySelector('.hud-team-button-label')).color.includes('0.45'),
        opacity: Number(getComputedStyle(card.querySelector('button')).opacity),
      })),
      owned: ownedSquares
        .filter((square) => (square.dataset.cursorId || '').startsWith('own-'))
        .map((square) => G.Items.BY[square.dataset.cursorId.slice(4)].name),
      ownedEvo: ownedSquares.filter((square) => square.dataset.evoItem).length,
      dimmed: ownedSquares.filter((square) => square.classList.contains('is-locked')).length,
      squares: ownedSquares.length,
      columns: getComputedStyle(document.querySelector('.shop-owned-grid')).gridTemplateColumns.split(' ').length,
    };
  });
}

/** Opens the Team Items tab with `coins`, no team item owned but the first `ownedCount`, and no evolution items. */
async function openTeamItems(page, coins, ownedCount = 0) {
  await page.evaluate((count) => {
    const save = G.DB.save;
    save.teamItems = {};
    save.evoItems = {};
    G.Items.LIST.filter((item) => item.tier === 'run')
      .slice(0, count)
      .forEach((item) => G.Items.unlock(save, item.id));
    G.DB.commit(true);
  }, ownedCount);
  await openShopTab(page, 'items', coins);
}

/** Team Items with no coins (#151), by keys, the cursor walked onto the first sale card's Buy (a Buy that refuses
 *  with "Unable to Afford"). Returns that Buy's cursor id; its box is #scr-gacha [data-cursor-id="<id>"]. */
async function openRefusedCard(page) {
  await openTeamItems(page, 0);
  await useKeys(page);
  const buyId = await page.evaluate(
    () => document.querySelector('#shop-items .shop-card:not(.shop-evo-card) [data-cursor-id]').dataset.cursorId
  );
  if (!(await cursorTo(page, buyId))) throw new Error('the keys cursor did not reach the first card Buy ' + buyId);
  return buyId;
}

/** The Character Upgrades pockets (#149b): per pocket the slots owned and the cap, the grid's lit and total squares,
 *  and its Buy's label and refusal look; and the save's coins. */
function readPockets(page) {
  return page.evaluate(() => {
    const read = (key, owned, max) => {
      const squares = [...document.querySelectorAll('.shop-pocket-grid[data-pocket="' + key + '"] .hud-grid-slot')];
      const button = document.querySelector('[data-action="buy-' + key + '"]');
      return {
        owned,
        max,
        lit: squares.filter((square) => !square.classList.contains('is-locked')).length,
        total: squares.length,
        label: button.textContent.trim(),
        disabled: button.disabled,
        refused: button.closest('.shop-button').classList.contains('refused'),
        labelGreyed: getComputedStyle(button.querySelector('.hud-team-button-label')).color.includes('0.45'),
        opacity: Number(getComputedStyle(button).opacity),
      };
    };
    const save = G.DB.save;
    return {
      coins: save.coins,
      berry: read('berry', G.Grounds.berrySlots(save), G.Grounds.BERRY_SLOTS_MAX),
      item: read('item', G.Items.runSlots(save), G.Items.RUN_SLOTS_MAX),
    };
  });
}

/** Opens Character Upgrades with one slot in each pocket and `coins`, the keys' cursor on Exit. */
async function openUpgrades(page, coins) {
  await page.evaluate(() => {
    G.DB.save.berrySlots = 1;
    G.DB.save.runSlots = 1;
  });
  await openShopTab(page, 'upgrades', coins);
  await useKeys(page);
}

/** How the Shop's buttons write each price, asked of the game (G.U.compact from the windows' threshold). */
const shortPrices = (page, prices) =>
  page.evaluate(
    (list) => Object.fromEntries(list.map((price) => [price, G.U.compact(price, G.MenuWindowKit.SHORT_PRICE_FROM)])),
    prices.filter(Boolean)
  );

/** Whether a label shows a price: its last word is that price as the Shop's buttons write it. */
const showsPrice = (label, shorts, price) => price > 0 && label.trim().split(' ').pop() === shorts[price];

module.exports = {
  SHOP,
  openShopTab,
  openShopFromMenu,
  setSave,
  clickToConfirm,
  clickAndConfirm,
  readShop,
  shopKey,
  useKeys,
  mouseOnto,
  cursorTo,
  controlsNotReached,
  cursorToFirstOwned,
  enterForRefusal,
  readTeamItems,
  openTeamItems,
  openRefusedCard,
  readPockets,
  openUpgrades,
  shortPrices,
  showsPrice,
};
