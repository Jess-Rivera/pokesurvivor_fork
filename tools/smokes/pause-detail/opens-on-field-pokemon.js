// The detail panel opens on the Pokemon on the field (#89): its name, level, HP numbers and HP bar fill, the two bars
// in its type colours, and every move it knows in the move list.
'use strict';
const { MENU, openMenuRun, readDetail } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');

const FILL_TOLERANCE = 0.02;

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    const detail = await readDetail(page);
    expectState(
      {
        slot: detail.slot,
        name: detail.name,
        level: detail.level,
        hpText: detail.hpText,
        hpFillMatches: detail.hpFill !== null && Math.abs(detail.hpFill - detail.member.hpFraction) < FILL_TOLERANCE,
        topColour: detail.topColour,
        bottomColour: detail.bottomColour,
        moveRows: detail.moveRows,
      },
      {
        slot: detail.fieldSlot,
        name: detail.member.name,
        level: detail.member.level,
        hpText: detail.member.hpText,
        hpFillMatches: true,
        topColour: detail.member.topColour,
        bottomColour: detail.member.bottomColour,
        moveRows: detail.member.moves,
      },
      'the detail panel'
    );
  },
};
