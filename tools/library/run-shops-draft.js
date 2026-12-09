// tools/library/run-shops-draft.js: run.hud.moveMart (the Move Trainer), run.hud.trMart (the TR Shop) and
// run.hud.forgetMove (the popup that picks the move to replace), the run's two walk-in shops (today js/ui/shop-ui.js,
// css/style.css mshop-). Both stack what you choose from over its answer, mirrored top to bottom (Jess 2026-11-21):
// the Move Trainer puts the team on top and the chosen Pokemon's four offers below; the TR Shop puts four TRs on top
// (the picked one under the cursor) and the team below, a status on each Pokemon. The team rows are run.hud.teamSlot's
// box, portrait and name with the Pokemon's type chips in the HP bar's place; the cards carry the move's type well and
// a Silver price, no Buy button. Silver buys do not ask; a full roster opens run.hud.forgetMove, then the Modal page's
// Replace ask. Drawn once each, in the default state: dimmed, refused and disabled looks belong to the pieces inside.
// Board copies built from the Main Menu Shop's pieces (shop-draft.js): nothing here reads the game. A plain script
// sharing the board's globals; it loads after catch-draft.js.
'use strict';
// ---------- places: px ----------
const RUN_SHOP = {
  stagePad: 24,
  inset: 24,
  header: { titleTop: 18, lineTop: 50, dividerTop: 76 },
  contentTop: 92,
  cardGap: 12,
  // both shops (Jess 2026-11-21): the team rows 3 x 2 and the four cards, one over the other; the window is as wide as
  // the team grid and as tall as its parts (runShopWidth, runShopHeight)
  stack: { columns: 3, columnGap: 12, rowGap: 10, sectionGap: 16 },
  // a team row (Jess 2026-11-21): run.hud.teamSlot's box 6 art rows taller (38, 76 px), so cursor.ring (4 px past the
  // face) has 2 px of air inside the rim on every side (the body runs 10 to 66 px, the side rim is 12 px) and the chips
  // clear the bottom rim. The face is centred on the box; the name and the chips are centred as a pair on the body.
  // chip.type:one (60 x 17), since chip.type:two (116 x 32) is too wide for two types and too tall for the box.
  // The TR Shop's status sits at the right end, in Silver 30 (whole font pixels), centred on the box.
  teamRow: {
    artRows: 38,
    faceLeft: 18,
    textLeft: 72,
    nameTop: 18,
    chipsTop: 41,
    chipGap: 6,
    statusRight: 20,
    statusSize: 30,
  },
  price: { coin: 16, gap: 6, size: 16 }, // a card's Silver line, in the card's button place
  typeWell: { card: 64, popup: 40 }, // the move's type glyph in its circle (the move slot's well), on a card and a row
  silver: { coin: 32, gap: 8, top: 14 },
  buttons: { reroll: 220, leave: 156, gap: 16 },
  // run.hud.forgetMove (Jess 2026-11-21): the four move slots 2 x 2 as run.hud.playerActive.area, then a wide card on
  // the move under cursor.ring; the popup is as wide as the slot grid plus its padding. A slot is 6 art rows taller
  // than the HUD's (28, 56 px) and its wells 6 px lower (12 px down), so the ring (4 px past the 32 px well) has 4 px
  // of air inside the dark bands above and below (2 px read as touching, Jess 2026-11-21). Its key sits top left as
  // the HUD slot's (decision 2026-12-05-228-shop-refusals-and-key-overlays). A disabled bond is darker than an inactive
  // slot.
  popup: {
    padding: 28,
    // the title, then its line (two lines of 16 px) and the divider 10 px under it, as the shops' header
    header: { titleTop: 24, lineTop: 64, dividerTop: 106 },
    slotsTop: 122,
    gap: 16,
    slot: { artRows: 28, wellTop: 12, disabledBrightness: 0.25 },
    card: { height: 96, inset: 16, textGap: 14, nameTop: 18, lineTop: 42 },
  },
};
// today's sample: Pikachu's roster and four moves, the Move Trainer's offers and the TR Shop's TRs alike. disc is the
// TR Shop's placeholder TM disc, its cell in the item sheet (js/data/pokesprite-index.js, as main.shop.tms)
// prices: what one move costs each Pokemon in each shop, by its slots filled (G.Shops.price in js/systems/shops.js,
// worked out by hand: Pikachu and Gyarados are full, so they pay the full price; Charmander and Squirtle fill 1 slot,
// Bulbasaur and Gengar 2). The price does not depend on the move, so every card shows the same one
const RUN_SHOP_TEAM = [
  { dex: 25, name: 'Pikachu', types: ['electric'], prices: { trainer: 300, mart: 450 } },
  { dex: 4, name: 'Charmander', types: ['fire'], prices: { trainer: 60, mart: 150 } },
  { dex: 7, name: 'Squirtle', types: ['water'], prices: { trainer: 60, mart: 150 } },
  { dex: 1, name: 'Bulbasaur', types: ['grass', 'poison'], prices: { trainer: 120, mart: 300 } },
  { dex: 94, name: 'Gengar', types: ['ghost', 'poison'], prices: { trainer: 120, mart: 300 } },
  { dex: 130, name: 'Gyarados', types: ['water', 'flying'], prices: { trainer: 300, mart: 450 } },
];
const RUN_SHOP_MOVES = [
  {
    name: 'Thunderbolt',
    type: 'electric',
    disc: [1394, 442],
    desc: 'Chains between foes: damage, 10% paralysis, hops to more foes.',
  },
  { name: 'Flamethrower', type: 'fire', disc: [1496, 442], desc: 'Cone: damage, 10% burn.' },
  { name: 'Ice Beam', type: 'ice', disc: [1666, 442], desc: 'Beam: damage, 10% freeze, foe Speed -1.' },
  { name: 'Earthquake', type: 'ground', disc: [1632, 442], desc: 'Burst around you: damage.' },
];
// the TR Shop's status on each Pokemon for one TR (Jess's icons, tinted by tools/make_learn_status_icons.py): the
// picked TR, or before a pick the TR under the cursor or the mouse. Every Pokemon shows its icon in both steps; one
// unable to learn it (every status but learn) dims in step 2. The shops show no tooltip: the icon and the dimming say
// whether it can learn it, and words(pokemon) is the red toast a pick on it shows, by its row (decision
// 2026-12-06-228-shop-steps-and-learn-status)
const RUN_SHOP_STATUS_ICONS = `${ROOT}assets/icons/learn-status/`;
const RUN_SHOP_STATUS = {
  learn: { icon: 'able', dimmed: false },
  knows: { icon: 'already-knows', dimmed: true, words: (pokemon, tr) => `${pokemon} already knows ${tr}` },
  cannot: { icon: 'unable', dimmed: true, words: (pokemon, tr) => `${pokemon} is unable to learn ${tr}` },
  full: { icon: 'unable', dimmed: true, words: (pokemon) => `${pokemon} already has all slots Bonded.` },
  fainted: { icon: 'unable', dimmed: true, words: (pokemon) => `${pokemon} has fainted and is unable to learn.` },
  buffs: { icon: 'unable', dimmed: true, words: (pokemon) => `${pokemon} already knows two buffs in Bonded slots.` },
  silver: { icon: 'unable', dimmed: true, words: () => 'Not enough Silver.' },
};
// the toast a pick on a step-2 target shows before step 1 is done (decision 2026-12-06-228-shop-steps-and-learn-status)
const RUN_SHOP_STEP_TOASTS = { moveMart: 'Pick a Pokemon first', trMart: 'Pick a TR first' };
// the sample's Silver: enough for every price but the TR Shop's full price (450)
const RUN_SHOP_SILVER = 320;
// for Thunderbolt, by mainline TM learnsets: Pikachu knows it, Gengar learns it, Gyarados is all bonds
const RUN_SHOP_ROSTER_STATUS = ['knows', 'cannot', 'cannot', 'cannot', 'learn', 'full'];
// the Pokemon's four slots the popup shows, in the HUD's order (I and J on top, K and L under them), as
// run.hud.playerActive.area's sample: a slot with one move is a choice, a bond (2 to 4 moves) is fixed and disabled.
// replace marks the slot under cursor.ring, the one the wide card describes
const RUN_SHOP_FORGET = [
  {
    key: 'I',
    replace: true,
    moves: [{ name: 'Quick Attack', type: 'normal', family: 'melee', desc: 'Dash at a foe: damage.' }],
  },
  {
    key: 'J',
    moves: [{ name: 'Thunder Shock', type: 'electric', family: 'projectile', desc: 'Bolt: damage, 10% paralysis.' }],
  },
  {
    key: 'K',
    moves: [
      { name: 'Iron Tail', type: 'steel', family: 'melee' },
      { name: 'Thunder', type: 'electric', family: 'beam' },
    ],
  }, // a bond
  { key: 'L', moves: [{ name: 'Surf', type: 'water', family: 'nova', desc: 'Wave around you: damage.' }] },
];
// the key overlays on the default preset (decision 2026-12-05-228-shop-refusals-and-key-overlays): the team rows 1 to 6
// (swap_1 to swap_6), the four cards I J K L (attack_1 to attack_4), Reroll R (reroll). Leave has none
const RUN_SHOP_KEYS = { cards: ['I', 'J', 'K', 'L'], reroll: 'R' };
/** A key overlay at a piece's top left corner, as the run screen roster draws its keys (TEAM_SLOT.key, Silver 20). */
const runShopKey = (key, left = 0, top = 0) =>
  teamText(key, `left:${px(left + TEAM_SLOT.key.left)};top:${px(top + TEAM_SLOT.key.top)}`);

