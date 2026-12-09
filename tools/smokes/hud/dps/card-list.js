// The DPS panel's card list (#66, #77): two Stat Climb Speed Up picks and one Vitamins (Attack) bring the divider and
// the list "Stat Climb Speed Up x2, Protein x1": each row is the name and its pick count, not a total.
'use strict';
const { HUD_VIEWPORT, startDpsRun, readDpsPanel } = require('../../lib/hud.js');
const { pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startDpsRun(page);
    await page.evaluate(() => {
      G.TeamCards.add(G.Game.player.teamCards, 'gate', 2);
      G.TeamCards.add(G.Game.player.teamCards, 'vitamins:atk', 1);
    });
    const panel = await pollUntil(
      page,
      () => readDpsPanel(page),
      (state) => state.divider,
      'the divider'
    );
    expectState(
      panel.cards,
      [
        ['Stat Climb Speed Up', 'x2'],
        ['Protein', 'x1'],
      ],
      'the card list'
    );
  },
};
