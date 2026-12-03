// The bad chip band at its worst (#76, HUD-STYLE): five statuses and five stat drops are 10 chips, statuses first;
// the band fills its lower line (6 chips) first, then the line above. The Shake Off prompt sits above the four chip
// lines and below your Pokemon's feet; the good band stays empty.
'use strict';
const { HUD_VIEWPORT, PANEL, startPanelRun, readPlayerPanel, chipLabels } = require('../../lib/hud.js');
const { pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startPanelRun(page);
    await page.evaluate(() => {
      const player = G.Game.player;
      player.stMajor = { k: 'paralysis', t: 30 };
      player.stCnf = { t: 30 };
      player.stDaze = { t: 30 };
      player.stTrap = { t: 30 };
      player.stDrow = { t: 30 };
      for (const stat of G.Stages.STATS) G.Stages.add(player, stat, -1, 30);
    });
    const panel = await pollUntil(
      page,
      () => readPlayerPanel(page),
      (state) => state.chips.length === 10,
      '10 chips'
    );
    const feetOnScreen = await page.evaluate(() => {
      const player = G.Game.player,
        camera = G.Camera,
        canvas = document.querySelector('canvas');
      return (player.y - camera.top()) * camera.scale * (canvas.clientHeight / canvas.height);
    });
    const goodChips = await page.evaluate(() => document.querySelectorAll('.hud-chip-band.is-good .hud-chip').length);
    const place = (chip) => [chip.left, chip.top, chip.width];
    expectState(
      {
        labels: chipLabels(panel.chips),
        lowerLine: [place(panel.chips[0]), panel.chips[5].top],
        upperLine: place(panel.chips[6]),
        promptTop: panel.prompt.top,
        promptBelowFeet: panel.prompt.top > feetOnScreen,
        goodChips,
      },
      {
        labels: 'PAR CNF DZE TRP DRW ATK DEF SPA SPD SPE',
        lowerLine: [[PANEL.chip.left, PANEL.chipLineTops.bad[0], PANEL.chip.width], PANEL.chipLineTops.bad[0]],
        upperLine: [PANEL.chip.left, PANEL.chipLineTops.bad[1], PANEL.chip.width],
        promptTop: PANEL.prompt.top,
        promptBelowFeet: true,
        goodChips: 0,
      },
      'the full bad band'
    );
  },
};
