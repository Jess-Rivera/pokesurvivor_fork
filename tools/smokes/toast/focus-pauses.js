// A click gives a toast focus, and a focused toast's timer stays stopped with the pointer moved off it, until it
// loses focus (#209, Base UI's pause on focus; decision 2026-12-04-209-toast-box-english-only-no-f6, amended: focus by
// a click only). A click away from it takes the focus and the toast then runs out.
'use strict';
const { MENU, moveMouseToRest } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');
const { TOAST_TEST, readToasts, letPageTimePass, waitForToastSettled, waitForNoToasts } = require('../lib/toast.js');

const toastHasFocus = (page) => page.evaluate(() => !!document.activeElement.closest('.toast'));

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await page.evaluate((ms) => G.UI.toast('Smoke focus', ms), TOAST_TEST.madeUpMs);
    await waitForToastSettled(page);
    await page.click('[data-toast-stack] .toast .toast-description');
    await moveMouseToRest(page);
    await letPageTimePass(page, TOAST_TEST.madeUpMs); // with the slide in, past the toast's time
    expectState(
      { focused: await toastHasFocus(page), shown: (await readToasts(page)).length },
      { focused: true, shown: 1 },
      'the clicked toast with the pointer off it, past its time'
    );
    await page.mouse.click(MENU.restPoint.x, MENU.restPoint.y);
    await waitForNoToasts(page, 'the toast to run out after it lost focus');
  },
};
