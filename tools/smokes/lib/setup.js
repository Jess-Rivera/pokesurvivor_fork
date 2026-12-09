// tools/smokes/lib/setup.js: setup steps more than one smoke test uses (#213). A step joins this file once a second
// test needs it. Every step waits on a game state, never on a fixed sleep.
'use strict';

const SETUP = Object.freeze({
  testPokemonDex: 7, // Squirtle: a plain one-Pokemon team
  frameCountForClock: 10, // frames to watch when asking whether the run clock moves
  waitLimitMs: 5000,
  pollMs: 16, // about one frame
  keyHoldFrames: 2,
});

/** Starts a run with no wild spawns. Options: team (dex numbers, slot 1 first, null for an empty slot; default one
 *  Squirtle; null keeps the team the save already holds) and keepAlive (default true: the player on the field cannot
 *  faint; false for tests that faint it). */
async function startTestRun(page, { team = [SETUP.testPokemonDex], keepAlive = true } = {}) {
  await page.evaluate((dexList) => {
    const save = G.DB.save;
    if (dexList) {
      const slots = dexList.map((dex) => (dex == null ? null : { dex, shiny: false }));
      save.team = [...slots, ...Array(6 - slots.length).fill(null)];
      save.partner = dexList[0]; // slot 1 mirrors the partner (db.js normalizeTeam)
      save.partnerShiny = false;
    }
    G.Game.startRun();
  }, team);
  await page.waitForFunction(() => G.Game.player && G.Game.state === 'playing', null, { timeout: SETUP.waitLimitMs });
  await page.evaluate((keepPlayerAlive) => {
    G.Spawner.update = () => {}; // this page only: no wild spawns
    G.EnemyMgr.clear();
    if (!keepPlayerAlive) return;
    setInterval(() => {
      const player = G.Game.player;
      if (player && !player.dead) player.hp = player.maxHp; // nothing ends the run mid-test
    }, 50);
  }, keepAlive);
}

/** Waits until a function evaluated in the page returns true; on timeout the reason quotes the condition. */
function waitUntil(page, condition, argument, limitMs = SETUP.waitLimitMs) {
  return page.waitForFunction(condition, argument, { timeout: limitMs }).catch(() => {
    throw new Error('waited ' + limitMs / 1000 + ' s for: ' + condition.toString().replace(/\s+/g, ' '));
  });
}

/** Reads a value from Node about once a frame until isDone(value) holds; returns that value. On timeout the reason
 *  names what was awaited and the last value read. For values that need several page reads or Node-side logic. */
async function pollUntil(page, read, isDone, what, limitMs = SETUP.waitLimitMs) {
  const giveUpAt = Date.now() + limitMs;
  let value = await read();
  while (!isDone(value)) {
    if (Date.now() > giveUpAt)
      throw new Error('waited ' + limitMs / 1000 + ' s for ' + what + ', last read ' + JSON.stringify(value));
    await page.waitForTimeout(SETUP.pollMs);
    value = await read();
  }
  return value;
}

/** Waits `frameCount` browser frames. */
const waitFrames = (page, frameCount) =>
  page.evaluate(async (frames) => {
    for (let frame = 0; frame < frames; frame++) await new Promise((resolve) => requestAnimationFrame(resolve));
  }, frameCount);

/** Presses a key the way a player does: held over two frames, so a menu that reads G.Input.tap once per frame sees
 *  it (Playwright's own press can fall between frames), then one frame for the press to act. */
async function tapKey(page, key) {
  await page.keyboard.down(key);
  await waitFrames(page, SETUP.keyHoldFrames);
  await page.keyboard.up(key);
  await waitFrames(page, 1);
}

/** Page-side condition: the pause menu is fully open and every CRT panel ([data-crt]) has finished its entry (under
 *  load an animation can end a few frames after the entry's timer, and a slot aimed at mid-entry is missed). Only the
 *  CRT counts: the shimmer of the selected portrait never stops (#233). */
const isPauseMenuSettled = () =>
  G.PauseMenu.isFullyOpen() &&
  [...document.querySelectorAll('.pause-menu [data-crt]')].every((panel) =>
    panel.getAnimations().every((animation) => animation.playState === 'finished')
  );

/** Escape opens the pause menu; resolves once its opening has finished and its panels have settled. */
async function openPauseMenu(page) {
  await tapKey(page, 'Escape');
  await waitUntil(page, isPauseMenuSettled);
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

module.exports = {
  startTestRun,
  waitUntil,
  pollUntil,
  waitFrames,
  tapKey,
  isPauseMenuSettled,
  openPauseMenu,
  runClockMoves,
  readPauseView,
};
