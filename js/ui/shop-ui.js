/* ============ shop-ui.js: the Move Trainer and TR Shop screens (G.ShopUI; #228) ============
 * Opened by G.Game.openShop when you walk into a shop (js/systems/shops.js), with the run paused. Every buying rule
 * lives in G.Shops (offers, check, buy, reroll); this file only draws and routes input. The pieces come from
 * js/ui/run-shop-kit.js (board tools/library/run-shops-draft.js). Rules: decisions
 * 2026-12-05-228-shop-refusals-and-key-overlays, 2026-12-06-228-shop-steps-and-learn-status and
 * 2026-12-06-228-shop-step-rules-from-the-build-plan. The TR Shop's code id stays 'mart'.
 *   Move Trainer  step 1: pick a Pokemon (the cards are empty and dimmed). Step 2: its four offers at its price; a
 *                 pick on a card buys it. A fainted Pokemon's row dims and refuses.
 *   TR Shop       step 1: pick a TR (the rows are dimmed; each shows its learn status for the TR last under the cursor
 *                 or the mouse). Step 2: the other TRs dim, each row that can learn it lights up, and the cards show
 *                 the price of the row last under the cursor or the mouse; a pick on a lit row buys. A pick on another
 *                 TR changes the TR.
 *   Buy           a free slot buys at once; full slots or a third buff open the forget popup, where a pick on an
 *                 allowed slot asks "Replace X with Y?" (G.UI.ask, opening on Go Back). Go Back returns to the popup;
 *                 Cancel or Esc closes it. After a buy the shop stays in step 2, plays confirm and shows a toast.
 *   Reroll        the button or the reroll key, in each step. The Move Trainer in step 1 rerolls every living
 *                 Pokemon's offers for one reroll. The TR Shop returns to step 1.
 *   Esc           closes the popup; in step 2 returns to step 1; in step 1 closes the shop.
 *   Refusals      a red toast by the refused piece; the shop shows no tooltip.
 * Keys: one menu cursor (arrows, the move keys, Enter, Space, Esc) on keydown; the action keys (swap_1 to swap_6 on
 * the rows, attack_1 to attack_4 on the cards or the popup slots, reroll) each frame through keys().
 */
