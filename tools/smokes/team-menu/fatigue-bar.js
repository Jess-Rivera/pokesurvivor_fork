// The fatigue bar (#139 8c part 3, F9): it fills to the copy's fatigue with the exhausted tick at 80% of its width,
// and its tooltip reads Fatigue and the value rounded down over 100% (79.99% reads 79%), passing the shared checks.
'use strict';
const { selectSlot } = require('../lib/evolve.js');
const { setTeam, openTeamMenu } = require('../lib/team-menu.js');
const { hoverTooltip, tooltipProblems } = require('../../smoke-tooltip-checks.js');
const { expectState } = require('../lib/expect.js');

const FATIGUES = [0.5, 0.7999, 0.8];
const BAR_SLACK = 0.02; // of the bar's width: pixel rounding

/** The fill's right end and the tick's centre as fractions of the bar's width. */
function readFatigueBar(page) {
  return page.evaluate(() => {
    const bar = document.querySelector('.tm-fatigue'),
      fill = bar.querySelector('.bar-timer'),
      tick = bar.querySelector('.tm-fatigue-tick');
    const box = bar.getBoundingClientRect(),
      tickBox = tick.getBoundingClientRect();
    return {
      fill: (fill.getBoundingClientRect().right - box.left) / box.width,
      tick: (tickBox.left + tickBox.width / 2 - box.left) / box.width,
    };
  });
}

const near = (value, target) => Math.abs(value - target) < BAR_SLACK;

module.exports = {
  async run(page) {
    const uids = await setTeam(
      page,
      FATIGUES.map((fatigue) => ({ dex: 64, fatigue }))
    );
    await openTeamMenu(page);
    await selectSlot(page, 0, uids[0]);
    const half = await readFatigueBar(page);
    const halfTip = await hoverTooltip(page, '.tm-fatigue');
    expectState(
      {
        fillAtHalf: near(half.fill, 0.5),
        tickAt80: near(half.tick, 0.8),
        text: halfTip && halfTip.text,
        problems: tooltipProblems(halfTip),
      },
      { fillAtHalf: true, tickAt80: true, text: 'Fatigue50%/100%', problems: [] },
      'the bar at 50% (fill ' + half.fill.toFixed(3) + ', tick ' + half.tick.toFixed(3) + ')'
    );
    await selectSlot(page, 1, uids[1]);
    const justUnderTip = await hoverTooltip(page, '.tm-fatigue');
    expectState(justUnderTip && justUnderTip.text, 'Fatigue79%/100%', 'the tooltip at 79.99%');
    await selectSlot(page, 2, uids[2]);
    const atTick = await readFatigueBar(page);
    expectState(near(atTick.fill, 0.8), true, 'the bar at 80% fills to the tick (' + atTick.fill.toFixed(3) + ')');
  },
};
