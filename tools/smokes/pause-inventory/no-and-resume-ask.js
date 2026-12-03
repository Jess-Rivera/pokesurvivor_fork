// The pocket prompt's answers (#90): No brings the main buttons back and stops the pulse with the menu still open;
// Resume with the pocket filled asks too; Escape while it asks answers No.
'use strict';
const lib = require('../lib/pause-inventory.js');
const { SLOT, openInventory, dragTo, readInventory, moveMouseAway, isPocketAsking, isPocketAnswered } = lib;
const { waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

async function readAnswer(page) {
  const now = await readInventory(page);
  return { asking: now.asking, pulsing: now.pulsing, open: now.open };
}

module.exports = {
  async run(page) {
    await openInventory(page);
    await dragTo(page, SLOT.held, SLOT.pocket(1));
    await page.keyboard.press('Escape');
    await waitUntil(page, isPocketAsking);
    await page.click('[data-action="pocket-no"]');
    await moveMouseAway(page);
    await waitUntil(page, isPocketAnswered);
    expectState(await readAnswer(page), { asking: false, pulsing: false, open: true }, 'after No');

    await page.click('.pm-button[data-action="resume"]');
    await waitUntil(page, isPocketAsking);
    expectState(await readAnswer(page), { asking: true, pulsing: true, open: true }, 'after Resume');

    await page.keyboard.press('Escape');
    await waitUntil(page, isPocketAnswered);
    expectState(await readAnswer(page), { asking: false, pulsing: false, open: true }, 'after Escape while asking');
  },
};
