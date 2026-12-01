// Keep or sell (#146): Make Room opens the Team menu; a box copy sold there frees a place; Escape comes back to the
// list showing 4 free places with the marks kept; then a click on the last row (Pidgey) keeps it with the freed place.
'use strict';
const { openListAfterFall, waitForList } = require('../lib/keep-sell.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openListAfterFall(page, 3);
    await page.click('[data-cursor-id="make-room"]');
    const inTeamMenu = await waitForList(page, (view) => view.teamMenuOpen, 'the Team menu');
    await page.evaluate(() => {
      const caterpie = G.DB.save.box.find((copy) => copy.d === 10);
      G.Copies.sell(G.DB.save, G.Copies.longId(caterpie.u));
      G.DB.commit();
    });
    await page.keyboard.press('Escape');
    const back = await waitForList(page, (view) => view.open && !view.teamMenuOpen, 'the list again');
    await page.click('#ks-window [data-cursor-id="row-4"]');
    const kept = await waitForList(page, (view) => view.keeps[4] === true, 'Pidgey kept');
    expectState(
      {
        teamMenuWithListClosed: inTeamMenu.teamMenuOpen && !inTeamMenu.open,
        counterShowsFour: /of 4 free places/.test(back.counter || ''),
        marksAfterReturn: back.keeps,
        marksAfterPidgey: kept.keeps,
      },
      {
        teamMenuWithListClosed: true,
        counterShowsFour: true,
        marksAfterReturn: [true, true, true, false, false],
        marksAfterPidgey: [true, true, true, false, true],
      },
      'Make Room and back (counter: ' + back.counter + ')'
    );
  },
};
