// One toast past the stack's limit marks the oldest limited: kept, hidden and inert, not closed (#209, Base UI's
// applyLimited). Only the oldest is limited.
'use strict';
const { MENU } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');
const { readToasts, readToastRules } = require('../lib/toast.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    const { limit } = await readToastRules(page);
    const texts = Array.from({ length: limit + 1 }, (unused, index) => 'Smoke toast ' + (index + 1));
    await page.evaluate((list) => list.forEach((text) => G.UI.toast(text, 0)), texts);
    const shown = await readToasts(page);
    expectState(
      shown.map((toast) => ({ text: toast.text, limited: toast.limited })),
      [...texts].reverse().map((text, index) => ({ text, limited: index === limit })),
      'the toasts kept, newest first, with the oldest limited'
    );
  },
};
