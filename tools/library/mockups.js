// tools/library/mockups.js: the Full Screen Mockups pages (Jess 2026-12-04): whole screens put together from the
// board's composites, each hung where today's game puts it on a 1920 x 1080 screen (the HUD is fixed CSS pixels at
// its 1080p sizes, css/hud-overlay.css). Nothing is redrawn here: every piece is its composite's own builder with its
// own page's sample, so a change on a composite's page shows here too. A plain script sharing the board's globals; it
// loads after every composite it places (hud-area, hud-team-slot, hud-team-items, hud-top) and the toast draft. A
// board copy: nothing here reads the game.
'use strict';
const SCREEN = { width: 1920, height: 1080 }; // px, the game's 1080p layout
const sampleOf = (states, id) => states.find((state) => state.id === id);

// ---------- In Run - Active: the run screen in play, outside a gym fight, no popup open ----------
// each composite's crop and the screen edge it hangs from (its own page's places are inside its crop)
const RUN_TOP_PIECES = [
  { name: 'run.hud.runInfo', at: 'left:0;top:0', draw: () => runInfoHtml(sampleOf(RUN_INFO_STATES, 'mid')) },
  {
    name: 'run.hud.worldInfo',
    at: `left:${WORLD_INFO.stage.screenLeft}px;top:0`,
    draw: () => worldInfoHtml(sampleOf(WORLD_INFO_STATES, 'rain')),
  },
  {
    name: 'run.hud.playerActive.area',
    at: `left:${(SCREEN.width - AREA.stage.width) / 2}px;bottom:0`,
    draw: areaHtml,
  },
];
const RUN_TODAY_PIECES = [
  ...RUN_TOP_PIECES,
  { name: 'run.hud.teamSlot', at: 'left:0;bottom:0', draw: teamAreaHtml },
  {
    name: 'run.hud.teamItems',
    at: 'right:0;bottom:0',
    draw: () => teamItemsArea(sampleOf(TEAM_ITEM_STATES, 'four')),
  },
];
const pieceHtml = (piece) =>
  `<div class="lib-screen-piece" data-piece="${esc(piece.name)}" style="${piece.at}">${piece.draw()}</div>`;

// ---------- the toast stack, collapsed, at the place the Toast page's Live tab uses ----------
// three toasts: the newest in front, two older ones peeking over it, smaller, their words hidden (as the Live stack)
const RUN_TOAST = toastSample('long'); // a catch mid-run
function screenToastStack(left) {
  const { edge, peek, scaleStep } = TOAST_BEHAVIOUR,
    toast = (index) => `<div class="lib-screen-toast${index ? ' is-older' : ''}" style="z-index:${3 - index};
      transform:translateY(${-index * peek}px) scale(${1 - index * scaleStep})">${toastSampleHtml(RUN_TOAST)}</div>`;
  return `<div class="lib-screen-toasts" style="left:${left}px;bottom:${edge}px;width:${TOAST_LOOK.width}px"
    >${[2, 1, 0].map(toast).join('')}</div>`;
}
/** The screen: one stand-in map, the pieces, the toast stack on top (a checkbox above hides it). toastLeft: the
 *  stack's left edge in px, the Toast page's edge unless a layout moves it. */
function runScreen(id, inside, toastLeft = TOAST_BEHAVIOUR.edge) {
  return `<label class="lib-screen-toggle"><input type="checkbox" checked data-screen-toasts> Show the toast stack
    (bottom left, ${toastLeft} px in, three toasts collapsed)</label>
    <div class="lib-area-scroll"><div class="lib-screen" data-state="mockups/in-run-active:${id}"
      style="width:${SCREEN.width}px;height:${SCREEN.height}px;background:${AREA_COLOURS.stage}">${inside}
      ${screenToastStack(toastLeft)}</div></div>`;
}

// ---------- the trial: the roster mirrored to the right, the bags in one row bottom left (a mockup only) ----------
const RUN_TRIAL = {
  bagColumns: 4, // a full pocket's four wells in one row (both pockets cap at four: items.js, ground-items.js)
};
/** One roster row hung from the right: the box at the screen's right edge, the held item square left of it, the
 *  cursor bar on the box's left (mockups.css). The box's inside reads as today's. */
