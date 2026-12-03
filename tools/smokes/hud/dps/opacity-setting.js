// Settings > DPS Panel Opacity (Jess, 2026-11-10): the whole panel is at 60% by default, a set value applies at once,
// and it is never below 20%.
'use strict';
const { HUD_VIEWPORT, startDpsRun } = require('../../lib/hud.js');
const { pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

const readOpacity = (page) =>
  page.evaluate(() => Math.round(+getComputedStyle(document.querySelector('.hud-dps')).opacity * 1000) / 1000);

/** Sets the opacity setting and returns the panel's opacity once it changes from what it was. */
async function setOpacity(page, value) {
  const before = await readOpacity(page);
  await page.evaluate((opacity) => G.Settings.set('dpsPanelOpacity', opacity), value);
  return pollUntil(
    page,
    () => readOpacity(page),
    (opacity) => opacity !== before,
    'the opacity to change'
  );
}

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startDpsRun(page);
    const byDefault = await readOpacity(page);
    const set = await setOpacity(page, 0.9);
    const tooLow = await setOpacity(page, 0.05);
    expectState([byDefault, set, tooLow], [0.6, 0.9, 0.2], 'opacity by default, set to 0.9, set to 0.05');
  },
};
