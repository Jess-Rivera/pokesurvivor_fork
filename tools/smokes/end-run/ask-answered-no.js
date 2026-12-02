// Answering No to End Run (#88), by Esc, a click on No or Enter on No, puts everything back: Resume and Settings
// return to their places, End and No leave by the side they came in by, End Run has the focus, and the run is still
// paused with the menu open.
'use strict';
const { tapKey, waitUntil } = require('../lib/setup.js');
const { MENU, openMenuRun, readMenu, moveMouseToRest, waitButtonsSettled } = require('../lib/pause-menu.js');
const { askEndRun, readAsk, offBall } = require('../lib/end-run.js');
const { expectState } = require('../lib/expect.js');

const IN_PLACE_PX = 2;

const ANSWERS = {
  Esc: (page) => tapKey(page, 'Escape'),
  // The pointer rests off the ball before the click, so Settings sliding back cannot pass under it and take the focus
  // by hover (a real pointer left on No raced the slide, and lost on the work laptop, #213). The mousedown is what puts
  // the menus in mouse mode, as a real click does.
  'a click on No': async (page) => {
    await moveMouseToRest(page);
    const noButton = page.locator('.pm-button[data-action="no"]');
    await noButton.dispatchEvent('mousedown');
    await noButton.dispatchEvent('click');
  },
  'Enter on No': (page) => tapKey(page, 'Enter'),
};

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    const seen = {},
      expected = {};
    for (const [how, answer] of Object.entries(ANSWERS)) {
      await askEndRun(page);
      const side = (await readAsk(page)).side;
      await answer(page);
      await waitUntil(page, () => !G.PauseMenu.isAsking());
      await waitButtonsSettled(page);
      const back = await readAsk(page),
        menu = await readMenu(page);
      seen[how] = {
        mainButtonsBack: Math.abs(back.resume.x) < IN_PLACE_PX && Math.abs(back.settings.x) < IN_PLACE_PX,
        answersLeftByTheirSide: offBall(back.end) && offBall(back.no) && Math.sign(back.end.x) === -side,
        focus: back.focus,
        state: menu.state,
        fullyOpen: menu.fullyOpen,
      };
      expected[how] = {
        mainButtonsBack: true,
        answersLeftByTheirSide: true,
        focus: 'endRun',
        state: 'paused',
        fullyOpen: true,
      };
    }
    expectState(seen, expected, 'after each way of answering No');
  },
};
