// Refusing one button again updates its one toast and restarts its time (#209 Part I: a refusal's id is the screen
// plus its button's cursor id): Enter, Space and a click on one unaffordable card, each a little over half the anchored
// time apart, leave one "Unable to Afford" toast, still showing past the anchored time from the first press.
'use strict';
const { expectState } = require('../lib/expect.js');
const { tapKey } = require('../lib/setup.js');
const { openRefusedCard } = require('../lib/shop.js');
const { readToasts, readToastRules, closeShownToasts, letPageTimePass } = require('../lib/toast.js');

const SPACING = 0.6; // of the anchored time between presses: two spacings pass it, one does not

module.exports = {
  async run(page) {
    const { anchoredMs } = await readToastRules(page);
    const buyId = await openRefusedCard(page);
    await closeShownToasts(page);
    await tapKey(page, 'Enter');
    await letPageTimePass(page, anchoredMs * SPACING);
    await tapKey(page, ' ');
    await letPageTimePass(page, anchoredMs * SPACING);
    await page.click('#scr-gacha [data-cursor-id="' + buyId + '"] button');
    const shown = (await readToasts(page)).filter((toast) => toast.text === 'Unable to Afford');
    expectState(
      shown.map((toast) => toast.anchored),
      [true],
      'refusal toasts shown after three presses, past the anchored time from the first'
    );
  },
};
