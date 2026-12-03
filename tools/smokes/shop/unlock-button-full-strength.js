// Main Menu Shop, Pokeballs (#137c, #128 S6): a locked ball's card looks dimmed but its button never is: an
// affordable Great Ball Unlock is lit (picture and name dimmed, the button at full strength, not refused); Master Ball
// (no use yet) keeps its button at full strength in the refused look.
'use strict';
const { openBalls } = require('../lib/shop-balls.js');
const { expectState } = require('../lib/expect.js');

const COINS = 100000;

module.exports = {
  async run(page) {
    await openBalls(page, COINS);
    const look = await page.evaluate(() => {
      const seen = (element) => {
        let opacity = 1;
        for (let at = element; at && at.id !== 'shop-balls'; at = at.parentElement)
          opacity *= Number(getComputedStyle(at).opacity);
        return opacity;
      };
      const card = (id) => document.querySelector('#shop-balls .shop-card[data-item="' + id + '"]');
      return {
        greatButton: seen(card('great').querySelector('button')),
        greatPictureDimmed: seen(card('great').querySelector('.shop-card-icon')) < 1,
        greatNameDimmed: seen(card('great').querySelector('.shop-card-name')) < 1,
        greatRefused: card('great').querySelector('.shop-button').classList.contains('refused'),
        masterButton: seen(card('master').querySelector('button')),
        masterRefused: card('master').querySelector('.shop-button').classList.contains('refused'),
      };
    });
    expectState(
      look,
      {
        greatButton: 1,
        greatPictureDimmed: true,
        greatNameDimmed: true,
        greatRefused: false,
        masterButton: 1,
        masterRefused: true,
      },
      'the dimmed cards'
    );
  },
};
