// tools/library/end-mockups.js: two Full Screen Mockups for #236 (decision
// 2026-12-06-236-run-review-stays-end-run-screen-review; PAUSE-MENU section 7):
//   mockups/end-run    the End Run screen: "EXPEDITION OVER" and today's two buttons as button.glitch (Jess
//                      2026-12-06: the title and the two buttons, nothing more). Jess 2026-12-07 picked the Row
//                      layout and an intro (built in #236): the dim to black, then the title slams in
//                      against the CRT glass, then the buttons CRT in with no focus
//   mockups/ev-screen  the EV screen in a new look (Jess 2026-12-06). Jess 2026-12-07 picked the Columns layout,
//                      with the EV total as a bar to 510 under its number in place of the ring round the face
// Jess approves a tab before the game code changes (decision 2026-12-06-233-full-screen-mockups-approved-before-code).
// A plain script sharing the board's globals; it loads after end-screens-draft.js and pause-mockup.js (PAUSE_ROSTER,
// PAUSE_SCREEN, PAUSE_SCREEN_COLOURS). A board copy: nothing here reads the game.
'use strict';
const END_SCREEN = {
  // today's .er-title; Jess 2026-12-07: centred top to bottom (today top 300), the buttons keep their 180 px under it
  title: { size: 88, line: 100 },
  buttons: { width: 320, height: 54, underTitle: 180, rowGap: 60 },
  // the intro, in order (Jess 2026-12-07; today .er-dim: 0.55 black over 0.2 s, the title and buttons with it):
  // the dim to full black; the title's slam (its flight out of the tube, then its landing on the glass) and the
  // screen's shake at the impact; a beat; then the buttons' CRT, staggered as the pause menu's panels. The slam
  // keyframes in mockups.css put the impact at 47%: flightMs / (flightMs + landingMs). Change all three together.
  // Jess 2026-12-07: the flight 360 to 210 ms, the overshoot 130% to 112%
  intro: { dimMs: 1000, flightMs: 210, landingMs: 240, overshoot: 1.12, shakeMs: 240, beatMs: 150 },
  // Jess 2026-12-07: one button, picked at random, fails to turn on 1 or 2 times before its CRT comes in. Each
  // failed try runs failMs, then a failGapMs pause
  flaky: { failMs: 130, failGapMs: 90, mostFails: 2 },
};
const endRunTimes = () => {
  const { dimMs, flightMs, landingMs, beatMs } = END_SCREEN.intro;
  return { slamAt: dimMs, impactAt: dimMs + flightMs, buttonsAt: dimMs + flightMs + landingMs + beatMs };
};
const END_COLOURS = {
  title: unifiedTone(UNIFIED_RED, 'base'), // today's #c8141c folds onto the Unified red
  shadow: greyTone('ink'),
  label: greyTone('white'),
  left: unifiedTone(UNIFIED_TEAL, 'base'), // what is left to give in a stat
  dim: greyTone('ink'),
  run: greyTone('slate'), // a stand-in for the run behind the dim
};
const endScreenFrame = (id, inner) => `<div class="lib-area-scroll"><div class="lib-screen" data-state="${id}"
  style="width:${SCREEN.width}px;height:${SCREEN.height}px;background:${PAUSE_SCREEN_COLOURS.backdrop}">${inner}</div></div>`;

// ---------- mockups/end-run ----------
// the second button: Learn from the Loss when the run has whole EVs to give, else Return Home (a quit, #103)
const END_RUN_REVIEW_BUTTON = { label: 'Run Review', intent: 'Neutral' };
const END_RUN_BUTTONS = {
  hasEvs: [END_RUN_REVIEW_BUTTON, { label: 'Learn from the Loss', intent: 'Neutral' }],
  noEvs: [END_RUN_REVIEW_BUTTON, { label: 'Return Home', intent: 'Neutral' }],
};
const endRunTitleTop = () => (SCREEN.height - END_SCREEN.title.line) / 2;
const endRunTitle = () => `<div style="position:absolute;left:0;right:0;top:${endRunTitleTop()}px;text-align:center;
  font-family:'HudModule';font-size:${END_SCREEN.title.size}px;line-height:${END_SCREEN.title.line}px;
  color:${END_COLOURS.title};text-shadow:0 4px 0 ${END_COLOURS.shadow};white-space:nowrap">EXPEDITION OVER</div>`;
const endRunButtons = (list) =>
  list.map((button, index) =>
    glitchButtonHtml({ ...button, width: END_SCREEN.buttons.width, height: END_SCREEN.buttons.height })
  );
/** The run (a stand-in) under the dim, then the title and the buttons, each held hidden until its step of the
 *  intro (the .is-playing rules in mockups.css). */