// ---------- the window: both shops' size, frame and buttons ----------
const runShopWidth = () => {
  const stack = RUN_SHOP.stack;
  return 2 * RUN_SHOP.inset + stack.columns * teamSlotWidth() + (stack.columns - 1) * stack.columnGap;
};
const runShopRowHeight = () => RUN_SHOP.teamRow.artRows * TEAM_SLOT.box.artPixel;
const runShopTeamHeight = () => {
  const stack = RUN_SHOP.stack,
    rows = Math.ceil(RUN_SHOP_TEAM.length / stack.columns);
  return rows * (runShopRowHeight() + stack.rowGap) - stack.rowGap;
};
const runShopHeight = () => {
  const gap = RUN_SHOP.stack.sectionGap;
  return (
    RUN_SHOP.contentTop + runShopTeamHeight() + gap + SHOP.itemCard.height + gap + SHOP.buttonHeight + RUN_SHOP.inset
  );
};
const runShopSilver = (right, top, amount) =>
  `<div class="lib-area-piece lib-area-coin" style="${place(right.coinLeft, top)};
      background-image:url('${ROOT}assets/items/pickups/silver16.png')"></div>
    ${shopText(amount, 32, greyTone('white'), `right:${px(right.numberRight)};top:${px(top)}`, AREA_FONTS.counter)}`;
