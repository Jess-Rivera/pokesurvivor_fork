#!/usr/bin/env node
// PreToolUse hook (Bash, PowerShell): before a git commit, runs tools/ste-lint-grammar.py (medium model) one time on
// the commit message and on the STE docs (rules.js isSteDoc) of the commit.
// - Message: STE-flavored text (asd-ste100 skill, Modes table). The commit is blocked while it has hard findings.
// - Docs: the findings on the lines that differ from HEAD block the commit once. Each finding is shown one time in a
//   session, so a retry passes when the assistant keeps a finding on purpose ("Kept as-is:").
// Exit 2 + stderr = blocked. Any failure (no Python, no git) fails open.
const fs = require('fs'),
  os = require('os'),
  path = require('path');
const { createHash } = require('crypto');
const { spawnSync } = require('child_process');
const {
  readInput,
  projectDir,
  logEvent,
  addContext,
  blockWith,
  firstTimeThisSession,
  STE_LINTERS,
  runSteLint,
  isHardFinding,
  isReportedDocFinding,
  isInRanges,
  commandSegments,
  GIT_COMMIT_SEGMENT,
} = require('./lib');
const { isSteDoc } = require('./rules');

const MAX_LISTED_DOC_FINDINGS = 25;
// A command that stages files itself: the index does not hold them yet when this hook runs.
const GIT_STAGING_SEGMENT = /^git(?:\.exe)?\s+(?:-C\s+\S+\s+)?(?:(?:add|mv)\b|commit\b.*\s(?:--all\b|-[a-z]*a))/;
// A heredoc: its body, and the rest of its opening line. The end marker can close a "$(cat <<'EOF' ... EOF)".
const HEREDOC = /<<-?\s*(['"]?)(\w+)\1([^\n]*)\n([\s\S]*?)\n[ \t]*\2[ \t]*\r?(?=\n|$|\))/g;
// A -m / --message value in double or single quotes.
const MESSAGE_FLAG = /(?:^|\s)(?:-m|--message)(?:\s+|=)(?:"((?:[^"\\]|\\.)*)"|'([^']*)')/g;
// Stands for a heredoc body while the command is split. A shell command cannot hold the NUL character.
const BODY_PLACEHOLDER = /\0(\d+)\0/g;
// One command of a script: everything up to a separator (&& || ; | or a line break) that is outside quotes.
const COMMAND_WITH_QUOTES = /(?:"(?:[^"\\]|\\[\s\S])*"|'[^']*'|\\[\s\S]|[^"'\\;|&\n]|(?<!&)&(?!&))+/g;

