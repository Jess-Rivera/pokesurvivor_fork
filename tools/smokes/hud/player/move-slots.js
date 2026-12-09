// The move slots (#62, #218; decision 2026-11-20-155-move-slots-dim-the-inactive-and-wells-clear-the-bands): four
// slots in a 2 x 2 grid at the panel's places, each with four wells at the wells' size and depth and its key. One icon
// per move, a bond filling one well per move, with the bond pink rim; filled slot bodies are the Unified slot grid, the
// empty slot's is flat; a well is its type's Base colour with the type glyph; every move's family badge sits in its
// well's bottom right corner; the cooldown is a clock wipe; the active slot draws as it is and the other three are
// dimmed; no slot has a cursor.
'use strict';
const { HUD_VIEWPORT, startPanelRun, readPlayerPanel, readPanelLayout } = require('../../lib/hud.js');
const { pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

const capital = (type) => type.charAt(0).toUpperCase() + type.slice(1);
const UNIFIED_GRID = 'url(#hud-slot-grid-unified)',
  BOND_PINK = 'color.pink.base';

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
    const secondSlot = await page.evaluate(() => {
      const move = G.Game.player.slots[1][0],
        type = move.type || G.MoveInfo.type(move.id),
        hex = G.U.TYPE_COLOR[type],
        value = parseInt(hex.slice(1), 16);
      return { type, rgb: 'rgb(' + [(value >> 16) & 255, (value >> 8) & 255, value & 255].join(', ') + ')' };
    });
    const { layout, centre, height, colours } = await readPanelLayout(page, [BOND_PINK]);
    const { slots: grid, wells } = layout;
    const placeOf = (index) => {
      const column = index % 2,
        row = Math.floor(index / 2);
      const bottom = grid.y + (row === 0 ? grid.height + grid.rowGap : 0);
      return [centre + grid.x + column * (grid.width + grid.columnGap), height - bottom - grid.height];
    };
    const { slots } = panel;
    const dimmed = 'brightness(' + layout.inactiveBrightness + ')';
    expectState(
      {
        places: slots.map((slot) => [slot.left, slot.top, slot.width, slot.height]),
        wells: slots.map((slot) => slot.wells.map((well) => [well.size, well.top])),
        icons: slots.map((slot) => slot.icons),
        bondRim: slots.map((slot) => slot.fills.includes(colours[BOND_PINK].hex)),
        gridBodies: slots.map((slot) => slot.fills.includes(UNIFIED_GRID)),
        well: { glyph: slots[1].glyphs[0], disc: slots[1].discs[0] },
        badgesInCorners: slots.map((slot) =>
          slot.badges.every((badge) =>
            slot.wells.some((well) => badge.right === well.right && badge.bottom === well.bottom)
          )
        ),
        badgesMatchIcons: slots.map((slot) => slot.badges.length === slot.icons),
        clockWipes: slots.every((slot) => slot.wipes.every((wipe) => /^\d+deg$/.test(wipe))),
        filters: slots.map((slot) => slot.filter),
        cursors: panel.cursors,
        firstActive: slots[0].active,
        keysShown: slots.map((slot) => slot.key.length > 0),
      },
      {
        places: slots.map((_, index) => [...placeOf(index), grid.width, grid.height]),
        wells: slots.map(() => [0, 1, 2, 3].map(() => [wells.size, wells.top])),
        icons: [2, 1, 1, 0],
        bondRim: [true, false, false, false],
        gridBodies: [true, true, true, false],
        well: { glyph: 'assets/icons/types/' + capital(secondSlot.type) + '_icon.png', disc: secondSlot.rgb },
        badgesInCorners: [true, true, true, true],
        badgesMatchIcons: [true, true, true, true],
        clockWipes: true,
        filters: ['none', dimmed, dimmed, dimmed],
        cursors: 0,
        firstActive: true,
        keysShown: [true, true, true, true],
      },
      'the move slots'
    );
  },
};
