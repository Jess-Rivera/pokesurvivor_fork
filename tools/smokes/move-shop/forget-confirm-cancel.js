// Move Trainer (#228, decision 2026-11-20-155-move-shop-replace-a-move-asks-replace-or-go-back): the replace dialog
// has the buttons Replace and Go Back and opens on Go Back. Go Back returns to the forget popup and changes nothing.
'use strict';
const {
  openMoveShop,
  readSlots,
  answerAsk,
  fillSlots,
  openForgetStep,
  pickSlotToForget,
} = require('../lib/move-shop.js');
const { tapKey } = require('../lib/setup.js');
const { readAsk } = require('../lib/ask.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openMoveShop(page, 'trainer');
    await fillSlots(page, await page.evaluate(() => G.Game.player.maxMoves));
    const full = await readSlots(page);
    await openForgetStep(page);
    await tapKey(page, 'Shift'); // the keys are in use, so the dialog shows its opening focus
    await pickSlotToForget(page);
    const labels = await page.evaluate(() => ({
      replace: document.getElementById('ask-ok').textContent.trim(),
      goBack: document.getElementById('ask-no').textContent.trim(),
    }));
    const focused = (await readAsk(page)).focused;
    expectState(
      { labels, focused },
      { labels: { replace: 'Replace', goBack: 'Go Back' }, focused: ['ask-no'] },
      'the dialog'
    );
    await answerAsk(page, false);
    const after = { forgetting: await page.evaluate(() => G.ShopUI.forgetting), slots: await readSlots(page) };
    expectState(after, { forgetting: true, slots: full }, 'after Go Back on the replace dialog');
  },
};
