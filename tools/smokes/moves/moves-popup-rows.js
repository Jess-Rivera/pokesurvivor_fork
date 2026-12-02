// Team screen, Pokedex tab: a species' Moves popup draws one row per move in its list, in order, each named by
// G.MoveInfo and with its icon. Checked on the first owned species only, since the popup is one view whatever the
// species (moves/pokedex-move-lists covers every species' list; 5 species did not fit the time limit on a slow
// machine, #213).
'use strict';
const { waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const SPECIES_CHECKED = 1;
const MOVE_ROW_PREFIX = 'move-'; // menu-team-detail.js MOVE_ROW

module.exports = {
  async run(page) {
    await page.evaluate(() => {
      G.Debug.maxAll();
      G.MenuUI.open();
      document.querySelector('#scr-menu [data-go="team"]').click();
    });
    await page.click('[data-tab="dex"] button');
    await waitUntil(page, () => !!document.querySelector('[data-cursor-id^="dex-"]'));
    const dexList = await page.evaluate(
      (count) =>
        G.DEX.filter((species) => G.DB.save.owned[species.dex])
          .slice(0, count)
          .map((species) => species.dex),
      SPECIES_CHECKED
    );
    for (const dex of dexList) {
      await page.click('[data-cursor-id="dex-' + dex + '"]');
      await page.click('[data-action="moves"]');
      await waitUntil(page, () => !!document.querySelector('.tm-move'));
      const rows = await page.evaluate(
        ({ speciesDex, prefix }) => {
          const wanted = G.MenuTeamDetail.movesItems(G.DEX_BY[speciesDex])
            .filter((item) => item.startsWith(prefix))
            .map((item) => G.MoveInfo.name(item.slice(prefix.length)));
          const drawn = [...document.querySelectorAll('.tm-move')];
          return {
            names: drawn.map((row) => row.querySelector('.tm-move-name').textContent),
            withIcons: drawn.filter((row) => row.querySelector('canvas')).length,
            wanted,
          };
        },
        { speciesDex: dex, prefix: MOVE_ROW_PREFIX }
      );
      expectState(
        { names: rows.names, withIcons: rows.withIcons },
        { names: rows.wanted, withIcons: rows.wanted.length },
        'the Moves popup of #' + dex
      );
      await page.click('[data-action="moves-close"]');
      await waitUntil(page, () => !document.querySelector('.tm-move'));
    }
  },
};
