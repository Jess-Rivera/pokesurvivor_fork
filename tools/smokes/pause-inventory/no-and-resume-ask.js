// The Destroy Items ask's answers (#90, G.UI.ask since #233): Cancel closes it with the menu still open; Resume with
// the Trash pocket filled asks too; the pause key (P) while it asks does nothing (P4: the menu must not close under the
// dialog); Escape while it asks backs out, the menu still open.
'use strict';
const lib = require('../lib/pause-inventory.js');
const { SLOT, openInventory, dragTo, readInventory, moveMouseAway, isPocketAsking, isPocketAnswered } = lib;
const { waitUntil, waitFrames } = require('../lib/setup.js');
const { MENU, menuButton } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');

async function readAnswer(page) {
  const now = await readInventory(page);
  return { asking: now.asking, open: now.open, game: now.game };
}

module.exports = {
  async run(page) {
    await openInventory(page);
    await dragTo(page, SLOT.held, SLOT.pocket(1));
    await page.keyboard.press('Escape');
    await waitUntil(page, isPocketAsking);
    await page.click('#ask-no .glitch-button');
    await moveMouseAway(page);
    await waitUntil(page, isPocketAnswered);
    expectState(await readAnswer(page), { asking: false, open: true, game: 'paused' }, 'after Cancel');

    await page.click(menuButton('resume'));
    await waitUntil(page, isPocketAsking);
    expectState(await readAnswer(page), { asking: true, open: true, game: 'paused' }, 'after Resume');

    await page.keyboard.press('p');
    await waitFrames(page, MENU.closingFrames);
    expectState(await readAnswer(page), { asking: true, open: true, game: 'paused' }, 'after P while asking');

    await page.keyboard.press('Escape');
    await waitUntil(page, isPocketAnswered);
    expectState(await readAnswer(page), { asking: false, open: true, game: 'paused' }, 'after Escape while asking');
  },
};
