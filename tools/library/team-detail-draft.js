// tools/library/team-detail-draft.js: the composite main.team.detail, the Team menu's Pokemon detail panel, with each
// box inside it a prop (decision 2026-12-06-233-pause-menu-mockup-rulings), so a screen shows only the boxes it needs.
// Two prop sets: the Team menu's (today's game panel, js/ui/menu-team-detail.js and css/team-menu.css) and the pause
// menu's (Jess's mockup assets/excalidraw/new-pause-menu.excalidraw). A plain script sharing the board's globals; it
// loads after every draft it uses (clean, glitch, chips, hud-exp, hud-area, inputs). A board copy: nothing here reads
// the game.
'use strict';
// ---------- places: px in the panel (today's game numbers, menu-team-detail.js and css/team-menu.css) ----------
const TEAM_DETAIL = {
  panel: { width: 549, height: 975 }, // the Team menu's panel at 1080p
  bars: { band: 48, deep: 68, step: 20, topEnd: 103, border: 4 },
  // the bottom bar's raised deep end: the Team menu's holds Moves and Evolve, the pause menu's the Q and E arrows
  bottomEnd: { team: 268, pause: 136 },
  inset: 16, // the boxes' left and right
  name: { left: 18, top: 8, size: 30 },
  marks: { size: 20, top: 6, right: 8, gap: 6 },
  hearts: { digits: 8, size: 12, gap: 1, right: 4, top: 51 },
  level: { left: 18, top: 58, size: 16 },
  runLevel: { right: 14, labelTop: 8, labelSize: 16, valueTop: 26, valueSize: 24 }, // pause: in the top deep end
  levelUp: { left: 104, top: 56, width: 104, height: 26, size: 11 },
  expBar: { height: 4 },
  hpBar: { left: 18, top: 56, scale: 0.6, textGap: 4 }, // run.hud.playerActive.bar without EXP, at 60% (a draft size)
  types: { top: 61, gap: 4 }, // right edge under the top bar's corner, where the band meets the step (Jess 2026-12-06)
  stats: { top: 102, rowHeight: 46, foot: 58 },
  infos: { top: 446, rowHeight: 36, gap: 8, startMoveHeight: 190 },
  boxes: { top: 446, bottomGap: 12, gap: 8, cardsWidth: 200, pad: 14, titleSize: 13, rowSize: 13, rowGap: 10 },
  buttons: { left: 8, width: 120, height: 44, gap: 12, size: 15 },
  fatigue: { gapLeft: 12, right: 8, height: 4, border: 1, tickWidth: 2, tickHeight: 10, exhaustedFrom: 0.8 },
  arrows: { left: 20, size: 40, gap: 24, keySize: 10, pressMs: GLITCH_PRESS_MS + GLITCH_RELEASE_MS }, // the key: Silver at 10, half the roster's 20
  hex: { radius: 100, labelGap: 22 },
};
const TEAM_DETAIL_COLOURS = {
  text: greyTone('white'),
  label: unifiedTone(UNIFIED_TEAL, 'base'), // the info rows' labels, the moves' short line
  title: unifiedTone(UNIFIED_YELLOW, 'base'), // the starting move's name, the menus' title yellow
  runLevelLabel: valueOf(['base', 'color.type.electric.base']), // "Lv." on the pause panel (Jess's note)
  rowEven: greyTone('raised'),
  track: greyTone('slate'),
  exp: unifiedTone(UNIFIED_BLUE, 'base'),
  ink: greyTone('ink'),
  fatigueFill: greyTone('mid'), // today's statusSleep fill, a grey
};
const TEAM_DETAIL_FONTS = { silver: "'Silver 10px'", michroma: "'HudModule'" };
const TEAM_DETAIL_ICONS = `${ROOT}assets/icons/toggle/`;

