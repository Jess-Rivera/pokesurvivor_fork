// Toasts fired together all show and none replaces another (#209 done-when): as many toasts as the stack's limit,
// raised in one frame, all show, the newest in front, none limited.
'use strict';
const { MENU } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');
const { readToasts, readToastRules } = require('../lib/toast.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    const { limit } = await readToastRules(page);
    const texts = Array.from({ length: limit }, (unused, index) => 'Smoke toast ' + (index + 1));
    await page.evaluate((list) => list.forEach((text) => G.UI.toast(text, 0)), texts);
    const shown = await readToasts(page);
    expectState(
      shown.map((toast) => ({ text: toast.text, limited: toast.limited })),
      [...texts].reverse().map((text) => ({ text, limited: false })),
      'the toasts shown, newest first'
    );
  },
};
