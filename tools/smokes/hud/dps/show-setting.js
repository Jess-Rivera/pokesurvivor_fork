// Settings > Show DPS Panel (#66): on by default; off hides the panel while the DPS record keeps running; on brings it
// back.
'use strict';
const { HUD_VIEWPORT, startDpsRun, readDpsPanel, finishedDpsSeconds } = require('../../lib/hud.js');
const { pollUntil, waitUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startDpsRun(page);
    const onByDefault = await page.evaluate(() => G.Settings.get('showDpsPanel'));
    const secondsBefore = await page.evaluate(() => {
      G.Settings.set('showDpsPanel', false);
      return G.DpsHistory.finishedSeconds(G.Game.player.team.dpsHistory);
    });
    await waitUntil(page, () => !document.querySelector('.hud-dps'));
    await pollUntil(
      page,
      () => finishedDpsSeconds(page),
      (seconds) => seconds > secondsBefore,
      'the record to run on'
    );
    const hiddenStill = (await readDpsPanel(page)) === null;
    await page.evaluate(() => G.Settings.set('showDpsPanel', true));
    await waitUntil(page, () => !!document.querySelector('.hud-dps'));
    expectState({ onByDefault, hiddenStill }, { onByDefault: true, hiddenStill: true }, 'the Show DPS Panel setting');
  },
};
