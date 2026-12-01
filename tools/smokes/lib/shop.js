// tools/smokes/lib/shop.js: steps the Shop (G.GachaUI) tests share (#213).
'use strict';
const { waitUntil } = require('./setup.js');

/** Sets the save's PokeCoins, opens the Shop and switches to the given tab. */
async function openShopTab(page, tab, coins) {
  await page.evaluate((amount) => {
    G.DB.save.coins = amount;
    G.GachaUI.open();
  }, coins);
  await page.click('.shop-tab[data-tab="' + tab + '"]');
  await waitUntil(page, (name) => !!document.querySelector('.shop-tab.is-selected[data-tab="' + name + '"]'), tab);
}

/** Opens the shared confirm dialog by clicking a button, and returns its message. */
async function clickToConfirm(page, selector) {
  await page.click(selector);
  await page.waitForSelector('#scr-ask:not(.hidden)');
  return (await page.textContent('#ask-msg')).trim();
}

module.exports = { openShopTab, clickToConfirm };
