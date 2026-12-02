// Tooltips (#102): on the Pokedex screen, a move icon's tooltip and a type filter's tooltip each pass the shared
// tooltip checks (one layer, inside the window, on top, above the anchor when there is room, no Spanish key).
'use strict';
const { waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');
const { setTeam } = require('../lib/team-menu.js');
const { hoverTooltip, tooltipProblems } = require('../lib/tooltip-checks.js');

module.exports = {
  async run(page) {
    await setTeam(page, [7]); // a save past onboarding: the team screens read the partner
    await page.evaluate(() => {
      G.MenuUI.open();
      G.MenuPokedex.browse();
    });
    await waitUntil(page, () => !!document.querySelector('#scr-dex .move-icons [data-tip]'));
    const problems = {
      moveIcon: tooltipProblems(await hoverTooltip(page, '#scr-dex .move-icons [data-tip]')),
      typeFilter: tooltipProblems(await hoverTooltip(page, '#scr-dex .type-chip[data-tip]')),
    };
    expectState(problems, { moveIcon: [], typeFilter: [] }, 'the Pokedex tooltips');
  },
};
