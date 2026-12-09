// An overworld elite's name bar (Jess, 2026-11-11): no enemy name bar before an elite; the spawn message reads "An
// elite <species> appeared!"; the bar reads "Elite <species>" with its level for run time, rounded down like the World
// Level, and no portrait circles; it hides once the elite is down.
'use strict';
const { HUD_VIEWPORT, readBossBar } = require('../../lib/hud.js');
const { startTestRun, pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startTestRun(page);
    const before = await readBossBar(page);
    const elite = await page.evaluate(() => {
      const spawned = G.Debug.elite();
      return { name: spawned.name, level: Math.floor(spawned.atkLvl), banner: (G.Spawner.banner() || {}).text };
    });
    const bar = await pollUntil(
      page,
      () => readBossBar(page),
      (state) => !!state,
      'the elite name bar'
    );
    expectState(
      { before, banner: elite.banner, name: bar.name, level: bar.level, circles: bar.circles.length },
      {
        before: null,
        banner: 'An elite ' + elite.name + ' appeared!',
        name: 'Elite ' + elite.name,
        level: 'Lv. ' + elite.level,
        circles: 0,
      },
      'the elite name bar'
    );
    await page.evaluate(() => {
      const current = G.Elites.current();
      current.hp = 0;
      current.dead = true;
    });
    await pollUntil(
      page,
      () => readBossBar(page),
      (state) => state === null,
      'the bar to hide once the elite is down'
    );
  },
};
