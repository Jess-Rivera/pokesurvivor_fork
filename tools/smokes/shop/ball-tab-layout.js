// Main Menu Shop, Pokeballs layout (#137c): belt 3 ends a small pad (1 to 20 px) in from the pane's right edge; the
// belts go 1, 2, 3 left to right, each showing its number; the belt Buy is on Exit's row, left of Exit; Sell is above
// Exit, right-aligned with it, between the belts and Exit; every label fits its button; the card list's scroll bar is
// clear of the cards and of the belt Buy.
'use strict';
const { openBalls } = require('../lib/shop-balls.js');
const { expectState } = require('../lib/expect.js');

const RIGHT_PAD_MAX = 20;

module.exports = {
  async run(page) {
    await openBalls(page, 0);
    const layout = await page.evaluate(() => {
      const pane = document.querySelector('.shop-balls-pane'),
        belts = [...pane.querySelectorAll('.shop-belt')],
        rect = (element) => element && element.getBoundingClientRect(),
        exit = rect(document.querySelector('#scr-gacha .shop-exit')),
        sell = rect(pane.querySelector('.shop-sell')),
        buy = rect(pane.querySelector('.shop-belt-buy')),
        lastBelt = belts[belts.length - 1];
      const barParts = [
        ...pane.querySelectorAll('.shop-ball-list .hud-scroll-track, .shop-ball-list .hud-scroll-thumb'),
      ]
        .map(rect)
        .filter((part) => part.width > 0);
      const barLeft = Math.min(...barParts.map((part) => part.left)),
        barRight = Math.max(...barParts.map((part) => part.right)),
        cardsRight = Math.max(
          ...[...pane.querySelectorAll('.shop-ball-list .shop-card')].map((card) => rect(card).right)
        );
      return {
        rightPad: pane.offsetWidth - (lastBelt.offsetLeft + lastBelt.offsetWidth),
        inOrder: belts.every((belt, index) => !index || belt.offsetLeft > belts[index - 1].offsetLeft),
        numbers: belts.map((belt) =>
          (belt.querySelector('.ball-belt-number') || { textContent: '' }).textContent.trim()
        ),
        buyOnExitRow: !!buy && Math.abs(buy.top - exit.top) < 1 && buy.right < exit.left,
        sellOverExit:
          !!sell && Math.abs(sell.right - exit.right) < 1 && sell.bottom < exit.top && sell.top > rect(lastBelt).bottom,
        labelsFit: [...pane.querySelectorAll('.shop-sell, .shop-belt-buy')].every((host) => {
          const button = host.querySelector('button');
          return button.querySelector('span').getBoundingClientRect().width <= button.getBoundingClientRect().width;
        }),
        barClearsCards: barParts.length > 0 && barLeft > cardsRight,
        buyClearsBar: !buy || (barParts.length > 0 && buy.left > barRight),
      };
    });
    expectState(
      { ...layout, rightPad: layout.rightPad > 0 && layout.rightPad <= RIGHT_PAD_MAX },
      {
        rightPad: true,
        inOrder: true,
        numbers: ['1', '2', '3'],
        buyOnExitRow: true,
        sellOverExit: true,
        labelsFit: true,
        barClearsCards: true,
        buyClearsBar: true,
      },
      'the Pokeballs layout (right pad ' + layout.rightPad + ' px)'
    );
  },
};
