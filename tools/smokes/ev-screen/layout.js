// The EV screen as it opens (#104): six circles with an empty one per slot holding no copy, x / 510 under each copy,
// the six rows in the hex order, the bank in the left column; a cell shows the copy's white number with no yellow add
// yet and - grey; + greys at 252 in a stat (not in the others), on a copy at 510, and in a stat with nothing left; an
// empty slot's cells have no buttons. Since #236 (D2): a bar to 510 under each copy's total and none in an empty
// slot, and the buttons are library buttons, Learn Positive and focused first, Go Home Negative.
'use strict';
const { MENU } = require('../lib/pause-menu.js');
const { openEvScreen, readEvScreen } = require('../lib/ev-screen.js');
const { expectState } = require('../lib/expect.js');

const STAT = Object.freeze({ hp: 0, atk: 1, def: 2, spa: 3, spd: 4, spe: 5 });
const HEX_ORDER = [STAT.hp, STAT.atk, STAT.def, STAT.spe, STAT.spd, STAT.spa];
const COPY_SLOTS = [0, 1, 3];
const EMPTY_SLOT = 2;
const FULL_SLOT = 3;

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openEvScreen(page);
    const screen = await readEvScreen(page);
    const cell = (stat, slot) => screen.cells[stat + ':' + slot];
    expectState(
      {
        circles: screen.circles,
        emptyCircles: screen.emptyCircles,
        totals: COPY_SLOTS.map((slot) => screen.totals[slot]),
        totalBars: screen.totalBars,
        rows: screen.rows,
        left: screen.left,
        firstHp: cell(STAT.hp, 0),
        plusAt252: { capped: cell(STAT.atk, 1).plus, otherStat: cell(STAT.hp, 1).plus },
        plusOnFullCopy: HEX_ORDER.some((stat) => cell(stat, FULL_SLOT).plus),
        plusWithNothingLeft: COPY_SLOTS.some((slot) => cell(STAT.def, slot).plus),
        emptySlotCell: cell(STAT.hp, EMPTY_SLOT),
        buttons: screen.buttons,
        intents: screen.intents,
        focus: screen.focus,
      },
      {
        circles: 6,
        emptyCircles: 3,
        totals: ['250 / 510', '252 / 510', '510 / 510'],
        totalBars: COPY_SLOTS.length,
        rows: ['HP', 'Attack', 'Defense', 'Speed', 'Special Defense', 'Special Attack'],
        left: [5, 3, 0, 0, 0, 2],
        firstHp: { now: '250', add: '', minus: false, plus: true },
        plusAt252: { capped: false, otherStat: true },
        plusOnFullCopy: false,
        plusWithNothingLeft: false,
        emptySlotCell: null,
        buttons: ['Learn', 'Go Home'],
        intents: ['glitch-positive', 'glitch-negative'],
        focus: 'Learn',
      },
      'the EV screen as it opens'
    );
  },
};
