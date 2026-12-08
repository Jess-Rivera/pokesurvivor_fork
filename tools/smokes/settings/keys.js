// Settings keys (#239, decision 2026-12-08-239-settings-design): Q and E change the tab, Up and Down move between rows,
// Left and Right change a cycler, a click on a cycler arrow changes it too (DPS Panel Position: Next to Roster, then
// Below Weather Notice), and Escape closes the screen. Fullscreen (the one toggle.button row) is left to the feel test,
// since a headless browser can refuse fullscreen.
'use strict';
const { waitUntil, tapKey } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');
const { openSettings, readOpenTab, cursorTo } = require('../lib/settings-screen.js');

/** The data-setting of the row under the keys' cursor, or null. */
const readCursorRow = (page) =>
  page.evaluate(() => {
    const shown = document.querySelector('#scr-settings [data-cursor-shown]'),
      row = shown && shown.closest('[data-setting]');
    return row ? row.dataset.setting : null;
  });

module.exports = {
  origin: 'file',
  async run(page) {
    await openSettings(page, 'gfx');
    const tabs = { start: await readOpenTab(page, 'scr-settings') };
    await tapKey(page, 'e');
    tabs.afterE = await readOpenTab(page, 'scr-settings');
    await tapKey(page, 'q');
    tabs.afterQ = await readOpenTab(page, 'scr-settings');

    await cursorTo(page, '[data-setting="quality"]');
    const rows = { start: await readCursorRow(page) };
    await tapKey(page, 'ArrowDown');
    rows.afterDown = await readCursorRow(page);
    await tapKey(page, 'ArrowUp');
    rows.afterUp = await readCursorRow(page);

    await tapKey(page, 'ArrowRight');
    const quality = { afterRight: await page.evaluate(() => G.Settings.get('quality')) };
    await tapKey(page, 'ArrowLeft');
    quality.afterLeft = await page.evaluate(() => G.Settings.get('quality'));

    await page.click('#scr-settings [data-setting="dpsPanelPosition"] [data-cycler-next]');
    const dpsPanelPosition = await page.evaluate(() => G.Settings.get('dpsPanelPosition'));

    await tapKey(page, 'Escape');
    await waitUntil(page, () => !G.SettingsUI.isOpen);
    expectState(
      { tabs, rows, quality, dpsPanelPosition, closed: true },
      {
        tabs: { start: 'Graphics', afterE: 'Controls', afterQ: 'Graphics' },
        rows: { start: 'quality', afterDown: 'dmgNumbers', afterUp: 'quality' },
        quality: { afterRight: 'high', afterLeft: 'auto' },
        dpsPanelPosition: 'BelowWeatherNotice',
        closed: true,
      },
      'the Settings keys and a cycler click'
    );
  },
};