// ---------- the sample: an owned Charizard (Mild: Sp. Atk raised, Defense lowered) ----------
const TEAM_DETAIL_SAMPLE = {
  dex: 6,
  name: 'Charizard',
  gender: '♀',
  types: ['fire', 'flying'],
  candyLevel: 30,
  expFraction: 0.45,
  runLevel: 24,
  hp: 61,
  maxHp: 88,
  friendship: 120,
  fatigue: 0.3,
  footer: ['No. 006', 'Kanto', 'Epic', 'BST 534'],
  stats: [
    { key: 'hp', label: 'HP', short: 'HP', base: 78, iv: 20, ev: 0 },
    { key: 'attack', label: 'Attack', short: 'Atk', base: 84, iv: 25, ev: 0 },
    { key: 'defense', label: 'Defense', short: 'Def', base: 78, iv: 2, ev: 0, nature: 'down' },
    { key: 'specialAttack', label: 'Sp. Atk', short: 'SpA', base: 109, iv: 7, ev: 0, nature: 'up' },
    { key: 'specialDefense', label: 'Sp. Def', short: 'SpD', base: 85, iv: 6, ev: 0 },
    { key: 'speed', label: 'Speed', short: 'Spe', base: 100, iv: 8, ev: 0 },
  ],
  infos: [
    ['Nature', 'Mild'],
    ['Ability', 'Blaze'],
  ],
  size: [
    ['Height', '1.79 m'],
    ['Weight', '92.1 kg'],
  ],
  startMove: {
    name: 'Ember',
    prose: 'The target is attacked with small flames. This may also leave the target with a burn.',
    short: 'Shot: damage, 10% burn.',
  },
  cardsTaken: ['Ember: +1 projectile', 'Ember: damage +10%', 'Wing Attack: cooldown -10%', 'Max HP +5%', 'Ember: burn +5%'],
  moves: [
    // the teal line is today's pause summary (js/ui/sheet.js summaryOf): "Hits for about N", or a support move's effects
    { name: 'Ember', type: 'fire', short: 'Hits for about 18.4' },
    { name: 'Wing Attack', type: 'flying', short: 'Hits for about 22.0' },
    { name: 'Dragon Breath', type: 'dragon', short: 'Hits for about 15.6' },
    { name: 'Swords Dance', type: 'normal', short: 'Attack up' },
  ],
};

// ---------- the prop sets: which boxes each screen shows ----------
// name, types and stats are on every panel; each other box is a prop
const TEAM_DETAIL_PROPS = {
  team: {
    id: 'team',
    title: 'Team menu (today’s panel)',
    rename: true,
    marks: true,
    hearts: true,
    level: 'candy',
    levelUp: true,
    infos: true,
    startMove: true,
    tabs: true,
    fatigue: true,
    bottomEnd: 'team',
  },
  pause: {
    id: 'pause',
    title: 'Pause menu (Jess’s mockup)',
    level: 'run',
    hpBar: true,
    cardsTaken: true,
    moves: true,
    switchArrows: true,
    bottomEnd: 'pause',
  },
};

// ---------- small builders ----------
const tdAt = (style) => `position:absolute;${style}`;
const tdText = (text, style, font = TEAM_DETAIL_FONTS.michroma) =>
  `<div style="${tdAt(style)};font-family:${font};color:${TEAM_DETAIL_COLOURS.text};white-space:nowrap">${text}</div>`;
const tdIcon = (file, size, style) =>
  `<img src="${TEAM_DETAIL_ICONS}${file}" alt="" style="${tdAt(style)};width:${size}px;height:${size}px">`;
const tdCleanBox = (style, inner = '') => `<div class="lib-clean" style="${tdAt(style)};--clean-body:${CLEAN_PANEL.body};
  --clean-edge:${CLEAN_PANEL.edge};--clean-edge-width:${CLEAN_PANEL.edgeWidth}px"
  ><div style="position:relative;height:100%">${inner}</div></div>`;
// the clean panel paints its body in ::before, so the content sits in its own positioned layer above it
const tdButton = (label, { width, height, size }, style) => `<button type="button" class="lib-glitch-button" tabindex="-1"
  data-label="${esc(label)}" style="${glitchColours(GLITCH_INTENTS[0], false, false)};${tdAt(style)};width:${width}px;
  height:${height}px;font-size:${size}px;padding:0;white-space:nowrap">${esc(label)}</button>`;
const tdStatTone = (stat, part) => G.Tokens.color('color.stat.' + stat + '.' + part);

