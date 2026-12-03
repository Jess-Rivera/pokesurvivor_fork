// A fatigue item dragged on a tired Pokemon (#139 8c part 2, F7): Moomoo Milk dragged from the Items Bag onto Kadabra
// at 50% fatigue brings it to 40% and spends one of the two.
'use strict';
const { openItemsBag } = require('../lib/evolve.js');
const { setTeam, openTeamMenu } = require('../lib/team-menu.js');
const { pollUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const [kadabra] = await setTeam(page, [{ dex: 64, fatigue: 0.5 }]);
    await page.evaluate(() => (G.DB.save.fatigueItems = { moomoomilk: 2 }));
    await openTeamMenu(page);
    await openItemsBag(page);
    const from = await page.locator('[data-cursor-id="bagitem-moomoomilk"]').boundingBox(),
      to = await page.locator('.tm-slot[data-cursor-id="slot-0"]').boundingBox();
    await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
    await page.mouse.down();
    await page.mouse.move(from.x + from.width / 2 + 20, from.y + from.height / 2, { steps: 4 });
    await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 8 });
    await page.mouse.up();
    const readMilk = () =>
      page.evaluate(
        (uid) => ({
          fatigue: Math.round(G.Copies.get(G.DB.save, uid).fatigue * 1000) / 1000,
          left: G.DB.save.fatigueItems.moomoomilk,
        }),
        kadabra
      );
    const after = await pollUntil(page, readMilk, (state) => state.left !== 2, 'the Moomoo Milk to be used');
    expectState(after, { fatigue: 0.4, left: 1 }, 'Kadabra after the Moomoo Milk');
  },
};
