// Catch screen keys (#173): Left from the belts reaches the Detail toggle; Enter turns Detail on, and Left from there
// goes on into the wild copy's panel (its Hex toggle).
'use strict';
const { openEeveeCatch, waitForCatchView } = require('../lib/catch.js');
const { pollUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

/** The data-cursor-id of the element holding the keys' cursor, or null. */
function cursorAt(page) {
  return page.evaluate(() => {
    const mark = document.querySelector('#scr-catch .is-cursor, #scr-catch [data-cursor-shown]');
    const owner = mark && mark.closest('[data-cursor-id]');
    return owner ? owner.dataset.cursorId : null;
  });
}

module.exports = {
  async run(page) {
    await openEeveeCatch(page);
    const path = [];
    await page.keyboard.press('ArrowLeft');
    path.push(
      await pollUntil(
        page,
        () => cursorAt(page),
        (at) => at === 'detail',
        'the cursor on Detail'
      )
    );
    await page.keyboard.press('Enter');
    await waitForCatchView(page, (view) => view.detail === true, 'Detail on');
    await page.keyboard.press('ArrowLeft');
    path.push(
      await pollUntil(
        page,
        () => cursorAt(page),
        (at) => at !== 'detail',
        'the cursor to leave Detail'
      )
    );
    expectState(path, ['detail', 'catch-wild-hex'], 'the keys path left from the belts');
  },
};
