// Friendship hearts (#139 8c part 3, F9): the 8 hearts are friendship's binary digits, most significant first, and
// their tooltip reads Friendship and the value, passing the shared checks.
'use strict';
const { selectSlot } = require('../lib/evolve.js');
const { setTeam, openTeamMenu } = require('../lib/team-menu.js');
const { hoverTooltip, tooltipProblems } = require('../../smoke-tooltip-checks.js');
const { expectState } = require('../lib/expect.js');

const FRIENDSHIPS = [0, 1, 127, 128, 160, 255]; // one per team slot: both ends, each side of the top digit, a mix
const TOOLTIP_FRIENDSHIP = 127;

module.exports = {
  async run(page) {
    const uids = await setTeam(
      page,
      FRIENDSHIPS.map((friendship) => ({ dex: 1, friendship }))
    );
    await openTeamMenu(page);
    const shown = [],
      wanted = [];
    for (let slot = 0; slot < uids.length; slot++) {
      await selectSlot(page, slot, uids[slot]);
      shown.push(
        await page.$$eval('.tm-hearts .tm-heart', (hearts) =>
          hearts.map((heart) => (heart.classList.contains('is-full') ? 1 : 0)).join('')
        )
      );
      wanted.push(FRIENDSHIPS[slot].toString(2).padStart(8, '0'));
    }
    expectState(shown, wanted, 'hearts for friendship ' + FRIENDSHIPS.join(', '));
    const tooltipSlot = FRIENDSHIPS.indexOf(TOOLTIP_FRIENDSHIP);
    await selectSlot(page, tooltipSlot, uids[tooltipSlot]);
    const tip = await hoverTooltip(page, '.tm-hearts');
    const text = tip ? tip.text : '';
    expectState(
      { text, readsValue: /Friendship/.test(text) && /127/.test(text), problems: tooltipProblems(tip) },
      { text, readsValue: true, problems: [] },
      'the hearts tooltip at 127'
    );
  },
};
