// Two routes to one species (#139 8c part 2, Q5): Sinistea holding both Pots evolves into Polteageist through the Pot
// given to it; the Chipped Pot given is spent and the Cracked Pot kept.
'use strict';
const {
  DEX,
  openItemsBag,
  giveItem,
  waitForAsk,
  answerAsk,
  waitForSequenceEnd,
  speciesOf,
} = require('../lib/evolve.js');
const { setTeam, openTeamMenu } = require('../lib/team-menu.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const [sinistea] = await setTeam(page, [{ dex: DEX.sinistea, level: 10 }]);
    await page.evaluate(() => (G.DB.save.evoItems = { chippedpot: 1, crackedpot: 1 }));
    await openTeamMenu(page);
    await openItemsBag(page);
    await giveItem(page, 'chippedpot', 0);
    await waitForAsk(page);
    await answerAsk(page, true);
    await waitForSequenceEnd(page);
    expectState(
      { species: await speciesOf(page, sinistea), pots: await page.evaluate(() => G.DB.save.evoItems) },
      { species: DEX.polteageist, pots: { crackedpot: 1 } },
      'after the Chipped Pot'
    );
  },
};
