// The enemy name bar in a gym (#64, #218, HUD-STYLE): Brock at loop 2 fields 2 Pokemon. The bar reads "Brock's <name>"
// and "Lv. <level>", starts at y 43, is 696 px wide and centred, as tall as bar.life's rows at 3 px, with its HP drawn
// as pixels (no italic label); one 48 px circle per member, 54 px apart, the first on the bar's left edge; the active
// circle is solid Rock colour with its portrait, the benched one has a black stroke.
'use strict';
const { HUD_VIEWPORT, enterGymFar, readBossBar } = require('../../lib/hud.js');
const { expectState } = require('../../lib/expect.js');

const ROCK_BASE = 'rgb(175, 169, 129)', // #AFA981
  BLACK_STROKE = 'rgb(16, 16, 16)', // #101010
  BAR_WIDTH = 696,
  BAR_TOP = 43,
  CIRCLE_SIZE = 48,
  CIRCLE_PITCH = 54,
  ART_PIXEL = 3; // the enemy name bar's art pixel (hud-boss-panel.js)

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await enterGymFar(page, 1, 2);
    const team = await page.evaluate(() =>
      G.GymArena.leaderTeam.members.map((member) => ({ name: member.name, dex: member.dex, level: member.gym.level }))
    );
    expectState(team.length, 2, 'Brock at loop 2: Pokemon fielded');
    const bar = await readBossBar(page);
    const barRows = await page.evaluate(() => G.Lib.Bar.LIFE_BAR.artRows);
    const [active, benched] = bar.circles;
    expectState(
      {
        name: bar.name,
        level: bar.level,
        panelTop: bar.panelTop,
        barWidth: bar.barWidth,
        barHeight: bar.barHeight,
        label: bar.label,
        centred: Math.abs(bar.barLeft - bar.barRightGap) <= 1,
        circleCount: bar.circles.length,
        sizes: bar.circles.map((circle) => circle.size),
        pitch: benched.left - active.left,
        firstOnBarEdge: active.left === bar.barLeft,
        active: { active: active.active, pulsing: active.pulsing, stroke: active.stroke, image: active.image },
        benched: { active: benched.active, stroke: benched.stroke },
      },
      {
        name: "Brock's " + team[0].name,
        level: 'Lv. ' + team[0].level,
        panelTop: BAR_TOP,
        barWidth: BAR_WIDTH,
        barHeight: barRows * ART_PIXEL,
        label: false,
        centred: true,
        circleCount: 2,
        sizes: [CIRCLE_SIZE, CIRCLE_SIZE],
        pitch: CIRCLE_PITCH,
        firstOnBarEdge: true,
        active: {
          active: true,
          pulsing: false,
          stroke: ROCK_BASE,
          image: 'assets/pokemon/' + team[0].dex + '/Portrait.png',
        },
        benched: { active: false, stroke: BLACK_STROKE },
      },
      "Brock's name bar"
    );
  },
};
