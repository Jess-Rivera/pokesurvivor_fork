// Region picker (#206): the picker takes the movement keys and keeps them: a keydown listener the page adds after the
// game's own never sees one while the picker is open.
'use strict';
const { openMainMenu, cursorToPlay, movementLetters, isPickerOpen } = require('../lib/main-menu.js');
const { tapKey, waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openMainMenu(page);
    await cursorToPlay(page);
    await tapKey(page, 'Enter');
    await waitUntil(page, () => document.getElementById('rg').classList.contains('open'));
    await page.evaluate(() => {
      window.keysPastPicker = [];
      addEventListener('keydown', (event) => window.keysPastPicker.push(event.key));
    });
    const [downLetter] = await movementLetters(page, ['move_down']);
    await tapKey(page, downLetter);
    expectState(
      { pickerOpen: await isPickerOpen(page), keysPastPicker: await page.evaluate(() => window.keysPastPicker) },
      { pickerOpen: true, keysPastPicker: [] },
      'a movement key on the picker'
    );
  },
};
