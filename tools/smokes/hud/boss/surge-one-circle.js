// The enemy name bar on a one-Pokemon leader (#64): Lt. Surge (the old one-Pokemon body until host-model slice 12)
// shows "Lt. Surge's <name>" and one active circle in Electric colour.
'use strict';
const { HUD_VIEWPORT, enterGymFar, readBossBar } = require('../../lib/hud.js');
const { expectState } = require('../../lib/expect.js');

const ELECTRIC_BASE = 'rgb(250, 192, 0)'; // #FAC000

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await enterGymFar(page, 3, 1);
    const boss = await page.evaluate(() => {
      const enemy = G.EnemyMgr.all().find((each) => each.boss && !each.dead);
      return { name: enemy.name, isPlayer: !!enemy.isPlayer };
    });
    const bar = await readBossBar(page);
    expectState(
      {
        isPlayer: boss.isPlayer,
        name: bar.name,
        circles: bar.circles.map((circle) => ({ active: circle.active, stroke: circle.stroke })),
      },
      { isPlayer: false, name: "Lt. Surge's " + boss.name, circles: [{ active: true, stroke: ELECTRIC_BASE }] },
      "Lt. Surge's name bar"
    );
  },
};
