// Move tooltips (#102, the pause menu's move rows through G.Sheet.moveTipOf): every move's tooltip names the move and
// shows no "undefined" or "NaN", and its row summary is not empty; the routed moves' first line carries their folded
// numbers (cadence, power, area, size or length) for at least ROUTED_WITH_NUMBERS of them.
'use strict';
const { startTestRun } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const ROUTED_WITH_NUMBERS = 55;

module.exports = {
  async run(page) {
    await startTestRun(page);
    const result = await page.evaluate(() => {
      const player = G.Game.player,
        bad = [];
      let routedWithNumbers = 0;
      for (const move of G.Moves.ALL) {
        const instance = G.Moves.instance(move.id);
        player.moves = [instance];
        player.slots = [[instance]];
        const tip = G.Sheet.moveTipOf(player, instance),
          summary = G.Sheet.summaryOf(player, instance),
          text = tip.name + ' ' + tip.lines.join(' ') + ' ' + summary;
        if (!tip.name.includes(G.MoveInfo.name(move.id)) || !String(summary).trim() || /undefined|NaN/.test(text))
          bad.push(move.id + ' "' + text.replace(/\s+/g, ' ').slice(0, 90) + '"');
        if (G.MoveRoute.routed(move.id) && /every|Power|area|size|length|×/.test(tip.lines[0] || ''))
          routedWithNumbers++;
      }
      return { bad, routedWithNumbers };
    });
    expectState(
      { bad: result.bad, enoughRoutedNumbers: result.routedWithNumbers >= ROUTED_WITH_NUMBERS },
      { bad: [], enoughRoutedNumbers: true },
      'move tooltips (' + result.routedWithNumbers + ' routed moves with numbers)'
    );
  },
};
