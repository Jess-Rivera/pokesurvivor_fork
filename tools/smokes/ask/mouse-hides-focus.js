// Ask dialog (decision 2026-11-19-155-dialog-clean-cancel-state-and-input-modes): with the mouse in use no focus
// shows; the first Enter only reveals it (on the back-out) and the second presses it.
'use strict';
const { ASK, openAsk, readAsk } = require('../lib/ask.js');
const { tapKey, waitFrames } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const MOUSE_STEPS = 6;

module.exports = {
  async run(page) {
    await tapKey(page, 'Shift');
    await openAsk(page, ASK.question);
    await page.mouse.move(20, 20);
    await page.mouse.move(120, 140, { steps: MOUSE_STEPS });
    await waitFrames(page, 2);
    const byMouse = await readAsk(page);
    await tapKey(page, 'Enter');
    const revealed = await readAsk(page);
    await tapKey(page, 'Enter');
    const pressed = await readAsk(page);
    expectState(
      {
        byMouse: byMouse.focused,
        revealed: { open: revealed.open, focused: revealed.focused },
        pressed: { open: pressed.open, answer: pressed.answer },
      },
      { byMouse: [], revealed: { open: true, focused: ['ask-no'] }, pressed: { open: false, answer: false } },
      'the ask under the mouse, then Enter twice'
    );
  },
};
