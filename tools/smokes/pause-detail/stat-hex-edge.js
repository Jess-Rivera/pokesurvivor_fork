// The stat hex's edge (#89): at level 1 it is 300, its number sits in a break of the outer line midway between HP
// and Atk, a tiny level 1 stat is drawn at 10% of the radius, and the level 1 shape is in the first type colour. The
// edge steps 300, 600, 1000 with HP read at mainline size, and past 1000 a value clamps to the rim.
'use strict';
const { MENU, openMenuRun, showStatHex, reopenPauseMenu, readHex } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');

const PLACE_TOLERANCE_PX = 1.5;
const REACH_DIGITS = 2;
const TINY_STAT_REACH = 0.1;
const MAINLINE_HP_TO_EDGE = [
  [250, 300],
  [400, 600],
  [700, 1000],
  [1500, 1000],
];

/** How far HP's tip reaches on the outermost band, as a share of the radius. */
const readHpReach = (page) =>
  page.evaluate(() => {
    const hexBox = document.querySelector('.pm-hex'),
      tipY = hexBox
        .querySelector('.pm-hex-run')
        .getAttribute('d')
        .match(/M[0-9.]+ ([0-9.]+)/)[1];
    return (hexBox.offsetHeight / 2 + 2 - +tipY) / +hexBox.dataset.radius;
  });

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    await showStatHex(page);
    const hex = await readHex(page);
    expectState(
      {
        edge: hex.edge,
        edgeLabel: hex.edgeLabel,
        edgeOpen: hex.edgeOpen,
        labelMidSide: hex.edgeLabelAt.every((at, axis) => Math.abs(at - hex.sideMiddle[axis]) < PLACE_TOLERANCE_PX),
        hpStartReach: +hex.hpStartReach.toFixed(REACH_DIGITS),
        startInTypeColour: hex.startFill === hex.typeColour,
      },
      {
        edge: 300,
        edgeLabel: '300',
        edgeOpen: true,
        labelMidSide: true,
        hpStartReach: TINY_STAT_REACH,
        startInTypeColour: true,
      },
      'at level 1'
    );
    const steps = [];
    for (const [mainlineHp] of MAINLINE_HP_TO_EDGE) {
      await page.evaluate((value) => (G.Game.player.maxHp = value * G.Stats.HP_SCALAR), mainlineHp);
      await reopenPauseMenu(page);
      steps.push([mainlineHp, (await readHex(page)).edge, +(await readHpReach(page)).toFixed(REACH_DIGITS)]);
    }
    expectState(
      steps,
      MAINLINE_HP_TO_EDGE.map(([mainlineHp, edge]) => [mainlineHp, edge, +Math.min(1, mainlineHp / edge).toFixed(2)]),
      'mainline HP, edge, HP reach'
    );
  },
};
