// tools/smokes/lib/setup.js: setup steps more than one smoke test uses (#213). A step joins this file once a second
// test needs it. Every step waits on a game state, never on a fixed sleep.
'use strict';

const SETUP = Object.freeze({
  testPokemonDex: 7, // Squirtle: a plain one-Pokemon team
  frameCountForClock: 10, // frames to watch when asking whether the run clock moves
  waitLimitMs: 5000,
});

/** Starts a run with a one-Pokemon team, no wild spawns, and a player that cannot faint. */
async function startTestRun(page) {
  await page.evaluate((dex) => {
    const save = G.DB.save;
    save.team = [{ dex, shiny: false }, null, null, null, null, null];
    save.partner = dex;
    save.partnerShiny = false;
    G.Game.startRun();
  }, SETUP.testPokemonDex);
  await page.waitForFunction(() => G.Game.player && G.Game.state === 'playing', null, { timeout: SETUP.waitLimitMs });
  await page.evaluate(() => {
    G.Spawner.update = () => {}; // this page only: no wild spawns
    G.EnemyMgr.clear();
    setInterval(() => {
      const player = G.Game.player;
      if (player && !player.dead) player.hp = player.maxHp; // nothing ends the run mid-test
    }, 50);
  });
}

/** Waits until a function evaluated in the page returns true. */
function waitUntil(page, condition, argument) {
  return page.waitForFunction(condition, argument, { timeout: SETUP.waitLimitMs });
}

/** Whether the run clock (G.Log.t) moves over the next few frames. */
function runClockMoves(page) {
  return page.evaluate(async (frameCount) => {
    const before = G.Log.t;
    for (let frame = 0; frame < frameCount; frame++) await new Promise((resolve) => requestAnimationFrame(resolve));
    return G.Log.t > before;
  }, SETUP.frameCountForClock);
}

/** What the pause state looks like: the game state, the pause menu, and whether any .scr screen is showing. */
function readPauseView(page) {
  return page.evaluate(() => ({
    state: G.Game.state,
    pauseMenuOpen: G.PauseMenu.isOpen(),
    anyScreenShowing: [...document.querySelectorAll('.scr')].some((screen) => !screen.classList.contains('hidden')),
  }));
}

module.exports = { startTestRun, waitUntil, runClockMoves, readPauseView };
