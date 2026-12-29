// Shared helpers for the project hooks in .claude/hooks (see docs/issue-files/issue-hooks if present, and CLAUDE.md).
// Every hook reads its input JSON from stdin, may print context for the assistant, and exits 2 with a stderr
// message to block. A hook that cannot read its input or hits an unexpected error fails open (exit 0).
const fs = require('fs'),
  os = require('os'),
  path = require('path');

const HOOK_DIR = __dirname;
const LOG_FILE = process.env.HOOK_LOG_FILE || path.join(HOOK_DIR, 'hook-log.txt');
const LOG_LIMIT_LINES = 400;

function readInput() {
  try {
    return JSON.parse(fs.readFileSync(0, 'utf8'));
  } catch (error) {
    return {};
  }
}

function projectDir(input) {
  return process.env.CLAUDE_PROJECT_DIR || (input && input.cwd) || process.cwd();
}

// The path of a file relative to the project root, with forward slashes; null when it lies outside the project.
function relativePath(input, filePath) {
  if (!filePath) return null;
  const root = projectDir(input);
  const relative = path.relative(root, path.resolve(root, filePath));
  if (relative.startsWith('..') || path.isAbsolute(relative)) return null;
  return relative.split(path.sep).join('/');
}

// One line per fire or block, newest last, trimmed to the last LOG_LIMIT_LINES lines. Never throws.
function logEvent(hookName, outcome, detail) {
  try {
    const stamp = new Date().toISOString().replace('T', ' ').slice(0, 19);
    const line = [stamp, hookName, outcome, detail || ''].join(' | ') + '\n';
    let existing = '';
    try {
      existing = fs.readFileSync(LOG_FILE, 'utf8');
    } catch (error) {
      existing = '';
    }
    const kept = (existing + line).split('\n').filter(Boolean).slice(-LOG_LIMIT_LINES);
    fs.writeFileSync(LOG_FILE, kept.join('\n') + '\n');
  } catch (error) {
    // logging must never break a hook
  }
}

function stateDir() {
  return process.env.HOOK_STATE_DIR || path.join(os.tmpdir(), 'pokesurvivor-hooks');
}

// True the first time a key is seen in a session, false after. Used so a rule is injected once per session.
function firstTimeThisSession(sessionId, key) {
  try {
    const directory = stateDir();
    fs.mkdirSync(directory, { recursive: true });
    const marker = path.join(directory, String(sessionId || 'nosession').replace(/[^\w-]/g, '_') + '__' + key);
    if (fs.existsSync(marker)) return false;
    fs.writeFileSync(marker, '1');
    return true;
  } catch (error) {
    return true;
  }
}

// Adds text to the assistant's context for the event (PreToolUse, UserPromptSubmit, PostToolUse).
function addContext(eventName, text) {
  process.stdout.write(JSON.stringify({ hookSpecificOutput: { hookEventName: eventName, additionalContext: text } }));
}

// Text over the limit is cut at a line break and ends with a note naming the section to read on from in fullTextFile.
function cutWithNote(text, limit, fullTextFile) {
  if (text.length <= limit) return text;
  const headingsIn = (part) => part.split('\n').filter((line) => line.startsWith('## '));
  const noteFrom = (place) =>
    '\n\n[TRUNCATED: read the rest in ' + fullTextFile + ', from "' + place + '" onward, before relaying this.]';
  const longestNote = Math.max(...['the start', ...headingsIn(text)].map((place) => noteFrom(place).length));
  const kept = text.slice(0, text.lastIndexOf('\n', limit - longestNote));
  return kept + noteFrom(headingsIn(kept).pop() || 'the start');
}

function blockWith(message) {
  process.stderr.write(message + '\n');
  process.exit(2);
}

