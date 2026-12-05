// Net stages and the altar chip (#76): a team Speed +2 and an own Speed -3 are one SPE chip on the bad band's lower
// line, and the Fury altar power shows as FRY; while the character panel is up the canvas buff stack draws nothing.
'use strict';
const { HUD_VIEWPORT, startPanelRun, readPlayerPanel, chipLabels, readPanelLayout } = require('../../lib/hud.js');
const { pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

const CANVAS_WATCH_MS = 200;

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startPanelRun(page);
    await page.evaluate(() => {
      const player = G.Game.player;
      player.stgTeam.spe = [{ n: 2, t: 20, dur: 20, src: 'smoke' }];
      G.Stages.add(player, 'spe', -3, 20);
      player.power = { def: { id: 'dmg', color: '#ff5f6d', off() {} }, t: 20, dur: 25 };
    });
    const panel = await pollUntil(
      page,
      () => readPlayerPanel(page),
      (state) => state.chips.length === 2,
      '2 chips'
    );
    const canvasDrewBuffs = await page.evaluate((watchMs) => {
      let drawn = false;
      const original = CanvasRenderingContext2D.prototype.fillText;
      CanvasRenderingContext2D.prototype.fillText = function (text, ...rest) {
        if (/^FURIA|^FURY/i.test(String(text))) drawn = true;
        return original.call(this, text, ...rest);
      };
      return new Promise((resolve) =>
        setTimeout(() => {
          CanvasRenderingContext2D.prototype.fillText = original;
          resolve(drawn);
        }, watchMs)
      );
    }, CANVAS_WATCH_MS);
    const { layout, chip, height } = await readPanelLayout(page);
    expectState(
      { labels: chipLabels(panel.chips), speedTop: panel.chips[0].top, canvasDrewBuffs },
      { labels: 'SPE FRY', speedTop: height - layout.bands.badY - chip.height, canvasDrewBuffs: false },
      'Speed +2 and -3 with the Fury power'
    );
  },
};
