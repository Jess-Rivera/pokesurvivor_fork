// Berries through the Trash pocket (#90 feel test, Jess 2026-11-12): a berry dragged into the Trash pocket leaves the
// berry pocket; from there it never goes onto a teammate, the held item square or a team item well, only back to a
// berry well. A held item never goes into the berry pocket. (The berry pocket shows only its bought wells since #233,
// so there is no locked well to drop on: grids-and-locks.js.)
'use strict';
const { SLOT, openInventory, dragTo, readInventory } = require('../lib/pause-inventory.js');
const { expectState } = require('../lib/expect.js');

const readStores = async (page) => {
  const now = await readInventory(page);
  return {
    berries: now.berries,
    pocket: now.pocket,
    leadItem: now.leadItem,
    secondItem: now.secondItem,
    runItems: now.runItems,
  };
};

module.exports = {
  async run(page) {
    await openInventory(page);
    await dragTo(page, SLOT.held, SLOT.pocket(2)); // a held item in the pocket too, for the bag's refusal below
    await dragTo(page, SLOT.berry(1), SLOT.pocket(1));
    const inPocket = {
      berries: '',
      pocket: ['cheri', 'choiceband', null, null],
      leadItem: null,
      secondItem: 'quickclaw',
      runItems: 'amuletcoin',
    };
    expectState(await readStores(page), inPocket, 'a berry dragged into the pocket');

    await dragTo(page, SLOT.pocket(1), SLOT.secondCard);
    await dragTo(page, SLOT.pocket(1), SLOT.held);
    await dragTo(page, SLOT.pocket(1), SLOT.runItem(2));
    expectState(await readStores(page), inPocket, 'the berry dropped on a teammate, the held slot and a run slot');

    await dragTo(page, SLOT.pocket(1), SLOT.berry(2));
    const backInBag = { ...inPocket, berries: 'cheri', pocket: [null, 'choiceband', null, null] };
    expectState(await readStores(page), backInBag, 'the berry dragged back to a bought berry slot');

    await dragTo(page, SLOT.pocket(2), SLOT.berry(1));
    expectState(await readStores(page), backInBag, 'a held item dropped on a berry slot');
  },
};