/** The window: panel.clean, its title and Silver counter, the line under the title, a divider, Reroll and Leave. */
function runShopWindow(title, line, inner) {
  const width = runShopWidth(),
    height = runShopHeight(),
    inset = RUN_SHOP.inset,
    header = RUN_SHOP.header,
    silver = RUN_SHOP.silver,
    coinLeft = width - inset - silver.coin;
  return cleanBox(
    0,
    0,
    width,
    height,
    `${shopText(title, 24, SHOP_COLOURS.text, place(inset, header.titleTop))}
    ${shopText(line, SHOP.text.line, SHOP_COLOURS.name, place(inset, header.lineTop))}
    ${runShopSilver({ coinLeft, numberRight: inset + silver.coin + silver.gap }, silver.top, String(RUN_SHOP_SILVER))}
    ${divider(inset, inset, header.dividerTop)}
    ${inner}
    ${runShopButtons(width, height)}`
  );
}
/** Reroll and Leave at the bottom right. Reroll works in both steps; only 0 rerolls refuses it ("No rerolls left"). */
const runShopButtons = (width, height) => {
  const b = RUN_SHOP.buttons,
    top = height - RUN_SHOP.inset - SHOP.buttonHeight,
    leaveLeft = width - RUN_SHOP.inset - b.leave,
    rerollLeft = leaveLeft - b.gap - b.reroll;
  return `${shopButton('Reroll (1)', 'Positive', b.reroll, { style: place(rerollLeft, top) })}
    ${runShopKey(RUN_SHOP_KEYS.reroll, rerollLeft, top)}
    ${shopButton('Leave', 'Neutral', b.leave, { style: place(leaveLeft, top) })}`;
};
const runShopStage = (state, width, height, inner, extra = '') =>
  `<div class="lib-area" data-state="${state}" style="width:${px(width + 2 * RUN_SHOP.stagePad)};
    height:${px(height + 2 * RUN_SHOP.stagePad)};background:${AREA_COLOURS.stage}">
    <div style="${place(RUN_SHOP.stagePad, RUN_SHOP.stagePad)};width:${px(width)};height:${px(height)}">${inner}</div>${extra}</div>`;

// ---------- the team rows: both shops ----------
/** One team row: run.hud.teamSlot's box, portrait and name, the Pokemon's type chips in the HP bar's place. chosen
 *  selects it with cursor.ring (the Move Trainer); status puts the TR Shop's status icon at the right end, and a
 *  dimmed status dims the rest of the row, its key too (the icon stays whole so it reads). dimmed dims the row
 *  whatever its status (the TR Shop before a TR is picked). brightness darkens the whole row, as the HUD's inactive
 *  slots (run.hud.bondSelection's rows). key is the row's key overlay. */
function runShopTeamRow(member, left, top, { chosen = false, status, dimmed = false, brightness = 1, key } = {}) {
  const { face } = TEAM_SLOT,
    row = RUN_SHOP.teamRow,
    height = runShopRowHeight(),
    faceTop = (height - face.size) / 2,
    rimRight = member.types.length === 2 ? typeRamp(member.types[1]) : undefined,
    sample = { src: `${PORTRAIT_ART}${member.dex}/Portrait.png` },
    portrait = portraitFace({ size: face.size, stroke: face.stroke, sample, selected: chosen }),
    facePiece = chosen
      ? withRing(row.faceLeft, faceTop, face.size, portrait)
      : `<div style="${place(row.faceLeft, faceTop)}">${portrait}</div>`,
    chips = member.types.map((type) => chipHtml(typeChip(type))).join(''),
    dim = dimmed || (status && status.dimmed) ? `opacity:${SHOP.card.dimmed}` : '',
    dark = brightness === 1 ? '' : `;filter:brightness(${brightness})`,
    iconPlace = `position:absolute;right:${px(row.statusRight)};top:${px((height - row.statusSize) / 2)}`,
    icon = status
      ? `<img src="${RUN_SHOP_STATUS_ICONS}${status.icon}.png" alt="" style="${iconPlace};
        width:${px(row.statusSize)};height:${px(row.statusSize)}" />`
      : '';
  return `<div class="lib-area-piece" style="${place(left, top)};width:${px(teamSlotWidth())};
    height:${px(height)}${dark}">
    <div style="position:absolute;inset:0;${dim}">
      ${teamBoxSvg(typeRamp(member.types[0]), undefined, row.artRows, rimRight)}
      ${facePiece}
      ${teamText(member.name, `left:${px(row.textLeft)};top:${px(row.nameTop)}`)}
      <div style="${place(row.textLeft, row.chipsTop)};display:flex;gap:${px(row.chipGap)}">${chips}</div>
      ${runShopKey(key)}</div>
    ${icon}</div>`;
}
/** The team of six, 3 x 2, from a top; rowOptions(index) gives each row's chosen, status or dimmed. Each row carries
 *  its key, 1 to 6. */
