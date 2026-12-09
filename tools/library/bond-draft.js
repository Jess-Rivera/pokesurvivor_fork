// tools/library/bond-draft.js: run.hud.bondSelection, the popup that spends a gym win's bond (today js/ui/run-ui.js
// showBond, the scr-bond screen). Jess 2026-11-21: a title and its line, a divider, the team of six with cursor.ring;
// once a Pokemon is picked the ring jumps to its four move slots (run.hud.forgetMove's slots and wide card) and the
// other five dim. A bond cannot be undone, so the last pick asks "Bond move?" (Bond, Cancel). Drawn on its move step,
// the case of a first gym win (two loose moves join); the Add case (one move joins a bond) is in the facts. A board
// copy built from the run shops' pieces (run-shops-draft.js) and the Modal page's dialog: nothing here reads the game.
// A plain script sharing the board's globals; it loads after run-shops-draft.js.
'use strict';
// ---------- looks: brightness ----------
// B1 to B7 (Jess 2026-11-21, docs/AI Outputs/Issue-155/155 - Bond Selection Layout.md). A row or slot you can still
// pick dims to the HUD's inactive brightness; one that cannot bond is darker, as run.hud.forgetMove's disabled bond.
const BOND_LOOK = {
  lit: 1,
  dimmed: AREA.inactiveBrightness,
  disabled: RUN_SHOP.popup.slot.disabledBrightness,
};
// each team row on the move step: the chosen Pokemon lit, the others dimmed, a member with no option (its slots are
// all bonds or skills) disabled
const BOND_TEAM_LOOKS = ['lit', 'dimmed', 'dimmed', 'dimmed', 'dimmed', 'disabled'];
// Pikachu's four loose moves (a first gym win: two join a new bond). pick marks the first move picked (its rim turns
// bond pink, Jess 2026-11-21: one ring only) and the move under cursor.ring, the one the wide card describes
const BOND_SLOTS = [
  {
    key: 'I',
    pick: 'first',
    moves: [{ name: 'Quick Attack', type: 'normal', family: 'melee' }],
  },
  {
    key: 'J',
    pick: 'ring',
    moves: [{ name: 'Thunder Shock', type: 'electric', family: 'projectile' }],
  },
  { key: 'K', moves: [{ name: 'Iron Tail', type: 'steel', family: 'melee' }] },
  { key: 'L', moves: [{ name: 'Surf', type: 'water', family: 'nova' }] },
];
const BOND_TEXT = {
  title: 'Bond moves',
  line: 'Pick a Pokemon, then the moves that will cast together. A bond is permanent.',
  card: 'Casts together with Quick Attack.',
};
// the ask (B1): Bond is a gain, so Positive; it cannot be undone, so it opens on Cancel (Neutral)
const BOND_ASK = {
  intent: 'Positive',
  title: 'Bond move?',
  message: 'Quick Attack and Thunder Shock will cast together.',
  note: 'A bond is permanent.',
  confirm: 'Bond',
  cancel: 'Cancel',
  opensOn: 1,
};

// ---------- the popup: size ----------
// the four slots in one row (Jess 2026-11-21), the HUD's column gap between them: 4 x 210 + 3 x 6 = 858 px, the
// window's width inside its insets, so the row spans the team grid edge to edge
const bondRowWidth = () => 4 * slotWidth() + 3 * AREA.slots.columnGap;
const bondSlotsTop = () => RUN_SHOP.contentTop + runShopTeamHeight() + RUN_SHOP.stack.sectionGap;
const bondCardTop = () => bondSlotsTop() + forgetSlotHeight() + RUN_SHOP.popup.gap;
const bondBackTop = () => bondCardTop() + RUN_SHOP.popup.card.height + RUN_SHOP.popup.gap;
const bondHeight = () => bondBackTop() + SHOP.buttonHeight + RUN_SHOP.inset;

// ---------- the move slots ----------
/** One slot, as run.hud.forgetMove's (taller, no key): lit when it is picked or under the ring, dimmed otherwise. A
 *  bond and the first pick (the bond it is about to join) take the bond pink rim, so only one ring is on screen. */
function bondSlot(slot, id, left, top) {
  const look = RUN_SHOP.popup.slot,
    pink = slot.moves.length > 1 || slot.pick === 'first',
    rim = !slot.moves.length ? 'empty' : pink ? 'bond' : typeRamp(slot.moves[0].type),
    wells = Array.from({ length: AREA.wells.perSlot }, (_, well) => areaWell(slot.moves[well], well)).join(''),
    brightness = slot.pick ? BOND_LOOK.lit : BOND_LOOK.dimmed;
  return `<div class="lib-area-piece" style="${place(left, top)};width:${px(slotWidth())};
    height:${px(forgetSlotHeight())};filter:brightness(${brightness})">
    ${slantedSvg({ id, rim, grid: true, artRows: look.artRows })}
    <div style="${place(0, look.wellTop - AREA.wells.top)};width:100%;height:${px(slotHeight())}">${wells}</div></div>`;
}
/** The four slots in one row, centred under the team, cursor.ring on the move under the cursor. stageId keeps the
 *  slots' pattern ids apart when the page draws the popup twice. */
