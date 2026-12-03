// tools/smokes/lib/serve.js: answers a smoke page's requests from the repo through Playwright request interception,
// so a run needs no local server and nothing can drop a request (#213). Each file is read from disk once per run and
// kept in memory for every later page. The page sees a normal http:// origin, so fonts load (file:// blocks them).
// Requests to any other origin are aborted: smokes run offline.
'use strict';
const fs = require('fs'),
  path = require('path');

const GAME_ORIGIN = 'http://pokeswarm.test';

const CONTENT_TYPES = Object.freeze({
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.ico': 'image/x-icon',
  '.ttf': 'font/ttf',
  '.otf': 'font/otf',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
  '.mp3': 'audio/mpeg',
  '.ogg': 'audio/ogg',
  '.wav': 'audio/wav',
});
const DEFAULT_CONTENT_TYPE = 'application/octet-stream';

/** A per-run cache of repo files by path relative to the repo root; null marks a path with no file. */
function createFileCache(repoRoot) {
  const filesByPath = new Map();
  return function readCached(relativePath) {
    if (!filesByPath.has(relativePath)) {
      const fullPath = path.join(repoRoot, relativePath);
      const insideRepo = fullPath.startsWith(repoRoot + path.sep);
      const exists = insideRepo && fs.existsSync(fullPath) && fs.statSync(fullPath).isFile();
      filesByPath.set(relativePath, exists ? fs.readFileSync(fullPath) : null);
    }
    return filesByPath.get(relativePath);
  };
}

/** Routes every request of a browser context: game-origin paths from the cache, everything else aborted. */
async function serveRepo(context, readCached) {
  await context.route('**/*', (route) => {
    const requestUrl = new URL(route.request().url());
    if (requestUrl.origin !== GAME_ORIGIN) return route.abort();
    const relativePath = decodeURIComponent(requestUrl.pathname).replace(/^\/+/, '');
    const body = readCached(relativePath);
    if (!body) return route.fulfill({ status: 404, body: 'no such file: ' + relativePath });
    const contentType = CONTENT_TYPES[path.extname(relativePath).toLowerCase()] || DEFAULT_CONTENT_TYPE;
    return route.fulfill({ status: 200, body, headers: { 'content-type': contentType } });
  });
}

module.exports = { GAME_ORIGIN, createFileCache, serveRepo };
