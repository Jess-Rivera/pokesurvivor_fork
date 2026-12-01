// Team menu, Pokedex tab: a selected species not caught keeps its silhouette (a canvas shape, no portrait image) and
// shows the selected look.
'use strict';
const { waitUntil } = require('../lib/setup.js');
const { setTeam, openTeamMenu } = require('../lib/team-menu.js');
const { expectState } = require('../lib/expect.js');

const UNCAUGHT_DEX = 150; // Mewtwo: not in the guest save's starting copies

module.exports = {
  async run(page) {
    await setTeam(page, [1, 4]);
    await page.evaluate((dex) => delete G.DB.save.owned[dex], UNCAUGHT_DEX);
    await openTeamMenu(page);
    await page.click('#scr-roster [data-tab="dex"] button');
    const cell = '#scr-roster .tm-cell[data-cursor-id="dex-' + UNCAUGHT_DEX + '"]';
    await page.$eval(cell, (element) => element.scrollIntoView({ block: 'center' }));
    await page.click(cell);
    await waitUntil(page, (selector) => !!document.querySelector(selector + ' .portrait-round.is-selected'), cell);
    const portrait = await page.$eval(cell + ' .portrait-round', (element) => ({
      image: !!element.querySelector('img'),
      shape: !!element.querySelector('canvas'),
      silhouette: element.classList.contains('is-silhouette'),
      selected: element.classList.contains('is-selected'),
    }));
    expectState(portrait, { image: false, shape: true, silhouette: true, selected: true }, 'the uncaught species');
  },
};
