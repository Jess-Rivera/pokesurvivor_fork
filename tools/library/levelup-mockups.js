// tools/library/levelup-mockups.js: mockups/level-up, four looks for the level-up screen (#238; today
// js/ui/run-ui.js showLevelUp, the scr-levelup screen in css/style.css). Jess 2026-12-07: three designs built from the
// library's pieces, for a pick before the game code changes (decision
// 2026-12-06-233-full-screen-mockups-approved-before-code). Every tab draws the same three states: the offer, the offer
// at 0 rerolls (#232: Reroll stays, as the run shops'), and the Vitamins card's stat step. A plain script sharing the
// board's globals; it loads after mockups.js (SCREEN, RUN_TOP_PIECES), run-shops-draft.js and end-mockups.js. A board
// copy: nothing here reads the game.
'use strict';

// ---------- colours (decision 2026-12-08-238-level-up-card-colors) ----------
// each card family's ramp (today raw hex in js/systems/levelup.js TEAM_COLOR); a Type card takes its type's ramp
const rampTones = (ramp) => Object.fromEntries(ramp.colours.map((colour) => [colour[0], valueOf(colour)]));
const LEVEL_FAMILY_TONES = {
  General: typeRamp('normal'),
  Space: rampTones(UNIFIED_BLUE),
  Delivery: rampTones(UNIFIED_GREEN),
  Payload: rampTones(UNIFIED_RED),
};
// each Vitamin's stat ramp (the canon stat colours) and its item sprite's cell in the item sheet (copied from
// js/data/pokesprite-index.js medicine.*)
const statTones = (stat) => rampTones(STAT_CANON_SWATCHES.find((swatch) => swatch.label === 'color.stat' + stat));
const LEVEL_VITAMIN_STATS = {
  protein: { label: 'Protein', stat: 'Attack', tones: statTones('Attack'), sprite: [1258, 340] },
  iron: { label: 'Iron', stat: 'Defense', tones: statTones('Defense'), sprite: [680, 340] },
  carbos: { label: 'Carbos', stat: 'Speed', tones: statTones('Speed'), sprite: [136, 340] },
};
const LEVEL_DIM = 0.6; // ink over the run, as the catch screen's and the bond popup's ask
const LEVEL_LAYERS = { dim: 1, piece: 2 }; // over the run, whose pieces stack inside their own isolated layer
const LEVEL_KEYS = { cards: ['I', 'J', 'K'], reroll: 'R', back: 'Bksp' }; // attack_1 to attack_3, reroll (default preset)
const LEVEL_CHIP_WIDTH = 72; // chip.one wide enough for DELIVERY
const LEVEL_ICON_INSET = 0.16; // a card icon's room inside its round well, a share of the well: the drawing clears the rim
// the upgrade badge (Jess 2026-12-08: its own file, at one spot on every upgrade card): its height, and how far it
// sits out past the well's top-right corner, as shares of the well; an ink outline keeps it clear on any colour
const LEVEL_BADGE = { file: 'upgrade-badge.png', height: 0.46, out: 0.06, outline: 2 };
const LEVEL_ICONS = `${ROOT}assets/icons/upgrade-card-icons/`;

