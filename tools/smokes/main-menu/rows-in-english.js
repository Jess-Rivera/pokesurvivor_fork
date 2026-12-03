// Main Menu (#206): the rows are written in English, in this order.
'use strict';
const { openMainMenu } = require('../lib/main-menu.js');
const { expectState } = require('../lib/expect.js');

const ENGLISH_ROWS = ['Play', 'Team', 'Inventory', 'Shop', 'Missions', 'Friends', 'Leaderboard', 'Settings'];

module.exports = {
  async run(page) {
    await openMainMenu(page);
    const rows = await page.evaluate(() =>
      [...document.querySelectorAll('#scr-menu [data-go]')].map((row) => row.childNodes[0].textContent.trim())
    );
    expectState(rows, ENGLISH_ROWS, 'the Main Menu rows');
  },
};
