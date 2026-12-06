#!/usr/bin/env node
// PreToolUse hook (Bash, PowerShell): before a git commit, lints its message with tools/ste-lint-grammar.py (medium
// model) and blocks the commit while the message has hard findings. Commit messages are STE-flavored text
// (asd-ste100 skill, Modes table): the hard findings are structural rules, the dictionary findings are advisory and
// never block. Exit 2 + stderr = blocked. Any failure (no Python, no message found) fails open.
const { readInput, logEvent, blockWith, runSteLint, commandSegments } = require('./lib');

const HARD_LEVEL = 'advisory-free';
// git at command position (after any VAR=value prefixes and global options such as -C dir), then commit.
const GIT_COMMIT_SEGMENT =
  /^(?:[A-Za-z_]\w*=\S*\s+)*git(?:\.exe)?\s+(?:(?:-C|-c)\s+\S+\s+|--?[\w-]+(?:=\S+)?\s+)*commit\b/;
// A heredoc body ("$(cat <<'EOF' ... EOF)") or a -m / --message value in double or single quotes.
const HEREDOC_BODY = /<<-?\s*(['"]?)(\w+)\1[^\n]*\n([\s\S]*?)\n[ \t]*\2[ \t]*\r?(?=\n|$|\))/g;
const MESSAGE_FLAG = /(?:^|\s)(?:-m|--message)(?:\s+|=)(?:"((?:[^"\\]|\\.)*)"|'([^']*)')/g;

function commitMessage(command) {
  const heredocs = [...command.matchAll(HEREDOC_BODY)].map((match) => match[3]);
  if (heredocs.length) return heredocs.join('\n\n');
  const flags = [...command.matchAll(MESSAGE_FLAG)].map((match) =>
    match[1] !== undefined ? match[1].replace(/\\(["\\$`])/g, '$1') : match[2],
  );
  return flags.join('\n\n');
}

try {
  const input = readInput();
  const command = (input.tool_input && input.tool_input.command) || '';
  if (commandSegments(command).some((segment) => GIT_COMMIT_SEGMENT.test(segment))) {
    const message = commitMessage(command);
    const findings = message.trim() ? runSteLint(input, null, message) : null;
    const hard = (findings || []).filter((finding) => finding.level === HARD_LEVEL);
    if (hard.length) {
      logEvent('ste-lint-commit', 'BLOCKED', `${hard.length} hard`);
      blockWith(
        `BLOCKED: the commit message has ${hard.length} hard STE findings (asd-ste100 skill, STE-flavored mode). ` +
          'Correct the message and commit again.\n' +
          hard
            .map((finding) => `  message line ${finding.line}: ${finding.rule} [${finding.match}] ${finding.message}`)
            .join('\n'),
      );
    }
  }
} catch (error) {
  // fail open
}
process.exit(0);
