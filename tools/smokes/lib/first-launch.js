// tools/smokes/lib/first-launch.js: a first launch for the login and onboarding tests (#213): the page reloaded with
// empty storage (no session, no save), past "press to start".
'use strict';
const { waitUntil } = require('./setup.js');

const RELOAD_LIMIT_MS = 20000;

/** Reloads the page and waits for the game's modules and save store, then passes "press to start". */
async function reloadPastStart(page) {
  await page.reload({ waitUntil: 'load', timeout: RELOAD_LIMIT_MS });
  await page.waitForFunction(() => window.G && G.DB && G.LoginUI, null, { timeout: RELOAD_LIMIT_MS });
  await page.evaluate(async () => {
    await G.DB.ready();
    const pressToStart = document.getElementById('tap-start');
    if (pressToStart && !pressToStart.classList.contains('hidden')) pressToStart.click();
  });
}

/** A first launch: storage emptied, the page reloaded, and the login screen up. */
async function firstLaunch(page) {
  await page.evaluate(() => localStorage.clear());
  await reloadPastStart(page);
  await waitUntil(page, () => !document.getElementById('scr-login').classList.contains('hidden'));
}

module.exports = { reloadPastStart, firstLaunch };
