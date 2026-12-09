// The bond toasts (#222, decision 2026-12-09-222-bond-pick-slice-opening): the nine refusals, each by what refused it
// (the B key's in the stack). The toast for a Pokemon that can bond: move-shop/bond-waits-for-leave.js.
'use strict';
const {
  startBondRun,
  giveSlots,
  setBonds,
  waitForBondScreen,
  waitForRun,
  clickItem,
  cursorItem,
} = require('../lib/bond.js');
const { tapKey, waitFrames } = require('../lib/setup.js');
const {
  newestToastText,
  closeShownToasts,
  waitForNoToasts,
  readToastByAnchor,
  waitForToastSettled,
} = require('../lib/toast.js');
const { expectState } = require('../lib/expect.js');

async function expectToast(page, act, text, what) {
  await closeShownToasts(page);
  await waitForNoToasts(page, 'no toast before ' + what);
  await act();
  await waitFrames(page, 2);
  expectState(await newestToastText(page), text, what);
}

module.exports = {
  async run(page) {
    const pressBond = () => tapKey(page, 'b'),
      click = (id) => () => clickItem(page, id);
    await startBondRun(page, { slots: [[1, 1], [1]], bonds: 0 });
    await expectToast(page, pressBond, 'No bond to use. Beat a Gym Leader to earn one.', 'B with no bond');
    await setBonds(page, 1);
    await page.evaluate(() => Object.defineProperty(G.GymArena, 'inArena', { get: () => window.smokeInArena }));
    await page.evaluate(() => (window.smokeInArena = true));
    await expectToast(page, pressBond, "You can't bond during a gym fight.", 'B in a gym fight');
    await page.evaluate(() => (window.smokeInArena = false));
    await giveSlots(page, 0, [1]);
    await expectToast(page, pressBond, 'No one can bond yet. Learn another move first.', 'B with nobody able');
    await giveSlots(page, 0, [2, 1]);
    await pressBond();
    await waitForBondScreen(page);
    await expectToast(page, click('row-1'), 'Needs two unbonded moves. Learn another first.', 'a lone move');
    await waitForToastSettled(page);
    expectState((await readToastByAnchor(page, cursorItem('row-1'))).byAnchor, true, 'the toast by its row');
    await clickItem(page, 'row-0');
    await expectToast(page, click('slot-0'), 'Already bonded. Pick an unbonded move.', 'a bonded slot');
    await expectToast(page, () => tapKey(page, 'i'), 'Already bonded. Pick an unbonded move.', 'its key');
    await clickItem(page, 'back');
    await clickItem(page, 'back');
    await waitForRun(page);

    await giveSlots(page, 1, [2]);
    await pressBond();
    await waitForBondScreen(page);
    await expectToast(page, click('row-1'), 'No move left to add. Learn another first.', 'a bond, nothing to add');
    await clickItem(page, 'back');
    await waitForRun(page);
    await giveSlots(page, 1, [4, 1]);
    await pressBond();
    await waitForBondScreen(page);
    await expectToast(
      page,
      click('row-1'),
      'This bond is full. Learn two unbonded moves to start another.',
      'a full bond'
    );
    await clickItem(page, 'back');
    await waitForRun(page);
    const skillFound = await page.evaluate(() => {
      const fainted = G.Game.roster[1],
        lead = G.Game.roster[0];
      fainted.hp = 0;
      fainted.dead = true;
      const skill = Object.keys(G.MoveDefs).find((id) => G.MoveEffects.skillOf(G.MoveDefs[id]));
      const move = G.Moves.instance(skill, 1);
      lead.moves.push(move);
      lead.slots.push([move]);
      return !!lead.skillAt(lead.slots.length - 1);
    });
    expectState(skillFound, true, 'a skill in the last slot');
    await pressBond();
    await waitForBondScreen(page);
    await expectToast(page, click('row-1'), "Fainted Pokémon can't bond. Pick another.", 'a fainted Pokemon');
    await clickItem(page, 'row-0');
    await expectToast(page, click('slot-2'), "Skills can't bond. Pick a move.", 'a skill');
  },
};
