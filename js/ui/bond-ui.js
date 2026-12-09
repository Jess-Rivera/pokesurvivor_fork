/* ============ bond-ui.js: the bond screen (G.BondUI; #222) ============
 * Spends one of the team's bonds (a gym win pays one): moves that share a slot cast together. Opened by G.Game, over the
 * run or over the pause menu; this file draws and routes input, and G.Game spends the bond (onBond). Rules: decision
 * 2026-12-09-222-bond-pick-slice-opening. Board: tools/library/bond-draft.js. The pieces: js/ui/run-shop-kit.js.
 *   Step 1  pick a Pokemon (the four slots are empty and dimmed). Later or Esc leaves and keeps the bond.
 *   Step 2  pick the moves: two loose ones make a new bond, or one joins the bond the Pokemon has. A pick on another
 *           team row changes the Pokemon; a second press on the first picked move clears it. Back or Esc clears the
 *           first pick, then returns to step 1.
 *   Ask     the last pick asks "Bond move?" (G.UI.ask), opening on Cancel since a bond is permanent.
 *   Refusals  a row or a slot that cannot bond is dark; a pick on it shows its reason in a red toast by it.
 * Keys: one menu cursor (arrows, the move keys, Enter, Space, Esc) on keydown; swap_1 to swap_6 on the rows and
 * attack_1 to attack_4 on the slots each frame through keys().
 */
