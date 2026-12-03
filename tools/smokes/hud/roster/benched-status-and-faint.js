// Benched members in the roster (#63): with slot 2 on the field, a benched burn shows a BRN chip in its row while the
// active Pokemon's paralysis stays off its row (it shows on the bottom panel); a fainted row is dimmed and takes no
// swap cooldown shade.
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
    const { rows } = await pollUntil(
      page,
      () => readRoster(page),
      (state) => state.rows[0].chips.length > 0 && state.rows[2].fainted,
      'the chip and the dimmed row'
    );
    expectState(
      {
        chips: rows.map((row) => row.chips),
        faintedRow: { fainted: rows[2].fainted, cooldown: rows[2].cooldown },
      },
      { chips: [['BRN'], [], [], []], faintedRow: { fainted: true, cooldown: false } },
      'benched burn and a faint'
    );
  },
};