function runShopTeam(top, rowOptions) {
  const stack = RUN_SHOP.stack;
  return RUN_SHOP_TEAM.map((member, index) =>
    runShopTeamRow(
      member,
      RUN_SHOP.inset + (index % stack.columns) * (teamSlotWidth() + stack.columnGap),
      top + Math.floor(index / stack.columns) * (runShopRowHeight() + stack.rowGap),
      { key: String(index + 1), ...rowOptions(index) }
    )
  ).join('');
}

// ---------- the cards: both shops ----------
/** A card's price in its button's place: the Silver coin and the amount, centred (the pick is the buy).
 *  The coin is the counter's sheet at 1x, its first frame, still (eight spinning coins would be noise). */
const runShopPrice = (amount, card) => {
  const p = RUN_SHOP.price;
  return `<div style="width:${px(card.buttonWidth)};height:${px(card.buttonHeight)};display:flex;align-items:center;
    justify-content:center;gap:${px(p.gap)}"><div class="lib-area-coin" style="position:relative;width:${px(p.coin)};
    height:${px(p.coin)};background-size:144px auto;animation:none;
    background-image:url('${ROOT}assets/items/pickups/silver16.png')"></div>
    ${shopText(String(amount), p.size, greyTone('white'), 'position:relative', AREA_FONTS.counter)}</div>`;
};
/** A move's type glyph in its circle, as the move slot's well (hud-area-draft.js areaWell): the type's base in a 2 px
 *  ink ring. */
const moveTypeWell = (type, size, style = '') =>
  `<div class="lib-area-well" style="position:relative;width:${px(size)};height:${px(size)};
    --well-fill:${typeRamp(type).base};--well-ring:${AREA_COLOURS.outline};${style}"><img src="${typeGlyph(type)}"
    alt="" /></div>`;
/** The four cards in a centred row from a top, each with its key (I J K L); picture(move, index) draws each card's
 *  picture. With no picture (the Move Trainer before a Pokemon is picked) the cards are empty and dimmed. price: the
 *  Silver every card shows (one Pokemon's price), or none (the TR Shop before a Pokemon is under the cursor). dimmed
 *  (move, index) dims a card (a TR not picked, or every card when the price is above the Silver); a dimmed card dims
 *  its key too. */
function runShopCards(top, picture, price, dimmed = () => false) {
  const card = SHOP.itemCard,
    rowWidth = RUN_SHOP_MOVES.length * (card.width + RUN_SHOP.cardGap) - RUN_SHOP.cardGap,
    left = (runShopWidth() - rowWidth) / 2;
  return RUN_SHOP_MOVES.map((move, index) => {
    const dim = !picture || dimmed(move, index) ? `;opacity:${card.dimmed}` : '',
      content = picture
        ? {
            picture: picture(move, index),
            name: move.name,
            description: move.desc,
            button: price === undefined ? '' : runShopPrice(price, card),
          }
        : { picture: '', name: '', description: '', button: '' },
      cardLeft = left + index * (card.width + RUN_SHOP.cardGap);
    return `<div style="${place(cardLeft, top)}${dim}">${shopCard({ ...content, card })}
      ${runShopKey(RUN_SHOP_KEYS.cards[index])}</div>`;
  }).join('');
}

// ---------- run.hud.moveMart: the team on top, the chosen Pokemon's offers below ----------
/** picked: the first Pokemon (Pikachu) is chosen and its offers show at its price, all dimmed if it is above the
 *  Silver; not picked (on open), no row is chosen and the cards are empty and dimmed. The other Pokemon never dim
 *  (Jess 2026-12-06). */
function moveMartWindow(picked = true) {
  const cardsTop = RUN_SHOP.contentTop + runShopTeamHeight() + RUN_SHOP.stack.sectionGap,
    offerWell = (move) => moveTypeWell(move.type, RUN_SHOP.typeWell.card),
    price = RUN_SHOP_TEAM[0].prices.trainer,
    unaffordable = () => price > RUN_SHOP_SILVER;
  return runShopWindow(
    'Move Trainer',
    'Pick a Pokemon, then a move to learn.',
    `${runShopTeam(RUN_SHOP.contentTop, (index) => ({ chosen: picked && index === 0 }))}${runShopCards(
      cardsTop,
      picked ? offerWell : null,
      price,
      unaffordable
    )}`
  );
}

