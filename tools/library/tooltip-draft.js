// tools/library/tooltip-draft.js: the Tooltip page (Unified): the tooltip primitive, a panel.clean with a name line, its
// text and the pin and close icons (Jess 2026-11-20). Three states: hover, pinning (the hold-to-pin bar filling) and pinned
// (the close X). The pin and close behaviour is the nested tooltip idea (tools/library/idea-holding/tooltip-poe-style.html,
// decision 2026-11-16-one-universal-tooltip-layer) and is not built in the game; the board shows the pictures only. A plain
// script sharing the board's globals (clean-draft.js's panel.clean, the Unified colours), so it loads after them. A board
// copy: nothing here reads the game.
'use strict';
// ---------- places and colours ----------
const TOOLTIP = {
  padding: { top: 8, right: 12, bottom: 10, left: 12 }, // today's item tooltip (css/hud-overlay.css .hud-tip.is-item)
  textWidth: 300, // the effect line, today's
  lineGap: 6, // name to text, today's
  nameGap: 16, // the name to the icon, at least
  // every tooltip is the game talking, so Michroma at 20, whatever it is about (Jess 2026-11-20, decision
  // 2026-11-20-155-every-tooltip-is-michroma; move and stat tooltips were Silver in the 2026-11-18 scheme)
  // the name at 20, the white text at 12, lines 16 px apart (Jess 2026-11-20; 10 was tried first)
  font: { family: "'HudModule'", size: 20, textSize: 12, textLine: 16, token: 'font.michroma' },
  pinBar: { height: 2, sample: 0.6 }, // the hold-to-pin bar along the top inside the edge; pinning shows it 60% full
  iconPixel: 2, // the icons' art pixel: 12 x 12 art, 24 x 24 px
};
const TOOLTIP_COLOURS = {
  body: CLEAN_PANEL.body, // grey.panel, panel.clean's
  edge: unifiedTone(UNIFIED_YELLOW, 'base'), // the yellow frame (Jess 2026-11-20, keeping 2026-11-11's)
  name: unifiedTone(UNIFIED_YELLOW, 'base'), // the name in yellow
  text: greyTone('white'),
  outline: greyTone('ink'), // the icons' outline
  pinRest: greyTone('mid'), // the pin at hover: there, but quiet
  pinActive: unifiedTone(UNIFIED_YELLOW, 'base'), // the pin while pinning
  close: greyTone('white'), // the X once pinned
  needle: greyTone('mid'),
};
const TOOLTIP_SAMPLE = { name: 'Leftovers', text: 'Recover 1.5% of your max HP per second.' }; // js/data/items.js
const TOOLTIP_MOVE_SAMPLE = {
  name: 'Thunder Shock',
  text: 'Placeholder move text: what it does, then the Cards: line, cd 1.2 s to 0.92 s.',
};

// ---------- the icons: 12 x 12 character maps, the G.Icons style (js/ui/icons.js); k outline, w the icon's colour ----------
const TOOLTIP_ICONS = {
  // a pushpin, head up, needle down
  pin: [
    '...kkkkkk...',
    '...kwwwwk...',
    '....kwwk....',
    '....kwwk....',
    '....kwwk....',
    '...kwwwwk...',
    '..kwwwwwwk..',
    '.kkkkkkkkkk.',
    '....kssk....',
    '....kssk....',
    '.....kk.....',
    '............',
  ],
  // close: an X, 2 art px strokes in an outline
  close: [
    '.kk......kk.',
    'kwwk....kwwk',
    'kwwwk..kwwwk',
    '.kwwwkkwwwk.',
    '..kwwwwwwk..',
    '...kwwwwk...',
    '...kwwwwk...',
    '..kwwwwwwk..',
    '.kwwwkkwwwk.',
    'kwwwk..kwwwk',
    'kwwk....kwwk',
    '.kk......kk.',
  ],
};
/** One icon as an SVG string: the outline in ink, w in colour, s the needle's grey. */
function tooltipIconSvg(name, colour) {
  const rows = TOOLTIP_ICONS[name],
    px = TOOLTIP.iconPixel,
    fills = { k: TOOLTIP_COLOURS.outline, w: colour, s: TOOLTIP_COLOURS.needle },
    rects = [];
  rows.forEach((line, row) => {
    let start = 0;
    for (let x = 1; x <= line.length; x++) {
      if (x < line.length && line[x] === line[start]) continue;
      if (line[start] !== '.')
        rects.push(`<rect x="${start}" y="${row}" width="${x - start}" height="1" fill="${fills[line[start]]}" />`);
      start = x;
    }
  });
  return `<svg class="lib-tip-icon" width="${rows[0].length * px}" height="${rows.length * px}"
    viewBox="0 0 ${rows[0].length} ${rows.length}" shape-rendering="crispEdges">${rects.join('')}</svg>`;
}

