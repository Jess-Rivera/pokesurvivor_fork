// tools/library/end-screens-draft.js: end.evCell, the EV screen's cell (#236; today js/ui/ev-screen.js Row, the
// "- N +N +" cell). The EV screen gets new looks (Jess 2026-12-06), so the cell is a composite page first (decision
// 2026-12-06-233-full-screen-mockups-approved-before-code). Two looks:
//   steps  today's order in the library look: the minus step, the copy's EVs (white), this screen's additions (yellow),
//          the plus step
//   bar    the same steps either side of the number, and under it a bar to 252: the copy's EVs white, the additions
//          yellow
// The steps are a new small piece: a square in panel.clean's body and edge, its glyph white, grey.mid when it cannot
// step. A plain script sharing the board's globals; it loads after clean-draft.js and pause-panels-draft.js. A board
// copy: nothing here reads the game.
'use strict';
const EV_CELL = {
  width: 190, // today's .ev-cell
  height: 64, // today's .ev-row
  step: 28, // px, the square of a minus or plus step
  glyph: 20,
  textSize: 22, // today's .ev-now and .ev-add are 24; 22 fits "240 +12" between the steps
  addedWidth: 50, // px kept for "+N", so the numbers do not move as additions grow
  bar: { width: 104, height: 6, gap: 6 },
  statCap: 252,
};
const EV_CELL_COLOURS = {
  now: greyTone('white'),
  added: unifiedTone(UNIFIED_YELLOW, 'base'), // what this screen adds (today the hex's yellow #ffd23f)
  cannot: greyTone('mid'),
  track: greyTone('slate'),
};

/** One minus or plus step: enabled draws the glyph white, else grey.mid. */
const evStep = (glyph, enabled) => `<div style="flex:none;width:${EV_CELL.step}px;height:${EV_CELL.step}px;
  box-sizing:border-box;display:flex;align-items:center;justify-content:center;background:${CLEAN_PANEL.body};
  border:${CLEAN_PANEL.edgeWidth}px solid ${CLEAN_PANEL.edge};font-family:'HudModule';font-size:${EV_CELL.glyph}px;
  line-height:${EV_CELL.glyph}px;color:${enabled ? EV_CELL_COLOURS.now : EV_CELL_COLOURS.cannot}">${glyph}</div>`;
const evNumbers = (now, added) => `<span style="color:${EV_CELL_COLOURS.now}">${now}</span><span
  style="min-width:${EV_CELL.addedWidth}px;margin-left:6px;color:${EV_CELL_COLOURS.added}">${added ? '+' + added : ''}</span>`;
/** The bar under a number: now white, added yellow, on the track; cap is the bar's full value (252 a stat, 510 the
 *  EV total). */
const evBar = (now, added, cap = EV_CELL.statCap) => {
  const { width, height } = EV_CELL.bar,
    nowWidth = Math.round((width * now) / cap),
    addedWidth = Math.round((width * added) / cap);
  return `<div style="position:relative;width:${width}px;height:${height}px;background:${EV_CELL_COLOURS.track}">
    <div style="position:absolute;left:0;top:0;bottom:0;width:${nowWidth}px;background:${EV_CELL_COLOURS.now}"></div>
    <div style="position:absolute;left:${nowWidth}px;top:0;bottom:0;width:${addedWidth}px;
      background:${EV_CELL_COLOURS.added}"></div></div>`;
};
/** end.evCell: cell = { now, added, canRemove, canAdd }; look 'steps' or 'bar'. */
function evCellHtml(cell, look) {
  const middle =
    look === 'bar'
      ? `<div style="display:flex;flex-direction:column;align-items:center;gap:${EV_CELL.bar.gap}px">
          <div style="display:flex">${evNumbers(cell.now, cell.added)}</div>${evBar(cell.now, cell.added)}</div>`
      : `<div style="display:flex;justify-content:flex-end">${evNumbers(cell.now, cell.added)}</div>`;
  return `<div data-piece="end.evCell" style="width:${EV_CELL.width}px;height:${EV_CELL.height}px;display:flex;
    align-items:center;justify-content:space-between;font-family:'HudModule';font-size:${EV_CELL.textSize}px;
    line-height:${EV_CELL.textSize}px">${evStep('-', cell.canRemove)}${middle}${evStep('+', cell.canAdd)}</div>`;
}

// ---------- the page ----------
const EV_CELL_STATES = [
  { title: 'Nothing added', cell: { now: 4, added: 0, canRemove: false, canAdd: true } },
  { title: 'Some added', cell: { now: 64, added: 12, canRemove: true, canAdd: true } },
  { title: 'At 252: plus cannot step', cell: { now: 240, added: 12, canRemove: true, canAdd: false } },
];
const EV_CELL_LOOKS = [
  { id: 'steps', title: 'Steps', note: 'Not picked (#236): the old cell order in the library look.' },
  { id: 'bar', title: 'Bar', note: 'Approved and built (#236): the steps either side of the number, a bar to 252.' },
];
const evCellTile = (look, state) => `<figure class="lib-state">
  <div class="lib-stage" data-state="end.evCell:${look}" style="background:${CLEAN_PANEL.body}"
    >${evCellHtml(state.cell, look)}</div><figcaption>${esc(state.title)}</figcaption></figure>`;
const evCellSection = (look) => `<section class="lib-story" data-draft="end.evCell">
  <h3>${nameButton('end.evCell')} ${draftTag('composite: one Pokemon’s EVs in one stat on the EV screen')}</h3>
  <div class="lib-states">${EV_CELL_STATES.map((state) => evCellTile(look, state)).join('')}</div>
  <dl class="lib-facts">
    <dt>Steps</dt><dd>A ${EV_CELL.step} px square in ${nameButton('panel.clean')}’s body and edge, the glyph
      white; grey.mid when it cannot step (minus: nothing added here; plus: the stat has nothing left, the cell is at
      252 or the copy is at 510)</dd>
    <dt>Numbers</dt><dd>The copy’s EVs white, this screen’s additions as a yellow “+N”
      (${nameButton('color.baseYellow.base')}), ${EV_CELL.textSize} px</dd>
    <dt>Bar</dt><dd>${EV_CELL.bar.width} x ${EV_CELL.bar.height} px to ${EV_CELL.statCap}: the copy’s EVs
      white, the additions yellow, the track grey.slate (the Bar look only)</dd>
    <dt>Rules</dt><dd>Unchanged (PAUSE-MENU section 7): a click steps 1, Shift-click 10, a hold repeats</dd>
  </dl></section>`;
const evCellPage = (tab) =>
  tabbedPage(
    'end.evCell',
    EV_CELL_LOOKS.map((look) => ({ ...look, draw: () => evCellSection(look.id) })),
    tab
  );