// ---------- the background: the two type bars (the game's PanelBars) ----------
function tdContact(bottomEnd) {
  const { width, height } = TEAM_DETAIL.panel,
    { band, deep, step, topEnd } = TEAM_DETAIL.bars;
  return {
    top: [[width, deep], [width - topEnd, deep], [width - topEnd - step, band], [0, band]],
    bottom: [[0, height - deep], [bottomEnd, height - deep], [bottomEnd + step, height - band], [width, height - band]],
  };
}
function tdBar(id, contact, outerY, ramp) {
  const start = contact[0],
    end = contact[contact.length - 1],
    shape = pointList([...contact, [end[0], outerY], [start[0], outerY]]);
  return `<clipPath id="${id}"><polygon points="${shape}" /></clipPath>
    <polygon points="${shape}" fill="${ramp.base}" />
    <polyline points="${pointList(contact)}" fill="none" stroke="${ramp.dark}"
      stroke-width="${TEAM_DETAIL.bars.border * 2}" clip-path="url(#${id})" />`;
}
function tdBackground(props, [firstType, secondType = firstType]) {
  const { width, height } = TEAM_DETAIL.panel,
    contact = tdContact(TEAM_DETAIL.bottomEnd[props.bottomEnd]),
    edge = CLEAN_PANEL.edgeWidth;
  return `<svg width="${width}" height="${height}" style="${tdAt('left:0;top:0')}" shape-rendering="crispEdges">
    <rect width="${width}" height="${height}" fill="${CLEAN_PANEL.body}" />
    ${tdBar('td-top-' + props.id, contact.top, 0, typeRamp(firstType))}
    ${tdBar('td-bottom-' + props.id, contact.bottom, height, typeRamp(secondType))}
    <rect x="${edge / 2}" y="${edge / 2}" width="${width - edge}" height="${height - edge}" fill="none"
      stroke="${CLEAN_PANEL.edge}" stroke-width="${edge}" /></svg>`;
}

