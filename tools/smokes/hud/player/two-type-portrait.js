// The active portrait's stroke (#218, decision 2026-12-05-218-bottom-panel-joins-the-slice): Bulbasaur on the field
// splits it, its first type's base on the left half and its second's on the right; after a swap to Squirtle (one
// type) the stroke is Water's base alone.
'use strict';
const { HUD_VIEWPORT, readPlayerPanel } = require('../../lib/hud.js');
const { startTestRun, pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

const BULBASAUR = 1,
  SQUIRTLE = 7;

/** The active Pokemon's type bases, lower case, from the game's type table. */
const activeBases = (page) =>
  page.evaluate(() => G.Game.player.mon.types.map((type) => G.U.TYPE_COLOR[type].toLowerCase()));

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startTestRun(page, { team: [BULBASAUR, SQUIRTLE] });
    const split = await pollUntil(
      page,
      () => readPlayerPanel(page),
      (state) => !!state && state.splitRim,
      'the split stroke'
    );
    const twoBases = await activeBases(page);
    await page.evaluate(() => G.Game.swap(1));
    const single = await pollUntil(
      page,
      () => readPlayerPanel(page),
      (state) => !!state && !state.splitRim && /Pokemon\/7\//i.test(state.face || ''),
      'the one-type stroke'
    );
    const oneBase = await activeBases(page);
    expectState(
      { split: [split.splitRim, split.rims], single: [single.splitRim, single.rims[0]] },
      { split: [true, twoBases], single: [false, oneBase[0]] },
      'the active portrait stroke'
    );
  },
};
