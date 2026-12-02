// Escape opens the Poke Ball pause menu in its two steps (#88, PAUSE-MENU section 1): step 1 (the dim and the closed
// ball, with the white centre button on the top cap) first, then step 2, fully open after OPEN_MS (0.23 s) with the
// ball, the three buttons, all four panels, and the run HUD faded out. Serial: it times the opening.
'use strict';
const { waitUntil, isPauseMenuSettled } = require('../lib/setup.js');
const { MENU, startMenuRun, readMenu, finishedOnTime } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  serial: true,
  viewport: MENU.viewport,
  async run(page) {
    await startMenuRun(page);
    // step 1 lasts only 55 ms: the page records the steps on the first frame the menu is open, and the times
    await page.evaluate(() => {
      window.__opening = { firstSteps: null, centreButton: null, pressedAt: null, fullyOpenAt: null, frames: [] };
      addEventListener('keydown', () => (window.__opening.pressedAt = performance.now()), { once: true });
      const layer = document.querySelector('.pause-menu');
      const watch = (frameTime) => {
        const opening = window.__opening;
        opening.frames.push(frameTime);
        if (G.PauseMenu.isOpen() && !opening.firstSteps) {
          opening.firstSteps = [1, 2].filter((step) => layer.classList.contains('pm-step' + step));
          opening.centreButton = !!document.querySelector('.pm-cap-top .pm-cap-button');
        }
        if (G.PauseMenu.isFullyOpen()) opening.fullyOpenAt = performance.now();
        else requestAnimationFrame(watch);
      };
      requestAnimationFrame(watch);
    });
    await page.keyboard.press('Escape');
    await waitUntil(page, () => window.__opening.fullyOpenAt !== null);
    const opening = await page.evaluate(() => ({
      ...window.__opening,
      openMs: G.PauseMenu.OPEN_MS.reduce((sum, step) => sum + step, 0),
    }));
    const tookMs = opening.fullyOpenAt - opening.pressedAt;
    const timing = finishedOnTime(tookMs, opening.openMs, opening.frames);
    await waitUntil(page, isPauseMenuSettled); // the slide-in transitions can end a frame or two after the step timer
    const menu = await readMenu(page);
    expectState(
      {
        firstSteps: opening.firstSteps,
        centreButton: opening.centreButton,
        onTime: timing.onTime,
        state: menu.state,
        oldPauseScreen: menu.oldPauseScreen,
        steps: menu.steps,
        ballShown: menu.ballShown,
        buttons: menu.buttons,
        buttonsShown: menu.buttonsShown,
        panels: [...menu.panels].sort(),
        hudOpacity: menu.hudOpacity,
      },
      {
        firstSteps: [1],
        centreButton: true,
        onTime: true,
        state: 'paused',
        oldPauseScreen: false,
        steps: [1, 2],
        ballShown: true,
        buttons: ['Resume', 'End Run', 'Settings'],
        buttonsShown: true,
        panels: ['detail', 'inventory', 'runInfo', 'team'],
        hudOpacity: 0,
      },
      'the opening (' + Math.round(tookMs) + ' of ' + opening.openMs + ' ms, frames ' + timing.frameMs.toFixed(1) + ')'
    );
  },
};
