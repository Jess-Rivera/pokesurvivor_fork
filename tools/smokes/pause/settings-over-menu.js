// Settings opens over the pause menu (#88), the game still paused; Escape closes Settings and the menu stays open
// (that Esc must not also close the menu behind it).
'use strict';
const { waitUntil, waitFrames, tapKey } = require('../lib/setup.js');
const { MENU, openMenuRun, readMenu, openSettingsOverMenu } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');

const pick = (menu) => ({ settingsOpen: menu.settingsOpen, menuOpen: menu.fullyOpen, state: menu.state });

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    await openSettingsOverMenu(page);
    const over = pick(await readMenu(page));
    await tapKey(page, 'Escape');
    await waitUntil(page, () => !G.SettingsUI.isOpen);
    await waitFrames(page, MENU.closingFrames);
    expectState(
      { over, after: pick(await readMenu(page)) },
      {
        over: { settingsOpen: true, menuOpen: true, state: 'paused' },
        after: { settingsOpen: false, menuOpen: true, state: 'paused' },
      },
      'Settings, then Escape'
    );
  },
};