// True when the transcript holds a Skill tool call for the named skill (plugin prefix allowed: "x:name").
function skillWasLoaded(transcriptPath, skillName) {
  if (!transcriptPath) return true; // cannot check: fail open
  let text;
  try {
    text = fs.readFileSync(transcriptPath, 'utf8');
  } catch (error) {
    return true;
  }
  for (const line of text.split('\n')) {
    if (!line.includes(skillName)) continue;
    let entry;
    try {
      entry = JSON.parse(line);
    } catch (error) {
      continue;
    }
    const content = entry && entry.message && entry.message.content;
    if (!Array.isArray(content)) continue;
    for (const part of content) {
      const skill = part && part.type === 'tool_use' && part.name === 'Skill' && part.input && part.input.skill;
      if (skill && (skill === skillName || skill.endsWith(':' + skillName))) return true;
    }
  }
  return false;
}

// The two STE linters. The simple one takes about 0.2 seconds. The grammar one loads spaCy, which takes about 4.
const STE_LINTERS = { simple: 'ste-lint.py', grammar: 'ste-lint-grammar.py' };
const STE_LINT_TIMEOUT_MS = 60000;

// Runs one of STE_LINTERS with --json on the files. Returns its findings array (each names its file as it was passed
// here), or null when Python or the linter fails (the hooks then fail open).
function runSteLint(input, linter, filePaths) {
  const { spawnSync } = require('child_process');
  const root = projectDir(input);
  const args = [path.join(root, 'tools', linter), '--json', ...filePaths];
  const result = spawnSync('python', args, {
    cwd: root,
    encoding: 'utf8',
    timeout: STE_LINT_TIMEOUT_MS,
    env: { ...process.env, PYTHONIOENCODING: 'utf-8' },
  });
  try {
    return JSON.parse(result.stdout).violations;
  } catch (error) {
    return null;
  }
}

const HARD_LEVEL = 'advisory-free';
// British spelling is advisory in the linter because older docs hold it, but an edit MUST change it in the lines it
// writes (decision 2026-12-05-ste-scope-passive-and-spelling), so the hooks list it with the hard findings.
const REPORTED_ADVISORY_RULES = new Set(['british-spelling']);
const isHardFinding = (finding) => finding.level === HARD_LEVEL;
const isReportedDocFinding = (finding) => isHardFinding(finding) || REPORTED_ADVISORY_RULES.has(finding.rule);

// ranges: 1-based inclusive [first, last] line pairs, or null for the whole file.
const isInRanges = (line, ranges) => !ranges || ranges.some(([first, last]) => line >= first && line <= last);

// Drops heredoc bodies from a shell command, so words inside a commit message or a script never look like commands.
// Only up to each heredoc's end marker: whatever follows the <<MARKER on its opening line, and every command after the
// end marker, is still checked (the old pattern cut everything from the first << to the end, so a git push after a
// heredoc went unchecked). The end marker line may end in \r (CRLF). A heredoc with no end marker keeps its body: a
// false block is safer than a missed command.
function stripHeredocs(command) {
  return command.replace(/<<-?\s*(['"]?)(\w+)\1([^\n]*)\n[\s\S]*?\n[ \t]*\2[ \t]*\r?(?=\n|$)/g, '$3');
}
function stripQuotes(text) {
  return text.replace(/"[^"]*"|'[^']*'/g, '""');
}

// The command segments (split at && || ; | and line breaks) after heredoc bodies and quoted text are dropped.
function commandSegments(command) {
  return stripQuotes(stripHeredocs(command))
    .split(/&&|\|\||;|\||\r?\n/)
    .map((segment) => segment.trim());
}

// git at command position (after any VAR=value prefixes and global options such as -C dir), then commit.
const GIT_COMMIT_SEGMENT =
  /^(?:[A-Za-z_]\w*=\S*\s+)*git(?:\.exe)?\s+(?:(?:-C|-c)\s+\S+\s+|--?[\w-]+(?:=\S+)?\s+)*commit\b/;

module.exports = {
  HOOK_DIR,
  LOG_FILE,
  readInput,
  projectDir,
  relativePath,
  logEvent,
  stateDir,
  firstTimeThisSession,
  addContext,
  cutWithNote,
  blockWith,
  skillWasLoaded,
  STE_LINTERS,
  runSteLint,
  isHardFinding,
  isReportedDocFinding,
  isInRanges,
  stripHeredocs,
  stripQuotes,
  commandSegments,
  GIT_COMMIT_SEGMENT,
};
