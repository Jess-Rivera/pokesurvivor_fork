// tools/smokes/lib/boot.js: loads dev.html?dev in a fresh page and brings the game to its known start (#213): every
// module loaded, the save store ready, a guest save, and "press to start" passed (headless cannot play sound).
// Each test sets the rest of the state it needs itself.
'use strict';
const path = require('path'),
  url = require('url');
const { GAME_ORIGIN } = require('./serve.js');

const BOOT_TIME_LIMIT_MS = 20000;

/** The dev.html address for a test's origin: the served http origin, or file:// the way Jess plays. */
function devPageUrl(origin, repoRoot) {
  if (origin === 'file') return url.pathToFileURL(path.join(repoRoot, 'dev.html')).href + '?dev';
  return GAME_ORIGIN + '/dev.html?dev';
}

async function bootGame(page, origin, repoRoot) {
  await page.goto(devPageUrl(origin, repoRoot), { waitUntil: 'load', timeout: BOOT_TIME_LIMIT_MS });
  await page.waitForFunction(() => window.G && G.Game && G.DB && G.Debug, null, { timeout: BOOT_TIME_LIMIT_MS });
  await page.evaluate(async () => {
    await G.DB.ready();
    if (!G.DB.save) G.DB.playAsGuest();
    const pressToStart = document.getElementById('tap-start');
    if (pressToStart && !pressToStart.classList.contains('hidden')) pressToStart.click();
  });
}

module.exports = { bootGame };