// ---------- the top bar: name, marks, hearts, level ----------
function tdName(props, sample) {
  const { left, top, size } = TEAM_DETAIL.name,
    pencil = props.rename ? `<span style="font-size:16px;margin-left:14px;vertical-align:middle">✎</span>` : '';
  return tdText(
    `${esc(sample.name)} ${sample.gender}${pencil}`,
    `left:${left}px;top:${top}px;font-size:${size}px;line-height:${size}px`,
    TEAM_DETAIL_FONTS.silver
  );
}
function tdMarks() {
  const { size, top, right, gap } = TEAM_DETAIL.marks;
  return (
    tdIcon('unlocked.png', size, `right:${right}px;top:${top}px`) +
    tdIcon('favorited-not.png', size, `right:${right + size + gap}px;top:${top}px`)
  );
}
function tdHearts(friendship) {
  const { digits, size, gap, right, top } = TEAM_DETAIL.hearts,
    hearts = [...friendship.toString(2).padStart(digits, '0')]
      .map((digit) => `<img src="${TEAM_DETAIL_ICONS}heart-${digit === '1' ? 'full' : 'empty'}.png" alt=""
        style="width:${size}px;height:${size}px">`)
      .join('');
  return `<div style="${tdAt(`right:${right}px;top:${top}px`)};display:flex;gap:${gap}px">${hearts}</div>`;
}
/** The Team menu's level: "Lv. N" and the EXP bar along the band's foot (out-of-run candy level). */
function tdCandyLevel(sample) {
  const { band, topEnd, step } = TEAM_DETAIL.bars,
    { left, top, size } = TEAM_DETAIL.level,
    width = TEAM_DETAIL.panel.width - topEnd - step,
    bar = TEAM_DETAIL.expBar.height;
  return `<div style="${tdAt(`left:0;top:${band}px;width:${width}px;height:${bar}px`)};background:${TEAM_DETAIL_COLOURS.track}">
      <div style="width:${Math.round(sample.expFraction * width)}px;height:100%;background:${TEAM_DETAIL_COLOURS.exp}"></div></div>
    ${tdText(`Lv. ${sample.candyLevel}`, `left:${left}px;top:${top}px;font-size:${size}px;line-height:22px`)}`;
}
/** The pause menu's level: "Lv." in electric yellow over the in-run level, in the top bar's deep end (font.silver). */
function tdRunLevel(sample) {
  const { right, labelTop, labelSize, valueTop, valueSize } = TEAM_DETAIL.runLevel;
  return `<div style="${tdAt(`right:${right}px;top:${labelTop}px`)};font-family:${TEAM_DETAIL_FONTS.silver};
      font-size:${labelSize}px;line-height:${labelSize}px;color:${TEAM_DETAIL_COLOURS.runLevelLabel}">Lv.</div>
    ${tdText(String(sample.runLevel), `right:${right}px;top:${valueTop}px;font-size:${valueSize}px;line-height:${valueSize}px`,
      TEAM_DETAIL_FONTS.silver)}`;
}
// run.hud.playerActive.bar without the EXP strip: the art's HP rows only, closed with an ink row under them
const TD_HP_ROWS = (() => {
  const lastHpRow = EXP_BAR.stripRow - 2,
    rows = EXP_ROWS.slice(0, lastHpRow + 1);
  return [...rows, rows[lastHpRow].replace(/[^.]/g, 'o')];
})();
/** The HP bar at 60%, its numbers right-aligned under the bar (beside it they would run into the type chips). */
function tdHpBar(sample) {
  const { left, top, scale, textGap } = TEAM_DETAIL.hpBar,
    barWidth = EXP_BAR.artWidth * EXP_PX,
    barHeight = TD_HP_ROWS.length * EXP_PX;
  return `<div style="${tdAt(`left:${left}px;top:${top}px`)};transform:scale(${scale});transform-origin:0 0">
    <div class="lib-hb" style="--hb-outline:${BAR_COLOURS.outline};--hb-font:'${HEALTH_FONT.family}';width:${barWidth}px;
      height:${barHeight + textGap + HP_LINE}px"><div class="lib-hb-bar" style="top:0;bottom:auto">${expShapeSvg(TD_HP_ROWS)}
        <div class="lib-bar-track" style="${expHpFillStyle(sample.hp / sample.maxHp)}"></div></div>
      <span class="lib-hb-text" style="left:auto;right:0;bottom:auto;top:${barHeight + textGap}px"
        >${hpLine(sample.hp, sample.maxHp)}</span></div></div>`;
}
function tdTypes(types) {
  const { top, gap } = TEAM_DETAIL.types,
    { topEnd, step } = TEAM_DETAIL.bars,
    right = topEnd + step; // the corner's distance from the panel's right edge
  return `<div style="${tdAt(`right:${right}px;top:${top}px`)};display:flex;gap:${gap}px">${types
    .map((type) => chipHtml(typeChip(type)))
    .join('')}</div>`;
}

