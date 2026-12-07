// tools/library/levelup-mockups.js: mockups/level-up, three looks for the level-up screen (#238; today
// js/ui/run-ui.js showLevelUp, the scr-levelup screen in css/style.css). Jess 2026-12-07: three designs built from the
// library's pieces, for a pick before the game code changes (decision
// 2026-12-06-233-full-screen-mockups-approved-before-code). Every tab draws the same three states: the offer, the offer
// at 0 rerolls (#232: Reroll stays, as the run shops'), and the Vitamins card's stat step. A plain script sharing the
// board's globals; it loads after mockups.js (SCREEN, RUN_TOP_PIECES), run-shops-draft.js and end-mockups.js. A board
// copy: nothing here reads the game.
'use strict';

// ---------- colours ----------
// each card family on a Unified ramp (today raw hex in js/systems/levelup.js TEAM_COLOR). Payload is orange today
// (#ff8a4d) and there is no Unified orange, so the draft puts it on red: open for Jess
const LEVEL_FAMILY_RAMPS = {
  General: UNIFIED_GREEN,
  Space: UNIFIED_BLUE,
  Delivery: UNIFIED_TEAL,
  Payload: UNIFIED_RED,
};
const unifiedTones = (ramp) => ({ base: unifiedTone(ramp, 'base'), dark: unifiedTone(ramp, 'dark') });
const LEVEL_DIM = 0.6; // ink over the run, as the catch screen's and the bond popup's ask
const LEVEL_LAYERS = { dim: 1, piece: 2 }; // over the run, whose pieces stack inside their own isolated layer
const LEVEL_KEYS = { cards: ['I', 'J', 'K'], reroll: 'R', back: 'Bksp' }; // attack_1 to attack_3, reroll (default preset)
const LEVEL_CHIP_WIDTH = 72; // chip.one wide enough for DELIVERY
const LEVEL_WELL_FONT = 13; // the step inside a 64 px well (+15% fits)

// ---------- the sample: one offer, a rerolled offer, the Vitamins step ----------
// a team card: its family chip and ramp (a Type card takes its type's ramp and glyph), its name with the step, the
// step alone for the picture, and today's description (TeamCards hint, then "Team-wide. Works on: ...")
const familyCard = (family, name, step, desc, type) => ({
  chip: family,
  tones: type ? typeRamp(type) : unifiedTones(LEVEL_FAMILY_RAMPS[family]),
  name,
  step,
  desc,
  type,
});
const vitaminCard = (ramp, name, step, desc) => ({ chip: 'Vitamins', tones: unifiedTones(ramp), name, step, desc });
const LEVEL_OFFER = [
  familyCard(
    'Space',
    'Size Up +15%',
    '+15%',
    'The whole attack grows (+15% area). Team-wide. Works on: Thunderbolt, Surf, Earthquake'
  ),
  familyCard(
    'Delivery',
    'Attack Speed Up +15%',
    '+15%',
    'Moves fire more often; lingering and repeating hits tick faster. Team-wide. Works on: Thunder Shock, Ember, ' +
      'Water Gun +2 more'
  ),
  familyCard(
    'General',
    'Pick a Vitamin +5%',
    '+5%',
    'Team-wide. Choose one: Protein (Attack), Iron (Defense), Carbos (Speed)'
  ),
];
const LEVEL_OFFER_REROLLED = [
  familyCard('Payload', 'Knockback Up +20%', '+20%', 'Hits push foes farther. Team-wide. Works on: Iron Tail, Surf'),
  familyCard(
    'General',
    'Electric Damage +10%',
    '+10%',
    'Team-wide. Works on: Thunder Shock, Thunderbolt',
    'electric'
  ),
  familyCard(
    'Space',
    'Projectile Count Up +1',
    '+1',
    'One more projectile. Can be taken 3 times per run. Team-wide. Works on: Thunder Shock, Ember'
  ),
];
// the stat colours on Unified ramps (today js/systems/team-cards.js STATS: Protein orange, Iron yellow, Carbos teal)
const LEVEL_VITAMINS = [
  vitaminCard(UNIFIED_RED, 'Protein: Attack +5%', '+5%', 'Team-wide Attack bonus +10% to +15%'),
  vitaminCard(UNIFIED_YELLOW, 'Iron: Defense +5%', '+5%', 'Team-wide Defense bonus +0% to +5%'),
  vitaminCard(UNIFIED_TEAL, 'Carbos: Speed +5%', '+5%', 'Team-wide Speed bonus +5% to +10%'),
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
/** The card's picture: a Type card's glyph in its type well, else the step in a well of the family's base. */
const levelWell = (card, size, fontSize) =>
  card.type
    ? moveTypeWell(card.type, size)
    : `<div style="width:${px(size)};height:${px(size)};border-radius:50%;background:${card.tones.base};
      box-shadow:0 0 0 2px ${greyTone('ink')};display:flex;align-items:center;justify-content:center;
      font-family:'HudModule';font-size:${px(fontSize)};color:${greyTone('white')};
      text-shadow:0 2px 0 ${greyTone('ink')}">${esc(card.step)}</div>`;
const levelChip = (card) =>
  chipHtml({
    label: card.chip.toUpperCase(),
    fill: { value: card.tones.base },
    shade: { value: card.tones.dark },
    width: LEVEL_CHIP_WIDTH,
    glow: false,
  });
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
const levelHeader = (state) => `${shopText(`Level ${state.level}`, 24, SHOP_COLOURS.text, place(RUN_SHOP.inset,
  RUN_SHOP.header.titleTop))}${shopText(levelLine(state), SHOP.text.line, SHOP_COLOURS.name, place(RUN_SHOP.inset,
  RUN_SHOP.header.lineTop))}${divider(RUN_SHOP.inset, RUN_SHOP.inset, RUN_SHOP.header.dividerTop)}`;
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
};
const levelAWidth = () => 2 * RUN_SHOP.inset + 3 * LEVEL_A.card.width + 2 * LEVEL_A.cardGap;
const levelAHeight = () =>
  RUN_SHOP.contentTop + LEVEL_A.card.height + RUN_SHOP.stack.sectionGap + SHOP.buttonHeight + RUN_SHOP.inset;
