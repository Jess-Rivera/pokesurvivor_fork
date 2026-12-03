// The detail panel's Pokemon changes (#89): the next arrow shows the next member (its HP numbers and bar follow), the
// previous arrow goes back, Move_Right and Move_Left step and wrap past the empty slot, a team card click shows that
// member, an empty frame click changes nothing, and through it all the menu stays open with its focus untouched.
'use strict';
const { tapKey } = require('../lib/setup.js');
const { MENU, openMenuRun, readDetail, readMenu } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');

const FILL_TOLERANCE = 0.02;

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    const focusBefore = (await readMenu(page)).focus;
    const slots = [(await readDetail(page)).slot];
    await page.click('.pm-arrow[data-step="next"]');
    const next = await readDetail(page);
    slots.push(next.slot);
    await page.click('.pm-arrow[data-step="prev"]');
    slots.push((await readDetail(page)).slot);
    for (const key of ['ArrowRight', 'ArrowLeft', 'ArrowLeft']) {
      await tapKey(page, key);
      slots.push((await readDetail(page)).slot);
    }
    await page.click('.pm-team-card >> nth=1');
    const clicked = await readDetail(page);
    slots.push(clicked.slot);
    await page.click('.pm-team-empty >> nth=0');
    slots.push((await readDetail(page)).slot);
    const menu = await readMenu(page);
    expectState(
      {
        slots,
        next: {
          name: next.name,
          hpText: next.hpText,
          fillMatches: Math.abs(next.hpFill - next.member.hpFraction) < FILL_TOLERANCE,
        },
        clickedShown: clicked.teamShown,
        menu: { fullyOpen: menu.fullyOpen, focus: menu.focus },
      },
      {
        // the team fills slots 0, 1 and 3: prev, next and the keys skip slot 2; the second card is slot 1
        slots: [0, 1, 0, 1, 0, 3, 1, 1],
        next: { name: next.member.name, hpText: next.member.hpText, fillMatches: true },
        clickedShown: 1,
        menu: { fullyOpen: true, focus: focusBefore },
      },
      'arrows, keys and clicks'
    );
  },
};