// ---------- the stats box: six rows (or the hex) and the foot line ----------
function tdStatRow(stat, index) {
  const arrow = stat.nature ? (stat.nature === 'up' ? '▲' : '▼') : '',
    arrowColour = stat.nature === 'up' ? unifiedTone(UNIFIED_RED, 'light') : unifiedTone(UNIFIED_BLUE, 'light'),
    bar = (value, most, colour) => `<div style="height:2px;background:${TEAM_DETAIL_COLOURS.track}">
      <div style="height:100%;width:${((100 * value) / most).toFixed(1)}%;background:${colour}"></div></div>`;
  return `<div style="display:flex;align-items:center;height:${TEAM_DETAIL.stats.rowHeight}px;padding:0 14px;
    font-size:15px;background:${index % 2 ? TEAM_DETAIL_COLOURS.rowEven : 'transparent'}">
    <span style="width:92px;color:${tdStatTone(stat.key, 'base')}">${esc(stat.label)}</span>
    <span style="width:22px;font-size:11px;color:${arrowColour}">${arrow}</span>
    <span style="width:58px;text-align:right">${stat.base}</span>
    <span style="flex:1;display:flex;flex-direction:column;gap:6px;margin:0 12px 0 16px">
      ${bar(stat.iv, 31, tdStatTone(stat.key, 'light'))}${bar(stat.ev, 252, tdStatTone(stat.key, 'dark'))}</span>
    <span style="width:74px;text-align:right">${stat.iv}/${stat.ev}</span></div>`;
}
/** The hex view: the six base stats on a hexagon in the first type's base (a board sketch of G.StatChart). */
function tdStatHex(sample, width, height) {
  const { radius, labelGap } = TEAM_DETAIL.hex,
    centreX = width / 2,
    centreY = height / 2,
    // the game's order around the hex, clockwise from the top: HP, Atk, Def, Spe, SpD, SpA
    order = [0, 1, 2, 5, 4, 3],
    corner = (slot, reach) => {
      const angle = (Math.PI / 3) * slot - Math.PI / 2;
      return [centreX + Math.cos(angle) * reach, centreY + Math.sin(angle) * reach];
    },
    ring = (reach) => pointList(order.map((_, slot) => corner(slot, reach).map(Math.round))),
    shape = pointList(order.map((stat, slot) => corner(slot, (radius * sample.stats[stat].base) / 255).map(Math.round))),
    ramp = typeRamp(sample.types[0]),
    labels = order
      .map((stat, slot) => {
        const [x, y] = corner(slot, radius + labelGap);
        return `<text x="${Math.round(x)}" y="${Math.round(y)}" text-anchor="middle" dominant-baseline="middle"
          fill="${tdStatTone(sample.stats[stat].key, 'base')}" font-size="13">${sample.stats[stat].short} ${sample.stats[stat].base}</text>`;
      })
      .join('');
  return `<svg width="${width}" height="${height}" style="display:block;font-family:${TEAM_DETAIL_FONTS.michroma}">
    ${[1, 2 / 3, 1 / 3].map((part) => `<polygon points="${ring(radius * part)}" fill="none" stroke="${TEAM_DETAIL_COLOURS.track}" />`).join('')}
    <polygon points="${shape}" fill="${ramp.base}" fill-opacity="0.5" stroke="${ramp.base}" stroke-width="2" />${labels}</svg>`;
}
function tdStats(sample, view) {
  const { top, rowHeight, foot } = TEAM_DETAIL.stats,
    { inset } = TEAM_DETAIL,
    width = TEAM_DETAIL.panel.width - 2 * inset,
    rowsHeight = rowHeight * sample.stats.length,
    body = view === 'hex' ? tdStatHex(sample, width, rowsHeight) : sample.stats.map(tdStatRow).join(''),
    footer = sample.footer.map((part) => `<span style="color:${TEAM_DETAIL_COLOURS.label}">${esc(part)}</span>`).join('');
  return tdCleanBox(
    `left:${inset}px;right:${inset}px;top:${top}px;height:${rowsHeight + foot}px`,
    `<div style="height:${rowsHeight}px;overflow:hidden;color:${TEAM_DETAIL_COLOURS.text}">${body}</div>
    <div style="${tdAt('left:14px;right:14px;bottom:0')};height:${foot}px;display:flex;align-items:center;
      justify-content:space-between;font-size:13px">${footer}<span style="color:${TEAM_DETAIL_COLOURS.text};font-size:18px"
      >${view === 'hex' ? '◉' : '○'} Hex</span></div>`
  );
}

// ---------- the Team menu's boxes under the stats ----------
const tdInfoRow = ([label, value], style = '') =>
  tdCleanBox(
    `position:relative;height:${TEAM_DETAIL.infos.rowHeight}px;${style}`,
    `<div style="display:flex;justify-content:space-between;align-items:center;height:100%;padding:0 12px;font-size:15px">
      <span style="color:${TEAM_DETAIL_COLOURS.label}">${esc(label)}</span><span>${esc(value)}</span></div>`
  );
