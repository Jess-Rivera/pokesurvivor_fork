// tools/check.js: checks the new game (pokehades/): types, imports, format, lint and tests.
// Usage: npm run check                      (or node tools/check.js, from anywhere)
//        node tools/check.js --tools        also the tools we still use (CURRENT_TOOLS), the project hooks and the
//                                           docs/decisions/ front matter
//        node tools/check.js --alltools     --tools, and every script left from the old game in tools/
//        node tools/check.js --old-game     also the frozen old game (only for a fix to it): its code, tests and data
//        node tools/check.js -v             also print every passing step
// Exit code 1 if anything fails. Output is one line per failure and a one-line summary.
const fs = require('fs'),
  path = require('path'),
  cp = require('child_process');
const root = path.resolve(__dirname, '..');
const VERBOSE = process.argv.includes('-v') || process.argv.includes('--verbose');
const ALL_TOOLS = process.argv.includes('--alltools');
const groups = ['pokehades'];
if (ALL_TOOLS || process.argv.includes('--tools')) groups.push('tools');
if (ALL_TOOLS) groups.push('old tools');
if (process.argv.includes('--old-game')) groups.push('old game');

// The scripts that the new game's work still uses. Add a new one here; the rest of tools/ belongs to the old game.
const CURRENT_TOOLS = [
  'tools/card-stage-auto.js',
  'tools/card-stage.js',
  'tools/catchup.js',
  'tools/check-imports.js',
  'tools/check.js',
  'tools/decision-frontmatter.js',
  'tools/decisions-index.js',
];

const info = (...parts) => VERBOSE && console.log(...parts); // passing steps: shown only with -v
const rel = (file) => path.relative(root, file).replace(/\\/g, '/');
const SKIP = new Set([
  'node_modules',
  'pokeapi-master',
  'assets',
  'cache',
  'out',
  '.git',
  '_delete_',
  'review-build',
  'shots2b',
  '__pycache__',
]);

function walk(dir, test, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(entry.name)) continue;
    const file = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(file, test, out);
    else if (test(entry.name, file)) out.push(file);
  }
  return out;
}

// Which part of the repo a path or a format glob belongs to. The old game's browser tests live in tools/smokes/.
function groupOf(relPath) {
  if (relPath.startsWith('pokehades/')) return 'pokehades';
  if (/^(js|css|tools\/smokes)\/|^(dev\.html|sw\.js)$/.test(relPath)) return 'old game';
  if (CURRENT_TOOLS.includes(relPath) || /^\.claude\/hooks\/|^eslint\.config\.js$/.test(relPath)) return 'tools';
  return 'old tools';
}

const runNode = (args, cwd = root) =>
  cp.spawnSync(process.execPath, args, { cwd, encoding: 'utf8', maxBuffer: 1 << 26 });

const failures = [];
const fail = (what, detail) => {
  failures.push(what);
  console.log(what.toUpperCase() + ' FAIL ' + detail);
};

// The path of an installed package's command, or null after it reports the missing install.
function installedBin(what, folder, ...parts) {
  const bin = path.join(root, folder, 'node_modules', ...parts);
  if (fs.existsSync(bin)) return bin;
  fail(what, 'not installed: run npm install in ' + (folder || 'the root'));
  return null;
}

// Types: Vite does not check them, so TypeScript reads every file in pokehades/ here.
function checkTypes() {
  const files = walk(path.join(root, 'pokehades'), (name) => /\.tsx?$/.test(name));
  const tsc = installedBin('types', 'pokehades', 'typescript', 'bin', 'tsc');
  if (!tsc) return files.length;
  const result = runNode([tsc, '--noEmit', '--pretty', 'false'], path.join(root, 'pokehades'));
  if (result.status !== 0) fail('types', 'pokehades\n' + (result.stdout + result.stderr).trim());
  return files.length;
}

// Which folder may import what: tools/import-rules.json.
function checkImports() {
  if (!installedBin('imports', '', 'typescript', 'package.json')) return;
  const { added, remaining, gone } = require('./check-imports.js').checkAll();
  for (const problem of added) fail('imports', problem + '  (the matrix is tools/import-rules.json)');
  if (gone.length) fail('imports', 'a known violation is gone: run node tools/check-imports.js --prune');
  if (remaining.length) console.log('imports: ' + remaining.length + ' known violation(s) left to fix');
}

