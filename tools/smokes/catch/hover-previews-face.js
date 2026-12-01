// Catch screen (#173, #102): hovering an owned face previews its panel on the right, no tooltip shows on a face even
// past the Tooltip Delay, and leaving the face takes the preview away.
'use strict';
const { openEeveeCatch, waitForCatchView, readCatchView, ownedFace, moveMouseAway } = require('../lib/catch.js');
const { expectState } = require('../lib/expect.js');
const { TOOLTIP_CHECK, tooltipDelayMs } = require('../../smoke-tooltip-checks.js');

module.exports = {
  async run(page) {
    const owned = await openEeveeCatch(page);
    await ownedFace(page, 0).hover();
    const previewed = await waitForCatchView(page, (view) => !!view.right, 'a preview on the right');
    await page.waitForTimeout((await tooltipDelayMs(page)) + TOOLTIP_CHECK.settleMs);
    const pastDelay = await readCatchView(page);
    await moveMouseAway(page);
    const left = await waitForCatchView(page, (view) => !view.right, 'the preview to go');
    expectState(
      {
        previewIsOwned: owned.includes(previewed.right.uid),
        tipShowing: pastDelay.tipShowing,
        afterLeaving: left.right,
      },
      { previewIsOwned: true, tipShowing: false, afterLeaving: null },
      'hover and leave'
    );
  },
};
