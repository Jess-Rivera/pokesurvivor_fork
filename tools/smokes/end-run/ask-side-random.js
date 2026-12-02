// The side End Run's question comes in by is picked at random (#88; presentation only, Math.random, not the run's
// seeded random): a low roll and a high roll give opposite sides.
'use strict';
const { tapKey, waitUntil } = require('../lib/setup.js');
const { MENU, openMenuRun, waitButtonsSettled } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');

const ROLLS = [0.25, 0.75];

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    const sides = [];
    for (const roll of ROLLS) {
      await page.evaluate((value) => {
        window.__realRandom = Math.random;
        Math.random = () => value;
      }, roll);
      await page.click('.pm-button[data-action="endRun"]');
      await waitUntil(page, () => G.PauseMenu.isAsking());
      sides.push(await page.evaluate(() => G.PauseMenu.askedSide()));
      await page.evaluate(() => (Math.random = window.__realRandom));
      await tapKey(page, 'Escape');
      await waitUntil(page, () => !G.PauseMenu.isAsking());
      await waitButtonsSettled(page);
    }
    expectState({ opposite: sides[0] === -sides[1] }, { opposite: true }, 'the sides for two rolls (' + sides + ')');
  },
};
