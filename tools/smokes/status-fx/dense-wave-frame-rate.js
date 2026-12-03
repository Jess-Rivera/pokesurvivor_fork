// Frame rate (#78, CLAUDE.md performance stance): 300 enemies, every one with a status and a stat change, cost no
// visible frame rate against the same wave bare (at most 1.25 times the bare frame time plus 2 ms). Serial: timing.
'use strict';
const { startTestRun } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const WAVE = Object.freeze({ enemies: 300, settleMs: 500, frames: 180, allowedRatio: 1.25, allowedExtraMs: 2 });

/** Average frame time over WAVE.frames frames with a fresh wave, with or without statuses and stat changes. */
function frameMs(page, withStatuses) {
  return page.evaluate(
    async ({ statusesOn, wave }) => {
      G.EnemyMgr.clear();
      const you = G.Game.player,
        bag = G.Enemies.bagAt(0);
      for (let index = 0; index < wave.enemies; index++) {
        const angle = index * 2.4,
          reach = 60 + (index % 30) * 14;
        const enemy = new G.Enemy(
          bag[index % bag.length],
          you.x + Math.cos(angle) * reach,
          you.y + Math.sin(angle) * reach * 0.6,
          G.Enemies.scale(0)
        );
        enemy.maxHp = enemy.hp = 1e9;
        enemy.spd = 0;
        if (statusesOn) {
          if (index % 3 === 0) [enemy.burn, enemy.burnLeft, enemy.burnTick] = [1, 999, 999];
          else if (index % 3 === 1) enemy.stCnf = { t: 999, wa: 0, wt: 1 };
          else enemy.stMajor = { k: 'paralysis', t: 999 };
          G.Stages.add(enemy, index % 2 ? 'atk' : 'spe', index % 2 ? 1 : -1, 999, 6, null, 0, true);
        }
        G.EnemyMgr.add(enemy);
      }
      await new Promise((resolve) => setTimeout(resolve, wave.settleMs));
      const stamps = [];
      await new Promise((resolve) => {
        const tick = (now) => {
          stamps.push(now);
          if (stamps.length < wave.frames) requestAnimationFrame(tick);
          else resolve();
        };
        requestAnimationFrame(tick);
      });
      return (stamps[stamps.length - 1] - stamps[0]) / (stamps.length - 1);
    },
    { statusesOn: withStatuses, wave: WAVE }
  );
}

module.exports = {
  serial: true,
  async run(page) {
    await startTestRun(page);
    await page.evaluate(() => setInterval(() => (G.Game.player.maxHp = G.Game.player.hp = 1e9), 20));
    const bare = await frameMs(page, false);
    const busy = await frameMs(page, true);
    const limit = bare * WAVE.allowedRatio + WAVE.allowedExtraMs;
    const reading = busy.toFixed(1) + ' ms with statuses, ' + bare.toFixed(1) + ' ms bare, limit ' + limit.toFixed(1);
    expectState(busy <= limit, true, 'frame time (' + reading + ')');
  },
};
