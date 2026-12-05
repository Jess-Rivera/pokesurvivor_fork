// The bad chip band at its worst (#76, #218): five statuses and five stat drops are 10 chips, statuses first; the band
// fills its lower line (6 chips) first from the slots' left edge, then the line above, one line gap up. The Shake Off
// prompt sits at its place over the bands and below your Pokemon's feet; the good band stays empty.
'use strict';
const { HUD_VIEWPORT, startPanelRun, readPlayerPanel, chipLabels, readPanelLayout } = require('../../lib/hud.js');
const { pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

const PROMPT_HEIGHT = 48;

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
    const { layout, chip, centre, height } = await readPanelLayout(page);
    const lowerTop = height - layout.bands.badY - chip.height,
      upperTop = lowerTop - chip.height - layout.bands.lineGap;
    const place = (state) => [state.left, state.top, state.width];
    expectState(
      {
        labels: chipLabels(panel.chips),
        lowerLine: [place(panel.chips[0]), panel.chips[5].top],
        upperLine: place(panel.chips[6]),
        promptTop: panel.prompt.top,
        promptBelowFeet: panel.prompt.top > feetOnScreen,
        goodChips: panel.chips.filter((state) => state.band === 'good').length,
      },
      {
        labels: 'PAR CNF DZE TRP DRW ATK DEF SPA SPD SPE',
        lowerLine: [[centre + layout.bands.x, lowerTop, chip.width], lowerTop],
        upperLine: [centre + layout.bands.x, upperTop, chip.width],
        promptTop: height - layout.prompt.y - PROMPT_HEIGHT,
        promptBelowFeet: true,
        goodChips: 0,
      },
      'the full bad band'
    );
  },
};