function endRunHtml(buttonList) {
  const { underTitle, rowGap } = END_SCREEN.buttons,
    rowTop = endRunTitleTop() + underTitle,
    { dimMs, flightMs, landingMs, shakeMs } = END_SCREEN.intro,
    { slamAt, impactAt, buttonsAt } = endRunTimes(),
    animations = endRunButtonAnimations(buttonList.length),
    buttons = endRunButtons(buttonList)
      .map((button, index) => `<div class="lib-end-run-button" style="animation:${animations[index]}">${button}</div>`)
      .join('');
  return `<div class="lib-end-run is-playing" data-end-run style="position:absolute;inset:0;--dim-ms:${dimMs}ms;
      --slam-ms:${flightMs + landingMs}ms;--slam-delay:${slamAt}ms;--shake-ms:${shakeMs}ms;--shake-delay:${impactAt}ms">
    <div style="position:absolute;inset:0;background:${END_COLOURS.run}"></div>
    <div class="lib-end-run-dim" style="position:absolute;inset:0;background:${END_COLOURS.dim}"></div>
    <div class="lib-end-run-shake" style="position:absolute;inset:0">
      <div class="lib-end-run-title" style="position:absolute;inset:0;
        --title-centre:${SCREEN.height / 2}px">${endRunTitle()}</div>
      <div style="position:absolute;left:0;right:0;top:${rowTop}px;display:flex;justify-content:center;
        gap:${rowGap}px">${buttons}</div></div></div>`;
}
/** Each button's CSS animation list: the CRT in, staggered as the pause menu's panels. One button picked at random
 *  first fails 1 to mostFails times (lib-end-run-crt-fail), and its CRT waits for them. */
function endRunButtonAnimations(buttonCount) {
  const { panelMs, overlapMs } = PAUSE_SCREEN.crt,
    { failMs, failGapMs, mostFails } = END_SCREEN.flaky,
    flakyIndex = Math.floor(Math.random() * buttonCount),
    fails = 1 + Math.floor(Math.random() * mostFails);
  return Array.from({ length: buttonCount }, (unused, index) => {
    const start = endRunTimes().buttonsAt + index * overlapMs,
      failCount = index === flakyIndex ? fails : 0,
      failedTries = Array.from(
        { length: failCount },
        (unused, tryIndex) => `lib-end-run-crt-fail ${failMs}ms ease-out ${start + tryIndex * (failMs + failGapMs)}ms`
      ),
      crtStart = start + failCount * (failMs + failGapMs);
    // the CRT first: a later animation in the list wins, so each failed try shows over the CRT's waiting dot
    return [`lib-pause-crt ${panelMs}ms ease-out ${crtStart}ms both`, ...failedTries].join(', ');
  });
}
/** Replays the intro: drop .is-playing, force a reflow, put it back; the buttons get a fresh random pick. */
function playEndRun(screen) {
  const buttons = [...screen.querySelectorAll('.lib-end-run-button')],
    animations = endRunButtonAnimations(buttons.length);
  screen.classList.remove('is-playing');
  buttons.forEach((button) => (button.style.animation = 'none'));
  void screen.offsetWidth; // restart the animations
  buttons.forEach((button, index) => (button.style.animation = animations[index]));
  screen.classList.add('is-playing');
}
document.addEventListener('click', (event) => {
  if (!event.target.closest('[data-end-run-play]')) return;
  const screen = document.querySelector('[data-end-run]');
  if (screen) playEndRun(screen);
});
const endRunFacts = () => `<dl class="lib-facts">
    <dt>Title</dt><dd>“EXPEDITION OVER” as today (${END_SCREEN.title.size} px), centred top to bottom; its red
      folds onto ${nameButton('color.baseRed.base')}</dd>
    <dt>Buttons</dt><dd>${END_SCREEN.buttons.underTitle} px under the title’s top, as today.
      ${nameButton('button.glitch')} Neutral, ${END_SCREEN.buttons.width} x
      ${END_SCREEN.buttons.height} px; no focus when they appear. The second reads “Learn from the
      Loss” when the run has whole EVs to give, “Return Home” when it has none (a quit)</dd>
    <dt>Keys</dt><dd>Move_Left and Move_Right move the focus (the first press focuses a button), either Enter
      presses, Esc does nothing</dd>
    <dt>Intro</dt><dd>1. The run behind it (grey.slate stands in here) darkens to full
      ${nameButton('color.grey.ink')} over ${END_SCREEN.intro.dimMs} ms, linear; nothing else shows.
      2. The title slams in: it flies out from deep in the tube for ${END_SCREEN.intro.flightMs} ms, small and
      blurred, speeding up, hits the glass at ${END_SCREEN.intro.overshoot * 100}% size at
      ${endRunTimes().impactAt} ms (a flash, a squash, a
      ${END_SCREEN.intro.shakeMs} ms shake) and settles over ${END_SCREEN.intro.landingMs} ms. 3. After a ${END_SCREEN.intro.beatMs} ms beat, the
      buttons CRT in (a dot, a line, then the button; ${PAUSE_SCREEN.crt.panelMs} ms each,
      ${PAUSE_SCREEN.crt.overlapMs} ms apart, as the pause menu's panels). One button, picked at random, fails to
      turn on 1 or ${END_SCREEN.flaky.mostFails} times first (the line opens, flickers and collapses;
      ${END_SCREEN.flaky.failMs} ms each, ${END_SCREEN.flaky.failGapMs} ms apart). Play replays it with a new
      pick</dd>
  </dl>`;
