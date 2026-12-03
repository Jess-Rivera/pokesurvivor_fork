// The bond screen (entity model slice 2): with two links held, it offers a link to a benched member, holds the game
// for the choice, gives that member the bond group, spends exactly one link (never two), and the game plays on.
'use strict';
const { startTeamRun } = require('../lib/team.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await startTeamRun(page);
    const bond = await page.evaluate(() => {
      G.Game.swap(1);
      const bench = G.Game.roster[0],
        player = G.Game.player;
      const pool = G.Moves.poolFor(bench.mon).filter((id) => !bench.hasMove(id) && !G.MoveInfo.isBuff(id));
      for (const id of pool) if (!bench.bondOptions()) bench.addMove(id, true);
      const hasOption = !!bench.bondOptions();
      const showBond = G.RunUI.showBond;
      let shown = null;
      G.RunUI.showBond = (choices, choose) => (shown = { choices, choose });
      player.bonds = 2;
      G.Game.offerBond();
      G.RunUI.showBond = showBond;
      const result = {
        hasOption,
        opened: !!shown,
        stateDuringChoice: G.Game.state,
        benchOffered: false,
        grouped: false,
      };
      const benchChoice = shown && shown.choices.find((choice) => choice.f === bench && choice.opt);
      if (benchChoice) {
        result.benchOffered = true;
        const groupsBefore = bench.slots.filter((slot) => slot.length > 1).length;
        const opt = benchChoice.opt;
        shown.choose(bench, opt, opt.mode === 'pair' ? opt.loose.slice(0, 2) : [opt.loose[0]]);
        result.grouped =
          bench.slots.filter((slot) => slot.length > 1).length > groupsBefore ||
          bench.slots.some((slot) => slot.length > 2);
      }
      result.linksLeft = player.bonds;
      result.stateAfter = G.Game.state;
      player.bonds = 0;
      return result;
    });
    expectState(
      bond,
      {
        hasOption: true,
        opened: true,
        stateDuringChoice: 'choice',
        benchOffered: true,
        grouped: true,
        linksLeft: 1,
        stateAfter: 'playing',
      },
      'the bond on a benched member'
    );
  },
};
