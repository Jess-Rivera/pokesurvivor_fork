// The bags in a run (#63, #90, #94, #218; decision 2026-12-05-218-run-hud-slice-start): the team items pocket in the
// bottom right corner at its own places (G.HudBagsPanel.POCKETS), one well per unlocked slot (2), and the Amulet Coin
// fills one with its icon; the berry pocket stacked above it, right-aligned, one well per bought slot (3), and a
// stored Cheri Berry fills one. Each pocket holds its wells in one row, icons only (no text).
'use strict';
const { HUD_VIEWPORT, startRosterRun, readRoster } = require('../../lib/hud.js');
const { pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startRosterRun(page);
    await page.evaluate(() => {
      G.Game.player.berries.push('cheri');
      G.Game.player.runItems.push('amuletcoin');
    });
    const { items, berries } = await pollUntil(
      page,
      () => readRoster(page),
      (read) => read.items && read.berries && read.items.filled > 0 && read.berries.filled > 0,
      'the berry and the team item'
    );
    const pockets = await page.evaluate(() => G.HudBagsPanel.POCKETS);
    expectState(
      {
        items: [items.wells, items.filled, items.icons, items.rows, items.text],
        berries: [berries.wells, berries.filled, berries.icons, berries.rows, berries.text],
        corner: [HUD_VIEWPORT.width - items.right, HUD_VIEWPORT.height - items.bottom],
        stacked: [HUD_VIEWPORT.width - berries.right, items.top - berries.bottom],
      },
      {
        items: [2, 1, 1, 1, ''],
        berries: [3, 1, 1, 1, ''],
        corner: [pockets.right, pockets.bottom],
        stacked: [pockets.right, pockets.gap],
      },
      'the two pockets'
    );
  },
};
