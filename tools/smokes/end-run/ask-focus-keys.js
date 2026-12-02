// While End Run asks (#88): Move_Left moves the focus to End (its rim stays red, its body goes dark red, never a green
// rim; No turns plain with its white rim), Up does nothing, Move_Right brings the focus back to No.
'use strict';
const { tapKey } = require('../lib/setup.js');
const { MENU, openMenuRun } = require('../lib/pause-menu.js');
const { askEndRun, readAsk } = require('../lib/end-run.js');
const { expectState } = require('../lib/expect.js');

const COLOUR = Object.freeze({
  red: '#e8202a',
  white: '#e7e7e7',
  green: '#38d030',
  darkRed: '#7c1016',
  plain: '#181818',
});

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    await askEndRun(page);
    await tapKey(page, 'ArrowLeft');
    const onEnd = await readAsk(page);
    await tapKey(page, 'ArrowUp');
    const afterUp = (await readAsk(page)).focus;
    await tapKey(page, 'ArrowRight');
    const afterRight = (await readAsk(page)).focus;
    expectState(
      {
        onEnd: {
          focus: onEnd.focus,
          endRedRim: onEnd.endRims.includes(COLOUR.red),
          endGreenRim: onEnd.endRims.includes(COLOUR.green),
          endBody: onEnd.endBody,
          noWhiteRim: onEnd.noRims.includes(COLOUR.white),
          noBody: onEnd.noBody,
        },
        afterUp,
        afterRight,
      },
      {
        onEnd: {
          focus: 'end',
          endRedRim: true,
          endGreenRim: false,
          endBody: COLOUR.darkRed,
          noWhiteRim: true,
          noBody: COLOUR.plain,
        },
        afterUp: 'end',
        afterRight: 'no',
      },
      'the keys while asking'
    );
  },
};
