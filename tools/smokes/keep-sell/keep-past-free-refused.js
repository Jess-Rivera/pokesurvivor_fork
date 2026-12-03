// Keep or sell (#146): with three free places all used by Keeps, Enter on the last row by keys (a fourth Keep) is
// refused, and the toast says why ("No free places left").
'use strict';
const { CATCHES, openListAfterFall, waitForList } = require('../lib/keep-sell.js');
const { pollUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const LAST_ROW = 'row-' + (CATCHES.length - 1);

/** The cursor-id of the row or button under the keys' cursor. */
function cursorAt(page) {
  return page.evaluate(() => {
    const bar = document.querySelector('#ks-window .cursor-bar');
    const row = bar && bar.closest('[data-cursor-id]');
    const button = document.querySelector('#ks-window [data-cursor-shown]');
    return row ? row.dataset.cursorId : button ? button.dataset.cursorId : null;
  });
}

module.exports = {
  async run(page) {
    await openListAfterFall(page, 3);
    // where the keys start depends on where the mouse rests: step down until the last row (at most one press a row)
    for (let press = 0; press < CATCHES.length && (await cursorAt(page)) !== LAST_ROW; press++) {
      const before = await cursorAt(page);
      await page.keyboard.press('ArrowDown');
      await pollUntil(
        page,
        () => cursorAt(page),
        (at) => at !== before,
        'the cursor to move down'
      );
    }
    const reached = await cursorAt(page);
    await page.keyboard.press('Enter');
    const list = await waitForList(page, (view) => /No free places left/.test(view.toast), 'the refusal toast');
    expectState(
      { reached, keepCount: list.keeps.filter(Boolean).length },
      { reached: LAST_ROW, keepCount: 3 },
      'Enter on the last row'
    );
  },
};
