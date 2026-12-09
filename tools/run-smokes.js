// tools/run-smokes.js: the smoke runner (#213). One headless Chromium, one fresh context per test, tests in
// parallel lanes, every file served from memory (no local server), no known-failures list.
//
// Usage:  node tools/run-smokes.js                      the full suite
//         node tools/run-smokes.js pause                every test in tools/smokes/pause/
//         node tools/run-smokes.js pause/quiet-pause    one test (its path under tools/smokes/, no .js)
//         node tools/run-smokes.js --failed             only the tests that failed in the last run
//         node tools/run-smokes.js --lanes 8 ...        tests at once (default: this machine's lanes, else
//                                                       RUN.lanesDefault)
//         node tools/run-smokes.js --update-looks ...   look tests write new approved images and a contact sheet
//         node tools/run-smokes.js --tests-dir <dir>    another tests folder (the runner's self-test fixtures)
//
// A test is one file exporting { run(page), serial, origin, devTools, viewport }. run gets a page already booted to
// the game's known start (tools/smokes/lib/boot.js) and throws with a reason to fail. serial: true runs it alone after
// the parallel batch (timing-sensitive). origin: 'file' loads dev.html from file:// instead of the served origin.
// devTools: false loads it without ?dev (the shipped game's behavior). viewport: { width, height } replaces the
// default window (the HUD tests use 1920 x 1080, where HUD-STYLE measures its fixed pixel sizes). A test also
// fails on a time limit, any page error, any console error and any failed request of the game's own files.
// Failures print one line each; full errors go to the OS temp folder. The failed names go to tools/cache/ for --failed.
// A look test also exports look: true. This machine's own settings live in tools/cache/smokes-machine.json (gitignored,
// optional): { "lanes": N } replaces the default lane count, { "looks": false } skips the look tests here, since they
// are approved and compared on the home machine only (decision 2026-12-02-213-looks-on-the-home-machine-only).
// Timing is judged on the home machine too: a test that times out only in a full run on the work laptop and passes
// alone is not a known failure (decision 2026-12-04-209-smoke-timing-on-the-home-machine).
'use strict';
const fs = require('fs'),
  os = require('os'),
  path = require('path');
const { launchBrowser } = require('./smokes/lib/playwright.js');
const { GAME_ORIGIN, createFileCache, serveRepo } = require('./smokes/lib/serve.js');
const { bootGame } = require('./smokes/lib/boot.js');
const { writeContactSheet } = require('./smokes/lib/looks.js');

const repoRoot = path.resolve(__dirname, '..');
const machineSettingsPath = path.join(repoRoot, 'tools', 'cache', 'smokes-machine.json');
const RUN = Object.freeze({
  lanesDefault: 6, // measured 2026-12-01, 48 tests: 1 lane 53 s, 4 lanes 19 s, 6 lanes 16 s, 8 and 12 lanes 15 s
  testTimeLimitMs: 10000, // a test's own steps, after boot (issue target: any single test under 10 s)
  viewport: { width: 1280, height: 720 },
  notTestFolders: ['lib', 'looks', 'selftest'],
});

// ---- this machine and the command line ----
/** This machine's settings ({ lanes, looks }), or none when the file is absent. */
function readMachineSettings() {
  return fs.existsSync(machineSettingsPath) ? JSON.parse(fs.readFileSync(machineSettingsPath, 'utf8')) : {};
}

function readCommandLine(argumentList, machine) {
  const options = {
    lanes: machine.lanes || RUN.lanesDefault,
    failedOnly: false,
    testsDir: path.join(__dirname, 'smokes'),
    names: [],
  };
  for (let index = 0; index < argumentList.length; index++) {
    const argument = argumentList[index];
    if (argument === '--failed') options.failedOnly = true;
    else if (argument === '--update-looks')
      process.env.SMOKES_UPDATE_LOOKS = '1'; // read by tools/smokes/lib/looks.js
    else if (argument === '--lanes') options.lanes = Math.max(1, parseInt(argumentList[++index], 10) || 1);
    else if (argument === '--tests-dir') options.testsDir = path.resolve(argumentList[++index]);
    else options.names.push(argument.replace(/\\/g, '/').replace(/\.js$/, ''));
  }
  return options;
}

