// The team panel (#89): a card per member and an empty frame per empty slot, no frame of its own behind the cards,
// and the shown Pokemon's card alone carries the green portrait stroke.
'use strict';
const { MENU, openMenuRun, readDetail } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    const detail = await readDetail(page);
    const frame = await page.evaluate(() => {
      const style = getComputedStyle(document.querySelector('.pm-panel-team'));
      return { background: style.backgroundColor, border: style.borderTopWidth, shadow: style.boxShadow };
    });
    expectState(
      {
        cards: detail.cards,
        emptyFrames: detail.emptyFrames,
        frame,
        cardsWithShownStroke: detail.cardsWithShownStroke,
        teamShown: detail.teamShown,
      },
      {
        cards: 3,
        emptyFrames: 3,
        frame: { background: 'rgba(0, 0, 0, 0)', border: '0px', shadow: 'none' },
        cardsWithShownStroke: 1,
        teamShown: detail.slot,
      },
      'the team panel'
    );
  },
};
