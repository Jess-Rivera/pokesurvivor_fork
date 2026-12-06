// tools/library/end-mockups.js: two Full Screen Mockups for #236 (decision
// 2026-12-06-236-run-review-stays-end-run-screen-review; PAUSE-MENU section 7):
//   mockups/end-run    the End Run screen: "EXPEDITION OVER" and today's two buttons as button.glitch (Jess
//                      2026-12-06: the title and the two buttons, nothing more), in two layouts
//   mockups/ev-screen  the EV screen in new looks (Jess 2026-12-06): portraits, rows and end.evCell, in three tabs
// Jess approves a tab before the game code changes (decision 2026-12-06-233-full-screen-mockups-approved-before-code).
// A plain script sharing the board's globals; it loads after end-screens-draft.js and pause-mockup.js (PAUSE_ROSTER,
// PAUSE_SCREEN, PAUSE_SCREEN_COLOURS). A board copy: nothing here reads the game.
'use strict';
const END_SCREEN = {
  title: { top: 300, size: 88, line: 100 }, // today's .er-title
  buttons: { width: 320, height: 54, rowTop: 480, rowGap: 60, panelGap: 14, panelPad: 20, panelGapUnder: 40 },
};
const END_COLOURS = {
  title: unifiedTone(UNIFIED_RED, 'base'), // today's #c8141c folds onto the Unified red
  shadow: greyTone('ink'),
  label: greyTone('white'),
  left: unifiedTone(UNIFIED_TEAL, 'base'), // what is left to give in a stat
  ringFill: unifiedTone(UNIFIED_YELLOW, 'base'),
  ringTrack: greyTone('slate'),
};
const endScreenFrame = (id, inner) => `<div class="lib-area-scroll"><div class="lib-screen" data-state="${id}"
  style="width:${SCREEN.width}px;height:${SCREEN.height}px;background:${PAUSE_SCREEN_COLOURS.backdrop}">${inner}</div></div>`;

// ---------- mockups/end-run ----------
// the second button: Learn from the Loss when the run has whole EVs to give, else Return Home (a quit, #103)
const END_RUN_BUTTONS = [
  { label: 'Run Review', intent: 'Neutral' },
  { label: 'Learn from the Loss', intent: 'Neutral' },
];
const endRunTitle = () => `<div style="position:absolute;left:0;right:0;top:${END_SCREEN.title.top}px;text-align:center;
  font-family:'HudModule';font-size:${END_SCREEN.title.size}px;line-height:${END_SCREEN.title.line}px;
  color:${END_COLOURS.title};text-shadow:0 4px 0 ${END_COLOURS.shadow};white-space:nowrap">EXPEDITION OVER</div>`;
const endRunButtons = (list) =>
  list.map((button, index) =>
    glitchButtonHtml({ ...button, width: END_SCREEN.buttons.width, height: END_SCREEN.buttons.height, focused: !index })
  );
/** layout 'row': the buttons side by side on the backdrop (today's place); 'panel': stacked in a panel.clean. */
function endRunHtml(layout) {
  const { rowTop, rowGap, panelGap, panelPad, panelGapUnder, width, height } = END_SCREEN.buttons,
    buttons = endRunButtons(END_RUN_BUTTONS).join('');
  if (layout === 'row')
    return `${endRunTitle()}<div style="position:absolute;left:0;right:0;top:${rowTop}px;display:flex;
      justify-content:center;gap:${rowGap}px">${buttons}</div>`;
  const panelTop = END_SCREEN.title.top + END_SCREEN.title.line + panelGapUnder,
    panelHeight = END_RUN_BUTTONS.length * height + (END_RUN_BUTTONS.length - 1) * panelGap + 2 * panelPad;
  return `${endRunTitle()}<div class="lib-clean" style="position:absolute;left:${(SCREEN.width - width) / 2 - panelPad}px;
    top:${panelTop}px;width:${width + 2 * panelPad}px;height:${panelHeight}px;--clean-body:${CLEAN_PANEL.body};
    --clean-edge:${CLEAN_PANEL.edge};--clean-edge-width:${CLEAN_PANEL.edgeWidth}px"><div style="position:relative;
    height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:${panelGap}px"
    >${buttons}</div></div>`;
}
const endRunFacts = () => `<dl class="lib-facts">
    <dt>Title</dt><dd>“EXPEDITION OVER” as today (${END_SCREEN.title.size} px, the same place); its red
      folds onto ${nameButton('color.red.base')}</dd>
    <dt>Buttons</dt><dd>${nameButton('button.glitch')} Neutral, ${END_SCREEN.buttons.width} x
      ${END_SCREEN.buttons.height} px; Run Review has the focus first. The second reads “Learn from the
      Loss” when the run has whole EVs to give, “Return Home” when it has none (a quit)</dd>
    <dt>Keys</dt><dd>Unchanged: Move_Left and Move_Right (the Panel layout: Move_Up and Move_Down too) move the focus,
      either Enter presses, Esc does nothing</dd>
    <dt>Backdrop</dt><dd>The game dims the run behind it; plain ${nameButton('color.grey.ink')} here</dd>
  </dl>`;