function checkTests() {
  const vitest = installedBin('tests', 'pokehades', 'vitest', 'vitest.mjs');
  if (!vitest) return;
  const result = runNode([vitest, 'run', '--reporter=dot'], path.join(root, 'pokehades'));
  if (result.status !== 0) fail('tests', 'pokehades\n' + (result.stdout + result.stderr).trim());
}

function checkFormat() {
  const prettier = installedBin('format', '', 'prettier', 'bin', 'prettier.cjs');
  if (!prettier) return;
  const globs = require('../package.json')
    .scripts['format:check'].match(/"[^"]+"|\S+/g)
    .slice(2)
    .map((glob) => glob.replace(/"/g, ''))
    .filter((glob) => groups.includes(groupOf(glob)));
  // The tools/*.js glob counts as old tools, so the current ones are named one by one.
  const currentTools = groups.includes('tools') ? CURRENT_TOOLS : [];
  const result = runNode([prettier, '--list-different', ...globs, ...currentTools]);
  if (result.status !== 0) fail('format', 'run npm run format\n' + (result.stdout + result.stderr).trim());
}

function checkSyntax() {
  const files = [
    ...walk(path.join(root, 'tools'), (name) => name.endsWith('.js')),
    ...walk(path.join(root, '.claude', 'hooks'), (name) => name.endsWith('.js')),
    ...walk(path.join(root, 'js'), (name) => name.endsWith('.js')),
    path.join(root, 'sw.js'),
  ].filter((file) => groups.includes(groupOf(rel(file))));
  for (const file of files) {
    const result = runNode(['--check', file]);
    if (result.status !== 0) fail('syntax', rel(file) + '\n' + result.stderr.split('\n').slice(0, 4).join('\n'));
  }
  return files.length;
}

// An error fails the run. Warnings are only counted.
function checkLint() {
  const eslint = installedBin('lint', '', 'eslint', 'bin', 'eslint.js');
  if (!eslint) return;
  const result = runNode([eslint, '-f', 'json', groups.length > 1 ? '.' : 'pokehades']);
  let warnings = 0;
  for (const file of JSON.parse(result.stdout)) {
    if (!groups.includes(groupOf(rel(file.filePath)))) continue;
    warnings += file.warningCount;
    for (const message of file.messages.filter((entry) => entry.severity === 2))
      fail('lint', rel(file.filePath) + ':' + message.line + '  ' + message.message);
  }
  if (warnings) console.log('lint: ' + warnings + ' warning(s) (npm run lint for detail)');
}

// Every docs/decisions/*.md carries the front matter fields (tools/decision-frontmatter.js).
function checkDecisions() {
  const frontMatter = require('./decision-frontmatter.js');
  const dir = path.join(root, 'docs', 'decisions');
  let bad = 0;
  for (const name of fs.readdirSync(dir).filter((file) => file.endsWith('.md'))) {
    const problems = frontMatter.problems(fs.readFileSync(path.join(dir, name), 'utf8'), name);
    if (!problems.length) continue;
    bad++;
    fail('decision front matter', name + '  ' + problems.join('; '));
  }
  // A warning only, since Amazon Quick cannot run the script (#262). Bad front matter would break the index build.
  if (!bad && !require('./decisions-index.js').isCurrent())
    console.log('WARNING DECISIONS.md is out of date: run node tools/decisions-index.js');
}

const typeScriptFiles = checkTypes();
checkImports();
checkFormat();
checkLint();
checkTests();
const summary = ['pokehades: ' + typeScriptFiles + ' TypeScript file(s)'];
if (groups.length > 1) {
  summary.push('syntax: ' + checkSyntax() + ' file(s) in ' + groups.slice(1).join(' and '));
}
if (groups.includes('tools')) checkDecisions();
if (groups.includes('old game')) {
  const oldGame = require('./check-old-game.js').run({ root, walk, rel, info });
  summary.push(oldGame.harnesses + ' harnesses');
  // check-old-game.js already printed each of these.
  for (const kind of ['harness', 'guard', 'data']) if (oldGame[kind + 'Failures']) failures.push(kind);
}
console.log(
  (failures.length ? 'check: FAILED (' + failures.length + ')' : 'check: all passed') + ' | ' + summary.join(', ')
);
process.exit(failures.length ? 1 : 0);
