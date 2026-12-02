// Main Menu Shop, Pokeballs (#149e, #137c, #128 S6): one pictured card per catalog ball, in catalog order; an
// unlocked tier is lit and reads "Buy <price>", a locked tier with an unlock price is dimmed and reads
// "Unlock <price>", every other ball dimmed "Unlock"; a dimmed card keeps its button lit; with no coins every button
// shows the refused look.
'use strict';
const { readBalls, openBalls } = require('../lib/shop-balls.js');
const { shortPrices, showsPrice } = require('../lib/shop.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openBalls(page, 0);
    const balls = await readBalls(page);
    const shorts = await shortPrices(
      page,
      balls.catalog.flatMap((ball) => [ball.price, ball.unlockPrice])
    );
    const labelRight = (card, ball) => {
      if (ball.unlocked) return card.label.startsWith('Buy') && showsPrice(card.label, shorts, ball.price);
      if (ball.unlockPrice) return card.label.startsWith('Unlock') && showsPrice(card.label, shorts, ball.unlockPrice);
      return card.label === 'Unlock';
    };
    const shown = balls.cards.map((card, index) => {
      const ball = balls.catalog[index] || {};
      return {
        id: card.id,
        name: card.name,
        pictured: card.pictured,
        dimmed: card.dimmed,
        buttonLit: card.buttonLit,
        refused: card.refused,
        labelRight: labelRight(card, ball),
      };
    });
    expectState(
      shown,
      balls.catalog.map((ball) => ({
        id: ball.id,
        name: ball.name,
        pictured: true,
        dimmed: !ball.unlocked,
        buttonLit: !ball.unlocked,
        refused: true,
        labelRight: true,
      })),
      'the ball cards'
    );
  },
};