// ---------- the states ----------
const TOOLTIP_STATES = [
  {
    id: 'hover',
    title: 'Hover: the pin is there but quiet (grey.mid)',
    icon: ['pin', TOOLTIP_COLOURS.pinRest],
  },
  {
    id: 'pinning',
    title: 'Pinning: held on the anchor, the bar fills along the top; full pins it',
    icon: ['pin', TOOLTIP_COLOURS.pinActive],
    bar: TOOLTIP.pinBar.sample,
  },
  {
    id: 'pinned',
    title: 'Pinned: it stays when the anchor goes; the X closes it',
    icon: ['close', TOOLTIP_COLOURS.close],
  },
];
/**
 * One tooltip: panel.clean with the yellow edge, the name and icon line, the text, the pin bar while pinning. The text
 * is one line or a list of lines, sized by its words up to the max width; a sample with no name or no text leaves that
 * part out, and a state with no icon draws none (the live Placement tab: pinning is #158, later).
 */
function tooltipHtml(state, sample = TOOLTIP_SAMPLE) {
  const { padding, textWidth, lineGap, nameGap, pinBar } = TOOLTIP,
    font = TOOLTIP.font,
    style = [
      ['--clean-body', TOOLTIP_COLOURS.body],
      ['--clean-edge', TOOLTIP_COLOURS.edge],
      ['--clean-edge-width', CLEAN_PANEL.edgeWidth + 'px'],
      ['--tip-font', font.family],
      ['--tip-size', font.size + 'px'],
      ['padding', `${padding.top}px ${padding.right}px ${padding.bottom}px ${padding.left}px`],
    ]
      .map(([name, value]) => `${name}:${value}`)
      .join(';'),
    bar =
      state.bar !== undefined
        ? `<div class="lib-tip-bar" style="top:${CLEAN_PANEL.edgeWidth}px;left:${CLEAN_PANEL.edgeWidth}px;height:${pinBar.height}px;
            width:calc((100% - ${2 * CLEAN_PANEL.edgeWidth}px) * ${state.bar});background:${TOOLTIP_COLOURS.pinActive}"></div>`
        : '',
    head =
      sample.name || state.icon
        ? `<div class="lib-tip-head" style="gap:${nameGap}px">
      <span class="lib-tip-name" style="color:${TOOLTIP_COLOURS.name}">${esc(sample.name || '')}${
        sample.nameIcon ? `<img class="lib-tip-name-icon" src="${ROOT + sample.nameIcon}" alt="">` : ''
      }</span>
      ${state.icon ? tooltipIconSvg(...state.icon) : ''}</div>`
        : '',
    lines = [].concat(sample.text || []),
    text = lines
      .map(
        (line, index) => `<div class="lib-tip-line" style="margin-top:${head || index ? lineGap : 0}px;
      max-width:${textWidth}px;color:${TOOLTIP_COLOURS.text};font-size:${font.textSize}px;line-height:${font.textLine}px"
      >${esc(line)}</div>`
      )
      .join('');
  return `<div class="lib-clean lib-tip" style="${style}">${bar}${head}${text}</div>`;
}
function tooltipSection() {
  const tiles = TOOLTIP_STATES.map(
    (state) => `<figure class="lib-state">
      <div class="lib-stage" data-state="tooltip:${state.id}" style="background:${CLEAN_STAGE}">${tooltipHtml(state)}</div>
      <figcaption>${nameButton('tooltip.' + state.id)}<br>${esc(state.title)}</figcaption></figure>`
  ).join('');
  const moveTile = `<figure class="lib-state">
      <div class="lib-stage" data-state="tooltip:hoverPokemon" style="background:${CLEAN_STAGE}">${tooltipHtml(
        TOOLTIP_STATES[0],
        TOOLTIP_MOVE_SAMPLE
      )}</div>
      <figcaption>${nameButton('tooltip.hover')}<br>On a move: still Michroma (placeholder text)</figcaption></figure>`;
  const icons = Object.keys(TOOLTIP_ICONS)
    .map(
      (name) => `<figure class="lib-state">
      <div class="lib-stage lib-tip-icons" data-state="tooltip.icon:${name}" style="background:${CLEAN_STAGE}">
        ${tooltipIconSvg(name, name === 'pin' ? TOOLTIP_COLOURS.pinActive : TOOLTIP_COLOURS.close)}
        <div style="transform:scale(3);transform-origin:0 0;width:72px;height:72px">${tooltipIconSvg(
          name,
          name === 'pin' ? TOOLTIP_COLOURS.pinActive : TOOLTIP_COLOURS.close
        )}</div></div>
      <figcaption>${nameButton('icon.' + name)}<br>12 x 12 art at ${TOOLTIP.iconPixel} px, and zoomed 3x</figcaption></figure>`
    )
    .join('');
  return `<section class="lib-story" data-draft="tooltip">
    <h3>${nameButton('tooltip')} ${draftTag('clean: a hover tooltip on panel.clean (a board copy)')}</h3>
    <div class="lib-states">${tiles}</div>
    <h4 class="lib-dim">One font for every tooltip: Michroma, here on a move (the longer text and numbers to check)</h4>
    <div class="lib-states">${moveTile}</div>
    <h4 class="lib-dim">The icons, new pixel icons in the G.Icons style</h4>
    <div class="lib-states">${icons}</div>
    <dl class="lib-facts">
      <dt>Pieces</dt><dd>${nameButton('panel.clean')}<span>with the edge passed in yellow</span></dd>
      ${cleanColour('Body', 'color.grey.panel', TOOLTIP_COLOURS.body)}
      ${cleanColour('Frame', 'color.yellow.base', TOOLTIP_COLOURS.edge)}
      ${cleanColour('Name', 'color.yellow.base', TOOLTIP_COLOURS.name)}
      <dd class="lib-dim">The yellow frame and name (Jess 2026-11-20, keeping 2026-11-11). Today the frame is #f3b200 at
        2 px with a 2 px ink ring outside, the name #ffd23f; here the frame is panel.clean's ${CLEAN_PANEL.edgeWidth} px edge
        and both are the Unified yellow</dd>
      ${cleanColour('Text', 'color.grey.white', TOOLTIP_COLOURS.text)}
      ${cleanColour('Pin at hover', 'color.grey.mid', TOOLTIP_COLOURS.pinRest)}
      ${cleanColour('Pin while pinning, the bar', 'color.yellow.base', TOOLTIP_COLOURS.pinActive)}
      ${cleanColour('Close X', 'color.grey.white', TOOLTIP_COLOURS.close)}
      <dt>Font</dt><dd>${nameButton(TOOLTIP.font.token)}<span>every tooltip: the name at ${TOOLTIP.font.size} px, the text at ${TOOLTIP.font.textSize} px (lines ${TOOLTIP.font.textLine} px apart)</span></dd>
      <dd class="lib-dim">A tooltip is always the game talking, whatever it is about (Jess 2026-11-20); move and stat tooltips
        were Silver in the 2026-11-18 scheme</dd>
      <dt>Places</dt><dd>Today's item tooltip: padding ${TOOLTIP.padding.top} px top, ${TOOLTIP.padding.left} px sides, the
        text ${TOOLTIP.textWidth} px wide, ${TOOLTIP.lineGap} px under the name; the icon at the name line's right end,
        ${TOOLTIP.nameGap} px clear of the name at least</dd>
      <dt>Pin bar</dt><dd>${TOOLTIP.pinBar.height} px along the top inside the edge, filling left to right while the anchor
        is held (the idea file's 1.2 s); shown ${TOOLTIP.pinBar.sample * 100}% full</dd>
      <dt>Icons</dt><dd>Open (Jess 2026-11-20: still working on them); these are placeholders. 12 x 12 character maps at
        ${TOOLTIP.iconPixel} px (24 px), the G.Icons style; not in js/ui/icons.js (game code, on approval with the pin feature)</dd>
      <dt>Decided</dt><dd>2026-11-20-155-tooltip-is-panel-clean-yellow-frame-three-states</dd>
      <dt>Layer</dt><dd>${nameButton('layer.tooltip')}<span>the one tooltip layer, on top of everything (2026-11-16)</span></dd>
      <dt>Not built</dt><dd>Pinning, closing, dragging and nested tooltips are the nested tooltip idea, not in the game; the
        board shows the pictures only</dd>
      <dt>Board copy</dt><dd>Every value lives in tools/library/tooltip-draft.js; changing one changes only the board</dd>
    </dl></section>`;
}
// ---------- Placement: the live tooltip, modelled on Base UI's (decision 2026-12-01-102-tooltips-modelled-on-base-ui) ----------
// The stage stands in for the game window: drag its bottom right corner to make it smaller. Every number and choice
// here is a board value Jess tunes with the inputs above the stage; nothing is saved (the board writes no localStorage).
// Base UI's names are in the comments so the game code can follow them.
const TOOLTIP_BEHAVIOUR = {
  side: 'top', // the side asked for (Base UI's side, default 'top')
  align: 'center', // along that side (Base UI's align, default 'center')
  sideAvoidance: 'flip', // no room on the asked side: 'flip' to the other side, 'shift' slide in, 'none'
  fallbackAxisSide: 'end', // neither asked side nor its opposite has room: try across, 'end' right or bottom first
  alignAvoidance: 'shift', // crossing an edge along the side: 'shift' slide in, 'flip' swap start and end, 'none'
  delayMs: 400, // the open delay, mouse and keys alike (Jess 2026-12-01; Base UI 600, the game's setting 1 s today)
  warmMs: 600, // the next tooltip opens at once if the last one closed this recently (Jess 2026-12-01; Base UI 400)
  closeDelayMs: 0, // Base UI's closeDelay
  gap: 8, // anchor to tooltip (Base UI's sideOffset; today's game gap)
  edgePadding: 5, // kept clear of the window edge (Base UI's collisionPadding)
  maxWidth: 300, // the text's widest, today's item text width; narrower when the window is
  arrow: true,
  arrowSize: 8, // the arrow's depth; twice that wide
  arrowPadding: 5, // the arrow stays this far inside the tooltip's corners (Base UI's arrowPadding)
  hoverable: true, // the pointer may move onto the tooltip without closing it (Base UI's default)
  openMs: 150, // grow and fade in from the arrow's point
  closeMs: 100,
  fromScale: 0.9,
};
const TOOLTIP_INPUTS = [
  { key: 'side', label: 'Side', choices: ['top', 'bottom', 'left', 'right'] },
  { key: 'align', label: 'Align', choices: ['center', 'start', 'end'] },
  { key: 'sideAvoidance', label: 'No room on that side', choices: ['flip', 'shift', 'none'] },
  { key: 'fallbackAxisSide', label: 'Then try across', choices: ['end', 'start', 'none'] },
  { key: 'alignAvoidance', label: 'Crossing an edge', choices: ['shift', 'flip', 'none'] },
  { key: 'delayMs', label: 'Open delay (ms)', step: 50 },
  { key: 'warmMs', label: 'Warm window (ms)', step: 50 },
  { key: 'closeDelayMs', label: 'Close delay (ms)', step: 50 },
  { key: 'gap', label: 'Gap to anchor (px)', step: 1 },
  { key: 'edgePadding', label: 'Edge padding (px)', step: 1 },
  { key: 'maxWidth', label: 'Max text width (px)', step: 10 },
  { key: 'arrowSize', label: 'Arrow size (px)', step: 1 },
  { key: 'openMs', label: 'Open animation (ms)', step: 10 },
  { key: 'closeMs', label: 'Close animation (ms)', step: 10 },
  { key: 'fromScale', label: 'Starts at scale', step: 0.05 },
  { key: 'arrow', label: 'Arrow', toggle: true },
  { key: 'hoverable', label: 'Pointer may rest on it', toggle: true },
];
// what the anchors carry: every kind of tooltip the game shows today, in one shape
const TOOLTIP_PLACEMENT_SAMPLES = [
  TOOLTIP_SAMPLE,
  {
    name: 'Thunder Shock',
    nameIcon: 'assets/icons/category/special.png', // the damage class badge, as the pause menu's move tooltip (#145)
    text: [
      'Electric. Power 40, cooldown 1.2 s.',
      'Fires a bolt at the nearest enemy; 10% chance to paralyse.',
      'Cards: Power +20%, cooldown 1.2 s to 0.92 s.',
    ],
  },
  { text: 'BST 525: 4.5 / 7 stars' },
  { name: 'Ready to evolve' },
];
// anchors as fractions of the stage, the outer columns and rows sitting against the edges
const TOOLTIP_ANCHOR_SPOTS = [0.025, 0.25, 0.5, 0.75, 0.975].flatMap((x) =>
  [0.04, 0.3, 0.5, 0.7, 0.96].map((y) => ({ x, y }))
);
const TOOLTIP_ANCHOR_SIZE = 40;
const TOOLTIP_OPPOSITE = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };
const TOOLTIP_ALIGN_FLIP = { start: 'end', end: 'start', center: 'center' };

