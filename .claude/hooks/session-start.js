#!/usr/bin/env node
// SessionStart hook (new session and /clear): hands STATE.md to the assistant. A git line is added only for a problem:
// the branch differs from its remote, the remote could not be checked, or commits landed after the last handoff.
// Any unexpected error adds nothing (exit 0).
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { readInput, projectDir, logEvent, addContext } = require('./lib');

const FETCH_TIMEOUT_MS = 8000;
const GIT_TIMEOUT_MS = 5000;

// The trimmed output of a git command, or null when it fails or times out. It never opens a login prompt.
function git(root, args, timeout = GIT_TIMEOUT_MS) {
  const result = spawnSync('git', args, {
    cwd: root,
    encoding: 'utf8',
    timeout,
    env: { ...process.env, GIT_TERMINAL_PROMPT: '0', GCM_INTERACTIVE: 'never' },
  });
  return result.status === 0 ? result.stdout.trim() : null;
}

function remoteProblems(root) {
  if (git(root, ['rev-parse', '--abbrev-ref', '@{upstream}']) === null) {
    return ['This branch has no remote branch, so its commits may exist only on this machine.'];
  }
  const problems = [];
  if (git(root, ['fetch', '--quiet'], FETCH_TIMEOUT_MS) === null) {
    problems.push('Could not reach the remote, so work from the other machine may be missing here.');
  }
  const counts = git(root, ['rev-list', '--left-right', '--count', 'HEAD...@{upstream}']);
  if (counts) {
    const [ahead, behind] = counts.split(/\s+/).map(Number);
    if (ahead || behind) problems.push(`Against the remote branch: ${ahead} ahead, ${behind} behind.`);
  }
  return problems;
}

function staleHandoffProblems(root) {
  // An edit that is not committed yet is newer than every commit.
  if (git(root, ['status', '--porcelain', '--', 'STATE.md'])) return [];
  const lastHandoff = git(root, ['log', '-1', '--format=%H', '--', 'STATE.md']);
  if (!lastHandoff) return [];
  const newerCommits = Number(git(root, ['rev-list', '--count', lastHandoff + '..HEAD']));
  return newerCommits ? [`Commits since STATE.md last changed: ${newerCommits}. It may be out of date.`] : [];
}

try {
  const root = projectDir(readInput());
  const problems = [...remoteProblems(root), ...staleHandoffProblems(root)];
  const state = fs.readFileSync(path.join(root, 'STATE.md'), 'utf8');
  const problemText = problems.length ? 'Git:\n- ' + problems.join('\n- ') + '\n\n' : '';
  addContext('SessionStart', problemText + 'STATE.md (already loaded, no need to read it again):\n\n' + state);
  logEvent('session-start', 'fired', problems.join(' ') || 'no git problems');
} catch (error) {
  logEvent('session-start', 'failed', String(error.message || error).slice(0, 120));
}
process.exit(0);
