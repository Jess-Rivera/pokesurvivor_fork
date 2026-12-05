// A team of one (#63, #218): no roster circles; the berry pocket (3 slots bought) still shows in the bottom right; the
// DPS panel at Next to Roster, and at Below Roster, takes the roster's corner (G.HudRosterPanel.layout).
'use strict';
const { HUD_VIEWPORT, readRoster } = require('../../lib/hud.js');
const { startTestRun, waitUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

const readCorner = (page) =>
  page.evaluate(() => {
    const box = document.querySelector('.hud-dps').getBoundingClientRect(),
      roster = G.HudRosterPanel.layout();
    return { panel: [Math.round(box.left), Math.round(box.top)], corner: [roster.left, roster.top] };
  });

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await page.evaluate(() => (G.DB.save.berrySlots = 3));
    await startTestRun(page);
    await waitUntil(
      page,
      () =>
        document.querySelectorAll('.hud-pocket.is-berries .hud-pocket-well').length > 0 &&
        !!document.querySelector('.hud-dps')
    );
    const state = await readRoster(page);
    const pockets = await page.evaluate(() => G.HudBagsPanel.POCKETS);
    const nextTo = await readCorner(page);
    // the same corner, so nothing moves: give the HUD two frames to read the new setting
    await page.evaluate(() => {
      G.Settings.set('dpsPanelPosition', 'BelowRoster');
      return new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)));
    });
    const below = await readCorner(page);
    expectState(
      {
        circles: state.circles.length,
        berries: state.berries && [state.berries.wells, HUD_VIEWPORT.width - state.berries.right],
        nextToRoster: nextTo.panel,
        belowRoster: below.panel,
      },
      {
        circles: 0,
        berries: [3, pockets.right],
        nextToRoster: nextTo.corner,
        belowRoster: below.corner,
      },
      'a team of one'
    );
  },
};
