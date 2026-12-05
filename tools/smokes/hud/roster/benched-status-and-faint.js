// Benched members in the roster (#63, #218): with slot 2 on the field, a benched burn shows a BRN chip on its circle,
// at chip.status's own size and in its Unified burn colours (G.Lib.Chip, the tokens' color.statusBurn), while the
// active Pokemon's paralysis stays off its circle (it shows on the bottom panel); a fainted circle is dimmed and
// takes no swap shade. The burn is a real one (G.Status.applyDot), so it ticks on the bench.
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
      G.Status.applyDot(G.Game.roster[0], 'burn');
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
    const wanted = await page.evaluate(() => {
      const burn = G.Lib.Chip.STATUS_COLOURS.burn;
      return {
        size: [G.Lib.Chip.STATUS_CHIP.width, G.Lib.Chip.CHIP.rows],
        colours: [burn.fill, burn.shade].map((hex) => hex.toLowerCase()).sort(),
      };
    });
    expectState(
      {
        chips: circles.map((unit) => unit.chips),
        chipSize: circles[0].chipSizes[0],
        chipColours: circles[0].chipColours[0],
        faintedCircle: { fainted: circles[2].fainted, shade: circles[2].shade },
      },
      {
        chips: [['BRN'], [], [], []],
        chipSize: wanted.size,
        chipColours: wanted.colours,
        faintedCircle: { fainted: true, shade: 0 },
      },
      'benched burn and a faint'
    );
  },
};