// ---------- run.hud.trMart: the four TRs on top (the first picked), the team below with a status on each ----------
/** A TR card's picture: the placeholder disc filling the picture box. The picked TR has no ring: the selection moves
 *  down to the Pokemon, and the other TRs dim (Jess 2026-12-06). */
const trMartDisc = (move) => `<div style="${place(0, 0)}">${itemIcon(2, move.disc)}</div>`;
const trMartTeamTop = () => RUN_SHOP.contentTop + SHOP.itemCard.height + RUN_SHOP.stack.sectionGap;
/** The words of a row's status for the sample TR (Thunderbolt): its refusal toast. */
const runShopStatusWords = (index) =>
  RUN_SHOP_STATUS[RUN_SHOP_ROSTER_STATUS[index]].words(RUN_SHOP_TEAM[index].name, RUN_SHOP_MOVES[0].name);
/** The refusal toast by a row, as Base UI's anchored toast: red, no Close, side top, centred on the row, the
 *  tooltip's gap (TOAST_BEHAVIOUR.anchoredSide, decision 2026-12-03-209-toasts-replicate-base-ui), in the window's
 *  frame. */
function trMartRefusalToast(index) {
  const stack = RUN_SHOP.stack,
    rowLeft = RUN_SHOP.inset + (index % stack.columns) * (teamSlotWidth() + stack.columnGap),
    rowTop = trMartTeamTop() + Math.floor(index / stack.columns) * (runShopRowHeight() + stack.rowGap),
    toast = { type: 'bad', anchored: true, description: runShopStatusWords(index) };
  return `<div style="position:absolute;z-index:5;left:${px(rowLeft + teamSlotWidth() / 2)};
    bottom:${px(runShopHeight() - rowTop + TOOLTIP_BEHAVIOUR.gap)};transform:translateX(-50%);width:max-content">
    <div class="lib-clean lib-toast-static" style="${toastFrameStyle(toast)};max-width:${px(TOAST_LOOK.width)}"
      >${toastContentHtml(toast)}</div></div>`;
}
/** picked: Thunderbolt is picked, the other TRs dim, the selection is on a Pokemon (cursorIndex) and the cards show its
 *  price; each row dims only when it cannot learn it. Not picked (on open, the mouse on Thunderbolt): every row is
 *  dimmed and the cards show no price. Every row shows its status for Thunderbolt. refused: a pick on the Pokemon
 *  under the selection, its red toast by its row. */
function trMartWindow(picked = true, { cursorIndex = 4, refused = false } = {}) {
  const rowOptions = (index) => ({
      status: RUN_SHOP_STATUS[RUN_SHOP_ROSTER_STATUS[index]],
      dimmed: !picked,
      chosen: picked && index === cursorIndex,
    }),
    otherTr = (move, index) => picked && index !== 0,
    price = picked ? RUN_SHOP_TEAM[cursorIndex].prices.mart : undefined;
  return runShopWindow(
    'TR Shop',
    'Pick a TR, then the Pokemon that learns it.',
    `${runShopCards(RUN_SHOP.contentTop, trMartDisc, price, otherTr)}${runShopTeam(trMartTeamTop(), rowOptions)}
    ${refused ? trMartRefusalToast(cursorIndex) : ''}`
  );
}

// ---------- run.hud.forgetMove: the popup over the shop, the four slots and the move to replace ----------
const forgetSlotHeight = () => RUN_SHOP.popup.slot.artRows * SLANTED_SLOT.artPixel;
const forgetSlotsWidth = () => 2 * slotWidth() + AREA.slots.columnGap;
const forgetSlotsHeight = () => 2 * forgetSlotHeight() + AREA.slots.rowGap;
/** One slot, taller than the HUD's, its key top left as the HUD slot's: panel.slanted in its move's type (a bond in
 *  the bond pink) and the HUD's wells and badges, moved down to the taller slot's well line. The slot under the ring
 *  draws normally, the others dim to the HUD's inactive brightness, a bond (disabled) darker still. The popup opens
 *  only on a full roster, so no slot is empty. */
function forgetSlot(slot, index, left, top) {
  const look = RUN_SHOP.popup.slot,
    bond = slot.moves.length > 1,
    rim = bond ? 'bond' : typeRamp(slot.moves[0].type),
    wells = Array.from({ length: AREA.wells.perSlot }, (_, well) => areaWell(slot.moves[well], well)).join(''),
    brightness = bond ? look.disabledBrightness : slot.replace ? 1 : AREA.inactiveBrightness;
  return `<div class="lib-area-piece" style="${place(left, top)};width:${px(slotWidth())};
    height:${px(forgetSlotHeight())};filter:brightness(${brightness})">
    ${slantedSvg({ id: 'forget-' + index, rim, grid: true, artRows: look.artRows })}
    <div style="${place(0, look.wellTop - AREA.wells.top)};width:100%;height:${px(slotHeight())}">${wells}</div>
    ${areaText(slot.key, 20, AREA_FONTS.silver, 'left:-2px;top:4px')}</div>`;
}
/** The four slots 2 x 2 (run.hud.playerActive.area's order), cursor.ring on the well of the move to replace. A bond is
 *  disabled, so the ring never lands on it. */
