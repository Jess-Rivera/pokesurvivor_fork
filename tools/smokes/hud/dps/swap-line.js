// The DPS panel across a swap (#66): after a Squirtle hit, a swap to Charmander and a Charmander hit, the header names
// Charmander, the sparkline is one continuous line in Water Base then Fire Base, and a swap tick marks the change.
'use strict';
const { HUD_VIEWPORT, startDpsRun, readDpsPanel, finishedDpsSeconds } = require('../../lib/hud.js');
const { pollUntil, waitUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

const WATER_BASE = '#2980ef',
  FIRE_BASE = '#e62829';

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startDpsRun(page);
    const firstSecond = await page.evaluate(() => {
      G.Game.player.onDealt(600);
      return G.DpsHistory.finishedSeconds(G.Game.player.team.dpsHistory);
    });
    await pollUntil(
      page,
      () => finishedDpsSeconds(page),
      (seconds) => seconds > firstSecond,
      'the first hit second'
    );
    await page.evaluate(() => G.Game.swap(1));
    await waitUntil(page, () => G.Game.player.mon.name === 'Charmander');
    const swapSecond = await page.evaluate(() => {
      G.Game.player.invuln = 1e9;
      G.Game.player.onDealt(900);
      return G.DpsHistory.finishedSeconds(G.Game.player.team.dpsHistory);
    });
    await pollUntil(
      page,
      () => finishedDpsSeconds(page),
      (seconds) => seconds > swapSecond,
      'the second hit second'
    );
    const panel = await pollUntil(
      page,
      () => readDpsPanel(page),
      (state) => state.colours.includes(FIRE_BASE),
      'the Fire stretch'
    );
    expectState(
      { name: panel.name, water: panel.colours.includes(WATER_BASE), tick: panel.tickColumns >= 1 },
      { name: 'Charmander', water: true, tick: true },
      'after the swap (' + panel.tickColumns + ' tick columns)'
    );
  },
};