function mirroredRow(sample, boxX, bottom) {
  const heldX = boxX - TEAM_SLOT.held.gap - TEAM_SLOT.held.artSize * SQUARE_ART_PIXEL;
  return `<div class="lib-area-piece lib-team-row${sample.fainted ? ' is-fainted' : ''}" style="left:${boxX}px;
    bottom:${bottom}px;width:${teamSlotWidth()}px;height:${teamSlotHeight()}px;${cursorStyle()}"
    >${teamSlotBody(sample)}</div>${teamHeld(sample, heldX, bottom)}`;
}
function mirroredRoster() {
  const { left, bottom } = TEAM_SLOT.stage,
    count = TEAM_SLOT_SAMPLES.length,
    boxX = SCREEN.width - left - teamSlotWidth();
  return `<div class="lib-screen-mirrored" data-piece="run.hud.teamSlot" style="--mirror-cursor-gap:${CURSOR.gap}px"
    >${TEAM_SLOT_SAMPLES.map((sample, index) =>
      mirroredRow(sample, boxX, bottom + (count - 1 - index) * TEAM_SLOT.pitch)
    ).join('')}</div>`;
}
/** Both bags in one row from the bottom left corner: the team items pocket in the corner, the berry pocket beside
 *  it. */
function bagsInARow() {
  const { corner, bagGap } = TEAM_ITEMS,
    items = sampleOf(TEAM_ITEM_STATES, 'four').items,
    itemsRamp = pocketRamp('color.pocketItems'),
    itemsPocket = teamPocket(corner.right, corner.bottom, items, itemsRamp, RUN_TRIAL.bagColumns),
    berriesLeft = corner.right + itemsPocket.width + bagGap,
    berries = teamPocket(berriesLeft, corner.bottom, TEAM_SLOT_BERRIES, berryRamp(), RUN_TRIAL.bagColumns);
  return `<div data-piece="run.hud.teamItems">${itemsPocket.html}${berries.html}</div>`;
}

// ---------- the compact roster (a mockup only, Jess 2026-12-04): what a swap needs, nothing more ----------
// one circle per team slot in team order, never reordered (key 3 is always the third): portrait.round rimmed in the
// first type's base, a two-type Pokemon's stroke split with the second type on the right (fainted: dimmed, one rim),
// the key at its top left, a short HP bar, a status chip, the swap shade as a clock wipe (the face comes back
// clockwise from 12 o'clock; decision 2026-12-05-218-run-hud-slice-start); the one out now carries cursor.ring. No
// name and no held item (the pause menu shows both).
const COMPACT = {
  row: { size: 48, stroke: 4, gap: 8, barGap: 4 }, // circles in a row, the bar under each (run.hud.gymLeader's 48)
  column: { size: 40, stroke: 3, gap: 6, barGap: 6, barWidth: 72 }, // circles stacked, the bar beside each
  barHeight: 6, // the HP bar: fill over a 2 px shade, in an ink outline
  barShade: 2,
  barOutline: 1,
  // the row beside the active panel: this far right of the held item's left edge, clear of its name (Leftovers)
  rowFromItem: 140,
  bottom: 42, // the roster's bottom today (TEAM_SLOT.stage.bottom)
  columnLeft: 16, // the roster's left today (TEAM_SLOT.stage.left)
  toastGap: 16, // the toast stack beside the column, this far right of it
  stackGap: 10, // the row's units stacked in a column (the top left trial): key over the bar above, 10 px apart
  top: 24, // the top left trial's roster from the screen's top (run.hud.worldInfo's panel top)
};
const compactFace = (sample) => ({ src: `${PORTRAIT_ART}${sample.dex}/Portrait.png` });
function compactBar(hp, width) {
  const band = BAR_BANDS[bandOf(hp)],
    { barHeight, barShade, barOutline } = COMPACT,
    fill = hp > 0 ? Math.max(1, Math.round(hp * width)) : 0;
  return `<div class="lib-compact-bar" style="width:${width}px;height:${barHeight}px;
    box-shadow:0 0 0 ${barOutline}px ${TEAM_SLOT_COLOURS.outline};background:${greyTone('panel')}"><div
    style="width:${fill}px;height:100%;background:linear-gradient(${band.fill} 0 ${barHeight - barShade}px,
    ${band.shade} ${barHeight - barShade}px)"></div></div>`;
}
/** One team slot, compact: the circle and its pieces, the bar under it (row) or beside it (column). */
function compactUnit(sample, shape, beside) {
  const { size, stroke, barGap } = shape,
    barWidth = beside ? shape.barWidth : size,
    chipHeight = CHIP_SCALES.one.rows * CHIP_SCALES.one.artPixel,
    chipWidth = CHIP_SCALES.one.widths.tag,
    barLeft = beside ? size + barGap : 0,
    barTop = beside ? (size - COMPACT.barHeight) / 2 : size + barGap,
    // the chip: over the circle's foot in a row, above the bar beside it in a column
    chipPlace = beside
      ? `left:${barLeft}px;top:${barTop - chipHeight - 2}px`
      : `left:${(size - chipWidth) / 2}px;top:${size - chipHeight + 4}px`,
    shade = sample.cooldown
      ? `<div class="lib-compact-shade" style="background:conic-gradient(transparent 0
          ${Math.round((1 - sample.cooldown) * 360)}deg, ${TEAM_SLOT_COLOURS.cooldown} 0)"></div>`
      : '';
  const secondType = !sample.fainted && sample.types && sample.types[1];
  const unitHeight = beside ? size : barTop + COMPACT.barHeight,
    chip = sample.chip
      ? `<div class="lib-compact-chip" style="${chipPlace}">${chipHtml(chipByLabel(sample.chip))}</div>`
      : '';
  const face = portraitFace({
    size,
    stroke,
    sample: compactFace(sample),
    rim: sample.fainted ? undefined : typeRamp(sample.type).base,
    rimRight: secondType ? typeRamp(secondType).base : undefined,
    fainted: sample.fainted,
  });
  return `<div class="lib-compact-unit" style="width:${barLeft + barWidth}px;height:${unitHeight}px">
    <div class="lib-compact-face" style="width:${size}px;height:${size}px;${cursorStyle()}">${face}${shade}
      ${sample.active ? staticRing() : ''}</div>
    <div class="lib-compact-bar-at" style="left:${barLeft}px;top:${barTop}px">${compactBar(sample.hp, barWidth)}</div>
    ${chip}
    ${teamText(sample.key, 'left:-4px;top:-6px')}</div>`;
}
/** The six compact units in team order at a place (a style), along a flex direction. */
const compactGroup = (place, direction, gap, unit) => `<div class="lib-compact" data-piece="run.hud.teamSlot"
  style="${place};flex-direction:${direction};gap:${gap}px">${TEAM_SLOT_SAMPLES.map(unit).join('')}</div>`;
