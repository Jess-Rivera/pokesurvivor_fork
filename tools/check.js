// tools/check.js: syntax-check every game JS file, then run every offline harness.
// Usage: node tools/check.js          (from the repo root or anywhere)
//        node tools/check.js -v       (also print every passing step)
// Exit code 1 if anything fails. Output is one line per failure and a one-line summary.
const fs = require('fs'),
  path = require('path'),
  cp = require('child_process');
const root = path.resolve(__dirname, '..');
const VERBOSE = process.argv.includes('-v') || process.argv.includes('--verbose');
const info = (...a) => VERBOSE && console.log(...a); // passing steps: shown only with -v
const SKIP = new Set([
  'node_modules',
  'pokeapi-master',
  'assets',
  'cache',
  'out',
  '.git',
  '_delete_',
  'old-bottom-up',
  'review-build',
  'shots2b',
  'functions',
  'cloudflare',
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

// 1. Syntax check (node --check): game code, tools, the service worker.
const files = [
  ...walk(path.join(root, 'js'), (n) => n.endsWith('.js')),
  ...walk(path.join(root, 'tools'), (n) => n.endsWith('.js') && n !== 'check.js'),
  path.join(root, 'sw.js'),
].filter((f) => fs.existsSync(f));
let bad = 0;
for (const f of files) {
  const r = cp.spawnSync(process.execPath, ['--check', f], { encoding: 'utf8' });
  if (r.status !== 0) {
    bad++;
    console.log('SYNTAX FAIL ' + rel(f) + '\n   ' + (r.stderr || '').split('\n').slice(0, 4).join('\n   '));
  }
}
info('syntax: ' + (files.length - bad) + '/' + files.length + ' files OK');

// 2. Harnesses: every *harness*.js under docs/ (exit code 0 and no line containing FAIL).
// Known stale harnesses (skipped, with the reason). Remove an entry when it is fixed.
const KNOWN_STALE = {};
const harnesses = walk(path.join(root, 'docs'), (n) => /harness.*\.js$/.test(n)).filter((h) => {
  const why = KNOWN_STALE[rel(h)];
  if (why) console.log('skip ' + rel(h) + '  (stale: ' + why + ')');
  return !why;
});
let hbad = 0;
for (const h of harnesses) {
  const t0 = Date.now();
  const r = cp.spawnSync(process.execPath, [h], { cwd: root, encoding: 'utf8', timeout: 60000 });
  const out = ((r.stdout || '') + (r.stderr || '')).trim().split('\n');
  const failLine = out.find((l) => /\bFAIL\b/.test(l) || /Error/.test(l));
  const ok = r.status === 0 && !failLine;
  if (!ok) {
    hbad++;
    console.log(
      'HARNESS FAIL ' + rel(h) + '\n   ' + (failLine || out[out.length - 1] || 'exit ' + r.status).slice(0, 200)
    );
  } else
    info(
      'ok  ' +
        rel(h) +
        '  (' +
        ((Date.now() - t0) / 1000).toFixed(1) +
        's)  ' +
        (out[out.length - 1] || '').slice(0, 60)
    );
}
info('harnesses: ' + (harnesses.length - hbad) + '/' + harnesses.length + ' passed');
// 2b. Invariant I1 guard: the new combat files (js/systems/move-*.js) must never mention the legacy move `kind`, comments included.
let kbad = 0;
const moveFiles = walk(path.join(root, 'js', 'systems'), (n) => /^move-.*\.js$/.test(n));
for (const f of moveFiles) {
  const hit = fs
    .readFileSync(f, 'utf8')
    .split('\n')
    .findIndex((l) => /\bkind\b/i.test(l));
  if (hit >= 0) {
    kbad++;
    console.log('I1 GUARD FAIL ' + rel(f) + ':' + (hit + 1) + '  the word "kind" is not allowed in new combat files');
  }
}
info('I1 guard: ' + (kbad ? kbad + ' file(s) mention kind' : 'ok (' + moveFiles.length + ' move-*.js file(s))'));
// 2c. Legacy move guard (slice 7a, final in 7b-2b): no legacy move-table read (G.Moves.BY_ID, G.Kinds, a move's kind) in any game file (tools/kind-guard.js).
const KG = require('./kind-guard.js').run(root);
for (const h of KG.bad)
  console.log('7A GUARD FAIL ' + h.file + ':' + h.line + '  ' + h.rule + ' (read the resolved def or G.MoveInfo)');
info(
  '7a guard: ' +
    (KG.bad.length
      ? KG.bad.length + ' legacy read(s)'
      : 'ok (' +
        KG.files +
        ' file(s)' +
        (KG.tagged.length ? '; ' + KG.tagged.length + ' stray legacy-7b tag(s)' : '') +
        ')')
);
kbad += KG.bad.length;
// 2d. Decision front matter guard: every docs/decisions/*.md carries the five front matter fields (tools/decision-frontmatter.js).
const decisionFrontMatter = require('./decision-frontmatter.js');
const decisionsDir = path.join(root, 'docs', 'decisions');
const decisionFiles = fs.readdirSync(decisionsDir).filter((name) => name.endsWith('.md'));
for (const name of decisionFiles) {
  const problemList = decisionFrontMatter.problems(fs.readFileSync(path.join(decisionsDir, name), 'utf8'), name);
  if (problemList.length) {
    kbad++;
    console.log('DECISION FRONT MATTER FAIL docs/decisions/' + name + '  ' + problemList.join('; '));
  }
}
info('decision front matter: ' + decisionFiles.length + ' file(s) checked');
// 2e. Behavior layer guard (#186): js/ui/lib/behavior/ holds no looks (no six-digit hex colour, as
// library_doc_colours.js matches, no G.Tokens read) and no markup (no html tagged template); and the moved code's
// old homes only pass it on (no direction reader or nearest-item step in the window kit, no jitter rule in the HUD
// kit, no keydown listener in ui.js's ask).
const behaviorDir = path.join(root, 'js', 'ui', 'lib', 'behavior');
const BEHAVIOR_BANS = [
  [/#[0-9a-f]{6}\b/i, 'a six-digit hex colour'],
  [/G\.Tokens\b/, 'a G.Tokens read'],
  [/\bhtml`/, 'an html tagged template'],
];
for (const name of fs.existsSync(behaviorDir) ? fs.readdirSync(behaviorDir) : []) {
  const lines = fs.readFileSync(path.join(behaviorDir, name), 'utf8').split('\n');
  for (const [pattern, what] of BEHAVIOR_BANS) {
    const hit = lines.findIndex((line) => pattern.test(line));
    if (hit < 0) continue;
    kbad++;
    console.log('BEHAVIOR GUARD FAIL js/ui/lib/behavior/' + name + ':' + (hit + 1) + '  ' + what + ' (looks stay out)');
  }
}
const askSource = fs.readFileSync(path.join(root, 'js', 'ui', 'ui.js'), 'utf8');
const askBody = askSource.slice(askSource.indexOf('function ask('), askSource.indexOf('function toast('));
for (const [file, pattern, what] of [
  ['js/ui/menu-window-kit.js', /function (directionOf|stepFocus)\b/, 'the direction reader or nearest-item step'],
  ['js/ui/hud-kit.js', /MOUSE_JITTER_PX/, 'the jitter rule'],
]) {
  if (!pattern.test(fs.readFileSync(path.join(root, file), 'utf8'))) continue;
  kbad++;
  console.log('BEHAVIOR GUARD FAIL ' + file + '  still defines ' + what + ' (G.Lib keeps it now)');
}
if (/addEventListener\('keydown'/.test(askBody)) {
  kbad++;
  console.log("BEHAVIOR GUARD FAIL js/ui/ui.js  ask adds its own keydown listener (G.Lib.Dialog's job)");
}
info('behavior guard: ok unless listed above');
// 3. Generated data: the move file must match its source JSON (no hand edits), every move must pass the grammar, and the resolver self-test and parity run must not crash;
// the gym contact mask must match its PNG, and docs/ITEMS.md must match the item and drop data.
let mbad = 0;
for (const [name, args, show] of [
  ['export_moves.js', ['--check'], /current/],
  ['move_import.js', ['--check'], /current/],
  ['validate_moves.js', [], /^moves:/],
  ['validate_moves.js', ['--resolved'], /^resolved moves:/],
  ['move_parity.js', [], /^parity:/],
  ['export_learnsets.js', ['--check'], /current/],
  ['gym_contact.js', ['--check'], /current/],
  ['gym_colors.js', ['--check'], /current/],
  ['type_colors.js', [], /current/],
  ['library_doc_colours.js', ['--check'], /current/],
  ['species_names.js', [], /current/],
  ['items_report.js', ['--check'], /current/],
  ['evolvable_data.js', ['--check'], /current/],
  ['growth_data.js', ['--check'], /current/],
  ['stage_one_data.js', ['--check'], /current/],
  ['species_traits.js', ['--check'], /current/],
  ['status_anims.js', ['--check'], /current/],
]) {
  const r = cp.spawnSync(process.execPath, [path.join(__dirname, name), ...args], { encoding: 'utf8' });
  const out = ((r.stdout || '') + (r.stderr || '')).trim().split('\n');
  if (r.status !== 0) {
    mbad++;
    console.log(
      'MOVE DATA FAIL tools/' +
        name +
        '\n   ' +
        out
          .filter((l) => /INVALID|FAIL|STALE|Error|out of date/.test(l))
          .slice(0, 8)
          .join('\n   ')
    );
  } else info('ok  tools/' + name + '  ' + (out.find((l) => show.test(l)) || ''));
}
info('move data: ' + (mbad ? mbad + ' step(s) failed' : 'ok'));
const FORMAT_GLOBS = require('../package.json')
  .scripts['format:check'].match(/"[^"]+"|\S+/g)
  .slice(2)
  .map((g) => g.replace(/"/g, ''));
let lintLine = '';
// 4. Lint (ESLint, warn-only for now: the count is printed, it never fails the run). Skipped if dev dependencies are not installed.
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
  lintLine = 'lint: ' + errs + ' error(s), ' + warns + ' warning(s) (warn-only; run npx eslint . for detail)';
  console.log(lintLine);
} catch (e) {
  console.log('lint: skipped (npm install to enable)');
}
// 5. Format drift (Prettier, report only: the count is printed, it never fails the run).
try {
  const prettierBin = path.join(root, 'node_modules', 'prettier', 'bin', 'prettier.cjs');
  if (!fs.existsSync(prettierBin)) throw new Error('no prettier');
  const r = cp.spawnSync(process.execPath, [prettierBin, '--list-different', ...FORMAT_GLOBS], {
    cwd: root,
    encoding: 'utf8',
  });
  const drift = (r.stdout || '').split(/\r?\n/).filter(Boolean);
  const formatLine =
    'format: ' + (drift.length ? drift.length + ' file(s) need npm run format: ' + drift.slice(0, 5).join(', ') : 'ok');
  if (drift.length) console.log(formatLine);
  else info(formatLine);
} catch (e) {
  console.log('format: skipped (npm install to enable)');
}
// 6. Dashboard (tools/dashboard.js): its code map must list exactly the non-vendor scripts dev.html loads, and its
// design map must count exactly the requirement tags found by a raw scan of the same spec files.
let dbad = 0;
try {
  const dash = require('./dashboard.js');
  const data = dash.build();
  const loaded = dash.readLoadedScripts().filter((p) => !p.startsWith('js/vendor/'));
  const mapped = data.code.modules.map((m) => m.path);
  if (loaded.join('|') !== mapped.join('|')) {
    dbad++;
    console.log('dashboard: code map differs from the scripts dev.html loads');
  }
  const specFiles = dash.listSpecFiles();
  const rawTagCount = specFiles.reduce(
    (sum, f) => sum + (fs.readFileSync(path.join(root, f), 'utf8').match(dash.TAG_PATTERN) || []).length,
    0
  );
  const mappedTagCount = Object.values(data.tagTotals).reduce((a, b) => a + b, 0);
  if (rawTagCount !== mappedTagCount) {
    dbad++;
    console.log('dashboard: design map counts ' + mappedTagCount + ' tags, raw scan finds ' + rawTagCount);
  }
  // Board: when an issue snapshot exists (node tools/dashboard.js --refresh), its totals must match the snapshot file.
  if (data.board.available) {
    const snapshot = JSON.parse(fs.readFileSync(path.join(root, 'out/issues.json'), 'utf8')).issues;
    const columnTotal = data.board.columns.reduce((sum, col) => sum + col.open + col.closed, 0);
    if (data.board.totals.all !== snapshot.length || columnTotal !== snapshot.length) {
      dbad++;
      console.log(
        'dashboard: board counts ' +
          data.board.totals.all +
          '/' +
          columnTotal +
          ' differ from the ' +
          snapshot.length +
          ' issues in the snapshot'
      );
    }
  }
  // The page itself must assemble (library, data and page files all present, data embeds as valid JSON).
  const page = dash.toHtml(data);
  const dataStart = page.indexOf('window.__DASH__=') + 'window.__DASH__='.length;
  const embedded = page.slice(dataStart, page.indexOf(';</' + 'script>', dataStart));
  if (dataStart < 20 || !JSON.parse(embedded).files.length) {
    dbad++;
    console.log('dashboard: the HTML page does not embed its data');
  }
  info('dashboard: ' + mapped.length + ' code files, ' + mappedTagCount + ' tags, ' + data.gaps.length + ' gap items');
} catch (e) {
  dbad++;
  console.log('dashboard: crashed: ' + e.message);
}
const failed = bad || hbad || mbad || kbad || dbad;
console.log(
  failed
    ? 'check: FAILED (' +
        [
          bad && bad + ' syntax',
          hbad && hbad + ' harness',
          mbad && mbad + ' data',
          kbad && kbad + ' guard',
          dbad && dbad + ' dashboard',
        ]
          .filter(Boolean)
          .join(', ') +
        ')'
    : 'check: all passed (' +
        files.length +
        ' files, ' +
        harnesses.length +
        ' harnesses' +
        (lintLine ? '; ' + lintLine.replace(/ \(warn-only.*/, '') : '') +
        ')'
);
process.exit(failed ? 1 : 0);
