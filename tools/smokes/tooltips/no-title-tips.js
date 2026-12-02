// Tooltips (#102): no local screen keeps a browser title= tip (the online screens are #210): the Main Menu, Team,
// Pokedex, Missions, Shop and Inventory, each opened in turn.
'use strict';
const { waitFrames } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');
const { setTeam } = require('../lib/team-menu.js');

const SCREENS = [
  ['#scr-menu', 'G.MenuUI.open()'],
  ['#scr-roster', 'G.MenuTeam.open()'],
  ['#scr-dex', 'G.MenuPokedex.browse()'],
  ['#scr-goals', "G.GoalsUI.open('missions')"],
  ['#scr-gacha', 'G.GachaUI.open()'],
  ['#scr-inventory', 'G.InventoryUI.open()'],
];
const DRAW_FRAMES = 10;

module.exports = {
  async run(page) {
    await setTeam(page, [7]); // a save past onboarding: the team screens read the partner
    const titled = [];
    for (const [screen, open] of SCREENS) {
      await page.evaluate(open);
      await waitFrames(page, DRAW_FRAMES);
      titled.push(
        ...(await page.evaluate(
          (selector) =>
            [...document.querySelectorAll(selector + ' [title]')].map((element) => selector + ' ' + element.title),
          screen
        ))
      );
      await page.evaluate(() =>
        ['scr-roster', 'scr-dex', 'scr-goals', 'scr-gacha', 'scr-inventory'].forEach((id) => G.UI.hide(id))
      );
    }
    expectState(titled, [], 'elements with a title= tip');
  },
};
