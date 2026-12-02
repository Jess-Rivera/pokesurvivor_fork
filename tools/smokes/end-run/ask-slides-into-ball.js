// End Run asks inside the ball (#88, PAUSE-MENU section 1): Resume and Settings leave by opposite sides (Settings by
// the side picked), End and No sit side by side in Settings' row inside the ball, End on the left; No has the focus.
// End has the red rim and a plain body; No, focused, keeps its white rim with the dark shade of white as its body.
'use strict';
const { MENU, openMenuRun } = require('../lib/pause-menu.js');
const { askEndRun, readAsk, insideBall, offBall } = require('../lib/end-run.js');
const { expectState } = require('../lib/expect.js');

const COLOUR = Object.freeze({
  red: '#e8202a',
  white: '#e7e7e7',
  green: '#38d030',
  plainBody: '#181818',
  whiteDarkBody: '#848484',
});

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    await askEndRun(page);
    const ask = await readAsk(page);
    expectState(
      {
        asking: ask.asking,
        resumeOff: offBall(ask.resume) && Math.sign(ask.resume.x) === -ask.side,
        settingsOff: offBall(ask.settings) && Math.sign(ask.settings.x) === ask.side,
        answersInside: insideBall(ask.end) && insideBall(ask.no),
        answersInSettingsRow: ask.end.y === ask.settings.y && ask.no.y === ask.settings.y,
        endLeftOfNo: ask.end.x < ask.no.x,
        focus: ask.focus,
        end: { redRim: ask.endRims.includes(COLOUR.red), body: ask.endBody },
        no: {
          whiteRim: ask.noRims.includes(COLOUR.white),
          greenRim: ask.noRims.includes(COLOUR.green),
          body: ask.noBody,
        },
      },
      {
        asking: true,
        resumeOff: true,
        settingsOff: true,
        answersInside: true,
        answersInSettingsRow: true,
        endLeftOfNo: true,
        focus: 'no',
        end: { redRim: true, body: COLOUR.plainBody },
        no: { whiteRim: true, greenRim: false, body: COLOUR.whiteDarkBody },
      },
      'End Run asking (Settings left by side ' + ask.side + ')'
    );
  },
};
