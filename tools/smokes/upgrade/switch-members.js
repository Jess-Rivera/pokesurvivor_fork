// Upgrade popup (#97 C3, Jess 2026-11-26: switching wraps and is hidden with one member): with one caught team member
// there are no arrows; with two, the arrows show, the next arrow steps and wraps, Q and E step back and on, a number key
// shows that team slot, and an empty slot's number key refuses and keeps the popup on the member shown.
'use strict';
const { setUpBulbasaurTeam, openUpgradePopup } = require('../lib/upgrade.js');
const { openTeamMenu } = require('../lib/team-menu.js');
const { waitUntil, pollUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const arrowsShown = (page) => page.evaluate(() => !!document.querySelector('[data-action="upgrade-next"]'));
const shownName = (page) => page.evaluate(() => document.querySelector('.upg-name').textContent.trim());

module.exports = {
  async run(page) {
    await setUpBulbasaurTeam(page);
    await openUpgradePopup(page, 0);
    const arrowsWithOne = await arrowsShown(page);
    await page.keyboard.press('Escape');
    await waitUntil(page, () => !document.querySelector('.upg-popup'));
    await page.evaluate(() => {
      const save = G.DB.save;
      save.team[1] = {
        dex: 132,
        shiny: false,
        uid: G.Copies.longId(G.Copies.add(save, { dex: 132, from: 'debug' }).u),
      };
      G.DB.commit(true);
    });
    await openTeamMenu(page);
    await openUpgradePopup(page, 0);
    const names = [await shownName(page)];
    const step = async (act) => {
      const before = await shownName(page);
      await act();
      names.push(
        await pollUntil(
          page,
          () => shownName(page),
          (name) => name !== before,
          'the member to switch'
        )
      );
    };
    await step(() => page.click('[data-action="upgrade-next"]'));
    await step(() => page.click('[data-action="upgrade-next"]'));
    await step(() => page.keyboard.press('q'));
    await step(() => page.keyboard.press('e'));
    await step(() => page.keyboard.press('2'));
    await page.keyboard.press('3');
    await page.waitForTimeout(200); // an empty slot: nothing should switch
    expectState(
      { arrowsWithOne, arrowsWithTwo: await arrowsShown(page), names, afterEmptySlotKey: await shownName(page) },
      {
        arrowsWithOne: false,
        arrowsWithTwo: true,
        names: ['Bulbasaur', 'Ditto', 'Bulbasaur', 'Ditto', 'Bulbasaur', 'Ditto'],
        afterEmptySlotKey: 'Ditto',
      },
      'switching members'
    );
  },
};
