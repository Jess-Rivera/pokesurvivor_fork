// tools/smokes/lib/boot.js: loads dev.html?dev (or plain dev.html for a test of the shipped game) in a fresh page and brings the game to its known start (#213): every
// module loaded, the save store ready, a guest save, and "press to start" passed (headless cannot play sound).
// Each test sets the rest of the state it needs itself.
'use strict';
const path = require('path'),
  url = require('url');
const { GAME_ORIGIN } = require('./serve.js');

const BOOT_TIME_LIMIT_MS = 20000;

/** The dev.html address for a test's origin (the served http origin, or file:// the way Jess plays), with ?dev
 *  unless the test asks for the game without its dev tools. */
function devPageUrl(origin, repoRoot, withDevTools) {
  const query = withDevTools ? '?dev' : '';
  if (origin === 'file') return url.pathToFileURL(path.join(repoRoot, 'dev.html')).href + query;
  return GAME_ORIGIN + '/dev.html' + query;
}

async function bootGame(page, origin, repoRoot, withDevTools) {
  await page.goto(devPageUrl(origin, repoRoot, withDevTools), { waitUntil: 'load', timeout: BOOT_TIME_LIMIT_MS });
  await page.waitForFunction(() => window.G && G.Game && G.DB && G.Debug, null, { timeout: BOOT_TIME_LIMIT_MS });
  await page.evaluate(async () => {
    await G.DB.ready();
    if (!G.DB.save) G.DB.playAsGuest();
    const pressToStart = document.getElementById('tap-start');
    if (pressToStart && !pressToStart.classList.contains('hidden')) pressToStart.click();
  });
}

module.exports = { bootGame };
