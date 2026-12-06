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
/** The screen: one stand-in map, the pieces, the toast stack on top (a checkbox above hides it). */
function runScreen(id, inside) {
  const toastLeft = TOAST_BEHAVIOUR.edge;
  return `<label class="lib-screen-toggle"><input type="checkbox" checked data-screen-toasts> Show the toast stack
    (bottom left, ${toastLeft} px in, three toasts collapsed)</label>
    <div class="lib-area-scroll"><div class="lib-screen" data-state="mockups/in-run-active:${id}"
      style="width:${SCREEN.width}px;height:${SCREEN.height}px;background:${AREA_COLOURS.stage}">${inside}
      ${screenToastStack(toastLeft)}</div></div>`;
}

// ---------- the bags: each pocket's wells in one row ----------
const BAG_ROW = {
  bagColumns: 4, // a full pocket's four wells in one row (both pockets cap at four: items.js, ground-items.js)
};
// ---------- the compact roster (Jess 2026-12-04): what a swap needs, nothing more ----------
// one circle per team slot in team order, never reordered (key 3 is always the third): portrait.round rimmed in the
// first type's base, a two-type Pokemon's stroke split with the second type on the right (fainted: dimmed, one rim),
// the key at its top left, a short HP bar, a status chip, the swap shade as a clock wipe (the face comes back
// clockwise from 12 o'clock; decision 2026-12-05-218-run-hud-slice-start); the one out now carries the field ball
// (the open ball it was caught in, Jess 2026-12-06). No name and no held item (the pause menu shows both).
const COMPACT = {
  row: { size: 48, stroke: 4, barGap: 4 }, // a circle and the bar under it (run.hud.gymLeader's 48)
  barHeight: 6, // the HP bar: fill over a 2 px shade, in an ink outline
  barShade: 2,
  barOutline: 1,
  columnLeft: 16, // the roster's left (TEAM_SLOT.stage.left)
  stackGap: 10, // the units stacked in a column: key over the bar above, 10 px apart
  top: 24, // the roster from the screen's top (run.hud.worldInfo's panel top)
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
/** One team slot, compact: the circle and its pieces, the bar under it. */
function compactUnit(sample) {
  const { size, stroke, barGap } = COMPACT.row,
    chipHeight = CHIP_SCALES.one.rows * CHIP_SCALES.one.artPixel,
    chipWidth = CHIP_SCALES.one.widths.tag,
    barTop = size + barGap,
    // the chip: over the circle's foot
    chipPlace = `left:${(size - chipWidth) / 2}px;top:${size - chipHeight + 4}px`,
    shade = sample.cooldown
      ? `<div class="lib-compact-shade" style="background:conic-gradient(transparent 0
          ${Math.round((1 - sample.cooldown) * 360)}deg, ${TEAM_SLOT_COLOURS.cooldown} 0)"></div>`
      : '';
  const secondType = !sample.fainted && sample.types && sample.types[1];
  const unitHeight = barTop + COMPACT.barHeight,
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
  return `<div class="lib-compact-unit" style="width:${size}px;height:${unitHeight}px">
    <div class="lib-compact-face" style="width:${size}px;height:${size}px;${cursorStyle()}">${face}${shade}
      ${sample.active ? fieldBall('poke', size) : ''}</div>
    <div class="lib-compact-bar-at" style="left:0;top:${barTop}px">${compactBar(sample.hp, size)}</div>
    ${chip}
    ${teamText(sample.key, 'left:-4px;top:-6px')}</div>`;
}
/** The six compact units stacked, key 1 on top, from (left, top). */
const compactStack = (left, top) => `<div class="lib-compact" data-piece="run.hud.teamSlot"
  style="left:${left}px;top:${top}px;flex-direction:column;gap:${COMPACT.stackGap}px"
  >${TEAM_SLOT_SAMPLES.map(compactUnit).join('')}</div>`;
const compactUnitHeight = () => COMPACT.row.size + COMPACT.row.barGap + COMPACT.barHeight;
const compactStackHeight = () => TEAM_SLOT_SAMPLES.length * (compactUnitHeight() + COMPACT.stackGap) - COMPACT.stackGap;
// ---------- the layout (Jess 2026-12-04): roster top left, the DPS panel at a selectable place, bags bottom right;
// the whole bottom left is left to the toast stack ----------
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
      (position) =>
        `<label><input type="radio" name="dps-position" value="${position.id}"${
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
    itemsPocket = teamPocket(0, 0, items, pocketRamp('color.pocketItems'), BAG_ROW.bagColumns),
    berries = teamPocket(0, 0, TEAM_SLOT_BERRIES, berryRamp(), BAG_ROW.bagColumns),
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
    id: 'current',
    title: 'Current',
    note:
      'Recorded (Jess 2026-12-04 and 2026-12-05, decisions 2026-12-04-126-run-hud-corners-layout and ' +
      '2026-12-05-218-run-hud-slice-start): the compact roster stacked in the top left, the DPS panel at 75% at the ' +
      'position the player picks (Next to Roster by default; try the four above the screen), both bags stacked in ' +
      'the bottom right; the whole bottom left is left free for the toasts.',
    draw: () => `<section class="lib-story" data-draft="mockups/in-run-active">
      ${dpsPositionPicker()}
      ${cornersScreen('current')}
      <dl class="lib-facts">
        <dt>Roster</dt><dd>Six compact units (${COMPACT.row.size} px ${nameButton('portrait.round')}, the
          HP bar under it, ${nameButton('chip.status')} over the circle\u2019s foot, the key at its top left,
          the field ball, the open ball it was caught in, at the top right of the one out now) stacked with key 1
          on top, ${COMPACT.stackGap} px apart:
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
