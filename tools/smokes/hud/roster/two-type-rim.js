// Roster row rims (#128, decision 2026-11-20-155-two-type-team-slot-rim-dithered-middle-band): a two-type row
// (Bulbasaur, Grass and Poison) takes its first type's colour on the left rim and its second's on the right, never a
// gradient; a one-type row's rim is its own type on both sides. Read off a straight rim row (art row 10).
'use strict';
const { HUD_VIEWPORT, startRosterRun } = require('../../lib/hud.js');
const { expectState } = require('../../lib/expect.js');

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startRosterRun(page);
    const rims = await page.evaluate(() =>
      [...document.querySelectorAll('.hud-roster-row:not(.pm-team-card)')].map((row) => {
        const name = row.querySelector('.hud-roster-name').textContent.trim(),
          member = G.Game.roster.find((each) => each.mon && each.mon.name === name),
          svg = row.querySelector(':scope > svg'),
          artWidth = +svg.getAttribute('viewBox').split(' ')[2],
          rects = [...svg.querySelectorAll('rect')];
        const fillAt = (x) => {
          const rect = rects.find((each) => each.getAttribute('y') === '10' && +each.getAttribute('x') === x);
          return rect ? rect.getAttribute('fill').toLowerCase() : null;
        };
        const bases = member.mon.types.map((type) => G.U.TYPE_COLOR[type].toLowerCase());
        return {
          name,
          // the rim's base column on the left ('oBoLLo') and on the right
          rim: [fillAt(1), fillAt(artWidth - 2)],
          wanted: [bases[0], bases[bases.length - 1]],
          types: bases.length,
          gradient: !!row.querySelector('linearGradient'),
        };
      })
    );
    expectState(
      {
        twoTypeRow: rims.some((row) => row.types === 2),
        rims: rims.map((row) => [row.name, row.rim, row.gradient]),
      },
      { twoTypeRow: true, rims: rims.map((row) => [row.name, row.wanted, false]) },
      'the row rims'
    );
  },
};
