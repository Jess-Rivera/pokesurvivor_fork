// The button panel's buttons take the focus (#88, button.glitch since #233): Resume first and only it; Down moves the
// focus and wraps, Up wraps the other way, and hovering a button moves it there.
'use strict';
const { tapKey } = require('../lib/setup.js');
const { MENU, menuButton, openMenuRun, readMenu } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');

const focusedCount = (page) =>
  page.evaluate(() => document.querySelectorAll('.pause-menu [data-crt="buttons"] .glitch-button.focused').length);

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    expectState(
      { focus: (await readMenu(page)).focus, focusedCount: await focusedCount(page) },
      { focus: 'Resume', focusedCount: 1 },
      'on opening'
    );
    const seen = [];
    for (const key of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp']) {
      await tapKey(page, key);
      seen.push((await readMenu(page)).focus);
    }
    await page.hover(menuButton('endRun'));
    seen.push((await readMenu(page)).focus);
    expectState(seen, ['End Run', 'Settings', 'Resume', 'Settings', 'End Run'], 'Down, Down, Down, Up, then hover');
  },
};