function forgetSlots(left, top) {
  const size = AREA.wells.size;
  return RUN_SHOP_FORGET.map((slot, index) => {
    const x = left + (index % 2) * (slotWidth() + AREA.slots.columnGap),
      y = top + Math.floor(index / 2) * (forgetSlotHeight() + AREA.slots.rowGap),
      ringLeft = x + AREA.wells.first - size / 2,
      ring = slot.replace ? withRing(ringLeft, y + RUN_SHOP.popup.slot.wellTop, size, '') : '';
    return forgetSlot(slot, index, x, y) + ring;
  }).join('');
}
/** The wide card under the slots: the move under the ring, its type well, its name and its line (panel.shopCard).
 *  run.hud.bondSelection passes its own move, line and width (its slots sit in one row). */
function forgetCard(left, top, options = {}) {
  const {
      move = RUN_SHOP_FORGET.find((slot) => slot.replace).moves[0],
      line = move.desc,
      width = forgetSlotsWidth(),
    } = options,
    c = RUN_SHOP.popup.card,
    well = RUN_SHOP.typeWell.card,
    textLeft = c.inset + well + c.textGap,
    textStyle = (textTop) => `${place(textLeft, textTop)};right:${px(c.inset)}`;
  return cleanBox(
    left,
    top,
    width,
    c.height,
    `${moveTypeWell(move.type, well, `position:absolute;left:${px(c.inset)};top:${px((c.height - well) / 2)}`)}
    ${shopText(move.name, SHOP.text.name, SHOP_COLOURS.name, textStyle(c.nameTop))}
    ${shopText(line, SHOP.text.line, SHOP_COLOURS.text, textStyle(c.lineTop))}`,
    { body: SHOP_CARD_PANEL.body, edge: SHOP_CARD_PANEL.edge }
  );
}
function forgetMovePopup() {
  const p = RUN_SHOP.popup,
    popupWidth = forgetSlotsWidth() + 2 * p.padding,
    cardTop = p.slotsTop + forgetSlotsHeight() + p.gap,
    cancelTop = cardTop + p.card.height + p.gap,
    popupHeight = cancelTop + SHOP.buttonHeight + p.padding,
    cancelWidth = RUN_SHOP.buttons.leave; // the shops' Leave size, at the bottom right as theirs
  const popup = cleanBox(
    (runShopWidth() - popupWidth) / 2,
    (runShopHeight() - popupHeight) / 2,
    popupWidth,
    popupHeight,
    `${shopText('Replace which move?', 24, SHOP_COLOURS.text, place(p.padding, p.header.titleTop))}
    ${shopText(
      'Pikachu knows four moves. Pick one to replace with Thunderbolt.',
      SHOP.text.line,
      SHOP_COLOURS.name,
      `${place(p.padding, p.header.lineTop)};width:${px(popupWidth - 2 * p.padding)}`
    )}
    ${divider(p.padding, p.padding, p.header.dividerTop)}
    ${forgetSlots(p.padding, p.slotsTop)}
    ${forgetCard(p.padding, cardTop)}
    ${shopButton('Cancel', 'Neutral', cancelWidth, { style: place(popupWidth - p.padding - cancelWidth, cancelTop) })}`
  );
  return `<div style="position:absolute;inset:0;background:${rgbaOf(greyTone('ink'), 0.6)};z-index:10"></div>
    <div style="position:absolute;inset:0;z-index:11">${popup}</div>`;
}

// ---------- the pages ----------
const runShopFact = (title, body) => `<dt>${title}</dt><dd>${body}</dd>`;
/** A shop's two states, one above the other (Jess 2026-12-06): on open (step 1 not done) and after the step 1 pick.
 *  drawWindow(picked) draws the window. */
const runShopStates = (id, drawWindow) =>
  [
    ['opening', 'On open: nothing picked, step 2 dimmed', false],
    ['default', 'After the step 1 pick', true],
  ]
    .map(
      ([state, caption, picked]) => `<p>${caption}</p>
    <div class="lib-area-scroll">${runShopStage(
      `${id}:${state}`,
      runShopWidth(),
      runShopHeight(),
      drawWindow(picked)
    )}</div>`
    )
    .join('');
const RUN_SHOP_ROW_FACT = `${nameButton('run.hud.teamSlot')} rows, ${RUN_SHOP.stack.columns} across: its
  ${nameButton('panel.pixel')} box in the first type (the two-type seam), 6 art rows taller so the ring and the chips
  clear the rim, the ${nameButton('portrait.round')} and the name in ${nameButton('font.silver')}; the HP bar,
  held item, status chip and swap shade dropped, the Pokemon’s ${nameButton('chip.type')} chips (1 px scale) under
  the name. Its key (1 to 6) at the top left, as the run screen roster’s; a dimmed row dims its key too`;
const RUN_SHOP_CARD_FACT = `${nameButton('card.vertical')} on ${nameButton('panel.shopCard')} (the Team Items card,
  ${SHOP.itemCard.width} x ${SHOP.itemCard.height} px): the move’s type glyph in its circle (the move slot’s well),
  its name, its generated line and its Silver price where the button was. No Buy button. Its key (I J K L) at the
  top left, as the run screen roster’s`;
