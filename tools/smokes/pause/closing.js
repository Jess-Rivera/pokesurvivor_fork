// Escape on the open menu closes it (#88): the game stays paused and the run clock stopped through the closing
// (G.PauseMenu.CLOSE_MS, plus up to six of this machine's frames); once the menu is gone play resumes, the run HUD is
// back and visible, and the world draws and the HUD reads again. Serial: it times the closing.
'use strict';
const { waitUntil, tapKey } = require('../lib/setup.js');
const { MENU, openMenuRun, readMenu, countRedraws, readRedrawsAfter, finishedOnTime } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');

const WATCH_FRAMES = 15;

module.exports = {
  serial: true,
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    // the page records the press and the frame the menu is gone; every frame the menu is up after the press, whether
    // the game is still paused and the run clock still where it was at the press
    await page.evaluate(() => {
      window.__closing = {
        pressedAt: null,
        clockAtPress: null,
        goneAt: null,
        pausedThrough: true,
        clockStill: true,
        frames: [],
      };
      const record = () => Object.assign(window.__closing, { pressedAt: performance.now(), clockAtPress: G.Log.t });
      addEventListener('keydown', record, { once: true });
      const watch = (frameTime) => {
        const closing = window.__closing;
        closing.frames.push(frameTime);
        if (!G.PauseMenu.isOpen()) {
          closing.goneAt = performance.now();
          return;
        }
        if (closing.pressedAt !== null) {
          if (G.Game.state !== 'paused') closing.pausedThrough = false;
          if (G.Log.t !== closing.clockAtPress) closing.clockStill = false;
        }
        requestAnimationFrame(watch);
      };
      requestAnimationFrame(watch);
    });
    await tapKey(page, 'Escape');
    const startedClosing = (await readMenu(page)).closing;
    await waitUntil(page, () => window.__closing.goneAt !== null);
    const closing = await page.evaluate(() => ({
      ...window.__closing,
      closeMs: G.PauseMenu.CLOSE_MS.reduce((sum, step) => sum + step, 0),
    }));
    const tookMs = closing.goneAt - closing.pressedAt;
    const timing = finishedOnTime(tookMs, closing.closeMs, closing.frames);
    await waitUntil(page, () => +getComputedStyle(document.querySelector('.hud-overlay')).opacity === 1);
    await countRedraws(page);
    const redraws = await readRedrawsAfter(page, WATCH_FRAMES);
    const menu = await readMenu(page);
    expectState(
      {
        startedClosing,
        pausedThrough: closing.pausedThrough,
        clockStoppedThrough: closing.clockStill,
        onTime: timing.onTime,
        state: menu.state,
        hudVisibility: menu.hudVisibility,
        worldDraws: redraws.world > 0,
        hudReads: redraws.hud > 0,
      },
      {
        startedClosing: true,
        pausedThrough: true,
        clockStoppedThrough: true,
        onTime: true,
        state: 'playing',
        hudVisibility: 'visible',
        worldDraws: true,
        hudReads: true,
      },
      'the closing (' + Math.round(tookMs) + ' of ' + closing.closeMs + ' ms, frames ' + timing.frameMs.toFixed(1) + ')'
    );
  },
};
