// Two ready branches (#139 8b, D5): Applin holding both apples opens a popup with Flapple and Appletun; the portrait
// clicked asks for that species (Appletun) and is the species it becomes; only that branch's apple (the Sweet Apple)
// is spent.
'use strict';
const { DEX, selectSlot, waitForAsk, answerAsk, waitForSequenceEnd, speciesOf } = require('../lib/evolve.js');
const { setTeam, openTeamMenu } = require('../lib/team-menu.js');
const { waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const [applin] = await setTeam(page, [{ dex: DEX.applin, level: 1 }]);
    await page.evaluate(() => (G.DB.save.evoItems = { tartapple: 1, sweetapple: 1 }));
    await openTeamMenu(page);
    await selectSlot(page, 0, applin);
    await page.click('[data-action="evolve"]');
    await waitUntil(page, () => !!document.querySelector('.evo-branch-popup [data-branch]'));
    const branches = await page.evaluate(() =>
      [...document.querySelectorAll('.evo-branch-popup [data-branch]')].map((portrait) => +portrait.dataset.branch)
    );
    expectState(
      branches.sort((a, b) => a - b),
      [DEX.flapple, DEX.appletun],
      'the branch portraits'
    );
    await page.click(`.evo-branch-popup [data-branch="${DEX.appletun}"]`);
    expectState(/Appletun/.test(await waitForAsk(page)), true, 'the ask names Appletun');
    await answerAsk(page, true);
    await waitForSequenceEnd(page);
    expectState(
      { species: await speciesOf(page, applin), apples: await page.evaluate(() => G.DB.save.evoItems) },
      { species: DEX.appletun, apples: { tartapple: 1 } },
      'after clicking Appletun'
    );
  },
};