// ---- finding tests ----
function listTestNames(testsDir, folder = '') {
  const names = [];
  for (const entry of fs.readdirSync(path.join(testsDir, folder), { withFileTypes: true })) {
    const relative = folder ? folder + '/' + entry.name : entry.name;
    if (entry.isDirectory() && !RUN.notTestFolders.includes(relative)) names.push(...listTestNames(testsDir, relative));
    else if (entry.isFile() && entry.name.endsWith('.js')) names.push(relative.slice(0, -3));
  }
  return names.sort();
}

const lastRunPath = (testsDir) => path.join(repoRoot, 'tools', 'cache', path.basename(testsDir) + '-last-run.json');

/** The test names to run, or an error message. */
function chooseTests(options) {
  const allNames = listTestNames(options.testsDir);
  if (options.failedOnly) {
    const lastRun = fs.existsSync(lastRunPath(options.testsDir))
      ? JSON.parse(fs.readFileSync(lastRunPath(options.testsDir), 'utf8'))
      : { failed: [] };
    return { names: lastRun.failed.filter((name) => allNames.includes(name)) };
  }
  if (!options.names.length) return { names: allNames };
  const chosen = new Set();
  for (const requested of options.names) {
    const matches = allNames.filter((name) => name === requested || name.startsWith(requested + '/'));
    if (!matches.length) return { error: 'no test or folder named ' + requested + ' under ' + options.testsDir };
    matches.forEach((name) => chosen.add(name));
  }
  return { names: [...chosen] };
}

// ---- running one test ----
const isGameUrl = (address) => address.startsWith(GAME_ORIGIN) || address.startsWith('file:');

/** Collects everything the page reports that counts as a failure. */
function watchForPageProblems(page) {
  const problems = [];
  page.on('pageerror', (error) => problems.push('page error: ' + error.message));
  page.on('console', (message) => {
    if (message.type() !== 'error') return;
    const source = (message.location() && message.location().url) || '';
    if (source && !isGameUrl(source)) return; // an aborted request to another origin
    problems.push('console error: ' + message.text().slice(0, 200));
  });
  page.on('requestfailed', (request) => {
    const errorText = (request.failure() && request.failure().errorText) || '';
    // the page cancelled it (an image swapped out mid-load); a missing file is the 404 below
    if (errorText === 'net::ERR_ABORTED') return;
    if (isGameUrl(request.url())) problems.push('request failed (' + errorText + '): ' + request.url());
  });
  page.on('response', (response) => {
    if (response.status() >= 400 && isGameUrl(response.url()))
      problems.push('HTTP ' + response.status() + ': ' + response.url());
  });
  return problems;
}

