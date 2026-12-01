// The DPS number (#66): a 600 damage hit by Squirtle, through the real after-hit hook, reads 600 over the finished
// seconds (at most 5) once its second finishes; the sparkline's stretch is Water Base (#2980EF).
'use strict';
const { HUD_VIEWPORT, startDpsRun, readDpsPanel } = require('../../lib/hud.js');
const { pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

const HIT = 600,
  WINDOW_SECONDS = 5,
  WATER_BASE = '#2980ef';

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startDpsRun(page);
    const hitSecond = await page.evaluate((damage) => {
      G.Game.player.onDealt(damage);
      return G.DpsHistory.finishedSeconds(G.Game.player.team.dpsHistory);
    }, HIT);
    const shown = await pollUntil(
      page,
      () =>
        page.evaluate(() => ({
          number: document.querySelector('.hud-dps-number').textContent.trim(),
          finished: G.DpsHistory.finishedSeconds(G.Game.player.team.dpsHistory),
        })),
      (read) => read.finished > hitSecond && read.number !== '0',
      'the hit second to finish and show'
    );
    const finished = shown.finished;
    const wanted = String(Math.round(HIT / Math.min(WINDOW_SECONDS, finished)));
    const drawn = await pollUntil(
      page,
      () => readDpsPanel(page),
      (state) => state.colours.length > 0,
      'the sparkline'
    );
    const panel = { ...drawn, number: shown.number };
    expectState(
      { number: panel.number, water: panel.colours.includes(WATER_BASE) },
      { number: wanted, water: true },
      HIT + ' damage after ' + finished + ' s (colours ' + panel.colours.join(' ') + ')'
    );
  },
};