function tdInfos(sample, props) {
  const { top, gap, startMoveHeight } = TEAM_DETAIL.infos,
    { inset } = TEAM_DETAIL,
    move = sample.startMove,
    startMove = props.startMove
      ? tdCleanBox(
          `position:relative;height:${startMoveHeight}px`,
          `<div style="padding:12px;font-size:15px;line-height:20px">
            <div style="color:${TEAM_DETAIL_COLOURS.title};margin-bottom:6px">${esc(move.name)}</div>
            <div>${esc(move.prose)}</div><div style="color:${TEAM_DETAIL_COLOURS.label}">${esc(move.short)}</div></div>`
        )
      : '';
  return `<div style="${tdAt(`left:${inset}px;right:${inset}px;top:${top}px`)};display:flex;flex-direction:column;
    gap:${gap}px;color:${TEAM_DETAIL_COLOURS.text}">
    ${sample.infos.map((row) => tdInfoRow(row)).join('')}
    <div style="display:flex;gap:${gap}px">${sample.size.map((row) => tdInfoRow(row, 'flex:1')).join('')}</div>
    ${startMove}</div>`;
}
function tdTabs() {
  const { left, width, gap } = TEAM_DETAIL.buttons,
    bottom = (TEAM_DETAIL.bars.deep - TEAM_DETAIL.buttons.height) / 2;
  return (
    tdButton('Moves', TEAM_DETAIL.buttons, `left:${left}px;bottom:${bottom}px`) +
    tdButton('Evolve', TEAM_DETAIL.buttons, `left:${left + width + gap}px;bottom:${bottom}px`)
  );
}
function tdFatigue(fatigue) {
  const { gapLeft, right, height, border, tickWidth, tickHeight, exhaustedFrom } = TEAM_DETAIL.fatigue,
    left = TEAM_DETAIL.bottomEnd.team + gapLeft,
    bottom = TEAM_DETAIL.bars.band + (tickHeight - height) / 2;
  return `<div style="${tdAt(`left:${left}px;right:${right}px;bottom:${bottom}px`)};height:${height}px;
    border:${border}px solid ${TEAM_DETAIL_COLOURS.ink}">
    <div style="width:${fatigue * 100}%;height:100%;background:${TEAM_DETAIL_COLOURS.fatigueFill}"></div>
    <div style="${tdAt(`left:calc(${exhaustedFrom * 100}% - ${tickWidth / 2}px);top:${(height - tickHeight) / 2}px`)};
      width:${tickWidth}px;height:${tickHeight}px;background:${TEAM_DETAIL_COLOURS.ink}"></div></div>`;
}

// ---------- the pause menu's boxes: Cards Taken and Moves (panel.pixel in the primary type), the Q and E arrows ----------
const tdPixelColours = (ramp) => ({ o: TEAM_DETAIL_COLOURS.ink, D: ramp.dark, B: ramp.base, L: ramp.light, G: CLEAN_PANEL.body });
const tdEven = (value) => 2 * Math.floor(value / 2);
/** A panel.pixel box in the primary type's ramp: a title, rows, and a scroll bar in the type's base. */
function tdPixelBox(left, width, height, title, rowsHtml, ramp) {
  const { top, pad, titleSize } = TEAM_DETAIL.boxes,
    scrollHeight = height - 2 * pad - titleSize - 10;
  return `<div style="${tdAt(`left:${left}px;top:${top}px`)};width:${width}px;height:${height}px">
    ${pixelPanelCopySvg({ artPixel: 2, width, height }, tdPixelColours(ramp))}
    ${tdText(`<span style="color:${TEAM_DETAIL_COLOURS.title}">${esc(title)}</span>`, `left:${pad}px;top:${pad}px;font-size:${titleSize}px`)}
    <div style="${tdAt(`left:${pad}px;right:${pad + 14}px;top:${pad + titleSize + 10}px`)};font-family:${TEAM_DETAIL_FONTS.michroma};
      color:${TEAM_DETAIL_COLOURS.text}">${rowsHtml}</div>
    ${scrollBar({ height: scrollHeight, fraction: 0.6, style: tdAt(`right:${pad}px;top:${pad + titleSize + 10}px`), thumbColour: ramp.base })}
  </div>`;
}
function tdPauseBoxes(sample) {
  const { top, bottomGap, gap, cardsWidth, rowSize, rowGap } = TEAM_DETAIL.boxes,
    { inset } = TEAM_DETAIL,
    height = tdEven(TEAM_DETAIL.panel.height - TEAM_DETAIL.bars.deep - bottomGap - top),
    movesWidth = tdEven(TEAM_DETAIL.panel.width - 2 * inset - cardsWidth - gap),
    ramp = typeRamp(sample.types[0]),
    cardRows = sample.cardsTaken
      .map((card) => `<div style="font-size:${rowSize}px;line-height:17px;margin-bottom:${rowGap}px">${esc(card)}</div>`)
      .join(''),
    moveRows = sample.moves
      .map(
        (move) => `<div style="margin-bottom:${rowGap}px;font-size:${rowSize}px;line-height:17px">
          <div style="display:flex;align-items:center;gap:6px"><img src="${typeGlyph(move.type)}" alt=""
            style="width:16px;height:16px;image-rendering:pixelated">${esc(move.name)}</div>
          <div style="color:${TEAM_DETAIL_COLOURS.label}">${esc(move.short)}</div></div>`
      )
      .join('');
  return (
    tdPixelBox(inset, cardsWidth, height, 'Cards Taken', cardRows, ramp) +
    tdPixelBox(inset + cardsWidth + gap, movesWidth, height, 'Moves', moveRows, ramp)
  );
}
/** The Q and E arrows in the bottom bar's deep end: assets/icons/toggle/prev-next-arrow.png itself, turned to point up
 *  (Q) and down (E); the file is black, so invert(1) draws it white. The arrow is the piece; its key is a corner
 *  overlay at its top left, as the run screen roster and the run shops draw their keys (their look, at half size). */