// The message of each git commit in the command. A heredoc of a different command (a file that the script writes) is
// not part of it.
function commitMessage(command) {
  const bodies = [];
  const withoutBodies = command.replace(HEREDOC, (match, quote, marker, restOfLine, body) => {
    bodies.push(body);
    return `\0${bodies.length - 1}\0${restOfLine}\n`;
  });
  const bodiesIn = (text) => [...text.matchAll(BODY_PLACEHOLDER)].map((match) => bodies[Number(match[1])]);

  const commits = (withoutBodies.match(COMMAND_WITH_QUOTES) || [])
    .map((part) => part.trim())
    .filter((part) => GIT_COMMIT_SEGMENT.test(part));
  const messages = commits.flatMap((commit) => {
    const flagValues = [...commit.matchAll(MESSAGE_FLAG)].map((match) =>
      match[1] !== undefined ? match[1].replace(/\\(["\\$`])/g, '$1') : match[2]
    );
    if (!flagValues.length) return bodiesIn(commit);
    return flagValues.flatMap((value) => (bodiesIn(value).length ? bodiesIn(value) : [value]));
  });
  // No message found, for example one that comes through a pipe: check every heredoc and do not miss it.
  return (messages.length ? messages : bodies).join('\n\n');
}

function gitLines(root, args) {
  const result = spawnSync('git', ['-c', 'core.quotepath=off', ...args], { cwd: root, encoding: 'utf8' });
  return result.status === 0 ? result.stdout.split('\n').filter(Boolean) : [];
}

// Map of STE doc path to the line ranges that differ from HEAD (null = a new file, every line).
function changedSteDocs(root, segments) {
  const staged = new Set(gitLines(root, ['diff', '--cached', '--name-only', 'HEAD']));
  const stagedOnly = staged.size > 0 && !segments.some((segment) => GIT_STAGING_SEGMENT.test(segment));
  const docs = new Map();
  let doc = null;
  for (const line of gitLines(root, ['diff', '-U0', '-M', '--no-color', '--no-ext-diff', 'HEAD', '--', '*.md'])) {
    const file = line.match(/^\+\+\+ b\/(.*?)\t?$/);
    if (file) doc = file[1];
    const hunk = line.match(/^@@ -\S+ \+(\d+)(?:,(\d+))? @@/);
    if (!hunk || !isSteDoc(doc)) continue;
    const first = Number(hunk[1]);
    const lineCount = hunk[2] === undefined ? 1 : Number(hunk[2]);
    if (lineCount) docs.set(doc, [...(docs.get(doc) || []), [first, first + lineCount - 1]]);
  }
  for (const file of gitLines(root, ['ls-files', '--others', '--exclude-standard', '--', '*.md'])) {
    if (isSteDoc(file)) docs.set(file, null);
  }
  return new Map(
    [...docs].filter(([file]) => fs.existsSync(path.join(root, file)) && (!stagedOnly || staged.has(file)))
  );
}

// The doc findings on changed lines that this session has not shown yet.
function newDocFindings(input, root, docs, findings) {
  const linesOf = new Map(
    [...docs.keys()].map((doc) => [doc, fs.readFileSync(path.join(root, doc), 'utf8').split('\n')])
  );
  return findings.filter((finding) => {
    if (!docs.has(finding.file) || !isReportedDocFinding(finding)) return false;
    if (!isInRanges(finding.line, docs.get(finding.file))) return false;
    const lineText = linesOf.get(finding.file)[finding.line - 1];
    const identity = [finding.file, finding.rule, finding.match, lineText].join('|');
    return firstTimeThisSession(input.session_id, 'ste-' + createHash('sha1').update(identity).digest('hex'));
  });
}

function lintCommit(input, segments, message) {
  const root = projectDir(input);
  const docs = changedSteDocs(root, segments);
  if (!message.trim() && !docs.size) return;
  const scratch = fs.mkdtempSync(path.join(os.tmpdir(), 'ste-commit-'));
  const messageFile = path.join(scratch, 'message.txt');
  let findings;
  try {
    fs.writeFileSync(messageFile, message);
    findings = runSteLint(input, STE_LINTERS.grammar, [messageFile, ...docs.keys()]);
  } finally {
    fs.rmSync(scratch, { recursive: true, force: true });
  }
  if (!findings) {
    logEvent('ste-lint-commit', 'skipped', 'linter failed');
    addContext('PreToolUse', 'STE lint of this commit did not run (the linter failed or took too long).');
    return;
  }

  const report = [];
  const inMessage = findings.filter((finding) => finding.file === messageFile && isHardFinding(finding));
  if (inMessage.length) {
    report.push(
      `BLOCKED: the commit message has ${inMessage.length} hard STE findings (asd-ste100 skill, STE-flavored mode). ` +
        'Correct them and commit again:',
      ...inMessage.map(
        ({ line, rule, match, message: advice }) => `  message line ${line}: ${rule} [${match}] ${advice}`
      )
    );
  }
  const inDocs = newDocFindings(input, root, docs, findings);
  if (inDocs.length) {
    report.push(
      `BLOCKED once: the changed docs have ${inDocs.length} STE findings. Correct them, or keep one and give Jess a ` +
        '"Kept as-is:" line. Then commit again (a finding shown here does not block a second time):',
      ...inDocs
        .slice(0, MAX_LISTED_DOC_FINDINGS)
        .map(({ file, line, rule, match }) => `  ${file}:${line} ${rule} [${match}]`)
    );
    if (inDocs.length > MAX_LISTED_DOC_FINDINGS)
      report.push(`  ...and ${inDocs.length - MAX_LISTED_DOC_FINDINGS} more`);
  }
  if (!report.length) return;
  logEvent('ste-lint-commit', 'BLOCKED', `message ${inMessage.length}, docs ${inDocs.length}`);
  blockWith(report.join('\n'));
}

try {
  const input = readInput();
  const command = (input.tool_input && input.tool_input.command) || '';
  const segments = commandSegments(command);
  if (segments.some((segment) => GIT_COMMIT_SEGMENT.test(segment))) lintCommit(input, segments, commitMessage(command));
} catch (error) {
  // fail open
}
process.exit(0);
