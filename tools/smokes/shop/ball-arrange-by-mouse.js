// Main Menu Shop, Pokeballs (#137b): arranging the balls by mouse. A click picks a ball up and a click on another
// slot puts it down; a drag from one ball onto another swaps them; a click on a ball, then a click outside the belts,
// puts it back. Each move is saved.
'use strict';
const { openBalls, readLayout, slotCentre, dragBetween } = require('../lib/shop-balls.js');
const { waitFrames } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const BELT = {
  size: 12,
  slots: [null, 'great', null, null, null, null, 'poke', ...Array(5).fill(null)],
  unlocked: ['great'],
};

async function clickSlot(page, position) {
  const point = await slotCentre(page, position);
  await page.mouse.click(point.x, point.y);
  await waitFrames(page, 2);
}

module.exports = {
  async run(page) {
    await openBalls(page, 0, BELT);
    await clickSlot(page, 1);
    await clickSlot(page, 3);
    const moved = await readLayout(page);
    await dragBetween(page, await slotCentre(page, 3), await slotCentre(page, 6));
    await waitFrames(page, 2);
    const swapped = await readLayout(page);
    await clickSlot(page, 3);
    const between = await page.evaluate(() => {
      // between belt 1 and belt 2, on no slot
      const slot = (at) => document.querySelector('#shop-balls [data-ball-slot="' + at + '"]').getBoundingClientRect();
      const left = slot(0),
        right = slot(6);
      return { x: (left.left + left.right + right.left + right.right) / 4, y: (left.top + left.bottom) / 2 };
    });
    await page.mouse.click(between.x, between.y);
    await waitFrames(page, 2);
    const putBack = {
      layout: await readLayout(page),
      lifted: await page.evaluate(() => !!document.querySelector('#shop-balls .shop-belt-slot.is-lifted')),
    };
    expectState(
      { moved, swapped, putBack },
      {
        moved: ',,,great,,,poke,,,,,',
        swapped: ',,,poke,,,great,,,,,',
        putBack: { layout: ',,,poke,,,great,,,,,', lifted: false },
      },
      'the belt layouts'
    );
  },
};
