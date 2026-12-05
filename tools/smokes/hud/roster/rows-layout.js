// The roster circles (#63, #218; decision 2026-12-05-218-run-hud-slice-start): one circle per filled slot in slot
// order, closed up and keeping their keys (1 2 4 5 with slot 3 empty), in one column at the roster's own corner, size
// and pitch (G.HudRosterPanel, read rather than copied: the retune test); cursor.ring on the active one (slot 1) only;
// no swap shade before a swap.
'use strict';
const { HUD_VIEWPORT, startRosterRun, readRoster } = require('../../lib/hud.js');
const { expectState } = require('../../lib/expect.js');

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startRosterRun(page);
    const { circles } = await readRoster(page);
    const { circle, pitch } = await page.evaluate(() => ({
      circle: G.HudRosterPanel.CIRCLE,
      pitch: G.HudRosterPanel.PITCH,
    }));
    expectState(
      {
        keys: circles.map((unit) => unit.key),
        places: circles.map((unit) => [unit.left, unit.top, unit.size]),
        rings: circles.map((unit) => unit.rings),
        shades: circles.map((unit) => unit.shade),
      },
      {
        keys: ['1', '2', '4', '5'],
        places: circles.map((_, index) => [circle.left, circle.top + index * pitch, circle.size]),
        rings: [1, 0, 0, 0],
        shades: [0, 0, 0, 0],
      },
      'the roster circles'
    );
  },
};
