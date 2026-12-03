// Move Trainer: on the forget step, picking a slot and Buy replaces that move: the slots stay full, exactly one
// slot changes, and its new move is the offer picked.
'use strict';
const {
  openMoveShop,
  readOffers,
  answerAsk,
  fillSlots,
  openForgetStep,
  pickSlotToForget,
} = require('../lib/move-shop.js');
const { expectState } = require('../lib/expect.js');

const readMoves = (page) =>
  page.evaluate(() => ({
    slots: G.Game.player.slots.map((group) => group.map((move) => G.MoveInfo.name(move.id)).join('+')),
    forgetting: G.ShopUI.forgetting,
  }));

module.exports = {
  async run(page) {
    await openMoveShop(page, 'trainer');
    const maxMoves = await page.evaluate(() => G.Game.player.maxMoves);
    await fillSlots(page, maxMoves);
    const picked = (await readOffers(page)).offers.split('|')[0]; // openForgetStep picks the first offer
    await openForgetStep(page);
    const before = await readMoves(page);
    await pickSlotToForget(page);
    await answerAsk(page, true);
    const after = await readMoves(page);
    const changed = after.slots.filter((slot, index) => slot !== before.slots[index]);
    expectState(
      {
        forgetting: after.forgetting,
        slotCount: after.slots.length,
        changed: changed.length,
        learned: changed[0],
      },
      { forgetting: false, slotCount: maxMoves, changed: 1, learned: picked },
      'the moves after Buy on the forget confirm (' + before.slots + ' to ' + after.slots + ')'
    );
  },
};