/**
 * Where a tooltip goes, in stage pixels, the way Base UI's Positioner places it: on the asked side, flipped or slid
 * when that side has no room, then aligned along the side and slid or flipped when it would cross an edge. The
 * Toast page passes its own behaviour for anchored toasts (their side); the rest is the tooltip's.
 */
function placeTooltip(anchor, tipSize, stageSize, behaviour = TOOLTIP_BEHAVIOUR) {
  const padding = behaviour.edgePadding,
    across = (side) => (side === 'top' || side === 'bottom' ? 'x' : 'y'), // the axis the side runs along
    sizeOn = (axis) => (axis === 'x' ? 'width' : 'height'),
    // the coordinate on the side's own axis: above, below, left of or right of the anchor
    sideCoordinate = (side) =>
      ({
        top: anchor.y - behaviour.gap - tipSize.height,
        bottom: anchor.y + anchor.height + behaviour.gap,
        left: anchor.x - behaviour.gap - tipSize.width,
        right: anchor.x + anchor.width + behaviour.gap,
      })[side],
    fitsOn = (axis, value) => value >= padding && value + tipSize[sizeOn(axis)] <= stageSize[sizeOn(axis)] - padding,
    slideInside = (axis, value) =>
      Math.max(padding, Math.min(value, stageSize[sizeOn(axis)] - padding - tipSize[sizeOn(axis)])),
    alignCoordinate = (axis, align) => {
      const start = anchor[axis],
        length = anchor[sizeOn(axis)],
        tipLength = tipSize[sizeOn(axis)];
      return align === 'start'
        ? start
        : align === 'end'
          ? start + length - tipLength
          : start + (length - tipLength) / 2;
    };

  // the sides to try in order: the asked one, its opposite when flipping, then the two across (fallbackAxisSide)
  const asked = behaviour.side,
    acrossPair = across(asked) === 'x' ? ['left', 'right'] : ['top', 'bottom'],
    tries = [asked].concat(
      behaviour.sideAvoidance === 'flip' ? [TOOLTIP_OPPOSITE[asked]] : [],
      behaviour.sideAvoidance === 'flip' && behaviour.fallbackAxisSide === 'start' ? acrossPair : [],
      behaviour.sideAvoidance === 'flip' && behaviour.fallbackAxisSide === 'end' ? acrossPair.slice().reverse() : []
    ),
    sideAxisOf = (side) => (across(side) === 'x' ? 'y' : 'x'),
    side = tries.find((each) => fitsOn(sideAxisOf(each), sideCoordinate(each))) || asked,
    sideAxis = sideAxisOf(side);
  const wantedOnSide = sideCoordinate(side),
    // 'shift' slides in on the side's axis; so does a tooltip no side has room for (it may then cover its anchor),
    // the same last step Base UI's shift takes, so nothing is left off screen
    slideOnSide = behaviour.sideAvoidance === 'shift' || !fitsOn(sideAxis, wantedOnSide),
    onSide = slideOnSide && behaviour.sideAvoidance !== 'none' ? slideInside(sideAxis, wantedOnSide) : wantedOnSide;

  const alongAxis = across(side);
  let align = behaviour.align;
  if (behaviour.alignAvoidance === 'flip' && !fitsOn(alongAxis, alignCoordinate(alongAxis, align)))
    align = TOOLTIP_ALIGN_FLIP[align];
  const wantedAlong = alignCoordinate(alongAxis, align),
    along = behaviour.alignAvoidance === 'shift' ? slideInside(alongAxis, wantedAlong) : wantedAlong;

  const position = alongAxis === 'x' ? { left: along, top: onSide } : { left: onSide, top: along },
    anchorMiddle = anchor[alongAxis] + anchor[sizeOn(alongAxis)] / 2,
    arrowEdge = behaviour.arrowPadding + behaviour.arrowSize,
    arrowAt = Math.max(arrowEdge, Math.min(anchorMiddle - along, tipSize[sizeOn(alongAxis)] - arrowEdge));
  return {
    ...position,
    side,
    arrowAt, // along the tooltip's edge that faces the anchor
    // the arrow points at the anchor only while the tooltip sits clear of it (Base UI hides it otherwise)
    arrowShown: onSide === wantedOnSide,
    flipped: side !== behaviour.side,
    slidAlong: along - wantedAlong,
    slidOnSide: onSide - wantedOnSide,
    offScreen: !fitsOn('x', position.left) || !fitsOn('y', position.top),
  };
}

