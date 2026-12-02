// Catch screen (#128 S6): a thrown ball only ever shows frames its sprite strip has. Every frame the flying ball
// shows over a miss and a catch is read off its drawn strip position (the first animation frame once picked spin
// frame -1).
'use strict';
const { openBulbasaurCatch, forceRandom, restoreRandom } = require('../lib/catch.js');
const { tapKey, waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const SURE_MISS = 0.9999;
const SURE_CATCH = 0;

module.exports = {
  async run(page) {
    await openBulbasaurCatch(page);
    await page.evaluate(() => {
      window.flightFrames = [];
      const record = () => {
        const ball = document.querySelector('#scr-catch .catch-flight');
        if (!ball || !ball.offsetWidth) return;
        const frame = -parseFloat(getComputedStyle(ball).backgroundPositionX) / ball.offsetWidth;
        if (window.flightFrames[window.flightFrames.length - 1] !== frame) window.flightFrames.push(frame);
      };
      new MutationObserver(record).observe(document.getElementById('scr-catch'), {
        subtree: true,
        childList: true,
        attributes: true,
        attributeFilter: ['style'],
      });
    });
    for (const roll of [SURE_MISS, SURE_CATCH]) {
      await forceRandom(page, roll);
      await tapKey(page, 'Enter');
      await restoreRandom(page);
      await waitUntil(page, () => !G.CatchUI.busy || !G.UI.isOpen('scr-catch'));
    }
    const seen = await page.evaluate(() => ({ frames: window.flightFrames, count: G.BALL_SPRITES.frames }));
    expectState(
      {
        changed: seen.frames.length > 1,
        outside: seen.frames.filter((frame) => !Number.isInteger(frame) || frame < 0 || frame >= seen.count),
      },
      { changed: true, outside: [] },
      'the flying ball frames (' + seen.frames.length + ' changes)'
    );
  },
};
