// Shared steps for the Settings and the Missions and Achievements smokes (#239, #240). The seams are the build plan's
// (docs/issue-files/issue-239-240/239-240-build-plan.md, section 2): data-setting and data-row-kind on each Settings
// row, data-rail-tab and data-open on each tab, data-cursor-shown on the piece under the keys' cursor.
'use strict';
const { waitUntil, tapKey } = require('./setup.js');
const { openMainMenu } = require('./main-menu.js');

const SCREEN = Object.freeze({
  maxCursorSteps: 40, // more than the longest list (the Controls tab: about 26 rows)
  storedSettingsKey: 'ps.settings', // js/core/settings.js KEY
  storedAudioKey: 'ps.audio', // js/core/audio.js KEY
});

/** Opens the Main Menu first, as a player does: a smoke boots on the sign-in screen, whose name field takes the keys
 *  50 ms after it shows (js/ui/login.js open). */
async function fromMainMenu(page) {
  if (!(await page.evaluate(() => G.UI.isOpen('scr-menu')))) await openMainMenu(page);
}

/** Opens Settings on a tab ('gfx', 'ctl', 'sound', 'acc', 'about') and waits for its rows. */
async function openSettings(page, tab) {
  await fromMainMenu(page);
  await page.evaluate((tabId) => G.SettingsUI.open(tabId), tab);
  await waitUntil(page, () => !!document.querySelector('#scr-settings [data-setting]'));
}

/** Opens Missions and Achievements on a tab ('missions', 'ach') and waits for its rail. */
async function openGoals(page, tab) {
  await fromMainMenu(page);
  await page.evaluate((tabId) => G.GoalsUI.open(tabId), tab);
  await waitUntil(page, () => !!document.querySelector('#scr-goals [data-rail-tab]'));
}

/** The label of the open tab in a screen, or null. */
const readOpenTab = (page, screenId) =>
  page.evaluate((id) => {
    const open = document.querySelector('#' + id + ' [data-rail-tab][data-open]');
    return open ? open.textContent.trim() : null;
  }, screenId);

/** The labels of every tab in a screen's rail. */
const readTabs = (page, screenId) =>
  page.evaluate(
    (id) => [...document.querySelectorAll('#' + id + ' [data-rail-tab]')].map((tab) => tab.textContent.trim()),
    screenId
  );

/** Presses Down (then Up) until the keys' cursor shows on the element that matches the selector. Throws when it never
 *  does. */
async function cursorTo(page, selector) {
  const isThere = () =>
    page.evaluate((target) => {
      const element = document.querySelector(target);
      return !!element && (element.hasAttribute('data-cursor-shown') || !!element.querySelector('[data-cursor-shown]'));
    }, selector);
  for (const key of ['ArrowDown', 'ArrowUp'])
    for (let step = 0; step < SCREEN.maxCursorSteps; step++) {
      if (await isThere()) return;
      await tapKey(page, key);
    }
  if (!(await isThere())) throw new Error('the keys cursor never reached ' + selector);
}

/** The stored settings and audio, as the browser holds them. */
const readStored = (page) =>
  page.evaluate(
    (keys) => ({
      settings: JSON.parse(localStorage.getItem(keys.settings) || '{}'),
      audio: JSON.parse(localStorage.getItem(keys.audio) || '{}'),
    }),
    { settings: SCREEN.storedSettingsKey, audio: SCREEN.storedAudioKey }
  );

module.exports = { SCREEN, openSettings, openGoals, readOpenTab, readTabs, cursorTo, readStored };