const endRunTab = (id, title, buttonList, note) => ({
  id,
  title,
  note,
  draw: () => `<section class="lib-story" data-draft="mockups/end-run">
    <div class="lib-screen-positions">Intro: <button type="button" data-end-run-play>Play</button></div>
    ${endScreenFrame(`mockups/end-run:${id}`, endRunHtml(buttonList))}${endRunFacts()}</section>`,
});
const END_RUN_INTRO_NOTE = 'Approved and built (#236, Jess 2026-12-07): the Row layout and the intro. ';
const END_RUN_TABS = [
  endRunTab('hasEvs', 'Has EVs', END_RUN_BUTTONS.hasEvs, END_RUN_INTRO_NOTE + 'The run has whole EVs to give.'),
  endRunTab('noEvs', 'No EVs', END_RUN_BUTTONS.noEvs, END_RUN_INTRO_NOTE + 'No EVs to give, or a quit (#103).'),
];
const endRunMockupPage = (tab) => tabbedPage('End Run', END_RUN_TABS, tab);

// ---------- mockups/ev-screen ----------
// rows in the hex's clockwise order; stat is the save order (HP Atk Def SpA SpD Spe), as js/ui/ev-screen.js ROWS
const EV_ROWS = [
  { stat: 0, name: 'HP' },
  { stat: 1, name: 'Attack' },
  { stat: 2, name: 'Defense' },
  { stat: 5, name: 'Speed' },
  { stat: 4, name: 'Special Defense' },
  { stat: 3, name: 'Special Attack' },
];
const EV_TOTAL_CAP = 510;
// the copies' EVs before this screen, and this screen's additions so far, one list per PAUSE_ROSTER member
const EV_SAMPLE = {
  before: [
    [4, 0, 0, 64, 0, 12],
    [20, 0, 8, 4, 0, 0],
    [0, 0, 0, 0, 0, 0],
    [0, 6, 0, 30, 0, 240],
    [0, 0, 0, 12, 0, 0],
    [0, 40, 0, 0, 0, 0],
  ],
  added: [
    [0, 0, 0, 12, 0, 0],
    [4, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 12],
    [0, 0, 0, 0, 0, 0],
    [0, 0, 0, 0, 0, 0],
  ],
  left: [10, 0, 2, 0, 0, 6], // what is left to give in each stat
};
const evTotal = (member) =>
  EV_SAMPLE.before[member].reduce((sum, value, stat) => sum + value + EV_SAMPLE.added[member][stat], 0);
function evCellOf(member, stat) {
  const now = EV_SAMPLE.before[member][stat],
    added = EV_SAMPLE.added[member][stat];
  return {
    now,
    added,
    canRemove: added > 0,
    canAdd: EV_SAMPLE.left[stat] > 0 && now + added < EV_CELL.statCap && evTotal(member) < EV_TOTAL_CAP,
  };
}
const EV_SCREEN = {
  columns: { top: 140, gap: 12, labelWidth: 330, headHeight: 170, pad: 12 },
  face: { size: 96, stroke: 4 },
  totalSize: 18,
  labelSize: 24,
  buttons: { top: 820, gap: 60, width: 240, height: 54 },
};
const evFaceSample = (member) => ({
  size: EV_SCREEN.face.size,
  stroke: EV_SCREEN.face.stroke,
  sample: { src: `${PORTRAIT_ART}${member.dex}/Portrait.png` },
  rim: typeRamp(member.types[0]).base,
  rimRight: member.types[1] ? typeRamp(member.types[1]).base : undefined,
});
const evTotalLine = (member) => `<div style="font-family:'HudModule';font-size:${EV_SCREEN.totalSize}px;
  line-height:${EV_SCREEN.totalSize}px;color:${END_COLOURS.label}">${evTotal(member)} / ${EV_TOTAL_CAP}</div>`;
const evLabel = (row) => `<span style="color:${END_COLOURS.label}">${esc(row.name)}</span>
  <span style="color:${END_COLOURS.left}">${EV_SAMPLE.left[row.stat]}</span>`;
