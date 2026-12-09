// Evolve confirmed (#139 8b, E11): after Confirm the sequence plays, and while it plays the copy is already Ivysaur
// and the save was committed. The sequence ends on its own, and Ivysaur (next evolution at OOR 32) has no ready mark.
'use strict';
const {
  DEX,
  selectSlot,
  waitForAsk,
  answerAsk,
  speciesOf,
  readReadyMarks,
  waitForSequenceEnd,
} = require('../lib/evolve.js');
const { setTeam, openTeamMenu } = require('../lib/team-menu.js');
const { waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const [bulbasaur] = await setTeam(page, [{ dex: DEX.bulbasaur, level: 16 }]);
    await openTeamMenu(page);
    await selectSlot(page, 0, bulbasaur);
    await page.evaluate(() => {
      window.__commits = 0;
      const commit = G.DB.commit;
      G.DB.commit = (...args) => {
        window.__commits++;
        return commit.apply(G.DB, args);
      };
    });
    await page.click('[data-action="evolve"]');
    await waitForAsk(page);
    await answerAsk(page, true);
    await waitUntil(page, () => !!document.querySelector('.evo-sequence'));
    const during = await page.evaluate(() => ({
      playing: !!document.querySelector('.evo-sequence'),
      committed: window.__commits > 0,
    }));
    expectState(
      { ...during, species: await speciesOf(page, bulbasaur) },
      { playing: true, committed: true, species: DEX.ivysaur },
      'while the sequence plays'
    );
    await waitForSequenceEnd(page);
    expectState((await readReadyMarks(page))[0], false, "Ivysaur's ready mark");
  },
};
