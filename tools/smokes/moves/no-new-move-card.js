// Level-ups (Move Shop step 5, Jess 2026-11-05): with a free move slot and a learnable pool, a level-up never offers
// a New Move card, since moves come from the shops.
'use strict';
const { startTestRun } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const OFFERS_ROLLED = 30;
const CARDS_PER_OFFER = 3;

module.exports = {
  async run(page) {
    await startTestRun(page);
    const offered = await page.evaluate(
      ({ rolls, cardsPerOffer }) => {
        const player = G.Game.player,
          roster = G.Game.roster;
        player.moves = [G.Moves.instance('tackle')];
        player.slots = [player.moves.slice()];
        let newMoveCards = 0;
        for (let roll = 0; roll < rolls; roll++)
          newMoveCards += G.LevelUp.offer(player, cardsPerOffer, roster).filter(
            (card) => card.type === 'new' || card.family === 'newmove'
          ).length;
        return { newMoveCards, newMoveFamily: 'newmove' in G.LevelUp.teamFamilies(player, roster) };
      },
      { rolls: OFFERS_ROLLED, cardsPerOffer: CARDS_PER_OFFER }
    );
    expectState(offered, { newMoveCards: 0, newMoveFamily: false }, OFFERS_ROLLED + ' level-up offers');
  },
};
