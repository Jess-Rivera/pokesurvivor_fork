// A toast raised with a title and an action through G.UI.toast's options shows both, and a click on the action runs
// its handler once (#209, Base UI's Title and Action; no caller uses them yet).
'use strict';
const { MENU } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');
const { readToasts, waitForToastSettled } = require('../lib/toast.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await page.evaluate(() => {
      window.smokeActionRuns = 0;
      G.UI.toast('Smoke words', 0, '', {
        title: 'Smoke title',
        action: { label: 'Show', onClick: () => window.smokeActionRuns++ },
      });
    });
    const [toast] = await readToasts(page);
    const actionLabel = await page.textContent('[data-toast-stack] .toast [data-toast-action]');
    expectState(
      { title: toast.title, text: toast.text, action: actionLabel.trim() },
      { title: 'Smoke title', text: 'Smoke words', action: 'Show' },
      'the toast with a title and an action'
    );
    await waitForToastSettled(page);
    await page.click('[data-toast-stack] .toast [data-toast-action]');
    expectState(await page.evaluate(() => window.smokeActionRuns), 1, 'action handler runs after one click');
  },
};
