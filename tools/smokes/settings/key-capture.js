// The key capture of the Controls tab works as before (#239, done-condition 2): Enter on a key row waits for a key,
// the next key binds it, Escape cancels a wait (the screen stays open), and a reserved key is refused with a toast.
'use strict';
const { tapKey } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');
const { newestToastText } = require('../lib/toast.js');
const { openSettings, cursorTo } = require('../lib/settings-screen.js');

const DODGE_ROW = '#scr-settings [data-setting="key:dodge"]';

const readDodge = (page) =>
  page.evaluate((row) => {
    const button = document.querySelector(row + ' button');
    return { shown: button ? button.textContent.trim() : null, keys: G.Input.bindingsOf('dodge') };
  }, DODGE_ROW);

module.exports = {
  origin: 'file',
  async run(page) {
    await openSettings(page, 'ctl');
    await cursorTo(page, DODGE_ROW);
    await tapKey(page, 'Enter');
    const waiting = (await readDodge(page)).shown;
    await tapKey(page, 'g');
    const bound = await readDodge(page);

    await tapKey(page, 'Enter');
    await tapKey(page, 'Escape');
    const cancelled = { ...(await readDodge(page)), open: await page.evaluate(() => G.SettingsUI.isOpen) };

    await tapKey(page, 'Enter');
    await tapKey(page, 'F12');
    const refusal = await newestToastText(page);
    expectState(
      { waiting, boundHasG: bound.keys.includes('keyg'), cancelledOpen: cancelled.open, refusal },
      { waiting: 'Press a key…', boundHasG: true, cancelledOpen: true, refusal: 'That key cannot be used' },
      'the Dodge key capture'
    );
  },
};
