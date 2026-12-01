// Bags (#139 8c parts 2 and 3, F7, F9): the button reads "Bags" and opens a list with the EXP Bag and the Items Bag;
// the Items Bag lists what was bought, fatigue items first and then the Shop order, each row with its count.
'use strict';
const { openItemsBag } = require('../lib/evolve.js');
const { setTeam, openTeamMenu } = require('../lib/team-menu.js');
const { waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await setTeam(page, [1]);
    await page.evaluate(() => {
      const save = G.DB.save;
      save.fatigueItems = { moomoomilk: 2 };
      save.evoItems = { metalcoat: 1, pokemonboxlink: 1, chippedpot: 1, crackedpot: 1, lovesweet: 1 };
    });
    await openTeamMenu(page);
    expectState(
      await page.$eval('[data-cursor-id="bag"]', (button) => button.textContent.trim()),
      'Bags',
      'the bag button label'
    );
    await page.click('[data-cursor-id="bag"]');
    await waitUntil(page, () => !!document.querySelector('[data-cursor-id="bag-items"]'));
    expectState(
      await page.$$eval('[data-cursor-id^="bag-"]', (rows) => rows.map((row) => row.dataset.cursorId)),
      ['bag-exp', 'bag-items'],
      'the bag list'
    );
    await page.keyboard.press('Escape');
    await openItemsBag(page);
    const rows = await page.$$eval('[data-cursor-id^="bagitem-"]', (list) =>
      list.map((row) => [
        row.dataset.cursorId.slice('bagitem-'.length),
        +(row.querySelector('.tm-candy-count') || {}).textContent,
      ])
    );
    expectState(
      rows,
      [
        ['moomoomilk', 2],
        ['pokemonboxlink', 1],
        ['metalcoat', 1],
        ['lovesweet', 1],
        ['chippedpot', 1],
        ['crackedpot', 1],
      ],
      'the Items Bag rows and counts'
    );
  },
};