/** The six in a row, keys 1 to 6 left to right, from (left, bottom). */
const compactRow = (left, bottom) =>
  compactGroup(`left:${left}px;bottom:${bottom}px`, 'row', COMPACT.row.gap, (sample) =>
    compactUnit(sample, COMPACT.row)
  );
/** The six stacked, key 1 on top as today's roster, from (left, bottom). */
const compactColumn = (left, bottom) =>
  compactGroup(`left:${left}px;bottom:${bottom}px`, 'column', COMPACT.column.gap, (sample) =>
    compactUnit(sample, COMPACT.column, true)
  );
/** The row's units (bar under, chip over the foot) stacked, key 1 on top, from (left, top): the top left trial. */
const compactStack = (left, top) =>
  compactGroup(`left:${left}px;top:${top}px`, 'column', COMPACT.stackGap, (sample) =>
    compactUnit(sample, COMPACT.row)
  );
const compactRowLeft = () => SCREEN.width / 2 + AREA.item.x + COMPACT.rowFromItem;
const compactRowWidth = () => TEAM_SLOT_SAMPLES.length * (COMPACT.row.size + COMPACT.row.gap) - COMPACT.row.gap;
const compactColumnWidth = () => COMPACT.column.size + COMPACT.column.barGap + COMPACT.column.barWidth;
const compactColumnHeight = () =>
  TEAM_SLOT_SAMPLES.length * (COMPACT.column.size + COMPACT.column.gap) - COMPACT.column.gap;
const compactUnitHeight = () => COMPACT.row.size + COMPACT.row.barGap + COMPACT.barHeight;
const compactStackHeight = () => TEAM_SLOT_SAMPLES.length * (compactUnitHeight() + COMPACT.stackGap) - COMPACT.stackGap;
// the three layouts' screens
const compactRowScreen = (id) =>
  runScreen(id, RUN_TOP_PIECES.map(pieceHtml).join('') + compactRow(compactRowLeft(), COMPACT.bottom) + bagsInARow());
