#!/usr/bin/env node
// PostToolUse hook (Edit, Write): after a write to an STE file (rules.js isSteDoc), runs tools/ste-lint.py
// (no spaCy, so the edit does not wait) and reports the hard findings (and British spellings) on the lines the edit
// wrote. ste-lint-commit.js runs the grammar linter on the same docs before the commit. A .ste/drafts file is never
// committed, so it gets the grammar linter here. Older text that the edit did not touch is not reported, and the
// advisory findings are only counted, so the report stays a few lines. The write has already happened, so this only
// reports: exit 2 shows stderr to the assistant. Any failure (no Python) fails open.
const fs = require('fs'),
  path = require('path');
const {
  readInput,
  projectDir,
  relativePath,
  logEvent,
  addContext,
  STE_LINTERS,
  runSteLint,
  isReportedDocFinding,
  isInRanges,
} = require('./lib');
const { isSteDoc, isSteDraft } = require('./rules');

const MAX_LISTED_FINDINGS = 15;

// Line numbers (1-based, inclusive ranges) that an Edit wrote: each place the new text sits in the file. Null means
// the whole file (a Write, or new text the hook cannot find, for example after a line-ending change).
function editedRanges(input, fileText) {
  if (input.tool_name !== 'Edit') return null;
  const newText = input.tool_input.new_string || '';
  if (!newText.trim()) return [];
  const needle = [newText, newText.replace(/\r?\n/g, '\r\n')].find((variant) => fileText.includes(variant));
  if (!needle) return null;
  const ranges = [];
  let at = fileText.indexOf(needle);
  while (at !== -1) {
    const firstLine = fileText.slice(0, at).split('\n').length;
    ranges.push([firstLine, firstLine + needle.split('\n').length - 1]);
    if (!input.tool_input.replace_all) break;
    at = fileText.indexOf(needle, at + needle.length);
  }
  return ranges;
}

function describe(findings) {
  const listed = findings
    .slice(0, MAX_LISTED_FINDINGS)
    .map((finding) => `  ${finding.line}:${finding.col} ${finding.rule} [${finding.match}]`);
  if (findings.length > MAX_LISTED_FINDINGS) listed.push(`  ...and ${findings.length - MAX_LISTED_FINDINGS} more`);
  const legend = [...new Map(findings.map((finding) => [finding.rule, finding.message])).entries()].map(
    ([rule, message]) => `  ${rule}: ${message}`
  );
  return listed.join('\n') + '\nRules:\n' + legend.join('\n');
}

try {
  const input = readInput();
  const rel = relativePath(input, input.tool_input && input.tool_input.file_path);
  if (rel && isSteDoc(rel)) {
    const fileText = fs.readFileSync(path.join(projectDir(input), rel), 'utf8');
    const ranges = editedRanges(input, fileText);
    const linter = isSteDraft(rel) ? STE_LINTERS.grammar : STE_LINTERS.simple;
    const findings = ranges && !ranges.length ? [] : runSteLint(input, linter, [rel]);
    if (findings === null) {
      logEvent('ste-lint', 'skipped', rel + ' (linter failed)');
    } else {
      const edited = findings.filter((finding) => isInRanges(finding.line, ranges));
      const hard = edited.filter(isReportedDocFinding);
      const advisoryCount = edited.length - hard.length;
      const scope = ranges ? 'the edited lines' : 'the file';
      if (hard.length) {
        logEvent('ste-lint', 'reported', `${rel} ${hard.length} hard`);
        process.stderr.write(
          `STE lint, ${rel} (${scope}): ${hard.length} hard findings. Correct them in STE (asd-ste100 skill), ` +
            `or keep one and give Jess a "Kept as-is:" line. ${advisoryCount} advisory not shown.\n` +
            describe(hard) +
            '\n'
        );
        process.exit(2);
      }
      if (advisoryCount) {
        addContext(
          'PostToolUse',
          `STE lint, ${rel} (${scope}): no hard findings, ${advisoryCount} advisory not shown.`
        );
      }
    }
  }
} catch (error) {
  // fail open
}
process.exit(0);
