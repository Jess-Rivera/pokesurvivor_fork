// tools/smokes/lib/playwright.js: finds Playwright (not a repo dependency) and launches the one shared headless
// Chromium for a smoke run (#213). PLAYWRIGHT_DIR overrides the usual install folder (~/tools/playwright).
'use strict';
const fs = require('fs'),
  os = require('os'),
  path = require('path');

const PLAYWRIGHT_FOLDERS = [process.env.PLAYWRIGHT_DIR, path.join(os.homedir(), 'tools', 'playwright')]
  .filter(Boolean)
  .map((folder) => path.join(folder, 'node_modules', 'playwright'));

// Without these, headless Chromium draws in software and every frame looks slow (tools/smoke-status-fx.js).
const GPU_FLAGS = Object.freeze([
  '--enable-gpu',
  '--ignore-gpu-blocklist',
  '--use-angle=d3d11',
  '--enable-gpu-rasterization',
]);

function loadPlaywright() {
  const found = PLAYWRIGHT_FOLDERS.find((folder) => fs.existsSync(folder));
  if (!found) throw new Error('Playwright not found in: ' + PLAYWRIGHT_FOLDERS.join(', ') + ' (set PLAYWRIGHT_DIR)');
  return require(found);
}

/** The shared browser every test of a run opens its own context in. */
function launchBrowser() {
  return loadPlaywright().chromium.launch({ args: [...GPU_FLAGS] });
}

module.exports = { launchBrowser };
