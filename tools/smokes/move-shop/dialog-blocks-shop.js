// Move Trainer (#228): with every slot full, a pick on a popup slot opens "Replace X with Y?". While that dialog is
// open, another offer pick, a member pick, a slot pick and a reroll all do nothing: the offers and the moves stay.
'use strict';
const {
  openMoveShop,
  readSlots,
  readOffers,
  answerAsk,
  fillSlots,
  openForgetStep,
  pickSlotToForget,
} = require('../lib/move-shop.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openMoveShop(page, 'trainer');
    await fillSlots(page, await page.evaluate(() => G.Game.player.maxMoves));
    const pickedName = (await readOffers(page)).offers.split('|')[0]; // openForgetStep picks the first offer
    await openForgetStep(page);
    const before = { slots: await readSlots(page), ...(await readOffers(page)) };
    await pickSlotToForget(page);
    const question = await page.evaluate(() => {
      const slotIndex = [...G.Game.player.slots.keys()]
        .reverse()
        .find((index) => G.Game.player.slots[index].length === 1);
      return {
        shown: document.getElementById('ask-msg').textContent,
        expected: 'Replace ' + G.Game.player.slots[slotIndex][0].name,
      };
    });
    expectState(question.shown, question.expected + ' with ' + pickedName + '?', 'the replace question');
    await page.evaluate(() => {
      G.ShopUI.pickOffer(1);
      G.ShopUI.pickMember(0);
      G.ShopUI.pickSlot(0);
      G.ShopUI.reroll();
    });
    const under = { slots: await readSlots(page), ...(await readOffers(page)) };
    expectState(under, before, 'the shop after picks and a reroll under the dialog');
    await answerAsk(page, false);
  },
};
