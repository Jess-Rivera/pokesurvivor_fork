// Catch screen (decision 2026-11-20-155-catch-let-it-go-ask-opens-on-keep-trying): Esc asks before letting the
// Pokemon go; the ask opens focused on Keep trying (neutral) with Let it go red, so a stray Enter keeps trying and
// the catch stays open.
'use strict';
const { openBulbasaurCatch } = require('../lib/catch.js');
const { tapKey, waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openBulbasaurCatch(page);
    await tapKey(page, 'Escape');
    await waitUntil(page, () => G.UI.isOpen('scr-ask'));
    const ask = await page.evaluate(() => ({
      focusedOnKeepTrying: !!document.querySelector('#ask-no .glitch-button.focused'),
      keepTryingNeutral: !!document.querySelector('#ask-no .glitch-neutral'),
      letGoRed: !!document.querySelector('#ask-ok .glitch-negative'),
    }));
    expectState(ask, { focusedOnKeepTrying: true, keepTryingNeutral: true, letGoRed: true }, 'the let-it-go ask');
    await tapKey(page, 'Enter');
    await waitUntil(page, () => !G.UI.isOpen('scr-ask'));
    expectState(await page.evaluate(() => G.UI.isOpen('scr-catch')), true, 'the catch after Enter on the ask');
  },
};
