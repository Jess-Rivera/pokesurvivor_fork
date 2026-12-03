// The exhausted arrow (#139 8c part 3, F9): the down arrow (.portrait-exhausted) shows exactly from 80% fatigue, on
// the slot portrait, the Pokebox grid portrait and the lifted portrait; at 79.99% it shows nowhere.
'use strict';
const { setTeam, openTeamMenu } = require('../lib/team-menu.js');
const { waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const [justUnder, exhausted] = await setTeam(page, [
      { dex: 64, fatigue: 0.7999 },
      { dex: 64, fatigue: 0.8 },
    ]);
    await openTeamMenu(page);
    const arrows = await page.evaluate(
      (uids) => {
        const hasArrow = (element) => !!element && !!element.querySelector('.portrait-exhausted');
        return {
          slots: [0, 1].map((slot) => hasArrow(document.querySelector(`.tm-slot[data-cursor-id="slot-${slot}"]`))),
          grid: uids.map((uid) => hasArrow(document.querySelector(`[data-cursor-id="copy-${uid}"]`))),
          gridCellsFound: uids.every((uid) => !!document.querySelector(`[data-cursor-id="copy-${uid}"]`)),
          total: document.querySelectorAll('.portrait-exhausted').length,
        };
      },
      [justUnder, exhausted]
    );
    expectState(
      arrows,
      { slots: [false, true], grid: [false, true], gridCellsFound: true, total: 2 },
      'arrows at 79.99% (slot 1) and 80% (slot 2)'
    );
    await page.hover('.tm-slot[data-cursor-id="slot-1"]');
    await page.keyboard.press('Enter');
    await waitUntil(page, () => !!document.querySelector('.tm-ghost:not(.is-hidden)'));
    expectState(
      await page.evaluate(() => !!document.querySelector('.tm-ghost:not(.is-hidden) .portrait-exhausted')),
      true,
      'the lifted portrait shows the arrow'
    );
  },
};