function withTimeLimit(promise, limitMs, what) {
  let timer;
  const timeout = new Promise((resolve, reject) => {
    timer = setTimeout(() => reject(new Error(what + ' timed out after ' + limitMs / 1000 + ' s')), limitMs);
  });
  return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

/** Runs one test in its own context; resolves to { name, passed, reason, detail, seconds }. */
async function runTest(browser, readCached, testsDir, name) {
  const startedAt = Date.now();
  const result = { name, passed: false, reason: '', detail: '' };
  let context;
  try {
    const test = require(path.join(testsDir, name + '.js'));
    if (typeof test.run !== 'function') throw new Error('the test file exports no run(page)');
    context = await browser.newContext({ viewport: test.viewport || RUN.viewport, deviceScaleFactor: 1 });
    if (test.origin !== 'file') await serveRepo(context, readCached);
    const page = await context.newPage();
    const problems = watchForPageProblems(page);
    await bootGame(page, test.origin, repoRoot, test.devTools !== false);
    await withTimeLimit(test.run(page), RUN.testTimeLimitMs, 'the test');
    if (problems.length) throw new Error(problems.join('\n'));
    result.passed = true;
  } catch (error) {
    result.reason = String((error && error.message) || error).split('\n')[0];
    result.detail = String((error && error.stack) || error);
  }
  if (context) await context.close().catch(() => {});
  result.seconds = (Date.now() - startedAt) / 1000;
  return result;
}

/** Runs the names through the given number of lanes; results in the names' order. */
async function runInLanes(names, laneCount, runOne) {
  const results = new Array(names.length);
  let nextIndex = 0;
  const lane = async () => {
    while (nextIndex < names.length) {
      const index = nextIndex++;
      results[index] = await runOne(names[index]);
    }
  };
  await Promise.all(Array.from({ length: Math.min(laneCount, names.length) }, lane));
  return results;
}

// ---- report ----
function report(results, testsDir, seconds) {
  const failed = results.filter((result) => !result.passed);
  for (const result of failed) console.log('FAIL  ' + result.name + '  ' + result.reason);
  const slowest = results.reduce((top, result) => (result.seconds > top.seconds ? result : top), { seconds: 0 });
  console.log(
    'passed ' +
      (results.length - failed.length) +
      ' / ' +
      results.length +
      ' in ' +
      seconds.toFixed(1) +
      ' s' +
      (slowest.name ? ' (slowest ' + slowest.name + ' ' + slowest.seconds.toFixed(1) + ' s)' : '')
  );
  fs.mkdirSync(path.dirname(lastRunPath(testsDir)), { recursive: true });
  fs.writeFileSync(lastRunPath(testsDir), JSON.stringify({ failed: failed.map((result) => result.name) }, null, 1));
  if (!failed.length) return;
  const logPath = path.join(os.tmpdir(), 'pokeswarm-smoke-logs', 'last-run-failures.txt');
  fs.mkdirSync(path.dirname(logPath), { recursive: true });
  fs.writeFileSync(logPath, failed.map((result) => '== ' + result.name + '\n' + result.detail + '\n').join('\n'));
  console.log('full errors: ' + logPath);
}

async function main() {
  const machine = readMachineSettings();
  const options = readCommandLine(process.argv.slice(2), machine);
  const chosen = chooseTests(options);
  if (chosen.error) {
    console.log(chosen.error);
    process.exit(1);
  }
  const testOf = (name) => require(path.join(options.testsDir, name + '.js'));
  const skippedLooks = machine.looks === false ? chosen.names.filter((name) => testOf(name).look === true) : [];
  if (skippedLooks.length) {
    const where = path.relative(repoRoot, machineSettingsPath).replace(/\\/g, '/');
    console.log('skipped ' + skippedLooks.length + ' look test(s): looks run on the home machine only (' + where + ')');
  }
  const names = chosen.names.filter((name) => !skippedLooks.includes(name));
  if (!names.length) {
    console.log(options.failedOnly ? 'no failures recorded in the last run' : 'no tests found');
    return;
  }
  const isSerial = (name) => testOf(name).serial === true;
  const parallelNames = names.filter((name) => !isSerial(name));
  const serialNames = names.filter(isSerial);
  const startedAt = Date.now();
  const browser = await launchBrowser();
  const readCached = createFileCache(repoRoot);
  const runOne = (name) => runTest(browser, readCached, options.testsDir, name);
  const results = [
    ...(await runInLanes(parallelNames, options.lanes, runOne)),
    ...(await runInLanes(serialNames, 1, runOne)),
  ];
  await browser.close();
  report(results, options.testsDir, (Date.now() - startedAt) / 1000);
  const contactSheetPath = writeContactSheet();
  if (contactSheetPath) console.log('looks to approve: ' + contactSheetPath);
  process.exitCode = results.every((result) => result.passed) ? 0 : 1;
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