G.ShopUI = (() => {
  const kit = G.RunShopKit,
    overlay = G.HudOverlay,
    windowKit = G.MenuWindowKit,
    screen = document.getElementById('scr-shop');
  if (!kit || !kit.ready || !overlay || !overlay.ready || !windowKit || !windowKit.ready || !screen)
    return { ready: false, isOpen: false, asking: false, forgetting: false };
  const { html, preact, inputMode } = overlay.kit,
    { RunShopWindow, RunShopTeamRow, RunShopCard, ForgetMovePopup, readMoveSlots, sectionTops, CARD_COUNT } = kit,
    { refuse } = G.Lib.MenuCursor;

  const TEAM_SIZE = 6;
  const LINES = Object.freeze({
    trainer: 'Pick a Pokemon, then a move to learn.',
    mart: 'Pick a TR, then the Pokemon that learns it.',
  });
  const STEP_REFUSALS = Object.freeze({ trainer: 'Pick a Pokemon first', mart: 'Pick a TR first' });
  const NO_REROLLS = 'No rerolls left';
  // each G.Shops.check reason the shop can show: its learn status icon and its words ('Not sold here' cannot occur)
  const LEARN_STATUS = Object.freeze({
    ok: { icon: 'able' },
    'Knows it': { icon: 'already-knows', words: (pokemon, move) => `${pokemon} already knows ${move}` },
    "Can't learn": { icon: 'unable', words: (pokemon, move) => `${pokemon} is unable to learn ${move}` },
    'Every slot is bonded': { icon: 'unable', words: (pokemon) => `${pokemon} already has all slots Bonded.` },
    Fainted: { icon: 'unable', words: (pokemon) => `${pokemon} has fainted and is unable to learn.` },
    '2 buffs already': { icon: 'unable', words: (pokemon) => `${pokemon} already knows two buffs in Bonded slots.` },
    "Can't afford": { icon: 'unable', words: () => 'Not enough Silver.' },
  });

  // { shop, onClose, step, chosen, pickedTr, statusTr, priceRow, forget: { member, moveId } | null, asking, cursor }
  let current = null;

  const roster = () => G.Game.roster || [];
  const memberAt = (index) => roster()[index] || null;
  const isTrShop = () => current.shop.kind === 'mart';
  const nameOf = (member) => member.mon.name;
  const moveName = (moveId) => G.MoveInfo.name(moveId);
  const shownOffers = () =>
    isTrShop()
      ? G.Shops.offers(current.shop)
      : current.chosen == null
        ? []
        : G.Shops.offers(current.shop, memberAt(current.chosen));
  const pickedTrId = () => (current.pickedTr == null ? null : G.Shops.offers(current.shop)[current.pickedTr]);
  const statusOf = (check) => LEARN_STATUS[check.ok ? 'ok' : check.why] || LEARN_STATUS["Can't learn"];
  const refusalOf = (check, member, moveId) =>
    check.ok ? null : statusOf(check).words(nameOf(member), moveName(moveId));
  const busy = () => !current || current.asking;

  // ---------- the refusal and the action of each cursor item ----------
  /** The red toast's words a pick on this item shows instead of acting, or null. */
  function refusalFor(id) {
    const [kind, number] = id.split('-'),
      index = +number;
    if (kind === 'row') {
      const member = memberAt(index);
      if (!member) return null;
      if (!isTrShop()) return member.dead ? LEARN_STATUS.Fainted.words(nameOf(member)) : null;
      if (current.step === 1) return STEP_REFUSALS.mart;
      return refusalOf(G.Shops.check(current.shop, member, pickedTrId()), member, pickedTrId());
    }
    if (kind === 'card' && !isTrShop()) {
      if (current.step === 1) return STEP_REFUSALS.trainer;
      const member = memberAt(current.chosen),
        moveId = shownOffers()[index];
      return moveId ? refusalOf(G.Shops.check(current.shop, member, moveId), member, moveId) : null;
    }
    if (id === 'reroll') return G.Shops.rerollsLeft(current.shop) > 0 ? null : NO_REROLLS;
    return null;
  }

  /** A pick on an item by a click, Enter, Space or an action key: its refusal, or its action. */
  function attempt(id) {
    if (busy()) return;
    const refusal = refusalFor(id);
    if (refusal) return refuse(refusal, current.cursor.elementOf(id), undefined, kit.REFUSAL_TONE);
    act(id);
  }
  function act(id) {
    const [kind, number] = id.split('-'),
      index = +number;
    if (id === 'reroll') return rerollNow();
    if (id === 'leave') return leave();
    if (id === 'forget-cancel') return closePopup();
    if (kind === 'row') return pickRow(index);
    if (kind === 'card') return pickCard(index);
    if (kind === 'slot') return pickSlotNow(index);
  }

  function pickRow(index) {
    const member = memberAt(index);
    if (!member) return;
    if (isTrShop()) return buy(index, pickedTrId());
    current.chosen = index;
    current.step = 2;
    G.Audio.sfx('select');
    draw();
  }
  function pickCard(index) {
    const moveId = shownOffers()[index];
    if (!moveId) return;
    if (!isTrShop()) return buy(current.chosen, moveId);
    current.pickedTr = current.statusTr = index;
    current.step = 2;
    G.Audio.sfx('select');
    // the keys' cursor goes down to the first Pokemon that can learn it, else the first row (A3)
    const learner = roster().findIndex((member) => G.Shops.check(current.shop, member, moveId).ok);
    current.priceRow = Math.max(0, learner);
    if (inputMode.value === 'keys') current.cursor.moveTo('row-' + current.priceRow);
    draw();
  }

  // ---------- buying ----------
  function buy(memberIndex, moveId) {
    const member = memberAt(memberIndex),
      check = G.Shops.check(current.shop, member, moveId);
    if (!check.ok) return;
    if (!check.forget) {
      const couldBond = !!member.bondOptions();
      if (G.Shops.buy(current.shop, member, moveId))
        bought(`${nameOf(member)} learned ${moveName(moveId)}!`, member, couldBond);
      return;
    }
    current.forget = { member: memberIndex, moveId };
    G.Audio.sfx('select');
    current.cursor.moveTo('slot-' + check.allowed[0]);
    draw();
  }
  /** couldBond: whether the member could bond before it learned the move. A held bond it can use only now gets its own
   *  toast (#222). */
  function bought(toastText, member, couldBond) {
    G.Audio.sfx('confirm');
    G.UI.toast(toastText);
    if (G.Game.player.bonds > 0 && !couldBond && member.bondOptions())
      G.UI.toast(`${nameOf(member)} can Bond its moves!`);
    draw();
  }
  /** A pick on an allowed popup slot asks before it replaces (decision 2026-11-20-155-move-shop-replace-a-move-asks-
   *  replace-or-go-back): Replace buys; Go Back returns to the popup. */
  function pickSlotNow(slot) {
    const { member: memberIndex, moveId } = current.forget,
      member = memberAt(memberIndex),
      check = G.Shops.check(current.shop, member, moveId);
    if (!check.ok || !check.forget || !check.allowed.includes(slot)) return;
    const oldName = member.slots[slot].map((move) => G.MoveInfo.name(move.id)).join(' + '),
      couldBond = !!member.bondOptions(),
      shop = current.shop;
    current.asking = true;
    G.Audio.sfx('select');
    draw();
    const question = `Replace ${oldName} with ${moveName(moveId)}?`,
      options = { title: G.Shops.nameOf(shop.kind), ok: 'Replace', cancel: 'Go Back', intent: 'negative' };
    G.UI.ask(question, options).then((replace) => {
      if (!current || current.shop !== shop) return;
      current.asking = false;
      if (replace && G.Shops.buy(shop, member, moveId, slot)) {
        current.forget = null;
        return bought(`${nameOf(member)} forgot ${oldName} and learned ${moveName(moveId)}!`, member, couldBond);
      }
      G.Audio.sfx('back');
      draw();
    });
  }
  function closePopup() {
    current.forget = null;
    G.Audio.sfx('back');
    draw();
  }

  function rerollNow() {
    const tr = isTrShop(),
      member = !tr && current.step === 2 ? memberAt(current.chosen) : null;
    if (!G.Shops.reroll(current.shop, member, roster())) return G.Audio.sfx('error');
    if (tr) {
      current.step = 1;
      current.pickedTr = null;
    }
    G.Audio.sfx('select');
    draw();
  }

  /** Esc: the popup closes; step 2 returns to step 1; step 1 closes the shop. */
  function escape() {
    if (busy()) return;
    if (current.forget) return closePopup();
    if (current.step === 1) return leave();
    current.step = 1;
    current.chosen = current.pickedTr = null;
    G.Audio.sfx('back');
    draw();
  }

  // ---------- drawing ----------
  /** The ids the cursor may sit on now. */
  function eligibleItems() {
    if (!current) return [];
    if (current.forget) {
      const check = G.Shops.check(current.shop, memberAt(current.forget.member), current.forget.moveId);
      return [...(check.allowed || []).map((slot) => 'slot-' + slot), 'forget-cancel'];
    }
    const rowIds = roster().map((member, index) => 'row-' + index),
      cardCount = !isTrShop() && current.step === 1 ? CARD_COUNT : shownOffers().length,
      cardIds = Array.from({ length: cardCount }, (unused, index) => 'card-' + index);
    return [...rowIds, ...cardIds, 'reroll', 'leave'];
  }
  const indexUnder = (prefix) => {
    const at = current.cursor.cursorOn();
    return at && at.startsWith(prefix) ? +at.slice(prefix.length) : null;
  };

  function teamRows(top) {
    const tr = isTrShop(),
      trId = pickedTrId() || (current.statusTr == null ? null : G.Shops.offers(current.shop)[current.statusTr]);
    return roster()
      .slice(0, TEAM_SIZE)
      .map((member, index) => {
        const id = 'row-' + index,
          check = tr && trId ? G.Shops.check(current.shop, member, trId) : null,
          ringHere = current.cursor.isShownOn(id),
          chosen = tr ? current.step === 2 && current.priceRow === index : current.chosen === index;
        return html`<${RunShopTeamRow}
          cursor=${current.cursor}
          id=${id}
          index=${index}
          top=${top}
          member=${{ dex: member.dex, shiny: member.shiny, name: nameOf(member), types: member.mon.types }}
          chosen=${chosen}
          ring=${chosen || ringHere}
          dimmed=${tr ? current.step === 1 || !check || !check.ok : member.dead}
          status=${check ? statusOf(check).icon : null}
          keyLabel=${G.Input.keyLabel('swap_' + (index + 1))}
          refusal=${refusalFor(id)}
          onPick=${() => attempt(id)}
        />`;
      });
  }

  function cards(top) {
    const tr = isTrShop(),
      offers = shownOffers(),
      priceMember = memberAt(tr ? current.priceRow : current.chosen);
    return Array.from({ length: CARD_COUNT }, (unused, index) => {
      const moveId = offers[index],
        stepOneTrainer = !tr && current.step === 1,
        id = moveId || stepOneTrainer ? 'card-' + index : null;
      const check = moveId && priceMember ? G.Shops.check(current.shop, priceMember, moveId) : null,
        showPrice = check && (!tr || current.step === 2);
      const offer = moveId && {
        kind: tr ? 'tr' : 'move',
        moveId,
        type: G.MoveInfo.type(moveId),
        name: moveName(moveId),
        line: G.MoveInfo.desc(moveId),
      };
      return html`<${RunShopCard}
        cursor=${current.cursor}
        id=${id}
        index=${index}
        top=${top}
        offer=${offer}
        price=${showPrice ? check.cost.toLocaleString('en-US') : null}
        dimmed=${tr ? current.step === 2 && index !== current.pickedTr : !!refusalFor('card-' + index)}
        keyLabel=${G.Input.keyLabel('attack_' + (index + 1))}
        refusal=${id ? refusalFor(id) : null}
        onPick=${() => attempt('card-' + index)}
      />`;
    });
  }

  function popup() {
    const { member: memberIndex, moveId } = current.forget,
      member = memberAt(memberIndex),
      check = G.Shops.check(current.shop, member, moveId),
      allowed = check.allowed || [],
      under = indexUnder('slot-'),
      full = member.slots.length >= member.maxMoves,
      line = full
        ? `${nameOf(member)} knows four moves. Pick one to replace with ${moveName(moveId)}.`
        : `${nameOf(member)} knows two buffs. Pick one to replace with ${moveName(moveId)}`;
    return html`<${ForgetMovePopup}
      cursor=${current.cursor}
      slots=${readMoveSlots(member)}
      allowed=${allowed}
      under=${under == null ? allowed[0] : under}
      keyLabels=${[1, 2, 3, 4].map((key) => G.Input.keyLabel('attack_' + key))}
      line=${line}
      onPick=${(slot) => attempt('slot-' + slot)}
      onCancel=${closePopup}
    />`;
  }

  function Screen() {
    if (!current) return null;
    const tr = isTrShop(),
      tops = sectionTops(!tr),
      rowUnder = indexUnder('row-'),
      cardUnder = indexUnder('card-');
    // the TR Shop's status follows the TR last under the cursor or the mouse (A2), its price the row (A4)
    if (tr && cardUnder != null) current.statusTr = cardUnder;
    if (tr && rowUnder != null) current.priceRow = rowUnder;
    const rerollsLeft = G.Shops.rerollsLeft(current.shop);
    return html`<div class="pm-stage run-shop-stage">
      <${RunShopWindow}
        cursor=${current.cursor}
        title=${G.Shops.nameOf(current.shop.kind)}
        line=${LINES[current.shop.kind]}
        silver=${G.Silver.whole}
        reroll=${{
          label: 'Reroll (' + rerollsLeft + ')',
          keyLabel: G.Input.keyLabel('reroll'),
          refusal: refusalFor('reroll'),
          onPress: () => attempt('reroll'),
        }}
        onLeave=${() => attempt('leave')}
      >
        ${teamRows(tops.team)} ${cards(tops.cards)}
      </${RunShopWindow}>
      ${current.forget ? popup() : null}
    </div>`;
  }

  const host = document.createElement('div');
  host.className = 'run-shop-host';
  screen.appendChild(host);
  const fitStage = overlay.kit.fitToStage(host);
  // the version changes on every draw: the signals' Preact hook skips a component whose props did not change
  let drawCount = 0;
  const draw = () => preact.render(html`<${Screen} version=${++drawCount} />`, host);

  function createCursor(home) {
    return windowKit.createMenuCursor({
      host,
      isOpen: () => !!current && !current.asking,
      eligibleItems,
      home,
      press: attempt,
      escape,
    });
  }
  addEventListener('keydown', (event) => current && current.cursor.onKey(event));

  // ---------- open and close ----------
  function open(shop, onClose) {
    current = {
      shop,
      onClose,
      step: 1,
      chosen: null,
      pickedTr: null,
      statusTr: null,
      priceRow: 0,
      forget: null,
      asking: false,
    };
    current.cursor = createCursor(shop.kind === 'mart' ? 'card-0' : 'row-0');
    draw();
    G.UI.show('scr-shop');
    fitStage();
  }

  /** Closes the shop (Leave, Esc in step 1). */
  function leave() {
    if (busy()) return;
    const callback = current.onClose;
    current = null;
    draw();
    G.UI.hide('scr-shop');
    G.Audio.sfx('back');
    if (callback) callback();
  }

  /** Each frame while the shop is open (G.Game routes the keys here): the action keys. Esc, Enter, Space and the
   *  arrows go to the cursor on keydown. */
  function keys() {
    if (busy()) return;
    if (G.Input.action('reroll')) return attempt('reroll');
    for (let key = 1; key <= 4; key++)
      if (G.Input.action('attack_' + key)) return attempt((current.forget ? 'slot-' : 'card-') + (key - 1));
    if (current.forget) return;
    for (let key = 1; key <= TEAM_SIZE; key++) if (G.Input.action('swap_' + key)) return attempt('row-' + (key - 1));
  }

  return {
    ready: true,
    open,
    leave,
    keys,
    pickMember: (index) => current && !current.forget && attempt('row-' + index),
    pickOffer: (index) => current && !current.forget && attempt('card-' + index),
    pickSlot: (index) => current && current.forget && attempt('slot-' + index),
    reroll: () => current && !current.forget && attempt('reroll'),
    get isOpen() {
      return !!current;
    },
    /** The replace dialog is open. */
    get asking() {
      return !!(current && current.asking);
    },
    get forgetting() {
      return !!(current && current.forget);
    },
  };
})();
