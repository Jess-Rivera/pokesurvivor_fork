#!/usr/bin/env node
// Keeps the import matrix of the new game (tools/import-rules.json, checked by tools/check-imports.js). Three events:
// - PreToolUse (Edit, Write): blocks an edit that adds a violation to a file in pokehades/src. It also blocks each edit
//   of the guard's own files (PROTECTED), unless Jess unlocked them.
// - PreToolUse (Bash, PowerShell): blocks a git commit while the check fails, or while a protected file differs from HEAD
//   and Jess did not unlock it. That covers the files that a script wrote.
// - UserPromptSubmit: Jess unlocks the protected files with the words "unlock import rules" in a message. The unlock
//   ends with her next message.
// Exit 2 blocks. An unexpected error fails open on an edit, and the commit and check.js then still find the problem.
const fs = require('fs'),
  path = require('path');
const { spawnSync } = require('child_process');
const lib = require('./lib');

const UNLOCK_WORDS = /\bunlock import rules\b/i;
const SOURCE = 'pokehades/src/';
const KNOWN_FILE = 'tools/import-violations.json';
const PROTECTED = [
  'tools/import-rules.json',
  KNOWN_FILE,
  'tools/check-imports.js',
  '.claude/hooks/import-guard.js',
  '.claude/settings.json',
];

const unlockFile = (input) =>
  path.join(lib.stateDir(), String(input.session_id || 'nosession').replace(/[^\w-]/g, '_') + '__import-unlock');
const isUnlocked = (input) => fs.existsSync(unlockFile(input));

function block(detail, message) {
  lib.logEvent('import-guard', 'BLOCKED', detail);
  lib.blockWith('BLOCKED: ' + message);
}

function readUnlock(input) {
  if (!UNLOCK_WORDS.test(input.prompt || '')) return fs.rmSync(unlockFile(input), { force: true });
  fs.mkdirSync(lib.stateDir(), { recursive: true });
  fs.writeFileSync(unlockFile(input), '1');
  lib.logEvent('import-guard', 'unlocked', 'until the next message');
}

// The text of the file after the edit. Null if the edit does not match the file, because then the edit itself fails.
function textAfterEdit(input, file) {
  const { content, old_string: before, new_string: after, replace_all: all } = input.tool_input;
  if (input.tool_name === 'Write') return content;
  const text = fs.existsSync(file) ? fs.readFileSync(file, 'utf8').replace(/\r\n/g, '\n') : '';
  const pieces = text.split(before.replace(/\r\n/g, '\n'));
  if (pieces.length === 1) return null;
  return all ? pieces.join(after) : pieces[0] + after + pieces.slice(1).join(before);
}

function guardEdit(input, root) {
  const rel = lib.relativePath(input, input.tool_input.file_path);
  if (!rel) return;
  if (PROTECTED.includes(rel) && !isUnlocked(input)) {
    block(
      rel,
      rel +
        ' protects the import matrix. Tell Jess exactly what you want to change and why, as its own question. ' +
        'Jess allows it with the words "unlock import rules". Do not write the file in a different way.'
    );
  }
  if (!rel.startsWith(SOURCE)) return;
  const text = textAfterEdit(input, path.join(root, rel));
  if (text === null) return;
  const { newViolations } = require(path.join(root, 'tools', 'check-imports.js'));
  const problems = newViolations(rel.slice(SOURCE.length), text);
  if (!problems.length) return;
  block(
    problems.join('; '),
    'this edit breaks the import matrix (tools/import-rules.json):\n  ' +
      problems.join('\n  ') +
      '\nPut the code in the folder that owns it. If the matrix is wrong, ask Jess as a separate question.'
  );
}

function guardCommit(input, root) {
  if (!lib.commandSegments(input.tool_input.command || '').some((part) => lib.GIT_COMMIT_SEGMENT.test(part))) return;
  const check = spawnSync(process.execPath, [path.join(root, 'tools', 'check-imports.js')], { encoding: 'utf8' });
  if (check.status !== 0) block('commit', 'the import check fails:\n' + check.stdout + check.stderr);
  if (isUnlocked(input)) return;
  const git = (...args) => spawnSync('git', args, { cwd: root, encoding: 'utf8' }).stdout;
  const changed = git('status', '--porcelain', '--', ...PROTECTED)
    .split('\n')
    .filter(Boolean)
    .map((line) => line.slice(3));
  const needUnlock = changed.filter((file) => file !== KNOWN_FILE || !onlyGotShorter(root, git));
  if (!needUnlock.length) return;
  block(
    'commit of ' + needUnlock.join(', '),
    'these files protect the import matrix, and Jess did not unlock them: ' +
      needUnlock.join(', ') +
      '. Show Jess the change, and ask for the words "unlock import rules".'
  );
}

// --prune removes entries, and that needs no approval.
function onlyGotShorter(root, git) {
  const before = JSON.parse(git('show', 'HEAD:' + KNOWN_FILE) || '[]');
  const now = JSON.parse(fs.readFileSync(path.join(root, KNOWN_FILE), 'utf8'));
  return now.every((problem) => before.includes(problem));
}

try {
  const input = lib.readInput();
  const root = lib.projectDir(input);
  if (input.hook_event_name === 'UserPromptSubmit') readUnlock(input);
  else if (input.tool_name === 'Edit' || input.tool_name === 'Write') guardEdit(input, root);
  else guardCommit(input, root);
} catch (error) {
  lib.logEvent('import-guard', 'ERROR', String(error.message).split('\n')[0]);
}
process.exit(0);