function tooltipArrowSvg() {
  const size = TOOLTIP_BEHAVIOUR.arrowSize,
    points = `0,${size} ${size},0 ${2 * size},${size}`;
  return `<svg class="lib-tip-arrow" width="${2 * size}" height="${size}" viewBox="0 0 ${2 * size} ${size}"
    shape-rendering="crispEdges"><polygon points="${points}" fill="${TOOLTIP_COLOURS.body}" />
    <polyline points="${points}" fill="none" stroke="${TOOLTIP_COLOURS.edge}"
      stroke-width="${CLEAN_PANEL.edgeWidth * 2}" /></svg>`;
}
// the arrow drawn pointing up, turned to face the anchor from each side of the tooltip
const TOOLTIP_ARROW_TURN = { bottom: 0, left: 90, top: 180, right: 270 };

function startTooltipDemos() {
  document.querySelectorAll('[data-tip-demo]:not([data-ready])').forEach(startTooltipDemo);
}
function startTooltipDemo(demo) {
  demo.dataset.ready = '';
  const stage = demo.querySelector('[data-tip-stage]'),
    readout = demo.querySelector('[data-tip-readout]'),
    tip = document.createElement('div');
  tip.className = 'lib-tip-live';
  tip.hidden = true;
  stage.appendChild(tip);
  let openAnchor = null,
    openTimer = 0,
    closeTimer = 0,
    hideTimer = 0,
    lastClosedAt = -Infinity;

  function describe(at) {
    const notes = [`opens ${at.side}`];
    if (at.flipped) notes.push(`flipped from ${TOOLTIP_BEHAVIOUR.side}`);
    if (Math.round(at.slidAlong)) notes.push(`slid ${Math.round(Math.abs(at.slidAlong))} px along the side`);
    if (Math.round(at.slidOnSide)) notes.push(`slid ${Math.round(Math.abs(at.slidOnSide))} px toward the anchor`);
    if (at.offScreen) notes.push('OFF SCREEN');
    return openAnchor.dataset.spot + ': ' + notes.join(', ');
  }
  function place() {
    if (!openAnchor) return;
    const behaviour = TOOLTIP_BEHAVIOUR,
      stageBox = stage.getBoundingClientRect(),
      box = openAnchor.getBoundingClientRect(),
      roomForText = stage.clientWidth - 2 * behaviour.edgePadding - TOOLTIP.padding.left - TOOLTIP.padding.right;
    tip.querySelectorAll('.lib-tip-line').forEach((line) => {
      line.style.maxWidth = Math.min(behaviour.maxWidth, roomForText) + 'px';
    });
    const at = placeTooltip(
      { x: box.left - stageBox.left, y: box.top - stageBox.top, width: box.width, height: box.height },
      { width: tip.offsetWidth, height: tip.offsetHeight },
      { width: stage.clientWidth, height: stage.clientHeight }
    );
    tip.dataset.side = at.side;
    tip.style.left = at.left + 'px';
    tip.style.top = at.top + 'px';
    tip.style.setProperty('--tip-gap', behaviour.gap + 'px');
    const vertical = at.side === 'top' || at.side === 'bottom',
      faceEdge = { top: '100%', bottom: '0', left: '100%', right: '0' }[at.side];
    tip.style.transformOrigin = vertical ? `${at.arrowAt}px ${faceEdge}` : `${faceEdge} ${at.arrowAt}px`;
    const arrow = tip.querySelector('.lib-tip-arrow'),
      size = behaviour.arrowSize,
      edge = CLEAN_PANEL.edgeWidth;
    // the arrow sits outside the tooltip's anchor-facing edge, overlapping the frame by its width
    const arrowBox = vertical
      ? { left: at.arrowAt - size, top: at.side === 'bottom' ? edge - size : tip.offsetHeight - edge }
      : {
          left: at.side === 'right' ? edge - 1.5 * size : tip.offsetWidth - edge - size / 2,
          top: at.arrowAt - size / 2,
        };
    arrow.style.left = arrowBox.left + 'px';
    arrow.style.top = arrowBox.top + 'px';
    arrow.style.transform = `rotate(${TOOLTIP_ARROW_TURN[at.side]}deg)`;
    arrow.style.display = behaviour.arrow && at.arrowShown ? '' : 'none';
    readout.textContent = describe(at);
  }
  function open(anchor, instant) {
    clearTimeout(hideTimer);
    openAnchor = anchor;
    const behaviour = TOOLTIP_BEHAVIOUR;
    tip.innerHTML = tooltipHtml({ id: 'live' }, TOOLTIP_PLACEMENT_SAMPLES[+anchor.dataset.sample]) + tooltipArrowSvg();
    tip.hidden = false;
    tip.style.setProperty('--tip-open-ms', behaviour.openMs + 'ms');
    tip.style.setProperty('--tip-close-ms', behaviour.closeMs + 'ms');
    tip.style.setProperty('--tip-from-scale', behaviour.fromScale);
    tip.style.pointerEvents = behaviour.hoverable ? 'auto' : 'none';
    place();
    tip.classList.remove('is-opening', 'is-closing');
    void tip.offsetWidth; // restart the open animation
    tip.classList.toggle('is-opening', !instant);
  }
  function close() {
    clearTimeout(openTimer);
    if (!openAnchor) return;
    openAnchor = null;
    lastClosedAt = performance.now();
    tip.classList.remove('is-opening');
    tip.classList.add('is-closing');
    hideTimer = setTimeout(() => {
      tip.hidden = true;
    }, TOOLTIP_BEHAVIOUR.closeMs);
    readout.textContent = '';
  }
  function enter(anchor) {
    clearTimeout(closeTimer);
    clearTimeout(openTimer);
    if (openAnchor === anchor) return;
    const warm = openAnchor || performance.now() - lastClosedAt < TOOLTIP_BEHAVIOUR.warmMs;
    if (warm) open(anchor, true);
    else openTimer = setTimeout(() => open(anchor, false), TOOLTIP_BEHAVIOUR.delayMs);
  }
  function leave(goingTo) {
    clearTimeout(openTimer);
    if (goingTo && TOOLTIP_BEHAVIOUR.hoverable && tip.contains(goingTo)) return;
    if (goingTo && goingTo.closest && goingTo.closest('[data-tip-anchor]')) return; // the next anchor's enter decides
    closeTimer = setTimeout(close, TOOLTIP_BEHAVIOUR.closeDelayMs);
  }

  stage.querySelectorAll('[data-tip-anchor]').forEach((anchor) => {
    anchor.addEventListener('pointerenter', () => enter(anchor));
    anchor.addEventListener('pointerleave', (event) => leave(event.relatedTarget));
    anchor.addEventListener('focus', () => enter(anchor));
    anchor.addEventListener('blur', () => leave(null));
  });
  tip.addEventListener('pointerenter', () => clearTimeout(closeTimer));
  tip.addEventListener('pointerleave', (event) => {
    if (event.relatedTarget !== openAnchor) leave(event.relatedTarget);
  });
  stage.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') close();
  });
  new ResizeObserver(place).observe(stage);

  demo.querySelectorAll('[data-tip-input]').forEach((input) => {
    input.addEventListener('input', () => {
      const key = input.dataset.tipInput;
      TOOLTIP_BEHAVIOUR[key] =
        input.type === 'checkbox' ? input.checked : input.tagName === 'SELECT' ? input.value : +input.value;
      if (openAnchor) open(openAnchor, true);
    });
  });
}

