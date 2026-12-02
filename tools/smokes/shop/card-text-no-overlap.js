// Main Menu Shop, Team Items (the Teacup fix): on every card the name ends above the description and the description
// above the button, so a name that wraps to two lines ("Unremarkable Teacup") pushes its description down.
'use strict';
const { SHOP, openTeamItems } = require('../lib/shop.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openTeamItems(page, SHOP.rich);
    const overlapping = await page.evaluate(() =>
      [...document.querySelectorAll('#shop-items .shop-card')]
        .filter((card) => {
          const name = card.querySelector('.shop-card-name').getBoundingClientRect(),
            description = card.querySelector('.shop-card-description').getBoundingClientRect(),
            button = card.querySelector('button').getBoundingClientRect();
          return name.bottom > description.top || description.bottom > button.top;
        })
        .map((card) => card.dataset.item)
    );
    expectState(overlapping, [], 'cards drawing text over text');
  },
};
