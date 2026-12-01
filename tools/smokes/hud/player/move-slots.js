// The move slots (#62, HUD-STYLE): four 210 x 44 slots in a 2 x 2 grid at their 1080p places, each with four 36 px
// wells and its key. One icon per move, a bond filling one well per move, with the bond pink rim; slot bodies are the
// larger B2 grid; a well is its type's Base colour with the white type glyph; every move shows its family badge; the
// cooldown is a clock wipe; the empty slot is the dark disabled button; only the active slot has the four cursor
// corners.
'use strict';
const { HUD_VIEWPORT, PANEL, startPanelRun, readPlayerPanel } = require('../../lib/hud.js');
const { pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

const capital = (type) => type.charAt(0).toUpperCase() + type.slice(1);

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    const movesPerSlot = await startPanelRun(page);
    expectState(movesPerSlot, [2, 1, 1], 'moves per filled slot after the setup (a bond of two, one, one)');
    const panel = await pollUntil(
      page,
      () => readPlayerPanel(page),
      (state) => !!state && state.slots.length === 4 && state.slots[0].icons === 2,
      'the four slots with the bond drawn'
    );
    const secondSlotType = await page.evaluate(() => {
      const move = G.Game.player.slots[1][0];
      return move.type || G.MoveInfo.type(move.id);
    });
    const { slots } = panel;
    expectState(
      {
        places: slots.map((slot) => [slot.left, slot.top, slot.width, slot.height]),
        wells: slots.map((slot) => slot.wells),
        icons: slots.map((slot) => slot.icons),
        bondRim: slots.map((slot) => slot.fills.includes(PANEL.bondPink)),
        typeCheckerBodies: slots.some((slot) => slot.fills.includes('url(#hud-type-checker)')),
        gridBody: slots[1].fills.includes(PANEL.slotGrid),
        well: { glyph: slots[1].glyphs[0], disc: slots[1].discs[0] },
        badgesMatchIcons: slots.map((slot) => slot.badges === slot.icons),
        clockWipes: slots.every((slot) => slot.wipes.every((wipe) => /^\d+deg$/.test(wipe))),
        cursors: slots.map((slot) => slot.cursors),
        firstActive: slots[0].active,
        keysShown: slots.map((slot) => slot.key.length > 0),
      },
      {
        places: PANEL.slots.map((place) => [place.left, place.top, PANEL.slotWidth, PANEL.slotHeight]),
        wells: slots.map(() => [PANEL.well, PANEL.well, PANEL.well, PANEL.well]),
        icons: [2, 1, 1, 0],
        bondRim: [true, false, false, false],
        typeCheckerBodies: false,
        gridBody: true,
        well: {
          glyph: 'assets/icons/types/' + capital(secondSlotType) + '_icon.png',
          disc: PANEL.typeBase[secondSlotType],
        },
        badgesMatchIcons: [true, true, true, true],
        clockWipes: true,
        cursors: [4, 0, 0, 0],
        firstActive: true,
        keysShown: [true, true, true, true],
      },
      'the move slots'
    );
  },
};
