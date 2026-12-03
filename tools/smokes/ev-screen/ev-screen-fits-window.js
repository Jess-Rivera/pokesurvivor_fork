// The EV screen's 1920 x 1080 stage scales to the window (#104b, the kit's fitToStage): 2 / 3 at 1280 x 720, and back
// to 1 at 1920 x 1080.
'use strict';
const { MENU, stageScaleAt, expectedStageScale } = require('../lib/pause-menu.js');
const { openEvScreen } = require('../lib/ev-screen.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openEvScreen(page);
    expectState(
      {
        small: await stageScaleAt(page, '.ev-screen', MENU.smallWindow),
        full: await stageScaleAt(page, '.ev-screen', MENU.viewport),
      },
      { small: expectedStageScale(MENU.smallWindow), full: 1 },
      'the stage scale'
    );
  },
};