// ---------- the sample: one offer, a rerolled offer, the Vitamins step ----------
// a team card: its family chip and ramp, its icon (a Type card: its type's ramp and glyph), its name with the step,
// and today's description (TeamCards hint, then "Team-wide. Works on: ...")
const familyCard = (family, name, icon, desc, type) => ({
  chip: family,
  badge: true,
  tones: type ? typeRamp(type) : LEVEL_FAMILY_TONES[family],
  name,
  icon,
  desc,
  type,
});
// Pick a Vitamin: the three offered stats' colours in one dither (the well and the chip)
const pickVitaminCard = (stats, name, desc) => ({
  chip: 'Vitamins',
  gradient: stats.map((stat) => LEVEL_VITAMIN_STATS[stat].tones),
  name,
  icon: 'vitamin.png',
  desc,
});
// the Vitamins step: the stat's ramp, its item sprite on the stat's dark
const vitaminCard = (stat, step, desc) => {
  const vitamin = LEVEL_VITAMIN_STATS[stat];
  return {
    chip: 'Vitamins',
    tones: vitamin.tones,
    name: `${vitamin.label}: ${vitamin.stat} ${step}`,
    sprite: vitamin.sprite,
    desc,
  };
};
const LEVEL_OFFER = [
  familyCard(
    'Space',
    'Size Up +15%',
    'size-up.png',
    'The whole attack grows (+15% area). Team-wide. Works on: Thunderbolt, Surf, Earthquake'
  ),
  familyCard(
    'Delivery',
    'Attack Speed Up +15%',
    'cooldown-rate-up.png',
    'Moves fire more often; lingering and repeating hits tick faster. Team-wide. Works on: Thunder Shock, Ember, ' +
      'Water Gun +2 more'
  ),
  pickVitaminCard(
    ['protein', 'iron', 'carbos'],
    'Pick a Vitamin +5%',
    'Team-wide. Choose one: Protein (Attack), Iron (Defense), Carbos (Speed)'
  ),
];
const LEVEL_OFFER_REROLLED = [
  familyCard(
    'Payload',
    'Knockback Up +20%',
    'knockback-up.png',
    'Hits push foes farther. Team-wide. Works on: Iron Tail, Surf'
  ),
  familyCard('General', 'Electric Damage +10%', null, 'Team-wide. Works on: Thunder Shock, Thunderbolt', 'electric'),
  familyCard(
    'Space',
    'Projectile Count Up +1',
    'projectile-count-up.png',
    'One more projectile. Can be taken 3 times per run. Team-wide. Works on: Thunder Shock, Ember'
  ),
];
const LEVEL_VITAMINS = [
  vitaminCard('protein', '+5%', 'Team-wide Attack bonus +10% to +15%'),
  vitaminCard('iron', '+5%', 'Team-wide Defense bonus +0% to +5%'),
  vitaminCard('carbos', '+5%', 'Team-wide Speed bonus +5% to +10%'),
];
const LEVEL_STATES = [
  { id: 'offer', caption: 'The offer: three cards, one reroll left', level: 12, cards: LEVEL_OFFER, rerolls: 1 },
  {
    id: 'noRerolls',
    caption: 'After the reroll, 0 left: Reroll stays, and a press refuses with "No rerolls left" (#232)',
    level: 12,
    cards: LEVEL_OFFER_REROLLED,
    rerolls: 0,
  },
  {
    id: 'vitamins',
    caption: 'Pick a Vitamin picked: its three stats, and Back returns to the cards',
    level: 12,
    cards: LEVEL_VITAMINS,
    back: true,
  },
];
const LEVEL_TEXT = {
  line: 'Pick a card. Every card works for the whole team.',
  vitaminLine: 'Pick the stat this Vitamin raises.',
};
const levelLine = (state) => (state.back ? LEVEL_TEXT.vitaminLine : LEVEL_TEXT.line);

// ---------- shared pieces ----------
// Pick a Vitamin's three stat colours as an ordered dither (Jess 2026-12-08: a dither, not a smooth gradient, fits the
// pixel look): each art pixel takes one of two neighbouring colours, by its place between them against a 4 x 4 Bayer
// threshold. The well dithers round its centre (one colour from each of three corners), the chip left to right.
const LEVEL_DITHER = {
  wellPixel: 2, // px per art pixel in the well (Jess 2026-12-08: 2 px, the grid of chip.two)
  // the share of the way between two colours that dithers (Jess 2026-12-08: a little less spread); the rest is
  // solid, half next to each colour, so each colour keeps a solid wedge and its neighbours never meet in it
  blend: 0.7,
  bayer: [
    [0, 8, 2, 10],
    [12, 4, 14, 6],
    [3, 11, 1, 9],
    [15, 7, 13, 5],
  ],
};
/** One art pixel's colour: where it sits along the colours (0 to 1), against its Bayer threshold. round: the colours
 *  close into a ring (the last runs back into the first). */
