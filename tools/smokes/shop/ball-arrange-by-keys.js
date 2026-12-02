// Main Menu Shop, Pokeballs (#137b): arranging the balls by keys. Enter on a ball picks it up and Space on another
// slot puts it down (one key set): onto an empty slot it moves, onto a ball the two swap, and it can cross to belt 2;
// each move is saved. Esc with a ball picked up puts it back and the Shop stays open.
'use strict';
const { openBalls, readLayout } = require('../lib/shop-balls.js');
const { cursorTo } = require('../lib/shop.js');
const { tapKey } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const BELT = { size: 12, slots: ['great', 'poke', ...Array(10).fill(null)], unlocked: ['great'] };

async function moveByKeys(page, from, to) {
  await cursorTo(page, 'slot-' + from);
  await tapKey(page, 'Enter');
  await cursorTo(page, 'slot-' + to);
  await tapKey(page, 'Space');
  return readLayout(page);
}

module.exports = {
  async run(page) {
    await openBalls(page, 0, BELT);
    const moved = await moveByKeys(page, 0, 2);
    const swapped = await moveByKeys(page, 1, 2);
    const across = await moveByKeys(page, 2, 6);
    await cursorTo(page, 'slot-1');
    await tapKey(page, 'Enter');
    const lifted = await page.evaluate(() => !!document.querySelector('#shop-balls .shop-belt-slot.is-lifted'));
    await cursorTo(page, 'slot-4');
    await tapKey(page, 'Escape');
    const afterEscape = {
      layout: await readLayout(page),
      lifted: await page.evaluate(() => !!document.querySelector('#shop-balls .shop-belt-slot.is-lifted')),
      shopOpen: await page.evaluate(() => G.UI.isOpen('scr-gacha')),
    };
    expectState(
      { moved, swapped, across, lifted, afterEscape },
      {
        moved: ',poke,great,,,,,,,,,',
        swapped: ',great,poke,,,,,,,,,',
        across: ',great,,,,,poke,,,,,',
        lifted: true,
        afterEscape: { layout: ',great,,,,,poke,,,,,', lifted: false, shopOpen: true },
      },
      'the belt layouts'
    );
  },
};
