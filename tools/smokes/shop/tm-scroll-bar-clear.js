// Main Menu Shop, TMs layout (2026-11-18: at 584 px the bar covered the third card's rim): the TM cards' scroll bar
// (its track, and the wider thumb when the cards overflow) starts right of every card, and the Pokemon panel starts
// right of the bar.
'use strict';
const { openTms, chooseBuyer } = require('../lib/shop-tms.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openTms(page);
    await chooseBuyer(page);
    const layout = await page.evaluate(() => {
      const rect = (element) => element.getBoundingClientRect(),
        list = document.querySelector('#shop-tms .shop-tms-list'),
        barParts = [...list.querySelectorAll('.hud-scroll-track, .hud-scroll-thumb')]
          .map(rect)
          .filter((part) => part.width > 0),
        cards = [...list.querySelectorAll('.shop-card')],
        panel = document.querySelector('#shop-tms .shop-tms-panel');
      const barLeft = Math.min(...barParts.map((part) => part.left)),
        barRight = Math.max(...barParts.map((part) => part.right)),
        cardsRight = Math.max(...cards.map((card) => rect(card).right));
      return {
        barClearsCards: barParts.length > 0 && cards.length > 0 && barLeft > cardsRight,
        panelClearsBar: barParts.length > 0 && rect(panel).left > barRight,
      };
    });
    expectState(layout, { barClearsCards: true, panelClearsBar: true }, 'the TM scroll bar');
  },
};