function ditherColour(colours, position, x, y, round) {
  const spans = round ? colours.length : colours.length - 1,
    along = Math.min(position * spans, spans - 1e-9),
    index = Math.floor(along),
    solid = (1 - LEVEL_DITHER.blend) / 2,
    mix = Math.min(1, Math.max(0, (along - index - solid) / LEVEL_DITHER.blend)),
    threshold = (LEVEL_DITHER.bayer[y % 4][x % 4] + 0.5) / 16;
  return mix > threshold ? colours[(index + 1) % colours.length] : colours[index];
}
/** A dithered image as a data URL, one canvas pixel per art pixel; positionOf(x, y) gives each pixel's place. */
function ditherImage(width, height, colours, positionOf, round) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  for (let y = 0; y < height; y++)
    for (let x = 0; x < width; x++) {
      context.fillStyle = ditherColour(colours, positionOf(x, y), x, y, round);
      context.fillRect(x, y, 1, 1);
    }
  return canvas.toDataURL();
}
/** The well's dither: clockwise from the top, as one colour from each of three corners. */
function levelWellDither(card, size) {
  const pixels = Math.round(size / LEVEL_DITHER.wellPixel),
    middle = (pixels - 1) / 2,
    turn = (x, y) => (Math.atan2(x - middle, middle - y) / (2 * Math.PI) + 1) % 1;
  return ditherImage(
    pixels,
    pixels,
    card.gradient.map((tones) => tones.base),
    turn,
    true
  );
}
const LEVEL_SPRITE_SHARE = 0.85; // an item sprite's share of its well, in whole multiples of its 32 px cell
/** The card's picture: its round well and, on an upgrade card, the upgrade badge at the well's top right. */
function levelWell(card, size) {
  if (!card.badge) return levelWellFace(card, size);
  const badgeHeight = Math.round(size * LEVEL_BADGE.height),
    out = Math.round(size * LEVEL_BADGE.out),
    ink = greyTone('ink'),
    outline = LEVEL_BADGE.outline,
    shadows = [
      [outline, 0],
      [-outline, 0],
      [0, outline],
      [0, -outline],
    ]
      .map(([x, y]) => `drop-shadow(${px(x)} ${px(y)} 0 ${ink})`)
      .join(' ');
  return `<div style="position:relative;width:${px(size)};height:${px(size)}">${levelWellFace(card, size)}
    <img src="${LEVEL_ICONS}${LEVEL_BADGE.file}" alt="" style="position:absolute;right:${px(-out)};top:${px(-out)};
      height:${px(badgeHeight)};filter:${shadows}" /></div>`;
}
/** The round well, as the move slot's: a Type card's glyph on its type; a Vitamin's item sprite on its stat's dark;
 *  else the card's white icon, centred, on its family's base (Pick a Vitamin: on its three stats). */
function levelWellFace(card, size) {
  if (card.type) return moveTypeWell(card.type, size);
  const well = (fill, inner) => `<div class="lib-area-well" style="position:relative;width:${px(size)};
    height:${px(size)};--well-fill:${fill};--well-ring:${AREA_COLOURS.outline}">${inner}</div>`;
  if (card.sprite) {
    const scale = Math.round((size * LEVEL_SPRITE_SHARE) / 32),
      offset = (size - 32 * scale) / 2;
    return well(card.tones.dark, `<div style="${place(offset, offset)}">${itemIcon(scale, card.sprite)}</div>`);
  }
  const inset = Math.round(size * LEVEL_ICON_INSET),
    ring = 2, // the well's ink ring, which the dither stays inside
    dither = card.gradient
      ? `<div style="position:absolute;inset:${px(ring)};border-radius:50%;image-rendering:pixelated;
        background:url('${levelWellDither(card, size)}') 0 0 / 100% 100%"></div>`
      : '';
  return well(
    card.gradient ? card.gradient[0].base : card.tones.base,
    `${dither}<img src="${LEVEL_ICONS}${card.icon}" alt="" style="left:${px(inset)};top:${px(inset)};
      width:${px(size - 2 * inset)};height:${px(size - 2 * inset)}" />`
  );
}
/** The family chip (chip.one by default); Pick a Vitamin's chip dithers its three stat colours left to right on the
 *  chip's own art pixels (the fill in the bases, the rim in the darks). */
