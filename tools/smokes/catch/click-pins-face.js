// Catch screen (#173): a click pins a face (its panel stays when the mouse leaves), hovering another face previews it
// over the pin, leaving that brings the pinned panel back, and the pinned panel names its copy's nature and ability.
'use strict';
const { openEeveeCatch, waitForCatchView, ownedFace, moveMouseAway, pinFirstFace } = require('../lib/catch.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openEeveeCatch(page);
    const pinned = await pinFirstFace(page);
    await ownedFace(page, 1).hover();
    const over = await waitForCatchView(page, (view) => !!view.right && view.right.uid !== pinned, 'another preview');
    await moveMouseAway(page);
    const back = await waitForCatchView(page, (view) => !!view.right && view.right.uid === pinned, 'the pin back');
    const copy = await page.evaluate((uid) => G.Copies.get(G.DB.save, uid), pinned);
    expectState(
      {
        previewOverPin: over.right.uid !== pinned,
        namesNature: back.right.text.includes(copy.natureName),
        namesAbility: back.right.text.includes(copy.abilityName),
      },
      { previewOverPin: true, namesNature: true, namesAbility: true },
      'the pinned panel'
    );
  },
};
