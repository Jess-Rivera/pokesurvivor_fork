// Level-up cards (#228 R8): after a rebind of the reroll action, the new key rerolls the cards, and R no longer does.
'use strict';
const { startTestRun, waitUntil, tapKey } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const NEW_KEY = { code: 'keyt', press: 'KeyT' }; // free in both layouts
const readRerollsUsed = (page) => page.evaluate(() => G.Game.player.rerolls || 0);

module.exports = {
  async run(page) {
    await startTestRun(page);
    const rebound = await page.evaluate((code) => G.Input.rebind('reroll', code), NEW_KEY.code);
    expectState(rebound, true, 'the rebind of reroll');
    await page.evaluate(() => G.Game.grantLevels(1));
    await waitUntil(page, () => G.UI.isOpen('scr-levelup') && !!document.querySelector('#cards .card'));
    const start = await readRerollsUsed(page);
    await tapKey(page, 'KeyR');
    const afterR = await readRerollsUsed(page);
    await tapKey(page, NEW_KEY.press);
    const afterNewKey = await readRerollsUsed(page);
    expectState(
      { rRerolled: afterR > start, newKeyRerolled: afterNewKey > afterR },
      { rRerolled: false, newKeyRerolled: true },
      'the level-up cards'
    );
  },
};