const RUN_SHOP_COMMON = `
  ${runShopFact(
    'Frame',
    `${nameButton('panel.clean')} as wide as the team grid; the title in Michroma 24, the line
    under it Michroma 12 in baseTeal.base, a divider under both. The Silver counter top right: the spinning silver coin and
    the count in ${nameButton('font.boldPixels')} 32 (the run screen’s counter)`
  )}
  ${runShopFact(
    'Buttons',
    `${nameButton('button.glitch')}: Reroll (Positive, its free count in the label) and
    Leave (Neutral), at the bottom right. Reroll carries its key (R, the player can bind it) at the top left; Leave has
    none. The line under the title names no key (decision 2026-12-05-228-shop-refusals-and-key-overlays). A Silver
    buy asks nothing (Jess 2026-11-20); a full roster opens
    ${nameButton('run.hud.forgetMove')}. Reroll works in both steps: with no Pokemon chosen the Move Trainer rerolls
    every Pokemon’s offers for one reroll, with one chosen only its four; at 0 rerolls it refuses with “No rerolls
    left”. Decision 2026-12-06-228-shop-steps-and-learn-status`
  )}
  ${runShopFact(
    'Layout',
    `What you choose from comes first, the answer after it, one over the other: the two shops
    mirror each other top to bottom (Jess 2026-11-21). Plan: docs/AI Outputs/Issue-155/155 - Run Shops Layout.md`
  )}
  ${runShopFact(
    'Refusals',
    `Every shop refusal is a red toast (the bad tone), anchored by the refused piece (Base UI’s anchored toast, side
    top, 1500 ms, the Toast page). The shops show no tooltip: the icons and the dimming say what you can do, and the
    toast says why a pick you try is refused. The words: “${RUN_SHOP_STEP_TOASTS.moveMart}”,
    “${RUN_SHOP_STEP_TOASTS.trMart}”, “No rerolls left”, “${RUN_SHOP_STATUS.silver.words()}” and the TR Shop’s status
    words. Decision 2026-12-06-228-shop-steps-and-learn-status`
  )}`;
