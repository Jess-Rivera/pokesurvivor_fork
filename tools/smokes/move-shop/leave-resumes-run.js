// Move Trainer (#228 Part 6): Leave closes the shop and the run plays on. Two cases in place for the key that closes
// it: Esc (step 2 back to step 1, then the close) opens no pause menu, and Space on Leave starts no dodge.
'use strict';
const { openMoveShop, leaveShop } = require('../lib/move-shop.js');
const { waitUntil, waitFrames, tapKey } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const FRAMES_AFTER_CLOSE = 10;

/** Over the frames after the close: whether the run plays, the pause menu stayed shut, and no dodge started. */
async function readAfterClose(page) {
  await waitUntil(page, () => !G.UI.isOpen('scr-shop'));
  return page.evaluate(async (frames) => {
    let dodged = false,
      paused = false;
    for (let frame = 0; frame < frames; frame++) {
      await new Promise((resolve) => requestAnimationFrame(resolve));
      dodged = dodged || G.Game.player.dodgeT > 0;
      paused = paused || G.UI.isOpen('scr-pause') || G.Game.state === 'paused';
    }
    return { playing: G.Game.state === 'playing', paused, dodged };
  }, FRAMES_AFTER_CLOSE);
}

const CLEAN_CLOSE = { playing: true, paused: false, dodged: false };

module.exports = {
  async run(page) {
    await openMoveShop(page, 'trainer');
    await leaveShop(page);

    await page.evaluate(() => G.Debug.trainer() && G.ShopUI.pickMember(0));
    await waitUntil(page, () => G.UI.isOpen('scr-shop'));
    await tapKey(page, 'Escape'); // step 2 back to step 1
    expectState(await page.evaluate(() => G.UI.isOpen('scr-shop')), true, 'the shop after one Esc in step 2');
    await tapKey(page, 'Escape');
    expectState(await readAfterClose(page), CLEAN_CLOSE, 'the run after Esc closed the shop');

    await waitFrames(page, FRAMES_AFTER_CLOSE);
    await page.evaluate(() => G.Debug.trainer());
    await waitUntil(page, () => G.UI.isOpen('scr-shop'));
    await page.hover('#scr-shop [data-cursor-id="leave"]');
    await tapKey(page, 'Space');
    expectState(await readAfterClose(page), CLEAN_CLOSE, 'the run after Space on Leave');
  },
};
