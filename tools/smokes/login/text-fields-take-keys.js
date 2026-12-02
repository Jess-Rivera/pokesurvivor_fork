// Login (onboarding 2026-11-05): its text fields take the browser's own keys: Space types and ArrowLeft moves the
// caret in the name field, and Tab moves on to the password.
'use strict';
const { firstLaunch } = require('../lib/first-launch.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await firstLaunch(page);
    await page.focus('#f-user');
    await page.keyboard.type('Ash Ketchu');
    await page.keyboard.press('ArrowLeft');
    await page.keyboard.type('X');
    const name = await page.inputValue('#f-user');
    await page.keyboard.press('Tab');
    const focused = await page.evaluate(() => document.activeElement && document.activeElement.id);
    expectState({ name, focused }, { name: 'Ash KetchXu', focused: 'f-pass' }, 'the login fields');
  },
};
