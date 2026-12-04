// Through G.UI.toast with no time, a stacked toast lasts the store's stacked time and an anchored one its anchored
// time; with a time passed, both keep it (#209 Part E: ui.js passes an unset time through unset; decision
// 2026-12-04-209-anchored-refusals-keep-caller-time). The times are the store's, read off the game; each is on time
// when it ends no sooner and at most a few frames later, frames counted (lib/toast.js endedOnTime).
'use strict';
const { MENU } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');
const { TOAST_TEST, readToastRules, timeToasts, endedOnTime, longestFrameMs } = require('../lib/toast.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    const rules = await readToastRules(page);
    const cases = [
      { text: 'Smoke stacked default', anchored: false, designedMs: rules.stackedMs },
      { text: 'Smoke anchored default', anchored: true, designedMs: rules.anchoredMs },
      { text: 'Smoke stacked passed', anchored: false, ms: TOAST_TEST.madeUpMs, designedMs: TOAST_TEST.madeUpMs },
      { text: 'Smoke anchored passed', anchored: true, ms: TOAST_TEST.madeUpMs, designedMs: TOAST_TEST.madeUpMs },
    ];
    const { took, frameStamps } = await timeToasts(page, cases);
    const verdicts = cases.map((each, index) => ({
      toast: each.text,
      onTime: took[index] != null && endedOnTime(took[index], each.designedMs, frameStamps, MENU.timerSlackFrames),
    }));
    const tookText = took.map((ms) => (ms == null ? 'never' : Math.round(ms))).join(', ');
    const longest = Math.round(longestFrameMs(frameStamps));
    expectState(
      verdicts,
      cases.map((each) => ({ toast: each.text, onTime: true })),
      'each toast ending on time (took ' + tookText + ' ms; longest frame ' + longest + ' ms)'
    );
  },
};
