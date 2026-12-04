// A refusal by keys sits by its button (#209 Part I, done-when: "an Unable to Afford click places its toast against
// the card clicked"): Enter on an unaffordable Team Items card shows "Unable to Afford" as an anchored toast by that
// card's Buy; a click on the toast stops there (it never reaches the screen under it); the toast is gone once the
// anchored time has passed (decision 2026-12-04-209-anchored-refusals-keep-caller-time). The time is the store's.
'use strict';
const { expectState } = require('../lib/expect.js');
const { tapKey, waitFrames } = require('../lib/setup.js');
const { openRefusedCard } = require('../lib/shop.js');
const {
  readToasts,
  readToastRules,
  readToastByAnchor,
  closeShownToasts,
  waitForToastSettled,
  letPageTimePass,
} = require('../lib/toast.js');

const LATE_TIMER_FRAMES = 6; // a timer lands on a frame: a few frames past its time it has ended

/** Counts the clicks that reach the page under the toasts from now on. */
const countPageClicks = (page) =>
  page.evaluate(() => {
    window.smokePageClicks = 0;
    document.addEventListener('click', () => window.smokePageClicks++);
  });

module.exports = {
  async run(page) {
    const { anchoredMs } = await readToastRules(page);
    const buyId = await openRefusedCard(page);
    await closeShownToasts(page);
    await tapKey(page, 'Enter');
    await waitForToastSettled(page);
    expectState(
      await readToastByAnchor(page, '#scr-gacha [data-cursor-id="' + buyId + '"]'),
      { text: 'Unable to Afford', anchored: true, byAnchor: true },
      'the toast after Enter on the card'
    );
    await countPageClicks(page);
    await page.click('[data-toast-anchored] .toast');
    expectState(await page.evaluate(() => window.smokePageClicks), 0, 'clicks on the toast that reached the page');
    await letPageTimePass(page, anchoredMs);
    await waitFrames(page, LATE_TIMER_FRAMES);
    expectState((await readToasts(page)).length, 0, 'toasts shown once the anchored time has passed');
  },
};
