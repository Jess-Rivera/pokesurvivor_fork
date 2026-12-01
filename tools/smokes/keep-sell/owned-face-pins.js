// Keep or sell, compare (#173): hovering an owned face previews its panel, Enter on it pins the panel (it stays once
// the mouse moves off), and the owned panel has Sell.
'use strict';
const { openCompareList, waitForPanels, faceIndexOf, moveMouseAway } = require('../lib/keep-sell.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const setup = await openCompareList(page);
    const freeEevee = setup.eevees[2];
    const face = await faceIndexOf(page, freeEevee);
    await page.hover('#ks-window [data-cursor-id="own-' + face + '"]');
    const preview = await waitForPanels(page, (view) => !!view.right, 'the preview');
    await page.keyboard.press('Enter');
    await moveMouseAway(page);
    await page.waitForTimeout(150); // past the move: a pin would stay, a preview would go
    const pinned = await waitForPanels(page, (view) => !!view.right, 'the pinned panel');
    expectState(
      { previewed: preview.right.uid, pinned: pinned.right.uid, hasSell: /Sell/.test(pinned.right.text) },
      { previewed: freeEevee, pinned: freeEevee, hasSell: true },
      'the owned face'
    );
  },
};
