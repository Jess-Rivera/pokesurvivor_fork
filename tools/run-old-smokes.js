// tools/run-old-smokes.js: runs the old one-file smokes until #213 moves them to tools/run-smokes.js (#205).
// Usage: node tools/run-old-smokes.js ui keep-sell      (smoke names without the smoke- prefix)
//        node tools/run-old-smokes.js menus             (a group, see SMOKE_GROUPS)
//        node tools/run-old-smokes.js -v menus          (also list the known failures)
// Each smoke runs alone, one after another. A FAIL line is known when it starts with an entry in
// tools/smoke-known-failures.json, else NEW. Full logs go to the OS temp folder, never the repo.
// Exit code 1 on any NEW failure or crash. Use the harness-runner agent only to diagnose a failure.
const fs = require('fs'),
  os = require('os'),
  path = require('path'),
  childProcess = require('child_process');

const SMOKE_GROUPS = {
  // the screens the menu cursor and the confirm dialog touch (#186)
  menus: ['ui', 'team-menu-keys', 'keep-sell', 'berry-slots', 'evolve', 'catch-detail', 'pause-menu'],
};
const SMOKE_TIMEOUT_MS = 10 * 60 * 1000;
const CRASH_TAIL_LINES = 8;
const FAIL_PREFIX = 'FAIL  ';

const verbose = process.argv.includes('-v');
const requested = process.argv.slice(2).filter((argument) => argument !== '-v');
const smokeNames = [...new Set(requested.flatMap((name) => SMOKE_GROUPS[name] || [name]))];
if (!smokeNames.length) {
  console.log('usage: node tools/run-old-smokes.js [-v] <smoke names or groups: ' + Object.keys(SMOKE_GROUPS) + '>');
  process.exit(1);
}
const smokePath = (name) => path.join(__dirname, 'smoke-' + name + '.js');
const missing = smokeNames.filter((name) => !fs.existsSync(smokePath(name)));
if (missing.length) {
  console.log('no such smoke: ' + missing.map((name) => 'tools/smoke-' + name + '.js').join(', '));
  process.exit(1);
}

const knownFailures = JSON.parse(fs.readFileSync(path.join(__dirname, 'smoke-known-failures.json'), 'utf8'));
const logFolder = path.join(os.tmpdir(), 'pokeswarm-smoke-logs');
fs.mkdirSync(logFolder, { recursive: true });

/** Runs one smoke; returns its FAIL lines, its exit code and its log path. */
function runSmoke(name) {
  const result = childProcess.spawnSync(process.execPath, [smokePath(name)], {
    cwd: path.join(__dirname, '..'),
    encoding: 'utf8',
    timeout: SMOKE_TIMEOUT_MS,
    maxBuffer: 1 << 26,
  });
  const output = (result.stdout || '') + (result.stderr || '');
  const logPath = path.join(logFolder, 'smoke-' + name + '.log');
  fs.writeFileSync(logPath, output);
  const lines = output.split(/\r?\n/);
  const failLines = lines.filter((line) => line.startsWith(FAIL_PREFIX)).map((line) => line.slice(FAIL_PREFIX.length));
  return { failLines, lines, exitCode: result.status, timedOut: !!result.error, logPath };
}

/** Prints one smoke's report; returns whether it counts as a failure (a NEW failure or a crash). */
function reportSmoke(name, { failLines, lines, exitCode, timedOut, logPath }) {
  const knownStarts = knownFailures[name] || [];
  const isKnown = (line) => knownStarts.some((start) => line.startsWith(start));
  const newFails = failLines.filter((line) => !isKnown(line)),
    knownFails = failLines.filter(isKnown),
    noLongerFailing = knownStarts.filter((start) => !failLines.some((line) => line.startsWith(start)));
  const crashed = timedOut || (exitCode !== 0 && !failLines.length);
  if (crashed) {
    console.log('CRASH smoke-' + name + (timedOut ? ' (timed out)' : ' (exit ' + exitCode + ')') + '  log: ' + logPath);
    for (const line of lines.filter(Boolean).slice(-CRASH_TAIL_LINES)) console.log('   ' + line);
  } else if (!failLines.length) console.log('ok    smoke-' + name);
  else {
    const counts = knownFails.length + ' known, ' + newFails.length + ' NEW';
    console.log((newFails.length ? 'FAIL  ' : 'ok    ') + 'smoke-' + name + ' (' + counts + ')  log: ' + logPath);
  }
  for (const line of newFails) console.log('   NEW    ' + line);
  if (verbose) for (const line of knownFails) console.log('   known  ' + line);
  for (const start of noLongerFailing) console.log('   baseline entry no longer fails, remove it: ' + start);
  return crashed || newFails.length > 0;
}

let badSmokes = 0;
for (const name of smokeNames) if (reportSmoke(name, runSmoke(name))) badSmokes++;
console.log(
  badSmokes
    ? 'run-smokes: ' + badSmokes + ' of ' + smokeNames.length + ' smoke(s) with NEW failures or crashes'
    : 'run-smokes: no new failures (' + smokeNames.length + ' smoke(s))'
);
process.exit(badSmokes ? 1 : 0);