const RUN_BAGS_RIGHT = RUN_TODAY_PIECES.find((piece) => piece.name === 'run.hud.teamItems');
const columnToastLeft = () => COMPACT.columnLeft + compactColumnWidth() + COMPACT.toastGap;
const fullOnDemandScreen = (id) =>
  runScreen(id, RUN_TOP_PIECES.map(pieceHtml).join('') + mirroredRoster() + bagsInARow());

// ---------- the corners trial (a mockup only, Jess 2026-12-04): roster top left, the DPS panel at a selectable
// place, bags bottom right; the whole bottom left is left to the toast stack ----------
const CORNERS = {
  dpsScale: 0.75, // run.hud.runInfo at three quarters of its size, as drawn today (DPS line on top, cards under)
  dpsGap: 16, // between the DPS panel and the piece it sits by (the roster, the weather card)
  dpsRight: 24, // a right-hand place: the panel's right edge this far in (run.hud.worldInfo's panel right)
  // the rain sample's weather card ends this far down: the panel top 24, World Level 48, three 16 px lines, four
  // 6 px gaps, the card's 12 px margin and its 138 px (46 art rows at 3 px; run.hud.worldInfo's places)
  weatherBottom: 294,
};
const dpsWidth = () => RUN_INFO.panel.width * CORNERS.dpsScale;
const dpsRightX = () => SCREEN.width - CORNERS.dpsRight - dpsWidth();
// the DPS Panel Position setting's four positions (Jess 2026-12-04; decision 2026-12-05-218-run-hud-slice-start):
// where the panel's own top left lands on the screen. Next to Roster is the default, shown when the tab opens. Below
// Roster sits under the sample's last circle, so a smaller team lifts it
const DPS_DEFAULT_POSITION = 'NextToRoster';
const DPS_POSITIONS = [
  {
    id: 'BelowRoster',
    title: 'Below Roster',
    x: () => COMPACT.columnLeft,
    y: () => COMPACT.top + compactStackHeight() + CORNERS.dpsGap,
  },
  {
    id: 'NextToRoster',
    title: 'Next to Roster',
    x: () => COMPACT.columnLeft + COMPACT.row.size + CORNERS.dpsGap,
    y: () => COMPACT.top,
  },
  {
    id: 'BelowWeatherNotice',
    title: 'Below Weather Notice',
    x: dpsRightX,
    y: () => CORNERS.weatherBottom + CORNERS.dpsGap,
  },
  {
    id: 'CenteredRight',
    title: 'Centered Right',
    x: dpsRightX,
    // the board copy's crop centred on the screen's middle line, so the panel itself sits a little high
    y: () => (SCREEN.height - RUN_INFO.stage.height * CORNERS.dpsScale) / 2 + RUN_INFO.panel.top * CORNERS.dpsScale,
  },
];
/** The DPS panel at one position: the crop is scaled from its top left, so it is placed to land the panel's own top
 *  left (RUN_INFO.panel's left and top inside the crop) on the position. Hidden unless its position is picked. */
function dpsPositioned(position) {
  const left = position.x() - RUN_INFO.panel.left * CORNERS.dpsScale,
    top = position.y() - RUN_INFO.panel.top * CORNERS.dpsScale;
  return `<div class="lib-screen-piece" data-piece="run.hud.runInfo" data-dps-position="${position.id}"
    style="left:${left}px;top:${top}px"><div style="transform:scale(${CORNERS.dpsScale});transform-origin:0 0"
    >${runInfoHtml(sampleOf(RUN_INFO_STATES, 'mid'))}</div></div>`;
}
/** The position picker over the screen: one radio per position, the default checked; CSS shows the picked
 *  position's panel (no script). */
function dpsPositionPicker() {
  const radios = DPS_POSITIONS.map(
      (position) => `<label><input type="radio" name="dps-position" value="${position.id}"${
        position.id === DPS_DEFAULT_POSITION ? ' checked' : ''
      }> ${esc(position.title)}</label>`
    ).join(''),
    rules = DPS_POSITIONS.map(
      (position) => `.lib-screen-positions:has([value='${position.id}']:checked) ~ .lib-area-scroll
        [data-dps-position='${position.id}'] { display: block; }`
    ).join('\n');
  return `<style>${rules}</style>
    <div class="lib-screen-positions" role="radiogroup" aria-label="DPS panel position"
      >DPS Panel Position: ${radios}</div>`;
}
const RUN_MIDDLE_PIECES = RUN_TOP_PIECES.filter((piece) => piece.name !== 'run.hud.runInfo');
/** Both bags in the bottom right, each with its four wells in one row: the team items pocket in the corner, the
 *  berry pocket stacked above it (run.hud.teamItems' places). */
