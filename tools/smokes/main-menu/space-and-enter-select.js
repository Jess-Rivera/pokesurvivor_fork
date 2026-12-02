// Main Menu (#153): Space and Enter each select the lit row: on Play both open the region picker, and Esc closes it.
'use strict';
const { openMainMenu, cursorToPlay, isPickerOpen } = require('../lib/main-menu.js');
const { tapKey, waitUntil } = require('../lib/setup.js');

const pickerOpen = () => document.getElementById('rg').classList.contains('open');
const pickerClosed = () => !document.getElementById('rg').classList.contains('open');

module.exports = {
  async run(page) {
    await openMainMenu(page);
    await cursorToPlay(page);
    for (const key of ['Space', 'Enter']) {
      await tapKey(page, key);
      await waitUntil(page, pickerOpen);
      await tapKey(page, 'Escape');
      await waitUntil(page, pickerClosed);
    }
    if (await isPickerOpen(page)) throw new Error('the picker stayed open');
  },
};
