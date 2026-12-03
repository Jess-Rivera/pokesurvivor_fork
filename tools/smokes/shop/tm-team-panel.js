// Main Menu Shop, TMs (feel test 1, Jess 2026-11-17): the Pokemon panel's six team slots, each in its own place, show
// the save's team in order; every portrait is a round face; the Pokebox grid is four across.
'use strict';
const { openTms, TMS } = require('../lib/shop-tms.js');
const { expectState } = require('../lib/expect.js');

const GRID_COLUMNS = 4;

module.exports = {
  async run(page) {
    await openTms(page);
    const panel = await page.evaluate(() => {
      const slots = [...document.querySelectorAll('.shop-tms-panel > .shop-tms-face-cell')],
        cells = [...document.querySelectorAll('.shop-tms-box-grid .shop-tms-face-cell')];
      const placeOf = (element) => {
        const rect = element.getBoundingClientRect();
        return Math.round(rect.left) + ',' + Math.round(rect.top);
      };
      const firstTop = Math.round(cells[0].getBoundingClientRect().top);
      return {
        shown: slots.map((element) => {
          const image = element.querySelector('img');
          return image ? +image.dataset.dex : null;
        }),
        places: new Set(slots.map(placeOf)).size,
        round: [...document.querySelectorAll('#shop-tms .shop-tms-face')].every(
          (face) => getComputedStyle(face).borderRadius === '50%'
        ),
        firstRow: cells.filter((element) => Math.round(element.getBoundingClientRect().top) === firstTop).length,
      };
    });
    expectState(
      panel,
      { shown: TMS.team, places: TMS.team.length, round: true, firstRow: GRID_COLUMNS },
      'the Pokemon panel'
    );
  },
};
