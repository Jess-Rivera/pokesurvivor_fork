// Roster circle rims (#218, decision 2026-12-05-218-run-hud-slice-start): a two-type circle (Bulbasaur, Grass and
// Poison) splits its stroke, its first type's base on the left half and its second's on the right; a one-type circle's
// stroke is its own type's base. Read off portrait.round's two rim colours.
'use strict';
const { HUD_VIEWPORT, startRosterRun, readRoster } = require('../../lib/hud.js');
const { expectState } = require('../../lib/expect.js');

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startRosterRun(page);
    const { circles } = await readRoster(page);
    const wanted = await page.evaluate(
      (dexList) =>
        dexList.map((dex) => {
          const member = G.Game.roster.find((each) => each.dex === dex);
          return member.mon.types.map((type) => G.U.TYPE_COLOR[type].toLowerCase());
        }),
      circles.map((unit) => unit.dex)
    );
    expectState(
      {
        twoTypeCircle: wanted.some((bases) => bases.length === 2),
        rims: circles.map((unit) => [unit.dex, unit.splitRim, unit.splitRim ? unit.rims : unit.rims.slice(0, 1)]),
      },
      {
        twoTypeCircle: true,
        rims: circles.map((unit, index) => [unit.dex, wanted[index].length === 2, wanted[index]]),
      },
      'the circle rims'
    );
  },
};
