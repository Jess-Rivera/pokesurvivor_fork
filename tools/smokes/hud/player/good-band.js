// The good chip band (#76, #218): five raises, REG, four berries, two type guards and the altar power are 13 effects,
// shown as 11 chips and "+2"; the band sits at its fixed lines with the bad band empty; ATK is solid in the Attack
// stat colour with a timer, the Occa guard in the Fire type colour, REG in the Unified effect colour; buffs alone bring
// no Shake Off prompt.
'use strict';
const { HUD_VIEWPORT, startPanelRun, readPlayerPanel, chipLabels, readPanelLayout } = require('../../lib/hud.js');
const { pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

const ATTACK = 'color.stat.attack.base',
  REGEN = 'color.effect.regen.fill',
  FIRE = 'color.type.fire.base';

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startPanelRun(page);
    await page.evaluate(() => {
      const player = G.Game.player;
      const timed = (key, stages) => (player.stgTeam[key] = [{ n: stages, t: 20, dur: 20, src: 'smoke' }]);
      for (const stat of G.Stages.STATS) timed(stat, 2);
      for (const key of ['regen', 'pct_def', 'pct_spd', 'crit', 'drop', 'guard_fire', 'guard_water']) timed(key, 1);
      player.power = { def: { id: 'dmg', color: '#ff5f6d', off() {} }, t: 20, dur: 25 };
    });
    const panel = await pollUntil(
      page,
      () => readPlayerPanel(page),
      (state) => state.chips.length === 12,
      '12 chips'
    );
    const { layout, chip, height, colours } = await readPanelLayout(page, [ATTACK, REGEN, FIRE]);
    const lowerTop = height - layout.bands.goodY - chip.height;
    const { chips } = panel;
    expectState(
      {
        labels: chipLabels(chips),
        lineTops: [chips[0].top, chips[6].top],
        attack: [chips[0].fill, chips[0].timer],
        regen: chips[5].fill,
        occa: chips[10].fill,
        prompt: panel.prompt,
      },
      {
        labels: 'ATK DEF SPA SPD SPE REG KEE MAR LAN PIN OCC +2',
        lineTops: [lowerTop, lowerTop - chip.height - layout.bands.lineGap],
        attack: [colours[ATTACK].hex, true],
        regen: colours[REGEN].hex,
        occa: colours[FIRE].hex,
        prompt: null,
      },
      'the full good band'
    );
  },
};
