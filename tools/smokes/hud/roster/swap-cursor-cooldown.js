// A swap in the roster (#63, #218): after a swap to slot 2, the field ball is on its circle, and the swap shade sits on
// the benched circles, not the active one. The shade is a clock wipe: it starts at (1 - shade) of a turn, so the face
// comes back clockwise from 12 o'clock, and it gets smaller as the cooldown runs out.
'use strict';
const { HUD_VIEWPORT, startRosterRun, readRoster } = require('../../lib/hud.js');
const { pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

const FULL_TURN = 360; // degrees

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startRosterRun(page);
    await page.evaluate(() => G.Game.swap(1));
    const first = await pollUntil(
      page,
      () => readRoster(page),
      (state) => state.circles[1].fieldBall > 0 && state.circles[0].shade > 0,
      'the field ball and the shade'
    );
    const later = await pollUntil(
      page,
      () => readRoster(page),
      (state) => state.circles[0].shade < first.circles[0].shade,
      'the shade to get smaller'
    );
    const benched = first.circles[0];
    expectState(
      {
        fieldBalls: first.circles.map((unit) => unit.fieldBall > 0),
        shaded: first.circles.map((unit) => unit.shade > 0),
        clockwise: benched.shadeFrom,
        smaller: later.circles.map((unit, index) => index === 1 || unit.shade < first.circles[index].shade),
      },
      {
        fieldBalls: [false, true, false, false],
        shaded: [true, false, true, true],
        clockwise: Math.round((1 - benched.shade) * FULL_TURN) + 'deg',
        smaller: [true, true, true, true],
      },
      'after a swap to slot 2'
    );
  },
};
