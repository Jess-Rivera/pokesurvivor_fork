// tools/smokes/lib/inventory.js: steps the Main Menu Inventory (#149d, #scr-inventory) tests share (#213). Relations
// only: what the save holds against what is drawn.
'use strict';
const { waitUntil, tapKey } = require('./setup.js');
const { NEWEST_TOAST_TEXT } = require('./toast.js');

/** Every team item unlocked, `runSlots` slots bought and the loadout set, then the Inventory opened over the Main
 *  Menu. Returns the team item ids: plain (no group) and stones. */
async function openInventory(page, runSlots, loadout) {
  const ids = await page.evaluate(
    ({ slots, items }) => {
      const save = G.DB.save;
      for (const item of G.Items.LIST) if (item.tier === 'run') G.Items.unlock(save, item.id);
      save.runSlots = slots;
      save.teamLoadout = items;
      G.MenuUI.open();
      G.InventoryUI.open();
      const teamItems = G.Items.LIST.filter((item) => item.tier === 'run');
      return {
        plain: teamItems.filter((item) => !item.group).map((item) => item.id),
        stones: teamItems.filter((item) => item.group === 'stone').map((item) => item.id),
      };
    },
    { slots: runSlots, items: loadout }
  );
  await waitUntil(page, () => G.UI.isOpen('scr-inventory'));
  return ids;
}

/** What the Inventory shows: its cards and slot panels, the keys' cursor, the swap line and toast, and the save. */
function readInventory(page) {
  return page.evaluate((newestText) => {
    const corner = document.querySelector('#scr-inventory .hud-cursor'),
      cornerHost = corner && corner.closest('[data-cursor-id]'),
      swapLine = document.querySelector('#scr-inventory .inv-swap-line'),
      toast = document.querySelector(newestText);
    return {
      inventory: G.UI.isOpen('scr-inventory'),
      shop: G.UI.isOpen('scr-gacha'),
      menu: G.UI.isOpen('scr-menu'),
      loadout: G.DB.save.teamLoadout.slice(),
      runSlots: G.Items.runSlots(G.DB.save),
      cards: [...document.querySelectorAll('#scr-inventory .shop-card')].map((card) => ({
        id: card.dataset.item,
        name: card.querySelector('.shop-card-name').textContent.trim(),
        label: card.querySelector('.hud-team-button').textContent.trim(),
        disabled: card.querySelector('.hud-team-button').disabled,
      })),
      slots: [...document.querySelectorAll('#scr-inventory .inv-slots .hud-run-item')].map((slot) => ({
        dimmed: slot.classList.contains('is-dimmed'),
        name: (slot.querySelector('.hud-run-name') || { textContent: '' }).textContent.trim(),
      })),
      cursorOn: (cornerHost && cornerHost.dataset.cursorId) || '',
      swapLine: swapLine ? swapLine.textContent.trim() : '',
      toast: toast ? toast.textContent : '',
      unlocked: G.Items.LIST.filter((item) => item.tier === 'run' && G.Items.unlocked(G.DB.save, item.id)).length,
      slotCap: G.Items.RUN_SLOTS_MAX,
    };
  }, NEWEST_TOAST_TEXT);
}

/** A card's button, by its item id. */
const cardButton = (id) => '#scr-inventory [data-cursor-id="item-' + id + '"]';

/** Puts the keys' cursor on a card's button (the mouse over it makes it the keys' starting point), then a key. */
async function keyOnCard(page, id, key) {
  await page.hover(cardButton(id));
  await tapKey(page, key);
}

module.exports = { openInventory, readInventory, cardButton, keyOnCard };
