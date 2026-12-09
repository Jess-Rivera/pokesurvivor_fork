// The bond screen by keys (#222), with a full team: the arrows go through the team in its grid, then the slots in their
// row, then the button, and sideways never leaves a row of pieces. In "Bond move?", which opens on Cancel, the arrows
// and the movement keys (A and D) both move between the answers.
'use strict';
const { giveSlots, setBonds, winGym, waitForBondScreen, waitForRun, readBond } = require('../lib/bond.js');
const { startTestRun, waitFrames, waitUntil, tapKey } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const TEAM_OF_SIX = [7, 4, 1, 25, 16, 19];

/** The item the keys' cursor rings, by its cursor id. */
const readCursor = (page) =>
  page.evaluate(() => {
    const ring = document.querySelector('#scr-bond .cursor-ring'),
      item = ring ? ring.closest('[data-cursor-id]') : document.querySelector('#scr-bond [data-cursor-shown]');
    return item ? item.dataset.cursorId : null;
  });
const readAnswer = (page) =>
  page.evaluate(() =>
    ['ask-ok', 'ask-no'].find((id) =>
      document.querySelector('#' + id + ' .glitch-button').classList.contains('focused')
    )
  );

async function expectSteps(page, steps) {
  for (const [key, expected] of steps) {
    await tapKey(page, key);
    await waitFrames(page, 2);
    expectState(await readCursor(page), expected, 'the cursor after ' + key);
  }
}

module.exports = {
  async run(page) {
    await startTestRun(page, { team: TEAM_OF_SIX });
    for (let index = 0; index < TEAM_OF_SIX.length; index++) await giveSlots(page, index, [1, 1, 1, 1]);
    await setBonds(page, 1);
    await winGym(page);
    await waitForBondScreen(page);
    await expectSteps(page, [
      ['ArrowDown', 'row-3'],
      ['d', 'row-4'],
      ['ArrowRight', 'row-5'],
      ['ArrowRight', 'row-5'],
      ['ArrowDown', 'back'],
      ['ArrowUp', 'row-5'],
      ['ArrowUp', 'row-2'],
      ['ArrowLeft', 'row-1'],
      ['ArrowLeft', 'row-0'],
      ['Enter', 'slot-0'],
      ['ArrowRight', 'slot-1'],
      ['d', 'slot-2'],
      ['ArrowRight', 'slot-3'],
      ['ArrowRight', 'slot-3'],
      ['ArrowDown', 'back'],
      ['ArrowUp', 'slot-3'],
      ['ArrowUp', 'row-5'],
      ['ArrowDown', 'slot-3'],
      ['ArrowLeft', 'slot-2'],
      ['ArrowLeft', 'slot-1'],
      ['ArrowLeft', 'slot-0'],
      ['ArrowUp', 'row-3'],
      ['ArrowDown', 'slot-0'],
      ['Enter', 'slot-1'],
    ]);
    await tapKey(page, 'Enter');
    await waitUntil(page, () => G.UI.isOpen('scr-ask'));
    const answers = [await readAnswer(page)];
    for (const key of ['a', 'd', 'ArrowLeft']) {
      await tapKey(page, key);
      answers.push(await readAnswer(page));
    }
    expectState(answers, ['ask-no', 'ask-ok', 'ask-no', 'ask-ok'], 'the answer on opening, then after A, D and Left');
    await tapKey(page, 'Enter');
    await waitForRun(page);
    const after = await readBond(page);
    expectState([after.bonds, after.sizes[0]], [0, [2, 1, 1]], 'after Bond by keys');
  },
};