function tdSwitchArrows() {
  const { left, size, gap, keySize } = TEAM_DETAIL.arrows,
    bottom = (TEAM_DETAIL.bars.deep - size) / 2,
    arrow = (key, turn, at) => `<button type="button" class="lib-td-arrow" tabindex="-1" data-td-key="${key.toLowerCase()}"
      style="${tdAt(`left:${at}px;bottom:${bottom}px`)};width:${size}px;height:${size}px">
      <img src="${TEAM_DETAIL_ICONS}prev-next-arrow.png" alt="" style="width:${size}px;height:${size}px;
        object-fit:contain;transform:rotate(${turn}deg);filter:invert(1)">
      <div class="lib-area-text lib-team-text" style="left:${TEAM_SLOT.key.left}px;top:${TEAM_SLOT.key.top}px;
        --area-size:${keySize}px;--area-font:${AREA_FONTS.silver};--area-pixel:${keySize / 10}px;
        --area-outline:${TEAM_SLOT_COLOURS.outline};color:${TEAM_SLOT_COLOURS.text}">${key}</div></button>`;
  return arrow('Q', -90, left) + arrow('E', 90, left + size + gap);
}

// ---------- the panel ----------
/** main.team.detail: the panel with the boxes its props ask for. view: the stats box's 'rows' or 'hex'. */
function teamDetailHtml(props, sample = TEAM_DETAIL_SAMPLE, view = 'rows') {
  const { width, height } = TEAM_DETAIL.panel,
    parts = [
      tdBackground(props, sample.types),
      tdName(props, sample),
      props.marks ? tdMarks() : '',
      props.hearts ? tdHearts(sample.friendship) : '',
      props.level === 'candy' ? tdCandyLevel(sample) : '',
      props.level === 'run' ? tdRunLevel(sample) : '',
      props.levelUp ? tdButton('Level Up', TEAM_DETAIL.levelUp, `left:${TEAM_DETAIL.levelUp.left}px;top:${TEAM_DETAIL.levelUp.top}px`) : '',
      props.hpBar ? tdHpBar(sample) : '',
      tdTypes(sample.types),
      tdStats(sample, view),
      props.infos ? tdInfos(sample, props) : '',
      props.cardsTaken || props.moves ? tdPauseBoxes(sample) : '',
      props.tabs ? tdTabs() : '',
      props.fatigue ? tdFatigue(sample.fatigue) : '',
      props.switchArrows ? tdSwitchArrows() : '',
    ];
  return `<div class="lib-td" data-piece="main.team.detail" data-props="${props.id}" style="position:relative;width:${width}px;
    height:${height}px;overflow:hidden;font-family:${TEAM_DETAIL_FONTS.michroma}">${parts.join('')}</div>`;
}