function levelChip(card, scale = 'one', width = LEVEL_CHIP_WIDTH) {
  const chip = { label: card.chip.toUpperCase(), width, scale, glow: false };
  if (!card.gradient) return chipHtml({ ...chip, fill: { value: card.tones.base }, shade: { value: card.tones.dark } });
  const artWidth = width / CHIP_SCALES[scale].artPixel,
    rows = CHIP_SCALES[scale].rows,
    patternId = (part) => `level-vitamins-${scale}-${part}`,
    pattern = (part) => `<pattern id="${patternId(part)}" patternUnits="userSpaceOnUse" width="${artWidth}"
      height="${rows}"><image href="${ditherImage(
        artWidth,
        rows,
        card.gradient.map((tones) => tones[part]),
        (x) => x / (artWidth - 1),
        false
      )}" width="${artWidth}" height="${rows}" preserveAspectRatio="none" style="image-rendering:pixelated" />
      </pattern>`;
  return `<svg width="0" height="0" style="position:absolute"><defs>${pattern('base')}${pattern('dark')}</defs></svg>
    ${chipHtml({ ...chip, fill: { value: `url(#${patternId('base')})` }, shade: { value: `url(#${patternId('dark')})` } })}`;
}
/** Reroll (with its count) or, on the Vitamins step, Back: the button's label, intent and key. */
const levelButton = (state) =>
  state.back
    ? { label: 'Back', intent: 'Neutral', key: LEVEL_KEYS.back }
    : { label: `Reroll (${state.rerolls})`, intent: 'Positive', key: LEVEL_KEYS.reroll };
/** The run (the In Run - Active pieces) under the dim, then the design's piece in the middle of the screen. */
const levelScreen = (stateId, width, height, inner) => `<div class="lib-area-scroll"><div class="lib-screen"
  data-state="mockups/level-up:${stateId}" style="width:${SCREEN.width}px;height:${SCREEN.height}px;
  background:${AREA_COLOURS.stage}"><div style="position:absolute;inset:0;isolation:isolate">
  ${RUN_TOP_PIECES.map(pieceHtml).join('')}</div>
  <div style="position:absolute;inset:0;z-index:${LEVEL_LAYERS.dim};background:${rgbaOf(greyTone('ink'), LEVEL_DIM)}"></div>
  <div style="${place((SCREEN.width - width) / 2, (SCREEN.height - height) / 2)};width:${px(width)};
    height:${px(height)};z-index:${LEVEL_LAYERS.piece}">${inner}</div></div></div>`;
/** The window's header, as the run shops': the title, its line in teal, a divider. */
const levelHeader = (state) =>
  `${shopText(
    `Level ${state.level}`,
    24,
    SHOP_COLOURS.text,
    place(RUN_SHOP.inset, RUN_SHOP.header.titleTop)
  )}${shopText(
    levelLine(state),
    SHOP.text.line,
    SHOP_COLOURS.name,
    place(RUN_SHOP.inset, RUN_SHOP.header.lineTop)
  )}${divider(RUN_SHOP.inset, RUN_SHOP.inset, RUN_SHOP.header.dividerTop)}`;
/** The window's button at its bottom right, with its key, as the run shops' Reroll. */
function levelWindowButton(state, width, height) {
  const button = levelButton(state),
    buttonWidth = RUN_SHOP.buttons.reroll,
    left = width - RUN_SHOP.inset - buttonWidth,
    top = height - RUN_SHOP.inset - SHOP.buttonHeight;
  return `${shopButton(button.label, button.intent, buttonWidth, { style: place(left, top) })}
    ${runShopKey(button.key, left, top)}`;
}

// ---------- A: Shop Cards, the run shops' window and card.vertical ----------
const LEVEL_A = {
  cardGap: 12,
  card: {
    ...SHOP.card,
    width: 248,
    height: 300,
    iconTop: 16,
    dividerTop: 96,
    nameTop: 108,
    descTop: 150, // under a name of two lines
    buttonWidth: LEVEL_CHIP_WIDTH, // the family chip sits in the button's place: the pick is the press
    buttonHeight: 17,
    buttonBottom: 16,
  },
  chipScale: 'one',
};
// ---------- D: A's look at C's size (Jess 2026-12-08): card.vertical cards of C's 320 x 400, C's text sizes ----------
const LEVEL_D = {
  cardGap: 24,
  card: {
    ...SHOP.card,
    width: 320,
    height: 400,
    textInset: 20,
    iconSize: 104, // C's well
    iconTop: 24,
    dividerTop: 148,
    nameTop: 162,
    nameSize: 20, // C's name
    descTop: 216, // under a name of two lines
    lineSize: 15, // C's description
    buttonWidth: CHIP_SCALES.two.widths.type, // chip.two: the chip at the card's scale
    buttonHeight: CHIP_SCALES.two.rows * CHIP_SCALES.two.artPixel,
    buttonBottom: 20,
  },
  chipScale: 'two',
};
const levelCardsWidth = (layout) => 2 * RUN_SHOP.inset + 3 * layout.card.width + 2 * layout.cardGap;
const levelCardsHeight = (layout) =>
  RUN_SHOP.contentTop + layout.card.height + RUN_SHOP.stack.sectionGap + SHOP.buttonHeight + RUN_SHOP.inset;
/** A and D: the run shops' window over three card.vertical cards of the layout's sizes. */
function levelCardsWindow(layout, state) {
  const width = levelCardsWidth(layout),
    height = levelCardsHeight(layout),
    card = layout.card,
    cards = state.cards
      .map((entry, index) => {
        const left = RUN_SHOP.inset + index * (card.width + layout.cardGap),
          content = {
            picture: levelWell(entry, card.iconSize),
            name: entry.name,
            description: entry.desc,
            button: levelChip(entry, layout.chipScale, card.buttonWidth),
            card,
          };
        return `<div style="${place(left, RUN_SHOP.contentTop)}">${shopCard(content)}
          ${runShopKey(LEVEL_KEYS.cards[index])}</div>`;
      })
      .join('');
  return cleanBox(0, 0, width, height, `${levelHeader(state)}${cards}${levelWindowButton(state, width, height)}`);
}

// ---------- B: Rows, today's list kept, in panel.shopCard rows ----------
const LEVEL_B = {
  width: 900,
  rowGap: 12,
  row: { height: 104, well: 64, wellLeft: 20, textLeft: 104, nameTop: 16, descTop: 44, chipRight: 16, chipTop: 16 },
};
const levelBRowWidth = () => LEVEL_B.width - 2 * RUN_SHOP.inset;
const levelBHeight = () =>
  RUN_SHOP.contentTop +
  3 * LEVEL_B.row.height +
  2 * LEVEL_B.rowGap +
  RUN_SHOP.stack.sectionGap +
  SHOP.buttonHeight +
  RUN_SHOP.inset;
function levelBRow(card, index) {
  const row = LEVEL_B.row,
    top = RUN_SHOP.contentTop + index * (row.height + LEVEL_B.rowGap),
    textRight = row.chipRight + LEVEL_CHIP_WIDTH + row.chipRight,
    inner = `<div style="${place(row.wellLeft, (row.height - row.well) / 2)}">${levelWell(card, row.well)}</div>
      ${shopText(card.name, SHOP.text.name, SHOP_COLOURS.name, `${place(row.textLeft, row.nameTop)};right:${px(textRight)}`)}
      ${shopText(card.desc, SHOP.text.line, SHOP_COLOURS.text, `${place(row.textLeft, row.descTop)};right:${px(row.chipRight)}`)}
      <div style="position:absolute;right:${px(row.chipRight)};top:${px(row.chipTop)}">${levelChip(card)}</div>
      ${runShopKey(LEVEL_KEYS.cards[index])}`;
  return cleanBox(RUN_SHOP.inset, top, levelBRowWidth(), row.height, inner, {
    body: SHOP_CARD_PANEL.body,
    edge: SHOP_CARD_PANEL.edge,
  });
}
function levelBWindow(state) {
  const width = LEVEL_B.width,
    height = levelBHeight();
  return cleanBox(
    0,
    0,
    width,
    height,
    `${levelHeader(state)}${state.cards.map(levelBRow).join('')}${levelWindowButton(state, width, height)}`
  );
}

// ---------- C: Big Cards, no window: the title over three tall cards rimmed in their family ----------
const LEVEL_C = {
  width: 1100,
  height: 800, // taller than its pieces, so the block sits high and Reroll clears the Shake Off banner
  title: { size: 64, top: 0, lineTop: 84, lineSize: 18 },
  card: {
    top: 130,
    width: 320,
    height: 400,
    gap: 32,
    edge: 3,
    inset: 20,
    well: 104,
    wellTop: 32,
    nameTop: 160,
    nameSize: 20,
    descTop: 220,
    descSize: 15,
    descLine: 20,
    chipBottom: 24,
  },
  focusLift: 12, // the card under the cursor rises and takes the cursor's yellow rim
  button: { width: 260, height: 54, gap: 24 }, // gap: under the cards
};
function levelCCard(card, index) {
  const look = LEVEL_C.card,
    rowWidth = 3 * look.width + 2 * look.gap,
    left = (LEVEL_C.width - rowWidth) / 2 + index * (look.width + look.gap),
    focused = index === 0,
    top = look.top - (focused ? LEVEL_C.focusLift : 0),
    edge = focused ? unifiedTone(UNIFIED_YELLOW, 'base') : (card.tones || card.gradient[0]).base, // Pick a Vitamin: its first stat
    text = (value, size, colour, at, line) =>
      `<div style="${place(look.inset, at)};right:${px(look.inset)};font-family:'HudModule';font-size:${px(size)};
        line-height:${px(line || size + 4)};color:${colour};text-align:center">${esc(value)}</div>`,
    inner = `<div style="${place((look.width - look.well) / 2, look.wellTop)}">${levelWell(card, look.well)}</div>
      ${text(card.name, look.nameSize, SHOP_COLOURS.name, look.nameTop)}
      ${text(card.desc, look.descSize, SHOP_COLOURS.text, look.descTop, look.descLine)}
      <div style="position:absolute;left:0;right:0;bottom:${px(look.chipBottom)};display:flex;justify-content:center">
        ${levelChip(card)}</div>
      ${runShopKey(LEVEL_KEYS.cards[index])}`;
  return cleanBox(left, top, look.width, look.height, inner, {
    body: SHOP_CARD_PANEL.body,
    edge,
    style: `--clean-edge-width:${px(look.edge)}`,
  });
}
function levelCPiece(state) {
  const { title, button: size } = LEVEL_C,
    button = levelButton(state),
    buttonLeft = (LEVEL_C.width - size.width) / 2,
    buttonTop = LEVEL_C.card.top + LEVEL_C.card.height + size.gap;
  return `<div style="${place(0, title.top)};right:0;text-align:center;font-family:'HudModule';
      font-size:${px(title.size)};line-height:${px(title.size + 8)};color:${unifiedTone(UNIFIED_YELLOW, 'base')};
      text-shadow:0 4px 0 ${greyTone('ink')}">LEVEL ${state.level}</div>
    ${shopText(levelLine(state), title.lineSize, SHOP_COLOURS.name, `${place(0, title.lineTop)};right:0;text-align:center`)}
    ${state.cards.map(levelCCard).join('')}
    <div style="${place(buttonLeft, buttonTop)}">${glitchButtonHtml({ ...button, width: size.width, height: size.height })}</div>
    ${runShopKey(button.key, buttonLeft, buttonTop)}`;
}

// ---------- the page ----------
const levelFact = (title, body) => `<dt>${title}</dt><dd>${body}</dd>`;
const LEVEL_COMMON_FACTS = `
  ${levelFact(
    'Keys',
    `I, J and K pick a card (attack_1 to attack_3, as today); R rerolls; on the Vitamins step
    Backspace is Back. Each key sits on its piece’s top left, as the run shops’ key overlays`
  )}
  ${levelFact(
    'Reroll',
    `Stays at 0 rerolls (#232): a press at 0 refuses with the red toast “No rerolls left”,
    as the run shops. Hidden only on the Vitamins step`
  )}
  ${levelFact(
    'Family colours',
    `General ${nameButton('color.typeNormal.*')}, Space ${nameButton('color.baseBlue.*')},
    Delivery ${nameButton('color.baseGreen.*')}, Payload ${nameButton('color.baseRed.*')}. A Type card takes its
    type’s ramp and glyph. Pick a Vitamin runs its three offered stats’ colours round the well and along the chip
    (decision 2026-12-08-238-level-up-card-colors)`
  )}
  ${levelFact(
    'Vitamins step',
    `Each stat in its canon stat colour (${nameButton('color.statAttack.*')},
    ${nameButton('color.statDefense.*')}, ${nameButton('color.statSpeed.*')}); the well is the stat’s dark under the
    Vitamin’s item sprite (pokesprite medicine.*), so the sprite reads clearly`
  )}
  ${levelFact(
    'Icons',
    `The white card icons from ${nameButton('assets/icons/upgrade-card-icons/')} on the family’s
    base. The game bakes each colour into a copy (no CSS mask tint on file://); the board lays the white icon over a
    filled well`
  )}
  ${levelFact(
    'Behind',
    `The run, frozen, under ink at ${LEVEL_DIM * 100}%. The co-op wait line stays out (cloud
    phase)`
  )}`;
const LEVEL_DESIGNS = [
  {
    id: 'shopCards',
    title: 'A: Shop Cards',
    note: 'The run shops’ window with three card.vertical cards: the level-up reads as one of the run’s popups.',
    width: () => levelCardsWidth(LEVEL_A),
    height: () => levelCardsHeight(LEVEL_A),
    draw: (state) => levelCardsWindow(LEVEL_A, state),
    facts: `${levelFact(
      'Pieces',
      `${nameButton('panel.clean')} at the run shops’ header (title in Michroma 24, its
      line in teal, a divider), three ${nameButton('card.vertical')} on ${nameButton('panel.shopCard')}
      (${LEVEL_A.card.width} x ${LEVEL_A.card.height}), the family ${nameButton('chip.one')} in the button’s place,
      Reroll as ${nameButton('button.glitch')} at the bottom right in the run shops’ Reroll size`
    )}
      ${levelFact('Picture', 'The step in a well of the family’s base, as the move slot’s well; a Type card shows its glyph')}`,
  },
  {
    id: 'rows',
    title: 'B: Rows',
    note: 'Today’s list of three rows kept, built from panel.shopCard: the longest descriptions fit on one or two lines.',
    width: () => LEVEL_B.width,
    height: levelBHeight,
    draw: levelBWindow,
    facts: `${levelFact(
      'Pieces',
      `${nameButton('panel.clean')} with the run shops’ header, three rows of
      ${nameButton('panel.shopCard')} (${levelBRowWidth()} x ${LEVEL_B.row.height}): the well at the left, the name in
      teal, the description under it, the family ${nameButton('chip.one')} at the top right. Reroll as the run shops’`
    )}
      ${levelFact('Why', 'The descriptions list the moves a card works on; a wide row reads them in one sweep')}`,
  },
  {
    id: 'bigCards',
    title: 'C: Big Cards',
    note: 'No window: a big title over three tall cards, each rimmed in its family; the card under the cursor rises in yellow.',
    width: () => LEVEL_C.width,
    height: () => LEVEL_C.height,
    draw: levelCPiece,
    facts: `${levelFact(
      'Pieces',
      `The title in HudModule ${LEVEL_C.title.size} in the cursor’s yellow (the End Run
      title’s look), its line in teal; three ${nameButton('panel.shopCard')} bodies
      (${LEVEL_C.card.width} x ${LEVEL_C.card.height}) with a ${LEVEL_C.card.edge} px rim in the family’s base;
      larger text (name ${LEVEL_C.card.nameSize}, description ${LEVEL_C.card.descSize}); Reroll as
      ${nameButton('button.glitch')} centred under the cards`
    )}
      ${levelFact(
        'Cursor',
        `The card under the cursor rises ${LEVEL_C.focusLift} px and its rim turns the cursor’s
      yellow (here the first). The mouse moves it too`
      )}`,
  },
  {
    id: 'shopCardsBig',
    title: 'D: Shop Cards, big',
    note: 'A’s window and card.vertical cards at C’s card size and text sizes, with the new colours and icons.',
    width: () => levelCardsWidth(LEVEL_D),
    height: () => levelCardsHeight(LEVEL_D),
    draw: (state) => levelCardsWindow(LEVEL_D, state),
    facts: `${levelFact(
      'Pieces',
      `A’s ${nameButton('panel.clean')} and run shops’ header; three
      ${nameButton('card.vertical')} on ${nameButton('panel.shopCard')} (${LEVEL_D.card.width} x
      ${LEVEL_D.card.height}, C’s size), the well ${LEVEL_D.card.iconSize} px (C’s), the name
      ${LEVEL_D.card.nameSize} and the description ${LEVEL_D.card.lineSize} (C’s), the family
      ${nameButton('chip.two')} in the button’s place; Reroll as A’s`
    )}`,
  },
];
const levelTab = (design) => ({
  id: design.id,
  title: design.title,
  note: design.note,
  draw: () => `<section class="lib-story" data-draft="mockups/level-up">
    ${LEVEL_STATES.map(
      (state) => `<h4>${esc(state.caption)}</h4>
        ${levelScreen(`${design.id}:${state.id}`, design.width(), design.height(), design.draw(state))}`
    ).join('')}
    <dl class="lib-facts">${design.facts}${LEVEL_COMMON_FACTS}</dl></section>`,
});
const levelUpMockupPage = (tab) => tabbedPage('Level Up', LEVEL_DESIGNS.map(levelTab), tab);