function levelAWindow(state) {
  const width = levelAWidth(),
    height = levelAHeight(),
    card = LEVEL_A.card,
    cards = state.cards
      .map((entry, index) => {
        const left = RUN_SHOP.inset + index * (card.width + LEVEL_A.cardGap),
          content = {
            picture: levelWell(entry, card.iconSize, LEVEL_WELL_FONT),
            name: entry.name,
            description: entry.desc,
            button: levelChip(entry),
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
    inner = `<div style="${place(row.wellLeft, (row.height - row.well) / 2)}">${levelWell(card, row.well, LEVEL_WELL_FONT)}</div>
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
    wellFont: 26,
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
    edge = focused ? unifiedTone(UNIFIED_YELLOW, 'base') : card.tones.base,
    text = (value, size, colour, at, line) =>
      `<div style="${place(look.inset, at)};right:${px(look.inset)};font-family:'HudModule';font-size:${px(size)};
        line-height:${px(line || size + 4)};color:${colour};text-align:center">${esc(value)}</div>`,
    inner = `<div style="${place((look.width - look.well) / 2, look.wellTop)}">${levelWell(card, look.well,
      look.wellFont)}</div>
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
  ${levelFact('Keys', `I, J and K pick a card (attack_1 to attack_3, as today); R rerolls; on the Vitamins step
    Backspace is Back. Each key sits on its piece’s top left, as the run shops’ key overlays`)}
  ${levelFact('Reroll', `Stays at 0 rerolls (#232): a press at 0 refuses with the red toast “No rerolls left”,
    as the run shops. Hidden only on the Vitamins step`)}
  ${levelFact('Family colours', `General green, Space blue, Delivery teal, Payload red (today orange, which has no
    Unified ramp: open). A Type card takes its type’s ramp and glyph. The Vitamins stats: Protein red, Iron yellow,
    Carbos teal (today orange, yellow, teal)`)}
  ${levelFact('Behind', `The run, frozen, under ink at ${LEVEL_DIM * 100}%. The co-op wait line stays out (cloud
    phase)`)}`;
const LEVEL_DESIGNS = [
  {
    id: 'shopCards',
    title: 'A: Shop Cards',
    note: 'The run shops’ window with three card.vertical cards: the level-up reads as one of the run’s popups.',
    width: levelAWidth,
    height: levelAHeight,
    draw: levelAWindow,
    facts: `${levelFact('Pieces', `${nameButton('panel.clean')} at the run shops’ header (title in Michroma 24, its
      line in teal, a divider), three ${nameButton('card.vertical')} on ${nameButton('panel.shopCard')}
      (${LEVEL_A.card.width} x ${LEVEL_A.card.height}), the family ${nameButton('chip.one')} in the button’s place,
      Reroll as ${nameButton('button.glitch')} at the bottom right in the run shops’ Reroll size`)}
      ${levelFact('Picture', 'The step in a well of the family’s base, as the move slot’s well; a Type card shows its glyph')}`,
  },
  {
    id: 'rows',
    title: 'B: Rows',
    note: 'Today’s list of three rows kept, built from panel.shopCard: the longest descriptions fit on one or two lines.',
    width: () => LEVEL_B.width,
    height: levelBHeight,
    draw: levelBWindow,
    facts: `${levelFact('Pieces', `${nameButton('panel.clean')} with the run shops’ header, three rows of
      ${nameButton('panel.shopCard')} (${levelBRowWidth()} x ${LEVEL_B.row.height}): the well at the left, the name in
      teal, the description under it, the family ${nameButton('chip.one')} at the top right. Reroll as the run shops’`)}
      ${levelFact('Why', 'The descriptions list the moves a card works on; a wide row reads them in one sweep')}`,
  },
  {
    id: 'bigCards',
    title: 'C: Big Cards',
    note: 'No window: a big title over three tall cards, each rimmed in its family; the card under the cursor rises in yellow.',
    width: () => LEVEL_C.width,
    height: () => LEVEL_C.height,
    draw: levelCPiece,
    facts: `${levelFact('Pieces', `The title in HudModule ${LEVEL_C.title.size} in the cursor’s yellow (the End Run
      title’s look), its line in teal; three ${nameButton('panel.shopCard')} bodies
      (${LEVEL_C.card.width} x ${LEVEL_C.card.height}) with a ${LEVEL_C.card.edge} px rim in the family’s base;
      larger text (name ${LEVEL_C.card.nameSize}, description ${LEVEL_C.card.descSize}); Reroll as
      ${nameButton('button.glitch')} centred under the cards`)}
      ${levelFact('Cursor', `The card under the cursor rises ${LEVEL_C.focusLift} px and its rim turns the cursor’s
      yellow (here the first). The mouse moves it too`)}`,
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