function bondSlots(stageId) {
  const size = AREA.wells.size,
    left = (runShopWidth() - bondRowWidth()) / 2,
    y = bondSlotsTop();
  return BOND_SLOTS.map((slot, index) => {
    const x = left + index * (slotWidth() + AREA.slots.columnGap),
      ringLeft = x + AREA.wells.first - size / 2,
      ring = slot.pick === 'ring' ? withRing(ringLeft, y + RUN_SHOP.popup.slot.wellTop, size, '') : '';
    return bondSlot(slot, `bond-${stageId}-${index}`, x, y) + ring;
  }).join('');
}

// ---------- the popup ----------
function bondPopup(stageId) {
  const width = runShopWidth(),
    inset = RUN_SHOP.inset,
    header = RUN_SHOP.header,
    backWidth = RUN_SHOP.buttons.leave, // the shops' Leave size, as run.hud.forgetMove's Cancel
    ringed = BOND_SLOTS.find((slot) => slot.pick === 'ring').moves[0],
    card = { move: ringed, line: BOND_TEXT.card, width: bondRowWidth() };
  return cleanBox(
    0,
    0,
    width,
    bondHeight(),
    `${shopText(BOND_TEXT.title, 24, SHOP_COLOURS.text, place(inset, header.titleTop))}
    ${shopText(BOND_TEXT.line, SHOP.text.line, SHOP_COLOURS.name, place(inset, header.lineTop))}
    ${divider(inset, inset, header.dividerTop)}
    ${runShopTeam(RUN_SHOP.contentTop, (index) => ({ brightness: BOND_LOOK[BOND_TEAM_LOOKS[index]] }))}
    ${bondSlots(stageId)}
    ${forgetCard((width - bondRowWidth()) / 2, bondCardTop(), card)}
    ${shopButton('Back', 'Neutral', backWidth, { style: place(width - inset - backWidth, bondBackTop()) })}`
  );
}
/** The ask over the popup, the popup dimmed under it (ink at 60%, as the catch screen's ask). */
const bondAsk = () =>
  `<div style="position:absolute;inset:0;background:${rgbaOf(greyTone('ink'), 0.6)};z-index:10"></div>
    <div style="position:absolute;inset:0;z-index:11;display:flex;align-items:center;justify-content:center">
    ${modalHtml(BOND_ASK)}</div>`;

// ---------- step 1 options (#222, Jess 2026-12-09: show both) ----------
// The team step, the ring on Pikachu's face. Option A: the four slots empty and dimmed, as the Move Trainer's empty
// step 1 cards. Option B: the slots of the row under the cursor, dimmed, as a preview. Both: no card (empty space
// until a move is picked, Jess 2026-12-09) and no Back (the team step is the first step).
const BOND_EMPTY_SLOTS = BOND_SLOTS.map((slot) => ({ key: slot.key, moves: [] }));
const BOND_PREVIEW_SLOTS = BOND_SLOTS.map((slot) => ({ key: slot.key, moves: slot.moves }));
function bondStepOnePopup(stageId, slots) {
  const width = runShopWidth(),
    inset = RUN_SHOP.inset,
    header = RUN_SHOP.header,
    left = (width - bondRowWidth()) / 2,
    rowTeam = (index) => ({ chosen: index === 0, brightness: BOND_LOOK[index === 5 ? 'disabled' : 'lit'] });
  return cleanBox(
    0,
    0,
    width,
    bondHeight(),
    `${shopText(BOND_TEXT.title, 24, SHOP_COLOURS.text, place(inset, header.titleTop))}
    ${shopText(BOND_TEXT.line, SHOP.text.line, SHOP_COLOURS.name, place(inset, header.lineTop))}
    ${divider(inset, inset, header.dividerTop)}
    ${runShopTeam(RUN_SHOP.contentTop, rowTeam)}
    ${slots
      .map((slot, index) =>
        bondSlot(slot, `bond-${stageId}-${index}`, left + index * (slotWidth() + AREA.slots.columnGap), bondSlotsTop())
      )
      .join('')}`
  );
}
function bondStepOneSection() {
  const width = runShopWidth(),
    height = bondHeight();
  return `<section class="lib-story" data-draft="run.hud.bondSelection">
    <h3>${nameButton('run.hud.bondSelection')} ${draftTag('step 1 options (a board copy)')}</h3>
    <h4>A: the slots empty and dimmed (the Move Trainer's empty step 1 cards)</h4>
    <div class="lib-area-scroll">${runShopStage(
      'run.hud.bondSelection:step-one-empty',
      width,
      height,
      bondStepOnePopup('one-empty', BOND_EMPTY_SLOTS)
    )}</div>
    <h4>B: the slots of the row under the cursor (Pikachu), dimmed, as a preview</h4>
    <div class="lib-area-scroll">${runShopStage(
      'run.hud.bondSelection:step-one-preview',
      width,
      height,
      bondStepOnePopup('one-preview', BOND_PREVIEW_SLOTS)
    )}</div>
    <dl class="lib-facts">
      ${bondFact('Both', 'The ring on the face of the row under the cursor. Gyarados (bottom right) cannot bond: darker, and the ring skips it. No card and no Back on this step')}
      ${bondFact('B', 'The slots follow the cursor or the mouse: a move to another row shows that row’s slots')}
    </dl></section>`;
}