// ---------- the page ----------
const TD_PROP_FACTS = [
  ['rename', 'The pencil after the name (Team menu)'],
  ['marks', 'The favorite and lock marks, top right (Team menu)'],
  ['hearts', 'Friendship as 8 binary hearts in the top deep end (Team menu)'],
  ['level', '"candy": Lv. and the EXP bar along the band (Team menu); "run": Lv. in electric yellow over the in-run level, in the top deep end, font.silver (pause)'],
  ['levelUp', 'The Level Up button (Team menu)'],
  ['hpBar', 'run.hud.playerActive.bar without the EXP strip, at 60%, its HP numbers right-aligned under the bar (pause)'],
  ['infos, startMove', 'Nature, Ability, Height and Weight rows, then the starting move box (Team menu)'],
  ['cardsTaken, moves', 'panel.pixel boxes in the primary type’s ramp, scroll bar thumb in its base, font.michroma (pause)'],
  ['tabs', 'Moves and Evolve in the bottom deep end (Team menu)'],
  ['fatigue', 'The fatigue bar over the bottom band (Team menu)'],
  ['switchArrows', 'prev-next-arrow.png turned up and down in the bottom deep end, each with its key (Q, E) as a corner overlay at its top left; a click or the key presses it: it sinks 2 px and shrinks to 90% for the button press’s ' + (GLITCH_PRESS_MS + GLITCH_RELEASE_MS) + ' ms (pause)'],
];
const teamDetailTile = (props, view) => `<figure class="lib-state">
  <div class="lib-stage" data-state="main.team.detail:${props.id}-${view}" style="background:${CLEAN_STAGE}">
    ${teamDetailHtml(props, TEAM_DETAIL_SAMPLE, view)}</div>
  <figcaption>${esc(props.title)}, stats as ${view}</figcaption></figure>`;
function teamDetailSection() {
  const { team, pause } = TEAM_DETAIL_PROPS;
  return `<section class="lib-story" data-draft="main.team.detail">
    <h3>${nameButton('main.team.detail')} ${draftTag('composite: the Pokemon detail panel, each box a prop (a board copy)')}</h3>
    <div class="lib-states">${teamDetailTile(team, 'rows')}${teamDetailTile(pause, 'rows')}${teamDetailTile(pause, 'hex')}</div>
    <dl class="lib-facts">
      <dt>Always</dt><dd>The background (the first type’s bar on top, the second’s below; one type uses its colour
        for both), the name and gender (font.silver ${TEAM_DETAIL.name.size}), the type chips, the stats box (rows or
        the hex, and the foot line)</dd>
      ${TD_PROP_FACTS.map(([prop, job]) => `<dt>${esc(prop)}</dt><dd>${esc(job)}</dd>`).join('')}
      <dt>Size</dt><dd>${TEAM_DETAIL.panel.width} x ${TEAM_DETAIL.panel.height} px, today’s Team menu panel at
        1080p. The bottom deep end is ${TEAM_DETAIL.bottomEnd.team} px wide on the Team menu and
        ${TEAM_DETAIL.bottomEnd.pause} px on the pause menu</dd>
      <dt>Board copy</dt><dd>Every value lives in tools/library/team-detail-draft.js; the Team menu numbers are copied
        from js/ui/menu-team-detail.js and css/team-menu.css. An approximation for the mockup: the game build matches
        the game’s Team menu panel, not this copy (Jess 2026-12-06)</dd>
    </dl></section>`;
}
const TEAM_DETAIL_TABS = [
  {
    id: 'draft',
    title: 'Draft',
    note:
      'DRAFT (#233, decision 2026-12-06-233-pause-menu-mockup-rulings): the Team menu panel as a composite, each box ' +
      'a prop. Left: the Team menu’s props (today’s game). Right: the pause menu’s props from Jess’s mockup.',
    draw: teamDetailSection,
  },
];
const teamDetailPage = (tab) => tabbedPage('main.team.detail', TEAM_DETAIL_TABS, tab);
// the arrows' press: a click presses one (CSS :active); Q or E presses every arrow with that key on the page, as the
// game's key would (TEAM_DETAIL.arrows.pressMs, the button press's length)
document.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (event.repeat || (key !== 'q' && key !== 'e')) return;
  document.querySelectorAll(`[data-td-key="${key}"]`).forEach((arrow) => {
    arrow.classList.add('is-pressed');
    setTimeout(() => arrow.classList.remove('is-pressed'), TEAM_DETAIL.arrows.pressMs);
  });
});
