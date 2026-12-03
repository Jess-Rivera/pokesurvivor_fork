// The ?dev quiet pause (#54, G.Debug.quietPause): with it on, Escape pauses and resumes with no screen at all and the
// run clock stopped while paused; turned off again, Escape opens the pause menu as usual.
'use strict';
const { startTestRun, waitUntil, runClockMoves, readPauseView } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const QUIET_PAUSED = { state: 'paused', pauseMenuOpen: false, anyScreenShowing: false, clockMoves: false };
const PLAYING = { state: 'playing', pauseMenuOpen: false, anyScreenShowing: false, clockMoves: true };

module.exports = {
  async run(page) {
    await startTestRun(page);
    const readView = async () => ({ ...(await readPauseView(page)), clockMoves: await runClockMoves(page) });

    expectState(await page.evaluate(() => G.Debug.quietPause()), true, 'quietPause() with no argument turns it on');
    await page.keyboard.press('Escape');
    await waitUntil(page, () => G.Game.state === 'paused');
    expectState(await readView(), QUIET_PAUSED, 'quiet pause on, after Escape');
    await page.keyboard.press('Escape');
    await waitUntil(page, () => G.Game.state === 'playing');
    expectState(await readView(), PLAYING, 'quiet pause on, after Escape again');

    expectState(await page.evaluate(() => G.Debug.quietPause(false)), false, 'quietPause(false) turns it off');
    await page.keyboard.press('Escape');
    await waitUntil(page, () => G.PauseMenu.isFullyOpen());
    expectState((await readPauseView(page)).pauseMenuOpen, true, 'quiet pause off, Escape opens the pause menu');
  },
};