G.BondUI = (() => {
  const kit = G.RunShopKit,
    overlay = G.HudOverlay,
    windowKit = G.MenuWindowKit,
    screen = document.getElementById('scr-bond');
  if (!kit || !kit.ready || !overlay || !overlay.ready || !windowKit || !windowKit.ready || !screen)
    return { ready: false };
  const { html, preact, inputMode } = overlay.kit,
    { CleanPanel } = G.Lib.Panel,
    { refuse } = G.Lib.MenuCursor,
    { RUN_SHOP, WINDOW, SLOT, RunShopHeader, RunShopButton, RunShopTeamRow, MoveSlot, MoveCard, readMoveSlots } = kit;

  const TEAM_SIZE = 6,
    SLOT_COUNT = 4,
    GRID_COLUMNS = RUN_SHOP.stack.columns;
  const BRIGHTNESS = Object.freeze({
    lit: 1,
    dimmed: RUN_SHOP.popup.brightness.inactive,
    refused: RUN_SHOP.popup.brightness.bond,
  });
  const TEXT = Object.freeze({
    title: 'Bond moves',
    line: 'Pick a Pokemon, then the moves that will cast together. A bond is permanent.',
  });
  const REFUSALS = Object.freeze({
    needsTwo: 'Needs two unbonded moves. Learn another first.',
    nothingToAdd: 'No move left to add. Learn another first.',
    full: 'This bond is full. Learn two unbonded moves to start another.',
    fainted: "Fainted Pokémon can't bond. Pick another.",
    skill: "Skills can't bond. Pick a move.",
    bonded: 'Already bonded. Pick an unbonded move.',
  });

  // where each section sits in the window, top to bottom: the team, the four slots in a row, the move card, the button
  const PLACES = (() => {
    const { contentTop, inset, stack, popup, buttons } = RUN_SHOP,
      slots = contentTop + WINDOW.teamHeight + stack.sectionGap,
      card = slots + SLOT.height + popup.gap,
      button = card + popup.card.height + popup.gap;
    return Object.freeze({ team: contentTop, slots, card, button, height: button + buttons.height + inset });
  })();
  const slotLeft = (index) => RUN_SHOP.inset + index * (SLOT.width + RUN_SHOP.popup.slot.columnGap);

  // { members, onBond, onClose, chosen (a member's index, or null in step 1), first (the first picked slot's index, or
  //   null), asking, cursor }
  let current = null;

  const memberAt = (index) => current.members[index] || null;
  const chosenMember = () => (current.chosen == null ? null : memberAt(current.chosen));
  const isFirstStep = () => current.chosen == null;
  const moveName = (move) => G.MoveInfo.name(move.id);
  const namesOf = (moves) => moves.map(moveName).join(' + ');
  const busy = () => !current || current.asking;

  // ---------- refusals ----------
  /** Why this Pokemon cannot bond now, or null. */
  function memberRefusal(member) {
    if (member.dead) return REFUSALS.fainted;
    if (member.bondOptions()) return null;
    const sizes = member.slots.map((group) => group.length),
      max = G.PlayerEntity.BOND_MAX;
    if (sizes.some((size) => size > 1 && size < max)) return REFUSALS.nothingToAdd;
    return sizes.some((size) => size >= max) ? REFUSALS.full : REFUSALS.needsTwo;
  }
  /** Why the move in this slot cannot bond, or null. */
  function slotRefusal(member, index) {
    if (member.slots[index].length > 1) return REFUSALS.bonded;
    return member.skillAt(index) ? REFUSALS.skill : null;
  }
  function refusalFor(id) {
    const [kind, number] = id.split('-'),
      index = +number;
    if (kind === 'row') return memberAt(index) ? memberRefusal(memberAt(index)) : null;
    const member = chosenMember();
    return kind === 'slot' && member && member.slots[index] ? slotRefusal(member, index) : null;
  }

  // ---------- picks ----------
  /** A pick on an item by a click, Enter, Space or an action key: its refusal, or its action. */
  function attempt(id) {
    if (busy()) return;
    const refusal = refusalFor(id);
    if (refusal) return refuse(refusal, current.cursor.elementOf(id), undefined, kit.REFUSAL_TONE);
    const [kind, number] = id.split('-');
    if (kind === 'back') back();
    else if (kind === 'row') pickRow(+number);
    else if (kind === 'slot') pickSlot(+number);
  }
  function pickRow(index) {
    if (!memberAt(index) || index === current.chosen) return;
    current.chosen = index;
    current.first = null;
    G.Audio.sfx('select');
    moveCursorToPickableSlot();
    draw();
  }
  function pickSlot(index) {
    const member = chosenMember();
    if (!member || !member.slots[index]) return;
    const adding = member.bondOptions().mode === 'add';
    if (adding || (current.first != null && current.first !== index)) return askBond(index);
    current.first = current.first === index ? null : index;
    G.Audio.sfx('select');
    if (current.first != null) moveCursorToPickableSlot();
    draw();
  }
  /** By keys, the cursor goes to the first slot that can still be picked. */
  function moveCursorToPickableSlot() {
    if (inputMode.value !== 'keys') return;
    const member = chosenMember(),
      index = member.slots.findIndex((group, slot) => slot !== current.first && !slotRefusal(member, slot));
    if (index >= 0) current.cursor.moveTo('slot-' + index);
  }
  /** The last pick: "Bond move?". Bond spends the bond and closes the screen; Cancel returns to the slots. */
  function askBond(index) {
    const session = current,
      member = chosenMember(),
      option = member.bondOptions(),
      move = member.slots[index][0],
      firstMove = session.first == null ? null : member.slots[session.first][0],
      partner = option.group ? namesOf(option.group) : moveName(firstMove);
    session.asking = true;
    G.Audio.sfx('select');
    draw();
    const options = {
      title: 'Bond move?',
      ok: 'Bond',
      cancel: 'Cancel',
      note: 'A bond is permanent.',
      intent: 'positive',
      opensOnCancel: true,
    };
    G.UI.ask(`${partner} and ${moveName(move)} will cast together.`, options).then((confirmed) => {
      if (current !== session) return;
      session.asking = false;
      if (!confirmed) return draw();
      session.onBond(member, option, firstMove ? [firstMove, move] : [move]);
      close();
    });
  }

  /** Back and Esc: clear the first pick, then return to the team step, then leave. */
  function back() {
    if (busy()) return;
    G.Audio.sfx('back');
    if (isFirstStep()) return close();
    if (current.first != null) current.first = null;
    else {
      current.cursor.moveTo('row-' + current.chosen);
      current.chosen = null;
    }
    draw();
  }

  // ---------- drawing ----------
  function eligibleItems() {
    if (!current) return [];
    const member = chosenMember(),
      rows = current.members.map((each, index) => 'row-' + index),
      slots = member ? member.slots.map((group, index) => 'slot-' + index) : [];
    return [...rows, ...slots, 'back'];
  }
  /** Where the arrows go: the team in its grid, then the chosen Pokemon's slots in their row, then the button. Sideways
   *  stays in its own row of pieces. */
  function nextItem(from, directionX, directionY) {
    const [kind, number] = from.split('-'),
      index = +number;
    if (kind === 'row') return nextFromRow(index, directionX, directionY);
    if (kind === 'slot') return nextFromSlot(index, directionX, directionY);
    if (directionY >= 0) return null; // the button: only Up leaves it
    return isFirstStep() ? lastLineRow(GRID_COLUMNS - 1) : 'slot-' + (chosenMember().slots.length - 1);
  }
  function nextFromRow(index, directionX, directionY) {
    const column = index % GRID_COLUMNS;
    if (directionX) {
      const isInside = column + directionX >= 0 && column + directionX < GRID_COLUMNS;
      return isInside ? 'row-' + (index + directionX) : null; // past the last Pokemon: not an item, so no step
    }
    const next = index + directionY * GRID_COLUMNS;
    if (next < 0) return null;
    if (memberAt(next)) return 'row-' + next;
    if (isFirstStep()) return 'back';
    const slotCount = chosenMember().slots.length,
      nearest = Math.round((column * (SLOT_COUNT - 1)) / (GRID_COLUMNS - 1));
    return 'slot-' + Math.min(slotCount - 1, nearest);
  }
  function nextFromSlot(index, directionX, directionY) {
    if (directionX) return 'slot-' + (index + directionX);
    if (directionY > 0) return 'back';
    return lastLineRow(Math.round((index * (GRID_COLUMNS - 1)) / (SLOT_COUNT - 1)));
  }
  /** The team row in the grid's last line nearest a column. */
  function lastLineRow(column) {
    const last = current.members.length - 1,
      lineStart = last - (last % GRID_COLUMNS);
    return 'row-' + Math.min(last, lineStart + column);
  }
  /** The slot under the keys' cursor or the mouse, or null. */
  function slotUnderCursor() {
    const at = current.cursor.cursorOn();
    return at && at.startsWith('slot-') ? +at.slice('slot-'.length) : null;
  }

  function rowBrightness(index, refusal) {
    if (refusal) return BRIGHTNESS.refused;
    return isFirstStep() || index === current.chosen ? BRIGHTNESS.lit : BRIGHTNESS.dimmed;
  }
  const teamRows = () =>
    current.members.map((member, index) => {
      const id = 'row-' + index,
        refusal = memberRefusal(member);
      return html`<${RunShopTeamRow}
        key=${id}
        cursor=${current.cursor}
        id=${id}
        index=${index}
        top=${PLACES.team}
        member=${{ dex: member.dex, shiny: member.shiny, name: member.mon.name, types: member.mon.types }}
        chosen=${index === current.chosen}
        ring=${current.cursor.isShownOn(id)}
        brightness=${rowBrightness(index, refusal)}
        keyLabel=${G.Input.keyLabel('swap_' + (index + 1))}
        refusal=${refusal}
        onPick=${() => attempt(id)}
      />`;
    });

  function slotBrightness(isLit, refusal) {
    if (refusal) return BRIGHTNESS.refused;
    return isLit ? BRIGHTNESS.lit : BRIGHTNESS.dimmed;
  }
  /** Slot `index` of the row: a move or a bond, with the bond pink rim on the first pick; empty in step 1 and past the
   *  Pokemon's last move. */
  function slotPiece(index, under) {
    const member = chosenMember(),
      slot = member && readMoveSlots(member)[index];
    if (!slot)
      return html`<${MoveSlot}
        key=${'slot-' + index}
        cursor=${current.cursor}
        slot=${kit.EMPTY_SLOT}
        left=${slotLeft(index)}
        top=${PLACES.slots}
        brightness=${BRIGHTNESS.dimmed}
      />`;
    const refusal = slotRefusal(member, index),
      picked = index === current.first;
    return html`<${MoveSlot}
      key=${'slot-' + index}
      cursor=${current.cursor}
      id=${'slot-' + index}
      slot=${picked ? { ...slot, rim: kit.BOND_RIM } : slot}
      left=${slotLeft(index)}
      top=${PLACES.slots}
      under=${index === under}
      picked=${picked}
      brightness=${slotBrightness(picked || index === under, refusal)}
      keyLabel=${G.Input.keyLabel('attack_' + (index + 1))}
      refusal=${refusal}
      onPick=${() => attempt('slot-' + index)}
    />`;
  }
  /** What the move under the cursor would cast with; nothing before there is a bond or a first pick to join. */
  function joinCard(under) {
    const member = chosenMember();
    if (!member || under == null || !member.slots[under] || under === current.first) return null;
    const option = member.bondOptions(),
      firstPick = current.first == null ? null : member.slots[current.first],
      joins = (option && option.group) || firstPick;
    if (!joins || slotRefusal(member, under)) return null;
    return html`<${MoveCard}
      left=${RUN_SHOP.inset}
      top=${PLACES.card}
      width=${WINDOW.width - 2 * RUN_SHOP.inset}
      move=${readMoveSlots(member)[under].moves[0]}
      line=${`Casts together with ${namesOf(joins)}.`}
    />`;
  }

  function Screen() {
    if (!current) return null;
    const under = slotUnderCursor();
    return html`<div
      class="pm-stage run-shop-stage"
      data-bond-step=${isFirstStep() ? 1 : 2}
      data-chosen=${current.chosen}
    >
      <${CleanPanel}
        className="run-shop-window"
        style=${{
          left: (RUN_SHOP.stage.width - WINDOW.width) / 2 + 'px',
          top: (RUN_SHOP.stage.height - PLACES.height) / 2 + 'px',
          width: WINDOW.width + 'px',
          height: PLACES.height + 'px',
        }}
      >
        <${RunShopHeader} title=${TEXT.title} line=${TEXT.line} />
        ${teamRows()}
        ${Array.from({ length: SLOT_COUNT }, (unused, index) => slotPiece(index, under))}
        ${joinCard(under)}
        <${RunShopButton}
          cursor=${current.cursor}
          left=${WINDOW.width - RUN_SHOP.inset - RUN_SHOP.buttons.leave}
          top=${PLACES.button}
          button=${{
            id: 'back',
            label: isFirstStep() ? 'Later' : 'Back',
            intent: 'neutral',
            width: RUN_SHOP.buttons.leave,
            onPress: () => attempt('back'),
          }}
        />
      </${CleanPanel}>
    </div>`;
  }

  const host = document.createElement('div');
  host.className = 'run-shop-host';
  screen.appendChild(host);
  const fitStage = overlay.kit.fitToStage(host);
  // the version changes on every draw: the signals' Preact hook skips a component whose props did not change
  let drawCount = 0;
  const draw = () => preact.render(html`<${Screen} version=${++drawCount} />`, host);

  addEventListener('keydown', (event) => current && current.cursor.onKey(event));

  // ---------- open and close ----------
  /** members: the team. onBond(member, option, moves) spends the bond on that member (option: its bondOptions());
   *  onClose() runs once the screen has closed, with or without a bond. */
  function open(members, { onBond, onClose }) {
    current = { members: members.slice(0, TEAM_SIZE), onBond, onClose, chosen: null, first: null, asking: false };
    current.cursor = windowKit.createMenuCursor({
      host,
      isOpen: () => !busy(),
      eligibleItems,
      nextItem,
      home: 'row-0',
      press: attempt,
      escape: back,
    });
    const able = current.members.findIndex((member) => !memberRefusal(member));
    if (able > 0) current.cursor.moveTo('row-' + able);
    draw();
    G.UI.show('scr-bond');
    fitStage();
  }
  function close() {
    const { onClose } = current;
    current = null;
    draw();
    G.UI.hide('scr-bond');
    onClose();
  }

  /** Each frame while the screen is open (G.Game routes the keys here): the team and attack keys. */
  function keys() {
    if (busy()) return;
    for (let key = 1; key <= current.members.length; key++)
      if (G.Input.action('swap_' + key)) return attempt('row-' + (key - 1));
    const member = chosenMember(),
      slotCount = member ? member.slots.length : 0;
    for (let key = 1; key <= slotCount; key++) if (G.Input.action('attack_' + key)) return attempt('slot-' + (key - 1));
  }

  return { ready: true, open, keys };
})();