const endRunTab = (id, title, layout, note) => ({
  id,
  title,
  note,
  draw: () => `<section class="lib-story" data-draft="mockups/end-run">
    ${endScreenFrame(`mockups/end-run:${id}`, endRunHtml(layout))}${endRunFacts()}</section>`,
});
const END_RUN_TABS = [
  endRunTab('row', 'A: Row', 'row', 'DRAFT (#236): today’s layout, the buttons as button.glitch side by side.'),
  endRunTab('panel', 'B: Panel', 'panel', 'DRAFT (#236): the buttons stacked in a panel.clean, as the pause menu.'),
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
  grid: { left: 180, top: 150, width: 1560, labelWidth: 330, columnGap: 8, headHeight: 170, pad: 16 },
  columns: { top: 120, gap: 12, labelWidth: 330, headHeight: 190, pad: 12 },
  face: { size: 96, stroke: 4, ringed: 120 },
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

/** The grid: one panel.clean, the portraits across the top (portrait.round in its type rim), a row per stat. */
function evGridHtml(look) {
  const { left, top, width, labelWidth, columnGap, headHeight, pad } = EV_SCREEN.grid,
    divider = `border-top:${CLEAN_PANEL.edgeWidth}px solid ${CLEAN_PANEL.edge}`,
    head = PAUSE_ROSTER.map(
      (member, index) => `<div style="width:${EV_CELL.width}px;display:flex;flex-direction:column;align-items:center;
        gap:12px">${portraitFace(evFaceSample(member))}${evTotalLine(index)}</div>`
    ).join(''),
    row = (
      entry
    ) => `<div style="display:flex;align-items:center;gap:${columnGap}px;height:${EV_CELL.height}px;${divider}">
      <div style="width:${labelWidth}px;display:flex;justify-content:space-between;padding-right:24px;
        box-sizing:border-box;font-family:'HudModule';font-size:${EV_SCREEN.labelSize}px">${evLabel(entry)}</div>
      ${PAUSE_ROSTER.map((member, index) => evCellHtml(evCellOf(index, entry.stat), look)).join('')}</div>`;
  return evCleanBox(
    `position:absolute;left:${left}px;top:${top}px;width:${width}px;padding:${pad}px;box-sizing:border-box`,
    `<div style="display:flex;gap:${columnGap}px;height:${headHeight}px"><div style="width:${labelWidth}px"></div>${head}</div>
    ${EV_ROWS.map(row).join('')}`
  );
}
/** The columns: a label panel, then one panel.clean per Pokemon; its face ringed by its EV total to 510. */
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
          ${portraitRinged(
            evFaceSample(member),
            EV_SCREEN.face.ringed,
            EV_SCREEN.face.stroke,
            evTotal(index) / EV_TOTAL_CAP,
            {
              fill: END_COLOURS.ringFill,
              track: END_COLOURS.ringTrack,
            }
          )}${evTotalLine(index)}</div>
        ${EV_ROWS.map((entry) => evCellHtml(evCellOf(index, entry.stat), look)).join('')}`
      );
  return `<div style="position:absolute;left:${left}px;top:${top}px;display:flex;gap:${gap}px">${labels}${PAUSE_ROSTER.map(
    column
  ).join('')}</div>`;
}
const evFacts = () => `<dl class="lib-facts">
    <dt>Faces</dt><dd>${nameButton('portrait.round')} in its type rim (split for two types), as the pause roster; the
      Columns tab rings it with the EV total to ${EV_TOTAL_CAP} in ${nameButton('color.yellow.base')} on grey.slate.
      An empty slot keeps an empty face</dd>
    <dt>Rows</dt><dd>Today’s six, in the hex’s order; the name white, what is left to give in that stat
      teal</dd>
    <dt>Cells</dt><dd>${nameButton('end.evCell')}, the Steps or the Bar look</dd>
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
  evTab('gridSteps', 'A: Grid, Steps', () => evGridHtml('steps'), 'DRAFT (#236): today’s grid in the library look.'),
  evTab('gridBar', 'B: Grid, Bar', () => evGridHtml('bar'), 'DRAFT (#236): the grid, each cell with its bar to 252.'),
  evTab(
    'columnsBar',
    'C: Columns, Bar',
    () => evColumnsHtml('bar'),
    'DRAFT (#236): one panel per Pokemon, its face ringed by its EV total.'
  ),
];
const evScreenMockupPage = (tab) => tabbedPage('EV Screen', EV_SCREEN_TABS, tab);
