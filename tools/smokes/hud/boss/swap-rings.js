// A leader swap on the enemy name bar (#64, HUD-STYLE): the outgoing ring turns black, the incoming one is active and
// pulses through its 0.5 s send-in i-frames, the bar names the new Pokemon with no piece cut; once the i-frames end the
// ring holds solid. Then a fainted (benched) member's circle is dimmed.
'use strict';
const { HUD_VIEWPORT, enterGymFar, readBossBar } = require('../../lib/hud.js');
const { pollUntil, waitUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

const BLACK_STROKE = 'rgb(16, 16, 16)';

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await enterGymFar(page, 1, 2);
    const incomingName = await page.evaluate(() => G.GymArena.leaderTeam.members[1].name);
    await page.evaluate(() => G.Debug.leaderSwap(2)); // the real swap path: the arena hands the field over
    const swapped = await pollUntil(
      page,
      () => readBossBar(page),
      (bar) => bar.circles[1].active,
      'the incoming circle to be active'
    );
    expectState(
      {
        outgoing: { active: swapped.circles[0].active, stroke: swapped.circles[0].stroke },
        incomingPulsing: swapped.circles[1].pulsing,
        name: swapped.name,
        bigPieces: swapped.bigPieces,
      },
      {
        outgoing: { active: false, stroke: BLACK_STROKE },
        incomingPulsing: true,
        name: "Brock's " + incomingName,
        bigPieces: 0,
      },
      'right after the swap'
    );
    await waitUntil(page, () => !(G.GymArena.leaderTeam.active.invuln > 0));
    const settled = await pollUntil(
      page,
      () => readBossBar(page),
      (bar) => !bar.circles[1].pulsing,
      'the pulse to end'
    );
    expectState(settled.circles[1].active, true, 'the incoming ring after its i-frames');
    await page.evaluate(() => (G.GymArena.leaderTeam.members[0].dead = true));
    const fainted = await pollUntil(
      page,
      () => readBossBar(page),
      (bar) => bar.circles[0].fainted,
      'the dimmed circle'
    );
    expectState(fainted.circles[0].active, false, 'the fainted circle is active');
  },
};
