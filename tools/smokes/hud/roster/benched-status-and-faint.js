// Benched members in the roster (#63, #218): with slot 2 on the field, a benched burn shows a BRN chip on its circle,
// at chip.status's own size (G.Lib.Chip: 1 px per art pixel), while the active Pokemon's paralysis stays off its
// circle (it shows on the bottom panel); a fainted circle is dimmed and takes no swap shade.
'use strict';
const { HUD_VIEWPORT, startRosterRun, readRoster } = require('../../lib/hud.js');
const { pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startRosterRun(page);
    await page.evaluate(() => {
      G.Game.swap(1);
      G.Game.roster[0].burn = 1;
      G.Game.player.stMajor = { k: 'paralysis', t: 6 };
      const slotFour = G.Game.roster.find((member) => member.teamSlot === 3);
      slotFour.dead = true;
      slotFour.hp = 0;
    });
    const { circles } = await pollUntil(
      page,
      () => readRoster(page),
      (state) => state.circles[0].chips.length > 0 && state.circles[2].fainted,
      'the chip and the dimmed circle'
    );
    const size = await page.evaluate(() => [G.Lib.Chip.STATUS_CHIP.width, G.Lib.Chip.CHIP.rows]);
    expectState(
      {
        chips: circles.map((unit) => unit.chips),
        chipSize: circles[0].chipSizes[0],
        faintedCircle: { fainted: circles[2].fainted, shade: circles[2].shade },
      },
      { chips: [['BRN'], [], [], []], chipSize: size, faintedCircle: { fainted: true, shade: 0 } },
      'benched burn and a faint'
    );
  },
};
