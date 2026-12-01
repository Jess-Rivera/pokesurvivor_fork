// The Shake Off bar (Jess, 2026-11-11): white and full when paralysis lands, it drains with the status over a second,
// and four Shake Off taps drop it further.
'use strict';
const { HUD_VIEWPORT, startPanelRun } = require('../../lib/hud.js');
const { waitUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

const DRAIN_WAIT_MS = 1000,
  CLEAR_DROP = 0.1; // of the bar: well past rounding

function readPromptBar(page) {
  return page.evaluate(() => {
    const bar = document.querySelector('.hud-prompt-timer');
    const match = /scaleX\(([\d.]+)\)/.exec(bar.style.transform);
    return { fraction: match ? +match[1] : null, colour: getComputedStyle(bar).backgroundColor };
  });
}

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startPanelRun(page);
    await page.evaluate(() => (G.Game.player.stMajor = { k: 'paralysis', t: 6 }));
    await waitUntil(page, () => !!document.querySelector('.hud-prompt-timer'));
    const landed = await readPromptBar(page);
    await page.waitForTimeout(DRAIN_WAIT_MS);
    const drained = await readPromptBar(page);
    await page.evaluate(() => {
      const player = G.Game.player;
      for (let tap = 0; tap < 4; tap++) {
        player.shakeCd = 0;
        G.Status.shake(player);
      }
    });
    await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const shaken = await readPromptBar(page);
    expectState(
      {
        white: landed.colour,
        fullOnLanding: landed.fraction > 0.9,
        drains: drained.fraction < landed.fraction - CLEAR_DROP,
        tapsDrop: shaken.fraction < drained.fraction - CLEAR_DROP,
      },
      { white: 'rgb(255, 255, 255)', fullOnLanding: true, drains: true, tapsDrop: true },
      'the Shake Off bar (' + [landed, drained, shaken].map((bar) => bar.fraction).join(' then ') + ')'
    );
  },
};
