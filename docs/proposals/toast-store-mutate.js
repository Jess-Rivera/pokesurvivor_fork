// Mutation check for #209's toast store (Node only; not a harness, so tools/check.js does not run it).
// Usage from the repo root:  node docs/proposals/toast-store-mutate.js
// Each mutation breaks js/ui/lib/behavior/toast-store.js in one deliberate way, writes the copy to a temp folder, and
// runs docs/proposals/toast-store-harness.js against it (TS_STORE). The harness must fail every time; a miss is a gap.
// Patterns may span lines: .gitattributes pins *.js to LF, so a Windows checkout matches them too. Not mutated, with
// the reason: toast-layer.js and toast.js (DOM and Preact, covered by tools/smokes/toast/).
const path = require('path');
const root = path.resolve(__dirname, '..', '..');
const STORE = 'js/ui/lib/behavior/toast-store.js';
const M = [
  ['the limit is off by one', [['limited = stackIndex >= RULES.limit;', 'limited = stackIndex > RULES.limit;']]],
  ['anchored toasts count in the limit', [['if (!toast.anchored && !toast.ending) {', 'if (!toast.ending) {']]],
  [
    'the same id adds a second toast',
    [['const existing = options.id != null && openToast(options.id);', 'const existing = false;']],
  ],
  ["a caller's time is ignored", [['if (options.timeout != null) return options.timeout;', '']]],
  [
    'an anchored toast gets the stacked time',
    [['return options.anchored ? RULES.anchoredMs : RULES.stackedMs;', 'return RULES.stackedMs;']],
  ],
  ['a pause loses the time left', [['toast.remaining -= clock.now() - toast.startedAt;', '']]],
  ['the hold stops toasts added during it', [['held: false,', 'held: runHeld,']]],
  [
    'releasing the hold resumes a hover-paused toast',
    [
      [
        'toast.held = stop && !toast.ending;\n',
        'toast.held = stop && !toast.ending;\n        if (!stop) stackPaused = false;\n',
      ],
    ],
  ],
  [
    "a limited toast's timer stops",
    [
      [
        'limited = stackIndex >= RULES.limit;\n',
        'limited = stackIndex >= RULES.limit;\n          if (limited) stopTimer(toast);\n',
      ],
    ],
  ],
  [
    'an update moves to the newest',
    [
      [
        'Object.assign(existing, contentOf(options));\n',
        'Object.assign(existing, contentOf(options));\n' +
          '        all.splice(all.indexOf(existing), 1);\n        all.unshift(existing);\n',
      ],
    ],
  ],
  ['a 0 time closes at once', [['!(toast.remaining > 0)', 'toast.remaining < 0']]],
  [
    'a gone anchor keeps the refusal anchored (hidden)',
    [['anchored: !!options.anchored && options.anchorPresent !== false,', 'anchored: !!options.anchored,']],
  ],
];

require('../../tools/mutate-runner.js')({
  label: 'toast-store-mutate',
  root,
  harnesses: ['docs/proposals/toast-store-harness.js'],
  args: [root],
  baseline: true,
  mutants: M.map(([name, edits]) => ({ name, file: STORE, edits, env: { TS_STORE: '<out>' } })),
});