function bagsStackedRight() {
  const { corner, bagGap } = TEAM_ITEMS,
    items = sampleOf(TEAM_ITEM_STATES, 'four').items,
    itemsPocket = teamPocket(0, 0, items, pocketRamp('color.pocketItems'), RUN_TRIAL.bagColumns),
    berries = teamPocket(0, 0, TEAM_SLOT_BERRIES, berryRamp(), RUN_TRIAL.bagColumns),
    placed = (pocket, bottom) => `<div class="lib-screen-piece" style="right:${corner.right}px;bottom:${bottom}px;
      width:${pocket.width}px;height:${pocket.height}px">${pocket.html}</div>`;
  return `<div data-piece="run.hud.teamItems">${placed(itemsPocket, corner.bottom)}${placed(
    berries,
    corner.bottom + itemsPocket.height + bagGap
  )}</div>`;
}
const cornersScreen = (id) =>
  runScreen(
    id,
    RUN_MIDDLE_PIECES.map(pieceHtml).join('') +
      DPS_POSITIONS.map(dpsPositioned).join('') +
      compactStack(COMPACT.columnLeft, COMPACT.top) +
      bagsStackedRight()
  );

const RUN_ACTIVE_TABS = [
  {
    id: 'today',
    title: 'Today',
    note:
      'The run screen in play at 1x, built from the HUD composites at today\u2019s places. Scroll to see all of it.',
    draw: () => `<section class="lib-story" data-draft="mockups/in-run-active">
      ${runScreen('today', RUN_TODAY_PIECES.map(pieceHtml).join(''))}
      <dl class="lib-facts">
        <dt>Pieces</dt><dd>${RUN_TODAY_PIECES.map((piece) => nameButton(piece.name)).join(' ')}, each drawn by its
          own page with that page\u2019s sample</dd>
        <dt>Places</dt><dd>run.hud.runInfo top left, run.hud.worldInfo from x ${WORLD_INFO.stage.screenLeft} to the
          right edge (the kills line on the centre line), run.hud.teamSlot bottom left, run.hud.playerActive.area
          bottom centre, run.hud.teamItems bottom right. The crops\u2019 own backgrounds step aside so one stand-in map
          shows under all of them</dd>
        <dt>Toasts</dt><dd>Bottom left (#209) sits over the roster here</dd>
        <dt>Not shown</dt><dd>${nameButton('run.hud.gymLeader')} (a gym fight or an elite only), the walk-in shops,
          the forget-move and bond popups, and the map itself</dd>
      </dl></section>`,
  },
  {
    id: 'roster-right',
    title: 'Trial: roster right, bags left',
    note:
      'A mockup only, nothing decided (Jess 2026-12-04): the roster mirrored to the right, both bags in one row ' +
      'in the bottom left, so the bottom left toast stack covers the bags rather than the roster.',
    draw: () => `<section class="lib-story" data-draft="mockups/in-run-active">
      ${runScreen('roster-right', RUN_TOP_PIECES.map(pieceHtml).join('') + mirroredRoster() + bagsInARow())}
      <dl class="lib-facts">
        <dt>Roster</dt><dd>${nameButton('run.hud.teamSlot')} hung from the right edge ${TEAM_SLOT.stage.left} px in,
          rows ${TEAM_SLOT.pitch} px apart from ${TEAM_SLOT.stage.bottom} px up, as today\u2019s from the left. Only the
          places mirror: the held item square sits ${TEAM_SLOT.held.gap} px left of the box and the cursor bar on the
          box\u2019s left; the box\u2019s inside (portrait, name, HP) reads left to right as today</dd>
        <dt>Bags</dt><dd>${nameButton('run.hud.teamItems')}\u2019s two pockets, each with its four wells in one row:
          the team items pocket in the corner (${TEAM_ITEMS.corner.right} px in, ${TEAM_ITEMS.corner.bottom} px up),
          the berry pocket ${TEAM_ITEMS.bagGap} px right of it. Both at their most (four slots each)</dd>
        <dt>Unchanged</dt><dd>run.hud.runInfo, run.hud.worldInfo and run.hud.playerActive.area, at today\u2019s
          places</dd>
        <dt>Board copy</dt><dd>The trial lives only in tools/library/mockups.js and mockups.css; no composite\u2019s
          page changes</dd>
      </dl></section>`,
  },
  {
    id: 'compact-row',
    title: 'Trial: compact row',
    note:
      'A mockup only, nothing decided (Jess 2026-12-04): the roster cut to what a swap needs, six circles in a row ' +
      'beside the active panel; both bags in one row and the toast stack in the bottom left.',
    draw: () => `<section class="lib-story" data-draft="mockups/in-run-active">
      ${compactRowScreen('compact-row')}
      <dl class="lib-facts">
        <dt>Roster</dt><dd>Six ${nameButton('portrait.round')} circles, ${COMPACT.row.size} px with a
          ${COMPACT.row.stroke} px rim in the first type\u2019s base, ${COMPACT.row.gap} px apart
          (${compactRowWidth()} px wide), keys 1 to 6 left to right and never reordered. Under each, a
          ${COMPACT.barHeight} px HP bar in ${nameButton('bar.life')}\u2019s bands. A status as a
          ${nameButton('chip.status')} over the circle\u2019s foot, the swap shade as a wipe over the face,
          ${nameButton('cursor.ring')} on the one out now</dd>
        <dt>Place</dt><dd>From x ${compactRowLeft()} (${COMPACT.rowFromItem} px right of the held item, clear of its
          name) to x ${compactRowLeft() + compactRowWidth()}, ${COMPACT.bottom} px up, as today\u2019s roster</dd>
        <dt>Dropped</dt><dd>The names (the portrait says who) and the held item squares (passive; the pause menu shows
          them)</dd>
        <dt>Bags and toasts</dt><dd>As the roster-right trial: both bags in one row bottom left, the stack over
          them</dd>
      </dl></section>`,
  },
  {
    id: 'compact-column',
    title: 'Trial: compact column',
    note:
      'A mockup only, nothing decided (Jess 2026-12-04): the same compact roster stacked in today\u2019s bottom ' +
      'left place; the toast stack starts just right of it, the bags stay bottom right.',
    draw: () => `<section class="lib-story" data-draft="mockups/in-run-active">
      ${runScreen(
        'compact-column',
        RUN_TOP_PIECES.map(pieceHtml).join('') +
          compactColumn(COMPACT.columnLeft, COMPACT.bottom) +
          pieceHtml(RUN_BAGS_RIGHT),
        columnToastLeft()
      )}
      <dl class="lib-facts">
        <dt>Roster</dt><dd>Six circles, ${COMPACT.column.size} px with a ${COMPACT.column.stroke} px rim,
          ${COMPACT.column.gap} px apart, key 1 on top; the HP bar beside each (${COMPACT.column.barWidth} px), the
          status chip above the bar. ${compactColumnWidth()} x ${compactColumnHeight()} px, against today\u2019s
          336 x 446</dd>
        <dt>Place</dt><dd>Today\u2019s: ${COMPACT.columnLeft} px in, ${COMPACT.bottom} px up</dd>
        <dt>Toasts</dt><dd>Still bottom left, but starting at x ${columnToastLeft()} (${COMPACT.toastGap} px right of
          the column) instead of the Toast page\u2019s ${TOAST_BEHAVIOUR.edge}; they end before the active panel. So in
          a run the stack sits further right than on other screens, unless every screen takes the same edge</dd>
        <dt>Bags</dt><dd>${nameButton('run.hud.teamItems')} where today\u2019s game puts them, bottom right</dd>
      </dl></section>`,
  },
  {
    id: 'compact-full',
    title: 'Trial: compact, full on demand',
    note:
      'A mockup only, nothing decided (Jess 2026-12-04): the compact row by default, and the full roster boxes ' +
      'while a key is held (which key is not chosen) or in the pause menu.',
    draw: () => `<section class="lib-story" data-draft="mockups/in-run-active">
      <h4>By default: the compact row</h4>
      ${compactRowScreen('compact-full-default')}
      <h4>While the roster key is held: the full boxes on the right, over the compact row</h4>
      ${fullOnDemandScreen('compact-full-held')}
      <dl class="lib-facts">
        <dt>Default</dt><dd>As the compact row tab</dd>
        <dt>Held</dt><dd>${nameButton('run.hud.teamSlot')} at full size from the right edge, as the roster-right
          trial: names, held items and the full HP bars, for as long as the key is down; the compact row hides while
          it shows</dd>
        <dt>Open</dt><dd>Which key, whether play keeps running while it is held, and whether the pause menu alone is
          enough (no key at all)</dd>
      </dl></section>`,
  },
  {
    id: 'corners',
    title: 'Trial: roster top left, DPS selectable',
    note:
      'Recorded (Jess 2026-12-04 and 2026-12-05, decisions 2026-12-04-126-run-hud-corners-layout and ' +
      '2026-12-05-218-run-hud-slice-start): the compact roster stacked in the top left, the DPS panel at 75% at the ' +
      'position the player picks (Next to Roster by default; try the four above the screen), both bags stacked in ' +
      'the bottom right; the whole bottom left is left free for the toasts.',
    draw: () => `<section class="lib-story" data-draft="mockups/in-run-active">
      ${dpsPositionPicker()}
      ${cornersScreen('corners')}
      <dl class="lib-facts">
        <dt>Roster</dt><dd>The compact row\u2019s units (${COMPACT.row.size} px ${nameButton('portrait.round')}, the
          HP bar under it, ${nameButton('chip.status')} over the circle\u2019s foot, the key at its top left,
          ${nameButton('cursor.ring')} on the one out now) stacked with key 1 on top, ${COMPACT.stackGap} px apart:
          ${COMPACT.row.size} x ${compactStackHeight()} px, ${COMPACT.columnLeft} px in and ${COMPACT.top} px down. An
          empty slot leaves no gap, each circle keeping its key; a team of one shows no roster</dd>
        <dt>Circle</dt><dd>The swap shade a clock wipe, the face coming back clockwise from 12 o\u2019clock; a
          two-type Pokemon\u2019s stroke split, the first type\u2019s base on the left half and the second\u2019s on
          the right (Bulbasaur, Gengar); the exhausted arrow as on today\u2019s roster (not drawn here); no hover
          tooltip, since mouse aim will take the pointer (decision 2026-12-05-218-run-hud-slice-start)</dd>
        <dt>DPS panel</dt><dd>${nameButton('run.hud.runInfo')} as drawn today (the name and DPS line on top, the
          sparkline, the upgrades list growing down) at ${CORNERS.dpsScale * 100}% (${dpsWidth()} px wide), its
          ${RUN_INFO.panel.opacity * 100}% opacity as today, at the picked position: Below Roster (its left edge on
          the roster\u2019s, ${CORNERS.dpsGap} px under the last unit, so it follows the team\u2019s size), Next to
          Roster, the default (${CORNERS.dpsGap} px right of the circles, level with key 1), Below Weather Notice
          (right-aligned ${CORNERS.dpsRight} px in, ${CORNERS.dpsGap}
          px under the weather card at its full height) or Centered Right (right-aligned, on the screen\u2019s middle
          line). With no roster shown (a team of one), Below Roster and Next to Roster take the roster\u2019s
          corner</dd>
        <dt>Positions stay put</dt><dd>Below Weather Notice holds its place when the weather card fades or no weather is
          on, so the panel never jumps</dd>
        <dt>Bags</dt><dd>${nameButton('run.hud.teamItems')}\u2019s two pockets, each with its bought wells in one row,
          icons only (no names, no live trackers), stacked in the bottom right: the team items pocket in the corner
          (${TEAM_ITEMS.corner.right} px in,
          ${TEAM_ITEMS.corner.bottom} px up), the berry pocket ${TEAM_ITEMS.bagGap} px above it</dd>
        <dt>Toasts</dt><dd>Bottom left, ${TOAST_BEHAVIOUR.edge} px in as on every screen, over nothing but the map:
          the bottom left corner holds no HUD piece. A long upgrades list grows the DPS panel down toward the
          stack; where they meet, the toasts draw on top (Jess 2026-12-04: a toast outranks the optional, see-through
          upgrades list, and the pause menu shows the full list any time)</dd>
        <dt>Unchanged</dt><dd>${nameButton('run.hud.worldInfo')} top right and run.hud.playerActive.area bottom
          centre, at today\u2019s places</dd>
        <dt>Board copy</dt><dd>Only tools/library/mockups.js and mockups.css; the DPS panel is its own page\u2019s
          drawing, scaled, drawn once per position with only the picked one shown</dd>
      </dl></section>`,
  },
];
const runActivePage = (tab) => tabbedPage('In Run - Active', RUN_ACTIVE_TABS, tab);
