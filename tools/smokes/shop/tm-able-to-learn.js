// Main Menu Shop, TMs (#149f): Able to Learn (on at opening) shows exactly the TMs the chosen Pokemon can use, in list
// order, none dimmed; off, every TM shows, dimmed exactly where it cannot learn it; choosing a Pokemon of another
// species redraws the cards for it.
'use strict';
const { openTms, readTms, chooseBuyer } = require('../lib/shop-tms.js');
const { waitFrames, waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const shownFor = (view) => view.cards.map((card) => ({ id: card.id, dimmed: card.dimmed }));

module.exports = {
  async run(page) {
    await openTms(page);
    const chosen = await chooseBuyer(page);
    const able = await readTms(page);
    expectState(
      shownFor(able),
      able.usable.map((id) => ({ id, dimmed: false })),
      'Able to Learn on (' + able.cards.length + ' of ' + able.all.length + ')'
    );
    await page.click('#shop-tms .shop-toggle');
    await waitFrames(page, 2);
    const all = await readTms(page);
    expectState(
      shownFor(all),
      all.all.map((id) => ({ id, dimmed: !all.usable.includes(id) })),
      'Able to Learn off'
    );
    await page.click('#shop-tms .shop-toggle');
    const other = await page.evaluate((uid) => {
      const save = G.DB.save,
        mine = G.Copies.get(save, uid).speciesID,
        cell = [...document.querySelectorAll('.shop-tms-box-grid .shop-tms-face-cell')].find(
          (element) => G.Copies.get(save, element.dataset.uid).speciesID !== mine
        );
      return cell.dataset.uid;
    }, chosen);
    await page.click('.shop-tms-box-grid .shop-tms-face-cell[data-uid="' + other + '"]');
    await waitUntil(
      page,
      (uid) => !!document.querySelector('.shop-tms-face-cell.is-chosen[data-uid="' + uid + '"]'),
      other
    );
    const redrawn = await readTms(page);
    expectState(
      shownFor(redrawn),
      redrawn.usable.map((id) => ({ id, dimmed: false })),
      'another Pokemon chosen'
    );
  },
};
