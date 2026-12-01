// An evolution item given to a Pokemon (#139 8c part 2, Q5): the Metal Coat on Onix opens the Evolve ask, naming
// Steelix and both items it spends (Metal Coat and Pokemon Box Link); Cancel spends nothing and Onix stays Onix.
'use strict';
const { DEX, openItemsBag, giveItem, waitForAsk, answerAsk, speciesOf } = require('../lib/evolve.js');
const { setTeam, openTeamMenu } = require('../lib/team-menu.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const [onix] = await setTeam(page, [{ dex: DEX.onix, level: 10 }]);
    await page.evaluate(() => (G.DB.save.evoItems = { metalcoat: 1, pokemonboxlink: 1 }));
    await openTeamMenu(page);
    await openItemsBag(page);
    await giveItem(page, 'metalcoat', 0);
    const ask = await waitForAsk(page);
    expectState(
      { steelix: /Steelix/.test(ask), metalCoat: /Metal Coat/.test(ask), boxLink: /Box Link/.test(ask) },
      { steelix: true, metalCoat: true, boxLink: true },
      'what the ask names'
    );
    await answerAsk(page, false);
    expectState(
      { species: await speciesOf(page, onix), items: await page.evaluate(() => G.DB.save.evoItems) },
      { species: DEX.onix, items: { metalcoat: 1, pokemonboxlink: 1 } },
      'after Cancel'
    );
  },
};
