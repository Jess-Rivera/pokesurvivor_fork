// The roster rows (#63, HUD-STYLE): one row per filled slot in slot order, keeping their keys (1 2 4 5 with slot 3
// empty); rows are 278 x 64 at x 16, 68 px apart, the lowest 42 px above the bottom; a 48 px held item square 8 px
// right of each row; the active row (slot 1) wears the selection cursor; no swap cooldown shade before a swap.
'use strict';
const { HUD_VIEWPORT, startRosterRun, readRoster } = require('../../lib/hud.js');
const { expectState } = require('../../lib/expect.js');

const ROW = Object.freeze({ left: 16, width: 278, height: 64, pitch: 68, bottomGap: 42, heldGap: 8, heldSize: 48 });

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startRosterRun(page);
    const { rows, held } = await readRoster(page);
    const last = rows[rows.length - 1];
    expectState(
      {
        keys: rows.map((row) => row.key),
        boxes: rows.map((row) => [row.left, row.width, row.height]),
        pitches: rows.slice(1).map((row, index) => row.top - rows[index].top),
        lowestGap: HUD_VIEWPORT.height - (last.top + last.height),
        held: held.map((square) => [square.left, square.width]),
        cursors: rows.map((row) => row.cursors),
        cooldowns: rows.map((row) => row.cooldown),
      },
      {
        keys: ['1', '2', '4', '5'],
        boxes: rows.map(() => [ROW.left, ROW.width, ROW.height]),
        pitches: [ROW.pitch, ROW.pitch, ROW.pitch],
        lowestGap: ROW.bottomGap,
        held: rows.map(() => [ROW.left + ROW.width + ROW.heldGap, ROW.heldSize]),
        cursors: [4, 0, 0, 0],
        cooldowns: [false, false, false, false],
      },
      'the roster rows'
    );
  },
};
