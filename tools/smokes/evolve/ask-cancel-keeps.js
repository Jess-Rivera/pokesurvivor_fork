// The Evolve ask (#139 8b, D4): on a ready Bulbasaur, Evolve is live and asks first, naming Ivysaur; Cancel leaves
// Bulbasaur as it was.
'use strict';
const { DEX, selectSlot, readEvolveButton, waitForAsk, answerAsk, speciesOf } = require('../lib/evolve.js');
const { setTeam, openTeamMenu } = require('../lib/team-menu.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const [bulbasaur] = await setTeam(page, [{ dex: DEX.bulbasaur, level: 16 }]);
    await openTeamMenu(page);
    await selectSlot(page, 0, bulbasaur);
    expectState(await readEvolveButton(page), { greyed: false }, 'Evolve on a ready Bulbasaur');
    await page.click('[data-action="evolve"]');
    expectState(/Ivysaur/.test(await waitForAsk(page)), true, 'the ask names Ivysaur');
    await answerAsk(page, false);
    expectState(await speciesOf(page, bulbasaur), DEX.bulbasaur, 'species after Cancel');
  },
};
