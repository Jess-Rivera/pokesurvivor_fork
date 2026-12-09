// The detail panel's Pokemon changes (#89, #233 D7 and Q1): the next arrow shows the next member (its HP numbers and
// bar follow), the previous arrow goes back, E and Q step and wrap past the empty slot, a roster face click shows that
// member, an empty face click changes nothing, Right (a move key) changes nothing, and the shown face alone is
// selected. Through it all the menu stays open with its focus untouched.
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
    await page.click('.pm-detail .tm-step-arrow[data-step="next"]');
    const next = await readDetail(page);
    slots.push(next.slot);
    await page.click('.pm-detail .tm-step-arrow[data-step="prev"]');
    slots.push((await readDetail(page)).slot);
    for (const key of ['e', 'q', 'q']) {
      await tapKey(page, key);
      slots.push((await readDetail(page)).slot);
    }
    await page.click('.pm-roster-face[data-slot="1"]');
    const clicked = await readDetail(page);
    slots.push(clicked.slot);
    await page.click('.pm-roster-face.is-empty >> nth=0');
    slots.push((await readDetail(page)).slot);
    await tapKey(page, 'ArrowRight');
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
        clicked: { rosterShown: clicked.rosterShown, selectedFaces: clicked.selectedFaces },
        menu: { fullyOpen: menu.fullyOpen, focus: menu.focus },
      },
      {
        // the team fills slots 0, 1 and 3: prev, next and the keys skip slot 2; the face clicked is slot 1
        slots: [0, 1, 0, 1, 0, 3, 1, 1, 1],
        next: { name: next.member.name, hpText: next.member.hpText, fillMatches: true },
        clicked: { rosterShown: 1, selectedFaces: 1 },
        menu: { fullyOpen: true, focus: focusBefore },
      },
      'arrows, keys and clicks'
    );
  },
};
