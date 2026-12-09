// Fully open, the pause menu holds the world still (F2, 2026-11-12): no world frame drawn and no HUD read, the run HUD
// hidden (not only see-through) while the menu's grids keep the HUD's shared patterns; a resize or a setting changed
// while open redraws the world (the HUD stays unread), then it is held still again.
'use strict';
const { MENU, openMenuRun, readMenu, countRedraws, readRedrawsAfter } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');

const WATCH_FRAMES = 15;
const RESIZED = { width: 1600, height: 900 };

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    await countRedraws(page);
    const heldStill = await readRedrawsAfter(page, WATCH_FRAMES);
    const view = await page.evaluate(() => {
      const square = document.querySelector('#hud-slot-grid rect');
      return {
        hud: getComputedStyle(document.querySelector('.hud-overlay')).visibility,
        patterns: square ? getComputedStyle(square).visibility : 'missing',
      };
    });
    expectState(
      { redraws: heldStill, ...view },
      { redraws: { world: 0, hud: 0 }, hud: 'hidden', patterns: 'visible' },
      'fully open'
    );

    await countRedraws(page);
    await page.setViewportSize(RESIZED);
    const afterResize = await readRedrawsAfter(page, WATCH_FRAMES);
    expectState(
      { worldDrawn: afterResize.world >= 1, hudRead: afterResize.hud },
      { worldDrawn: true, hudRead: 0 },
      'a resize while open'
    );
    await countRedraws(page);
    expectState(await readRedrawsAfter(page, WATCH_FRAMES), { world: 0, hud: 0 }, 'after the resize');

    await countRedraws(page);
    await page.evaluate(() => {
      const vignette = G.Settings.get('vignette');
      G.Settings.set('vignette', !vignette);
      G.Settings.set('vignette', vignette); // back as it was
    });
    const afterSetting = await readRedrawsAfter(page, WATCH_FRAMES);
    expectState(
      { worldDrawn: afterSetting.world >= 1, stillOpen: (await readMenu(page)).fullyOpen },
      { worldDrawn: true, stillOpen: true },
      'a setting changed while open'
    );
  },
};
