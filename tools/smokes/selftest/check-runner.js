// tools/smokes/selftest/check-runner.js: the smoke runner's own end-goal test (#213). Runs tools/run-smokes.js over the
// fixtures in tools/smokes/selftest/fixtures, which pass or fail in known ways, and checks every verdict and reason,
// then that --failed reruns exactly the failures. Needs a browser, so check.js does not run it: run it whenever
// tools/run-smokes.js or tools/smokes/lib/ change.   Usage: node tools/smokes/selftest/check-runner.js
'use strict';
const childProcess = require('child_process'),
  path = require('path');

const runnerPath = path.join(__dirname, '..', '..', 'run-smokes.js');
const fixturesDir = path.join(__dirname, 'fixtures');

// Each fixture's expected verdict: true passes, a string is a phrase its one-line reason must contain.
const EXPECTED = Object.freeze({
  passes: true,
  'on-file': true,
  'storage-a-writes': true,
  'storage-b-expects-clean': true,
  throws: 'fixture failure on purpose',
  hangs: 'timed out',
  'page-error': 'page error: fixture page error',
  'look-unapproved': 'no approved image',
});
const expectedFailures = Object.keys(EXPECTED).filter((name) => EXPECTED[name] !== true);

let failureCount = 0;
// Prints only failures (Jess: no pass spam); a clean run is the one summary line at the end.
const verify = (condition, message) => {
  if (condition) return;
  console.log('FAIL  ' + message);
  failureCount++;
};

/** Runs the runner over the fixtures; returns { exitCode, reasons by failed name, summary line }. */
function runRunner(extraArguments) {
  const run = childProcess.spawnSync(
    process.execPath,
    [runnerPath, '--tests-dir', fixturesDir, '--lanes', '1', ...extraArguments],
    { encoding: 'utf8' }
  );
  const lines = (run.stdout || '').split('\n');
  const reasons = {};
  for (const line of lines.filter((text) => text.startsWith('FAIL  '))) {
    const [name, ...reasonParts] = line.slice(6).split('  ');
    reasons[name] = reasonParts.join('  ');
  }
  return { exitCode: run.status, reasons, summary: lines.find((text) => text.startsWith('passed ')) || run.stderr };
}

const fullRun = runRunner([]);
verify(fullRun.exitCode === 1, 'a run with failures exits 1 (got ' + fullRun.exitCode + ')');
for (const [name, expected] of Object.entries(EXPECTED)) {
  const reason = fullRun.reasons[name];
  if (expected === true) verify(reason === undefined, name + ' passes' + (reason ? ' (failed: ' + reason + ')' : ''));
  else
    verify(reason !== undefined && reason.includes(expected), name + ' fails with "' + expected + '" (' + reason + ')');
}
const total = Object.keys(EXPECTED).length;
verify(
  fullRun.summary.startsWith('passed ' + (total - expectedFailures.length) + ' / ' + total),
  'the summary counts every fixture (' + fullRun.summary + ')'
);

const failedRun = runRunner(['--failed']);
const rerunNames = Object.keys(failedRun.reasons).sort();
verify(
  rerunNames.join() === [...expectedFailures].sort().join() && failedRun.summary.startsWith('passed 0 / '),
  '--failed reruns exactly the failures (' + rerunNames.join(', ') + '; ' + failedRun.summary + ')'
);

console.log(failureCount ? 'check-runner: ' + failureCount + ' FAILED' : 'check-runner: all passed');
process.exitCode = failureCount ? 1 : 0;
