// A click on a toast's Close closes it at once (#209, Base UI's Close). The toast would otherwise stay (time 0).
'use strict';
const { MENU } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');
const { readToasts, waitForToastSettled } = require('../lib/toast.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await page.evaluate(() => G.UI.toast('Smoke close', 0));
    expectState((await readToasts(page)).length, 1, 'toasts shown before the click');
    await waitForToastSettled(page);
    await page.click('[data-toast-stack] .toast [data-toast-close]');
    expectState((await readToasts(page)).length, 0, 'toasts shown after the click');
  },
};
