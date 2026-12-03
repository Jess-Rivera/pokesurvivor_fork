// The ball's buttons take the green focus (#88): Resume first, its move-slot rim green and the others white; Down
// moves it and wraps, Up wraps the other way, and hovering a button moves it there.
'use strict';
const { tapKey } = require('../lib/setup.js');
const { MENU, openMenuRun, readMenu } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');

const RIM = Object.freeze({ focused: '#38d030', plain: '#e7e7e7' });

const readRims = (page) =>
  page.evaluate(() => {
    const fills = (button) => [...button.querySelectorAll('rect')].map((rect) => rect.getAttribute('fill'));
    return {
      focused: fills(document.querySelector('.pm-buttons > .pm-button.focused')),
      others: [...document.querySelectorAll('.pm-buttons > .pm-button:not(.focused)')].map(fills),
    };
  });

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    const rims = await readRims(page);
    expectState(
      {
        focus: (await readMenu(page)).focus,
        focusedGreen: rims.focused.includes(RIM.focused),
        othersWhiteNotGreen: rims.others.every((fills) => fills.includes(RIM.plain) && !fills.includes(RIM.focused)),
      },
      { focus: 'Resume', focusedGreen: true, othersWhiteNotGreen: true },
      'on opening'
    );
    const seen = [];
    for (const key of ['ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp']) {
      await tapKey(page, key);
      seen.push((await readMenu(page)).focus);
    }
    await page.hover('.pm-button[data-action="endRun"]');
    seen.push((await readMenu(page)).focus);
    expectState(seen, ['End Run', 'Settings', 'Resume', 'Settings', 'End Run'], 'Down, Down, Down, Up, then hover');
  },
};
