// tools/check.js: the normal check. Syntax of the tools, types of the new game (pokehades/), decision front matter,
// lint and format. The frozen old game has its own checks in check-old-game.js, and they run only with --old-game.
// Usage: node tools/check.js             (from the repo root or anywhere)
//        node tools/check.js --old-game  (also check the old game: only for a fix to it)
//        node tools/check.js -v          (also print every passing step)
// Exit code 1 if anything fails. Output is one line per failure and a one-line summary.
const fs = require('fs'),
  path = require('path'),
  cp = require('child_process');
const root = path.resolve(__dirname, '..');
const VERBOSE = process.argv.includes('-v') || process.argv.includes('--verbose');
const OLD_GAME = process.argv.includes('--old-game');
const info = (...a) => VERBOSE && console.log(...a); // passing steps: shown only with -v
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
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (SKIP.has(e.name)) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) walk(p, test, out);
    else if (test(e.name, p)) out.push(p);
  }
  return out;
}
const rel = (p) => path.relative(root, p).replace(/\\/g, '/');

// 1. Syntax check (node --check): the tools, and the old game's code and service worker with --old-game.
const files = [
  ...walk(path.join(root, 'tools'), (n) => n.endsWith('.js') && n !== 'check.js'),
  ...(OLD_GAME ? [...walk(path.join(root, 'js'), (n) => n.endsWith('.js')), path.join(root, 'sw.js')] : []),
];
let bad = 0;
for (const f of files) {
  const r = cp.spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' });
  if (r.status !== 0) {
    bad++;
    console.log('SYNTAX FAIL ' + rel(f) + '\n   ' + (r.stderr || '').split('\n').slice(0, 4).join('\n   '));
  }
}
info('syntax: ' + (files.length - bad) + '/' + files.length + ' files OK');

// 2. The new game: TypeScript reads every file in pokehades/ (Vite does not check types).
let typeErrors = 0;
const newGameDir = path.join(root, 'pokehades');
const typeScriptFiles = fs.existsSync(newGameDir) ? walk(newGameDir, (n) => /\.tsx?$/.test(n)) : [];
if (typeScriptFiles.length) {
  const tscBin = path.join(newGameDir, 'node_modules', 'typescript', 'bin', 'tsc');
  if (!fs.existsSync(tscBin)) {
    typeErrors = 1;
    console.log('TYPE CHECK FAIL TypeScript is not installed: run npm install in pokehades/');
  } else {
    const r = cp.spawnSync(process.execPath, [tscBin, '--noEmit', '--pretty', 'false'], {
      cwd: newGameDir,
      encoding: 'utf8',
    });
    const errorLines = ((r.stdout || '') + (r.stderr || '')).split(/\r?\n/).filter((line) => /error/i.test(line));
    if (r.status !== 0) {
      typeErrors = errorLines.length || 1;
      console.log('TYPE CHECK FAIL pokehades\n   ' + errorLines.slice(0, 8).join('\n   '));
    }
  }
}
info('type check: ' + (typeErrors ? typeErrors + ' error(s)' : 'ok (' + typeScriptFiles.length + ' file(s))'));
// 3. Decision front matter guard: every docs/decisions/*.md carries the five front matter fields (tools/decision-frontmatter.js).
let frontMatterFailures = 0;
const decisionFrontMatter = require('./decision-frontmatter.js');
const decisionsDir = path.join(root, 'docs', 'decisions');
const decisionFiles = fs.readdirSync(decisionsDir).filter((name) => name.endsWith('.md'));
for (const name of decisionFiles) {
  const problemList = decisionFrontMatter.problems(fs.readFileSync(path.join(decisionsDir, name), 'utf8'), name);
  if (problemList.length) {
    frontMatterFailures++;
    console.log('DECISION FRONT MATTER FAIL docs/decisions/' + name + '  ' + problemList.join('; '));
  }
}
info('decision front matter: ' + decisionFiles.length + ' file(s) checked');
// The generated index: a warning only, since Amazon Quick cannot run the script (#262). A file with bad front matter
// already failed above, and the index cannot be built from it.
if (!frontMatterFailures && !require('./decisions-index.js').isCurrent())
  console.log('WARNING DECISIONS.md is out of date: run node tools/decisions-index.js');
// The frozen old game: only with --old-game.
const oldGame = OLD_GAME
  ? require('./check-old-game.js').run({ root, walk, rel, info })
  : { harnesses: 0, harnessFailures: 0, guardFailures: 0, dataFailures: 0 };
const FORMAT_GLOBS = require('../package.json')
  .scripts['format:check'].match(/"[^"]+"|\S+/g)
  .slice(2)
  .map((g) => g.replace(/"/g, ''));
let lintLine = '',
  lintErrors = 0,
  formatDrift = 0;
// 4. Lint (ESLint): an error fails the run; warnings are only counted. Skipped if dev dependencies are not installed.
try {
  const eslintBin = path.join(root, 'node_modules', 'eslint', 'bin', 'eslint.js');
  if (!fs.existsSync(eslintBin)) throw new Error('no eslint');
  const r = cp.spawnSync(process.execPath, [eslintBin, '-f', 'json', '.'], {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 1 << 26,
  });
  let errs = 0,
    warns = 0;
  for (const f of JSON.parse(r.stdout || '[]')) {
    errs += f.errorCount;
    warns += f.warningCount;
  }
  lintErrors = errs;
  lintLine = 'lint: ' + errs + ' error(s), ' + warns + ' warning(s) (errors fail; run npx eslint . for detail)';
  console.log(lintLine);
} catch (e) {
  console.log('lint: skipped (npm install to enable)');
}
// 5. Format drift (Prettier): a file that needs npm run format fails the run.
try {
  const prettierBin = path.join(root, 'node_modules', 'prettier', 'bin', 'prettier.cjs');
  if (!fs.existsSync(prettierBin)) throw new Error('no prettier');
  const r = cp.spawnSync(process.execPath, [prettierBin, '--list-different', ...FORMAT_GLOBS], {
    cwd: root,
    encoding: 'utf8',
  });
  const drift = (r.stdout || '').split(/\r?\n/).filter(Boolean);
  formatDrift = drift.length;
  const formatLine =
    'format: ' + (drift.length ? drift.length + ' file(s) need npm run format: ' + drift.slice(0, 5).join(', ') : 'ok');
  if (drift.length) console.log(formatLine);
  else info(formatLine);
} catch (e) {
  console.log('format: skipped (npm install to enable)');
}
const guardFailures = frontMatterFailures + oldGame.guardFailures;
const failed =
  bad || typeErrors || oldGame.harnessFailures || oldGame.dataFailures || guardFailures || lintErrors || formatDrift;
console.log(
  failed
    ? 'check: FAILED (' +
        [
          bad && bad + ' syntax',
          typeErrors && typeErrors + ' type error(s)',
          oldGame.harnessFailures && oldGame.harnessFailures + ' harness',
          oldGame.dataFailures && oldGame.dataFailures + ' data',
          guardFailures && guardFailures + ' guard',
          lintErrors && lintErrors + ' lint error(s)',
          formatDrift && formatDrift + ' unformatted file(s)',
        ]
          .filter(Boolean)
          .join(', ') +
        ')'
    : 'check: all passed (' +
        files.length +
        ' files' +
        (OLD_GAME ? ', ' + oldGame.harnesses + ' old-game harnesses' : ', old game not checked') +
        (lintLine ? '; ' + lintLine.replace(/ \(errors fail.*/, '') : '') +
        ')'
);
process.exit(failed ? 1 : 0);
