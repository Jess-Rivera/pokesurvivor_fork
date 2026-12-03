// Catch screen (#173): with three Eevee owned, a catch of an Eevee opens with one face per owned Eevee and no side
// panel before anything is hovered.
'use strict';
const { openEeveeCatch, readCatchView } = require('../lib/catch.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const owned = await openEeveeCatch(page);
    const view = await readCatchView(page);
    const faces = await page.locator('#scr-catch .catch-owned-cell').count();
    expectState(
      { open: view.open, left: view.left, right: view.right, faces },
      { open: true, left: null, right: null, faces: owned.length },
      'the catch screen as it opens'
    );
  },
};
