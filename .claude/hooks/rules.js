// Path to rule table for inject-rules.js. Each rule is injected once per session, the first time an edit touches a
// matching path. The tag at the start of each text shows in the transcript and the hook log, so a fire is easy to spot.
// `gate: true` means the first edit to a matching path is blocked until its skill has been loaded: `gateSkill`, or
// coding-principles when the rule names none.
// Rule text is a short reminder; CLAUDE.md and the named docs stay the real source.
const isGameCode = (rel) =>
  (/^js\/.*\.js$/.test(rel) && !/^js\/(vendor\/|app\.min\.js$)/.test(rel) && rel !== 'js/data/changelog.js') ||
  rel === 'dev.html' ||
  /^css\/.*\.css$/.test(rel);

// The new game (pokehades/), apart from its tests and the lock file that npm writes.
const isNewGame = (rel) =>
  /^pokehades\//.test(rel) &&
  !/^pokehades\/test\//.test(rel) &&
  !/\.test\.tsx?$/.test(rel) &&
  rel !== 'pokehades/package-lock.json';

// Development text that the asd-ste100 skill covers (its Modes table). Game text is never STE.
const isSteDraft = (rel) => /^\.ste\/drafts\/.*\.md$/.test(rel);
const isSteDoc = (rel) =>
  /^docs\/issue-files\/.*\.md$/.test(rel) ||
  /^docs\/decisions\/[^/]+\.md$/.test(rel) ||
  isSteDraft(rel) ||
  ['DEVLOG.md', 'STATE.md', 'TODO.md'].includes(rel);

const RULES = [
  {
    id: 'new-game',
    gate: true,
    matches: isNewGame,
    text:
      '[rule:new-game] The new game (docs/specs/engine/ecs-architecture.md). A prose plan with NO code must already be approved ' +
      'by Jess for exactly this batch. Baby steps: one idea and a few short files, then stop and go through them with Jess. ' +
      'Strict TypeScript, no `any`, no import from the old game. One-way imports: tools/import-rules.json. Something that ' +
      'happens goes in sim/, something shown in render/, a definition in data/, live values in components/. ' +
      'The summary names the folder of each new piece of behavior and why. ' +
      'Then npm run format and node tools/check.js.',
  },
  {
    id: 'game-code',
    gate: true,
    matches: isGameCode,
    text:
      '[rule:game-code] The old game is frozen: edit it only if it does not run. Game-code edit boundary (CLAUDE.md "Edit boundary and workflow"): this changes what the game does, so ' +
      'a prose plan with NO code must already be approved by Jess for exactly this scope; if it was not, stop and give the plan. ' +
      'The plan and the code both follow the coding-principles skill. After editing: run the relevant harness, npm run format, ' +
      'then node tools/check.js --old-game. Jess feel-tests each change. Save loads must null-check and default every new field.',
  },
  {
    id: 'data',
    matches: (rel) => /^js\/data\/[^/]+\.js$/.test(rel) && rel !== 'js/data/changelog.js',
    text:
      '[rule:data] js/data/*.js is game data: a change needs the approved plan. Tuned values live in docs/specs/balance.md. ' +
      'Only js/data/changelog.js is free-edit (verify it still parses).',
  },
  {
    id: 'ui',
    matches: (rel) => /^js\/ui\//.test(rel) || /^css\/.*\.css$/.test(rel),
    text:
      '[rule:ui] UI code: use G.UI.ask, never confirm, alert or prompt. Colours come only from Tokens, Colours, Unified ' +
      '(no invented shades). New user-facing strings are written in English directly; nicknames stay translate="no".',
  },
  {
    id: 'lang-en',
    matches: (rel) => rel === 'js/data/lang-en.js',
    text:
      '[rule:lang-en] lang-en.js maps inherited Spanish literals (the keys) to English. A slice that touches one ' +
      'replaces it with its English and removes the entry once nothing else uses it; untouched ones stay. Do NOT add ' +
      'entries for our own new English strings; they render English-only on purpose (CLAUDE.md i18n).',
  },
  {
    id: 'moves',
    matches: (rel) => /^js\/data\/move[^/]*\.js$/.test(rel) || /^js\/systems\/move-[^/]+\.js$/.test(rel),
    text:
      '[rule:moves] Move work: per-move rulings are docs/specs/moves/move-intent.md (beats COMBAT-RULES for that move); data shape is ' +
      'docs/specs/moves/move-axis-schema.md; runtime is docs/specs/moves/combat-architecture.md. A move is reviewed when its ' +
      'data and code match its MOVE-INTENT entry; checks assert relations, not values copied from code output (docs/process/test-first.md).',
  },
  {
    id: 'tools',
    gate: true,
    matches: (rel) => /^tools\/[^/]+\.js$/.test(rel),
    text:
      '[rule:tools] tools/ scripts never ship in the game, so edit directly with no proposal. Then run node tools/check.js --tools, ' +
      'npm run format, and any smoke the change touches.',
  },
  {
    id: 'decisions',
    matches: (rel) => /^docs\/decisions\/[^/]+\.md$/.test(rel),
    text:
      '[rule:decisions] One file per decision, about 10 lines, cited by file name alone and never renamed. It opens with ' +
      'front matter (title, date, issues, area, canonical; see tools/decision-frontmatter.js, areas are the board labels) and ' +
      'keeps a `Canonical:` line naming the spec that holds the rule. Then run node tools/decisions-index.js, which writes DECISIONS.md (never edit it by hand). The task it implies goes in an issue.',
  },
  {
    id: 'ste',
    gate: true,
    gateSkill: 'asd-ste100',
    matches: isSteDoc,
    text:
      '[rule:ste] This file is STE text (asd-ste100 skill, Modes table). Write it in STE from the start. After each ' +
      'write, a hook lints the edited lines and lists hard findings to fix. The commit hook adds the grammar findings. ' +
      'Before Jess reads a build plan or a plan check, run python tools/ste-lint-grammar.py --accurate --hard-only on it once.',
  },
];

function matchRules(rel) {
  return RULES.filter((rule) => rule.matches(rel));
}

module.exports = { RULES, matchRules, isSteDoc, isSteDraft };
