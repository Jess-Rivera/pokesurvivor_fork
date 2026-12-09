// Escape in a run opens the pause menu with the run clock stopped; Escape again closes it and the clock runs (#88).
'use strict';
const { startTestRun, waitUntil, runClockMoves, readPauseView } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await startTestRun(page);

    await page.keyboard.press('Escape');
    await waitUntil(page, () => G.PauseMenu.isFullyOpen());
    expectState(
      { ...(await readPauseView(page)), clockMoves: await runClockMoves(page) },
      { state: 'paused', pauseMenuOpen: true, anyScreenShowing: false, clockMoves: false },
      'after Escape'
    );

    await page.keyboard.press('Escape');
    await waitUntil(page, () => !G.PauseMenu.isOpen());
    expectState(
      { ...(await readPauseView(page)), clockMoves: await runClockMoves(page) },
      { state: 'playing', pauseMenuOpen: false, anyScreenShowing: false, clockMoves: true },
      'after Escape again'
    );
  },
};