const evButtons = () => {
  const { top, gap, width, height } = EV_SCREEN.buttons,
    list = [
      { label: 'Learn', intent: 'Positive' },
      { label: 'Go Home', intent: 'Negative' },
    ];
  return `<div style="position:absolute;left:0;right:0;top:${top}px;display:flex;justify-content:center;gap:${gap}px">
    ${list.map((button, index) => glitchButtonHtml({ ...button, width, height, focused: !index })).join('')}</div>`;
};
const evCleanBox = (style, inner) => `<div class="lib-clean" style="${style};--clean-body:${CLEAN_PANEL.body};
  --clean-edge:${CLEAN_PANEL.edge};--clean-edge-width:${CLEAN_PANEL.edgeWidth}px"><div style="position:relative;
  height:100%">${inner}</div></div>`;

/** The EV total under a face: its number, then a bar to 510 in end.evCell's bar look (the copy's EVs white, this
 *  screen's additions yellow). */
const evTotalHtml = (member) => {
  const sumOf = (list) => list.reduce((sum, value) => sum + value, 0);
  return `<div style="display:flex;flex-direction:column;align-items:center;gap:${EV_CELL.bar.gap}px">
    ${evTotalLine(member)}${evBar(sumOf(EV_SAMPLE.before[member]), sumOf(EV_SAMPLE.added[member]), EV_TOTAL_CAP)}</div>`;
};
/** The columns: a label panel, then one panel.clean per Pokemon: its face, its EV total and bar, its six cells. */
function evColumnsHtml(look) {
  const { top, gap, labelWidth, headHeight, pad } = EV_SCREEN.columns,
    columnHeight = headHeight + EV_ROWS.length * EV_CELL.height + 2 * pad,
    totalWidth = labelWidth + PAUSE_ROSTER.length * (EV_CELL.width + 2 * pad + gap),
    left = (SCREEN.width - totalWidth) / 2,
    boxStyle = (width) => `width:${width}px;height:${columnHeight}px;padding:${pad}px;box-sizing:border-box`,
    labels = evCleanBox(
      boxStyle(labelWidth),
      `<div style="height:${headHeight}px"></div>${EV_ROWS.map(
        (entry) => `<div style="height:${EV_CELL.height}px;display:flex;align-items:center;
          justify-content:space-between;font-family:'HudModule';font-size:${EV_SCREEN.labelSize}px">${evLabel(entry)}</div>`
      ).join('')}`
    ),
    column = (member, index) =>
      evCleanBox(
        boxStyle(EV_CELL.width + 2 * pad),
        `<div style="height:${headHeight}px;display:flex;flex-direction:column;align-items:center;gap:12px">
          ${portraitFace(evFaceSample(member))}${evTotalHtml(index)}</div>
        ${EV_ROWS.map((entry) => evCellHtml(evCellOf(index, entry.stat), look)).join('')}`
      );
  return `<div style="position:absolute;left:${left}px;top:${top}px;display:flex;gap:${gap}px">${labels}${PAUSE_ROSTER.map(
    column
  ).join('')}</div>`;
}
const evFacts = () => `<dl class="lib-facts">
    <dt>Faces</dt><dd>${nameButton('portrait.round')} in its type rim (split for two types), as the pause roster.
      An empty slot keeps an empty face</dd>
    <dt>Total</dt><dd>Under the face: the EVs to ${EV_TOTAL_CAP}, then a bar to ${EV_TOTAL_CAP} in
      ${nameButton('end.evCell')}’s bar look (the copy’s EVs white, this screen’s additions yellow)</dd>
    <dt>Rows</dt><dd>Today’s six, in the hex’s order; the name white, what is left to give in that stat
      teal</dd>
    <dt>Cells</dt><dd>${nameButton('end.evCell')}, the Bar look</dd>
    <dt>Buttons</dt><dd>${nameButton('button.glitch')}: Learn Positive (it spends the EVs), focused first; Go Home
      Negative (it gives them away). The asks stay G.UI.ask</dd>
    <dt>Rules</dt><dd>Unchanged (PAUSE-MENU section 7)</dd>
  </dl>`;
const evTab = (id, title, body, note) => ({
  id,
  title,
  note,
  draw: () => `<section class="lib-story" data-draft="mockups/ev-screen">
    ${endScreenFrame(`mockups/ev-screen:${id}`, body() + evButtons())}${evFacts()}</section>`,
});
const EV_SCREEN_TABS = [
  evTab(
    'columnsBar',
    'C: Columns, Bar',
    () => evColumnsHtml('bar'),
    'Approved and built (#236, Jess 2026-12-07): one panel per Pokemon, its EV total as a number and a bar to 510.'
  ),
];
const evScreenMockupPage = (tab) => tabbedPage('EV Screen', EV_SCREEN_TABS, tab);