function tooltipInputHtml({ key, label, step, toggle, choices }) {
  const value = TOOLTIP_BEHAVIOUR[key];
  if (toggle)
    return `<label class="lib-tip-input"><input type="checkbox" data-tip-input="${key}" ${value ? 'checked' : ''}>
      ${esc(label)}</label>`;
  if (choices)
    return `<label class="lib-tip-input">${esc(label)} <select data-tip-input="${key}">${choices
      .map((choice) => `<option ${choice === value ? 'selected' : ''}>${choice}</option>`)
      .join('')}</select></label>`;
  return `<label class="lib-tip-input">${esc(label)}
    <input type="number" step="${step}" min="0" value="${value}" data-tip-input="${key}"></label>`;
}
function tooltipPlacementSection() {
  const anchors = TOOLTIP_ANCHOR_SPOTS.map(
    ({ x, y }, index) => `<button type="button" class="lib-tip-anchor" data-tip-anchor
      data-sample="${index % TOOLTIP_PLACEMENT_SAMPLES.length}"
      data-spot="${Math.round(x * 100)}% across, ${Math.round(y * 100)}% down"
      style="left:calc(${x * 100}% - ${x * TOOLTIP_ANCHOR_SIZE}px);top:calc(${y * 100}% - ${y * TOOLTIP_ANCHOR_SIZE}px);
      width:${TOOLTIP_ANCHOR_SIZE}px;height:${TOOLTIP_ANCHOR_SIZE}px;background:${greyTone('slate')}"></button>`
  ).join('');
  queueMicrotask(startTooltipDemos);
  return `<section class="lib-story lib-tip-demo" data-tip-demo>
    <div class="lib-tip-inputs">${TOOLTIP_INPUTS.map(tooltipInputHtml).join('')}</div>
    <p class="lib-dim lib-mono lib-tip-readout" data-tip-readout></p>
    <div class="lib-tip-stage" data-tip-stage style="background:${CLEAN_STAGE}">${anchors}</div>
    <dl class="lib-facts">
      <dt>Place</dt><dd>Base UI's Positioner: the asked side and alignment; with no room on that side it flips to the
        other one (or slides, or does nothing); crossing an edge along the side it slides inside, kept the edge padding
        clear (or flips start and end, or does nothing). The readout says what happened, and OFF SCREEN if it still is</dd>
      <dt>Delay</dt><dd>One delay for the mouse and keys (Tab moves focus here, standing in for the selection cursor).
        Within the warm window after one closes, or while one is open, the next opens at once with no animation</dd>
      <dt>Closing</dt><dd>Leaving the anchor, Escape, or leaving the tooltip itself when the pointer may rest on it</dd>
      <dt>Arrow</dt><dd>Points at the anchor, kept the arrow padding inside the corners; hidden when the tooltip had to
        slide onto its anchor (Base UI does the same)</dd>
      <dt>Shape</dt><dd>One shape for every kind (an item, full move details, a plain line, a name alone), as wide as
        its words up to the max text width or the window</dd>
      <dt>Window</dt><dd>Drag the stage's bottom right corner to try a small window</dd>
      <dt>Decided</dt><dd>2026-12-01-102-tooltips-modelled-on-base-ui</dd>
    </dl></section>`;
}
const TOOLTIP_TABS = [
  {
    id: 'unified',
    title: 'Unified',
    note: 'The tooltip going forward: panel.clean with the yellow frame, three states (hover, pinning, pinned) and two new icons.',
    draw: tooltipSection,
  },
  {
    id: 'placement',
    title: 'Placement',
    note: "The live tooltip: hover or Tab onto the squares. It places and behaves like Base UI's; tune it above the stage.",
    draw: tooltipPlacementSection,
  },
];
const tooltipPage = (tab) => tabbedPage('Tooltip', TOOLTIP_TABS, tab);