function moveMartSection() {
  return `<section class="lib-story" data-draft="run.hud.moveMart">
    <h3>${nameButton('run.hud.moveMart')} ${draftTag('composite: the Move Trainer (a board copy)')}</h3>
    ${runShopStates('run.hud.moveMart', moveMartWindow)}
    <dl class="lib-facts">
      ${runShopFact(
        'Pieces',
        `On top, the team of six as ${RUN_SHOP_ROW_FACT}. The chosen one is selected with
        ${nameButton('cursor.ring')} and the portrait’s shimmer; the others never dim. Below, its four offered moves as
        ${RUN_SHOP_CARD_FACT}: picking the card is the buy. A move costs the same on all four cards (the price follows
        the Pokemon’s slots filled, not the move; here Pikachu’s ${RUN_SHOP_TEAM[0].prices.trainer}). If it is above
        your Silver, all four dim, and a pick shows “${RUN_SHOP_STATUS.silver.words()}”`
      )}
      ${runShopFact(
        'Steps',
        `1. On open no Pokemon is chosen: the four cards are empty and dimmed, their keys too. A pick on one shows
        “${RUN_SHOP_STEP_TOASTS.moveMart}”. 2. A click or Enter (Space) on a Pokemon chooses it: the cards fill with its
        offers and its price, and change each time the choice changes. 3. The cursor (keys) or the mouse then moves
        along the cards as anywhere. A fainted Pokemon refuses the choice with
        “${RUN_SHOP_STATUS.fainted.words('Pikachu')}”. Decision 2026-12-06-228-shop-steps-and-learn-status`
      )}
      ${RUN_SHOP_COMMON}
    </dl></section>`;
}
function trMartSection() {
  return `<section class="lib-story" data-draft="run.hud.trMart">
    <h3>${nameButton('run.hud.trMart')} ${draftTag('composite: the TR Shop (a board copy)')}</h3>
    ${runShopStates('run.hud.trMart', trMartWindow)}
    <p>A pick on a Pokemon unable to learn Thunderbolt: the selection on Gyarados, the cards at its price, the red
      toast by its row</p>
    <div class="lib-area-scroll">${runShopStage(
      'run.hud.trMart:refusal',
      runShopWidth(),
      runShopHeight(),
      trMartWindow(true, { cursorIndex: RUN_SHOP_TEAM.length - 1, refused: true })
    )}</div>
    <dl class="lib-facts">
      ${runShopFact(
        'Pieces',
        `On top, four TRs as ${RUN_SHOP_CARD_FACT}, the picture a placeholder TM disc in place of
        the type well. Below, the team of six as ${RUN_SHOP_ROW_FACT}, with a status at the right end of each row:
        picking a Pokemon that can learn it is the buy`
      )}
      ${runShopFact(
        'Steps',
        `1. On open no TR is picked: the six rows are dimmed, their keys too, each showing its status for the TR under
        the cursor or the mouse (here the mouse on Thunderbolt), and the cards show no price. A pick on a row shows
        “${RUN_SHOP_STEP_TOASTS.trMart}”. 2. A click or Enter (Space) on a TR picks it: the other TRs dim, the selection
        (${nameButton('cursor.ring')} and the shimmer) moves down to the Pokemon, and each one able to learn it is no
        longer dimmed. 3. As the selection or the mouse moves along the Pokemon, the cards show that Pokemon’s price
        (here Gengar’s ${RUN_SHOP_TEAM[4].prices.mart}); a click or Enter (Space) gives it the TR and spends the Silver.
        Decision 2026-12-06-228-shop-steps-and-learn-status`
      )}
      ${runShopFact(
        'Status',
        `Jess’s icons at ${RUN_SHOP.teamRow.statusSize} px, tinted by tools/make_learn_status_icons.py, on every row in
        both steps: green able (a Pokemon with four loose moves too: the buy opens the forget popup), grey
        already-knows, red unable for any other reason. In step 2 each Pokemon unable to learn it dims its row and key
        (not the icon). A pick on it shows the red toast by its row, the words naming the Pokemon and the TR:
        “${RUN_SHOP_STATUS.knows.words('{Pokemon}', '{TR}')}”, “${RUN_SHOP_STATUS.cannot.words('{Pokemon}', '{TR}')}”,
        “${RUN_SHOP_STATUS.full.words('{Pokemon}')}”, “${RUN_SHOP_STATUS.fainted.words('{Pokemon}')}”,
        “${RUN_SHOP_STATUS.buffs.words('{Pokemon}')}” (both its buffs sit in bonds) or
        “${RUN_SHOP_STATUS.silver.words()}” (its price is above the Silver). The cursor moving onto it shows no toast.
        Decision 2026-12-06-228-shop-steps-and-learn-status`
      )}
      ${RUN_SHOP_COMMON}
    </dl></section>`;
}
function forgetMoveSection() {
  return `<section class="lib-story" data-draft="run.hud.forgetMove">
    <h3>${nameButton('run.hud.forgetMove')} ${draftTag('popup: choose the move to replace (a board copy)')}</h3>
    <div class="lib-area-scroll">${runShopStage(
      'run.hud.forgetMove:default',
      runShopWidth(),
      runShopHeight(),
      `${moveMartWindow()}${forgetMovePopup()}`
    )}</div>
    <dl class="lib-facts">
      ${runShopFact(
        'Pieces',
        `${nameButton('panel.clean')} over the shop, the screen under it dimmed (ink at 60%) as
        the catch screen’s ask. Its title in Michroma 24 and a baseTeal.base line. The Pokemon’s four slots 2 x 2 as
        ${nameButton('run.hud.playerActive.area')} draws them (${nameButton('panel.slanted')}, the wells and family
        badges), 6 art rows taller so the ring clears the rim, each key (I J K L) at the top left as the HUD’s:
        ${nameButton('cursor.ring')} on the move
        to replace, its slot drawn normally and the others dimmed, as the HUD’s active slot; a bond is disabled,
        darker than the dimmed slots, and the ring skips it. Under them, a wide
        ${nameButton('panel.shopCard')} on the move under the ring: its type well, name and line, updating as the ring
        moves. Cancel (Neutral) at the bottom right, the shops' Leave size`
      )}
      ${runShopFact(
        'Next',
        `Choosing a move opens the Modal page’s Negative ask, “Replace X with Y?”: Replace
        (red) and Go Back (teal), opening on Go Back. Decision
        2026-11-20-155-move-shop-replace-a-move-asks-replace-or-go-back`
      )}
      ${runShopFact(
        'Opens when',
        `A buy into a full roster, from either shop. A free slot learns the move at once, with
        no popup and no ask`
      )}
    </dl></section>`;
}
const runShopTabs = (note, draw) => [{ id: 'unified', title: 'Rough draft', note, draw }];
// #228 added the key overlays, the TR Shop title, the step states, the status icons and the anchored refusals to the
// three approved looks (decisions 2026-12-05-228-shop-refusals-and-key-overlays and
// 2026-12-06-228-shop-steps-and-learn-status); Jess approved them on 2026-12-06
const runShopNote = (decision) =>
  `APPROVED (Jess 2026-11-21): decision ${decision}. The #228 changes APPROVED (Jess 2026-12-06).`;
const FORGET_MOVE_NOTE = runShopNote('2026-11-21-155-run-hud-forget-move-look');
const TR_MART_NOTE = runShopNote('2026-11-21-155-run-hud-tr-mart-look');
const MOVE_MART_NOTE = runShopNote('2026-11-21-155-run-hud-move-mart-look');
const moveMartPage = (tab) => tabbedPage('run.hud.moveMart', runShopTabs(MOVE_MART_NOTE, moveMartSection), tab);
const trMartPage = (tab) => tabbedPage('run.hud.trMart', runShopTabs(TR_MART_NOTE, trMartSection), tab);
const forgetMovePage = (tab) => tabbedPage('run.hud.forgetMove', runShopTabs(FORGET_MOVE_NOTE, forgetMoveSection), tab);
