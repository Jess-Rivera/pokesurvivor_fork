// Move Trainer offer cards (Move Shop step 5, #228): every move but the one held shows as an offer, four at a time
// through a stubbed pool, with its G.MoveInfo name, a line starting with its G.MoveInfo description and a type well
// with its glyph.
'use strict';
const { startTestRun } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const OFFERS_PER_SHOP = 4;
const MIN_DESCRIPTION = 5;

module.exports = {
  async run(page) {
    await startTestRun(page);
    const result = await page.evaluate(
      ({ perShop, minDescription }) => {
        const player = G.Game.player,
          realPool = G.Moves.poolFor;
        player.moves = [G.Moves.instance('tackle')];
        player.slots = [player.moves.slice()];
        player.active = 0;
        const wanted = G.Moves.ALL.map((move) => move.id).filter((id) => id !== 'tackle');
        const bad = [];
        let cards = 0;
        for (let start = 0; start < wanted.length; start += perShop) {
          const group = wanted.slice(start, start + perShop);
          G.Moves.poolFor = () => group.slice();
          G.ShopUI.open({ kind: 'trainer', stock: new Map(), tms: null, rerolls: 1 }, () => {});
          G.ShopUI.pickMember(0);
          const shown = [...document.querySelectorAll('#scr-shop .run-shop-card:not(.is-empty)')];
          for (const id of group) {
            const card = shown.find((element) => {
              const name = element.querySelector('.run-shop-card-name');
              return name && name.textContent === G.MoveInfo.name(id);
            });
            const description = G.MoveInfo.desc(id);
            cards++;
            const right =
              card &&
              description.length >= minDescription &&
              card.querySelector('.run-shop-card-line').textContent.startsWith(description) &&
              card.querySelector('.run-shop-card-picture img');
            if (!right)
              bad.push(id + ' "' + (card ? card.textContent.replace(/\s+/g, ' ').slice(0, 90) : 'missing') + '"');
          }
          G.ShopUI.leave();
        }
        G.Moves.poolFor = realPool;
        return { cards, expected: wanted.length, bad };
      },
      { perShop: OFFERS_PER_SHOP, minDescription: MIN_DESCRIPTION }
    );
    expectState(
      { cards: result.cards, bad: result.bad },
      { cards: result.expected, bad: [] },
      'the offer cards for every move'
    );
  },
};
