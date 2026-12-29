// tools/check-old-game.js: the checks of the frozen old game (js/, dev.html), run by `node tools/check.js --old-game`.
// Run them only for a fix to the old game (decision 2026-12-28-268-minimum-tests): its harnesses, its guards on
// how the code is written, and its generated data files.
const fs = require('fs'),
  path = require('path'),
  cp = require('child_process');

// walk, rel and info are check.js's own helpers. Returns how many harnesses ran and the failure counts.
function run({ root, walk, rel, info }) {
  // 1. Harnesses: every *harness*.js under docs/ (exit code 0 and no line containing FAIL).
  const harnesses = walk(path.join(root, 'docs'), (n) => /harness.*\.js$/.test(n));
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
  // 2. Invariant I1 guard: the new combat files (js/systems/move-*.js) must never mention the legacy move `kind`, comments included.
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
  // 3. Legacy move guard (slice 7a, final in 7b-2b): no legacy move-table read (G.Moves.BY_ID, G.Kinds, a move's kind) in any game file (tools/kind-guard.js).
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
  // 4. Behavior layer guard (#186): js/ui/lib/behavior/ holds no looks (no six-digit hex colour,
  // no G.Tokens read) and no markup (no html tagged template); and the moved code's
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
      console.log(
        'BEHAVIOR GUARD FAIL js/ui/lib/behavior/' + name + ':' + (hit + 1) + '  ' + what + ' (looks stay out)'
      );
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
  // 5. Generated data: the move file must match its source JSON (no hand edits), every move must pass the grammar;
  // the gym contact mask must match its PNG, and docs/specs/items/items.md must match the item and drop data.
  let mbad = 0;
  for (const [name, args, show] of [
    ['export-moves.js', ['--check'], /current/],
    ['move-import.js', ['--check'], /current/],
    ['validate-moves.js', [], /^moves:/],
    ['validate-moves.js', ['--resolved'], /^resolved moves:/],
    ['export-learnsets.js', ['--check'], /current/],
    ['gym-contact.js', ['--check'], /current/],
    ['species-names.js', [], /current/],
    ['items-report.js', ['--check'], /current/],
    ['evolvable-data.js', ['--check'], /current/],
    ['growth-data.js', ['--check'], /current/],
    ['stage-one-data.js', ['--check'], /current/],
    ['species-traits.js', ['--check'], /current/],
    ['status-anims.js', ['--check'], /current/],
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
  return { harnesses: harnesses.length, harnessFailures: hbad, guardFailures: kbad, dataFailures: mbad };
}

module.exports = { run };
