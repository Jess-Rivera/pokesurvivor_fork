// Keep or sell (#146): a fall with five held catches and three free places offers Return Home, and the list opens
// after the results with one row per held catch, the first three that fit marked Keep, and nothing placed before
// the answer (the save still holds them all).
'use strict';
const { CATCHES, openListAfterFall, readList } = require('../lib/keep-sell.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const before = await openListAfterFall(page, 3);
    const list = await readList(page);
    expectState(
      { open: list.open, rows: list.rows, keeps: list.keeps, held: list.held, box: list.box },
      {
        open: true,
        rows: CATCHES.length,
        keeps: [true, true, true, false, false],
        held: CATCHES.length,
        box: before.box,
      },
      'the list after the fall'
    );
  },
};
