// Click, then click (#90): a click on a pocket item picks it up (a ghost follows the pointer); a click on a teammate
// who holds an item gives it, and the teammate's old item takes the pocket slot. The effects swap exactly: Choice
// Band on (physical x1.4), Quick Claw off (cooldowns back to plain).
'use strict';
const { SLOT, openInventory, dragTo, clickOn, readInventory } = require('../lib/pause-inventory.js');
const { expectState } = require('../lib/expect.js');

const CHOICE_BAND_PHYSICAL = 1.4;

module.exports = {
  async run(page) {
    const plain = await openInventory(page);
    await dragTo(page, SLOT.held, SLOT.pocket(1));
    await clickOn(page, SLOT.pocket(1));
    const picked = await readInventory(page);
    const ghost = await page.evaluate(() => !!document.querySelector('.pm-carry-ghost'));
    expectState({ carrying: picked.carrying, ghost }, { carrying: true, ghost: true }, 'after the first click');
    await clickOn(page, SLOT.secondCard);
    const now = await readInventory(page);
    expectState(
      {
        secondItem: now.secondItem,
        pocket: now.pocket,
        carrying: now.carrying,
        bandOn: Math.abs(now.secondPhys - plain.secondPhys * CHOICE_BAND_PHYSICAL) < 1e-9,
        clawOff: Math.abs(now.secondCd - plain.secondCd) < 1e-9,
      },
      {
        secondItem: 'choiceband',
        pocket: ['quickclaw', null, null, null],
        carrying: false,
        bandOn: true,
        clawOff: true,
      },
      'after the click on the teammate'
    );
  },
};
