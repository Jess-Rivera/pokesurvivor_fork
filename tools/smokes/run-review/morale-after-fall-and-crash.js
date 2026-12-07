// #236 D5 (F14, #181) for a fall and a crash (opens-read-only covers a quit): after each run end, Run Review's Morale
// panel shows each member's friendship and fatigue before and after the run, equal to the save before and after the
// run end. A real crash: every run frame throws until the game's crash save ends the run. Each run banks no EVs, so
// End Run offers Return Home, which leads to the next run. Each intro is skipped by a key, so two runs fit the time limit.
'use strict';
const { startTestRun, tapKey, waitUntil } = require('../lib/setup.js');
const { MENU } = require('../lib/pause-menu.js');
const {
  faintTeamToEndRun,
  crashToEndRun,
  openRunReview,
  skipEndRunIntro,
  pressEndRunButton,
  giveMoraleCopies,
  readSavedMorale,
  checkShownMorale,
} = require('../lib/end-run.js');
const { expectState } = require('../lib/expect.js');

const ENDINGS = { fall: faintTeamToEndRun, crash: crashToEndRun };

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    const seen = {},
      expected = {};
    for (const [ending, endTheRun] of Object.entries(ENDINGS)) {
      await startTestRun(page, { team: [...MENU.team], keepAlive: false });
      const uids = await giveMoraleCopies(page);
      const savedBefore = await readSavedMorale(page, uids);
      await endTheRun(page);
      const savedAfter = await readSavedMorale(page, uids);
      await skipEndRunIntro(page);
      await openRunReview(page);
      const checks = [await checkShownMorale(page, savedBefore, savedAfter)];
      await tapKey(page, 'e');
      checks.push(await checkShownMorale(page, savedBefore, savedAfter));
      seen[ending] = checks.map((check) => check.seen);
      expected[ending] = checks.map((check) => check.expected);
      await tapKey(page, 'Escape');
      await waitUntil(page, () => G.EndRun.isOpen() && !G.PauseMenu.isOpen());
      await pressEndRunButton(page, 'home');
      await waitUntil(page, () => G.Game.state === 'ui');
    }
    expectState(seen, expected, 'the Morale panel against the save after a fall and a crash');
  },
};