// ---------- the page ----------
const bondFact = (title, body) => `<dt>${title}</dt><dd>${body}</dd>`;
function bondSelectionSection() {
  const width = runShopWidth(),
    height = bondHeight();
  return `<section class="lib-story" data-draft="run.hud.bondSelection">
    <h3>${nameButton('run.hud.bondSelection')} ${draftTag('popup: spend a gym win\u2019s bond (a board copy)')}</h3>
    <h4>The move step: Pikachu picked, Quick Attack picked first (pink rim), the ring on Thunder Shock</h4>
    <div class="lib-area-scroll">${runShopStage(
      'run.hud.bondSelection:default',
      width,
      height,
      bondPopup('step')
    )}</div>
    <h4>The last pick asks</h4>
    <div class="lib-area-scroll">${runShopStage(
      'run.hud.bondSelection:ask',
      width,
      height,
      `${bondPopup('ask')}${bondAsk()}`
    )}</div>
    <dl class="lib-facts">
      ${bondFact(
        'Opens when',
        `The gym leader is beaten and the team holds a bond, over the arena with the screen
        dimmed (ink at 60%). A bond belongs to the team: any living member that can bond may take it. With only one, the
        team step is skipped and the popup opens on its moves`
      )}
      ${bondFact(
        'Pieces',
        `${nameButton('panel.clean')} as wide as the run shops, the title in Michroma 24, its line in
        baseTeal.base, a divider. The team of six as ${nameButton('run.hud.moveMart')}\u2019s rows with
        ${nameButton('cursor.ring')} on the face. Once a Pokemon is picked the ring jumps to its four slots, drawn as
        ${nameButton('run.hud.forgetMove')}\u2019s but in one row (the team grid\u2019s width), and the other rows
        dim to ${BOND_LOOK.dimmed * 100}%; a member that cannot bond (every slot a bond or a skill) is darker
        (${BOND_LOOK.disabled * 100}%) and the ring skips it. Under the slots the ${nameButton('panel.shopCard')}, as
        wide as the row, on the ringed move says what it will cast with. Back (Neutral) at the bottom right, the
        shops\u2019 Leave size`
      )}
      ${bondFact(
        'Two picks',
        `No bond yet (a first gym win): two loose moves join a new slot. The first pick\u2019s rim
        turns bond pink (the bond it will join) while ${nameButton('cursor.ring')} moves to the second; one ring only.
        The picked and ringed slots are lit, the rest dimmed. A skill never bonds, so its slot is disabled`
      )}
      ${bondFact(
        'Adding',
        `A bond of 2 or 3 moves already: one loose move joins it (4 at most). The bond is lit as the
        target in its pink rim but cannot be picked; the ring moves over the loose moves only`
      )}
      ${bondFact(
        'Ask',
        `The last pick opens the Modal page\u2019s dialog: \u201cBond move?\u201d with Bond (Positive, a
        gain) and Cancel (Neutral), opening on Cancel since a bond cannot be undone. Cancel returns to the slots`
      )}
      ${bondFact(
        'Back',
        `Returns to the team (and clears a first pick); hidden when the team step was skipped.
        There is no way to leave without bonding, as today`
      )}
    </dl></section>`;
}
const BOND_NOTE = 'APPROVED (Jess 2026-11-21): decision 2026-11-21-155-run-hud-bond-selection-look.';
const bondSelectionPage = (tab) =>
  tabbedPage(
    'run.hud.bondSelection',
    [
      { id: 'unified', title: 'Rough draft', note: BOND_NOTE, draw: bondSelectionSection },
      { id: 'step-one', title: 'Step 1: A or B', draw: bondStepOneSection },
    ],
    tab
  );
