// Catch screen (#173): the lock mark on a pinned owned panel switches that copy's lock in the save.
'use strict';
const { openEeveeCatch, pinFirstFace } = require('../lib/catch.js');
const { pollUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openEeveeCatch(page);
    const pinned = await pinFirstFace(page);
    const readLocked = () => page.evaluate((uid) => !!G.Copies.get(G.DB.save, uid).isLocked, pinned);
    const lockedBefore = await readLocked();
    await page.click('#scr-catch .catch-side [data-mark="lock"]');
    const lockedAfter = await pollUntil(page, readLocked, (locked) => locked !== lockedBefore, 'the lock to switch');
    expectState(lockedAfter, !lockedBefore, 'the copy lock after the mark');
  },
};
