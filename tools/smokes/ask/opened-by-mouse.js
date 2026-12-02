// Ask dialog (#186): an ask opened while the mouse is in use shows no focus; an arrow reveals the focus and moves it
// (Left, to the confirm); moving the mouse hides it again, with the ask still open.
'use strict';
const { ASK, openAsk, readAsk } = require('../lib/ask.js');
const { tapKey, waitFrames } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const MOUSE_STEPS = 6;

async function useMouse(page) {
  await page.mouse.move(300, 300);
  await page.mouse.move(400, 380, { steps: MOUSE_STEPS });
  await waitFrames(page, 2);
}

module.exports = {
  async run(page) {
    await useMouse(page);
    await openAsk(page, ASK.question);
    const opened = (await readAsk(page)).focused;
    await tapKey(page, 'ArrowLeft');
    const arrow = (await readAsk(page)).focused;
    await useMouse(page);
    const after = await readAsk(page);
    expectState(
      { opened, arrow, mouseAgain: after.focused, open: after.open },
      { opened: [], arrow: ['ask-ok'], mouseAgain: [], open: true },
      'the focus by mouse, arrow, mouse'
    );
  },
};
