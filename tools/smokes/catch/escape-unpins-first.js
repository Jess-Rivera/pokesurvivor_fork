// Catch screen (#173): with a face pinned, Escape unpins it first; that Escape keeps the screen open and does not ask
// to let the wild Pokemon go.
'use strict';
const { openEeveeCatch, waitForCatchView, moveMouseAway, pinFirstFace } = require('../lib/catch.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openEeveeCatch(page);
    await pinFirstFace(page);
    await moveMouseAway(page);
    await page.keyboard.press('Escape');
    // Escape also wakes the keys' cursor, which rests on the face and previews it: back to the mouse (moving past its
    // jitter guard) so what shows is only what is pinned.
    await page.mouse.move(600, 20, { steps: 4 });
    const view = await waitForCatchView(page, (now) => !now.right, 'the pin to go');
    expectState({ open: view.open, asking: view.asking }, { open: true, asking: false }, 'after Escape');
  },
};
