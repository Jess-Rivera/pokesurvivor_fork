/* ============ run-shop-kit.js: the run shops' library pieces (G.RunShopKit, #228) ============
 * The Move Trainer and TR Shop screens (js/ui/shop-ui.js) draw from these pieces. Board: tools/library/run-shops-draft.js
 * (run.hud.moveMart, run.hud.trMart, run.hud.forgetMove), approved by Jess on 2026-12-06. Props only: the pieces never
 * read game state; the screen passes every name, colour, price and refusal.
 *   RunShopWindow    panel.clean, the title, the line under it, the Silver counter, a divider, Reroll and Leave
 *                    (button.glitch through G.MenuWindowKit's CursorButton). Reroll carries its key; Leave none.
 *   RunShopHeader    the window's title, line and divider; RunShopButton: one of its buttons with its key. The
 *                    level-up screen (js/ui/level-up-screen.js, #238) builds its own window from these two, KeyOverlay,
 *                    cursorItem and TypeWell.
 *   RunShopTeamRow   run.hud.teamSlot's box (panel.pixel in the first type, the second type on the right) 6 art rows
 *                    taller, portrait.round (state selected), the name, chip.type per type, cursor.ring, the key, and
 *                    the TR Shop's learn status icon at the right end
 *   RunShopCard      card.vertical on panel.shopCard: a picture (the move's type well, or the TR disc), the name, the
 *                    line, the Silver price in the button's place, the key. An empty card is a dimmed blank card.
 *   ForgetMovePopup  run.hud.forgetMove: panel.clean over the dimmed shop, the four move slots 2 x 2 (panel.slanted,
 *                    6 art rows taller than the HUD's), a wide panel.shopCard on the slot under the ring, Cancel
 *   MoveSlot, MoveCard  that popup's slot and its wide card; the bond screen (js/ui/bond-ui.js, #222) draws them too
 *   readMoveSlots    one Pokemon's four slots in the popup's shape (the HUD's readSlots reads only the active
 *                    Pokemon and keeps a cache)
 * Every item the cursor can sit on carries data-cursor-id, and a refused one data-refusal and data-refusal-tone (the
 * shared cursor's contract, #228 Part 2). The popup slot is the second copy of the HUD slot's look
 * (js/ui/hud-player-panel.js Slot); a third copy extracts one shared piece. Style: css/bw-run-shops.css.
 */
G.RunShopKit = (() => {
  const overlay = G.HudOverlay,
    library = G.Lib || {},
    windowKit = G.MenuWindowKit;
  const pieces = [library.Panel, library.Chip, library.Cursor, library.Well, library.MenuCursor];
  if (!overlay || !overlay.ready || !windowKit || !windowKit.ready || !pieces.every((piece) => piece && piece.ready))
    return { ready: false };
  const { html, typeColours, RoundPortrait, portraitSource, portraitFallback, SlantedPanel, IconCanvas } = overlay.kit;
  const { PixelPanel, CleanPanel, VerticalCard, CARD, cardButtonPlace } = library.Panel,
    { TypeChip } = library.Chip,
    { CursorRing } = library.Cursor,
    { Well } = library.Well,
    { refuse } = library.MenuCursor,
    { PATTERNS } = library.Pixels,
    { CursorButton } = windowKit;

  // ---------- sizes and places (stage px; the board's RUN_SHOP, TEAM_SLOT, SHOP.itemCard and AREA) ----------
  const RUN_SHOP = Object.freeze({
    stage: { width: 1920, height: 1080 },
    inset: 24,
    header: { titleTop: 18, lineTop: 50, dividerTop: 76 },
    contentTop: 92,
    cardGap: 12,
    stack: { columns: 3, columnGap: 12, rowGap: 10, sectionGap: 16 },
    // the team row: run.hud.teamSlot's 139 art px box, 38 art rows (6 taller) at 2 px; its face, name and key places
    teamRow: { artWidth: 139, artRows: 38, artPixel: 2, faceLeft: 18, faceSize: 44, faceStroke: 2, textLeft: 72 },
    teamText: { nameTop: 18, chipsTop: 41, chipGap: 6, statusRight: 20, statusSize: 30 },
    key: { left: -2, top: 0, size: 20 }, // Silver 20 at the piece's top left, as the run screen roster's keys
    // the Team Items card (Jess 2026-11-20): the Pokeballs card 256 px tall, its text clean in Michroma
    card: {
      ...CARD,
      height: 256,
      nameTop: 98,
      descriptionTop: 122,
      nameSize: 14,
      descriptionSize: 12,
      lineHeight: 16,
      buttonWidth: 140,
      buttonHeight: 36,
    },
    price: { coin: 16, gap: 6, size: 16 },
    typeWell: 64,
    silver: { coin: 32, gap: 8, top: 14, size: 32 },
    buttons: { reroll: 220, leave: 156, gap: 16, height: 54 },
    title: { size: 24 },
    popup: {
      padding: 28,
      header: { titleTop: 24, lineTop: 64, dividerTop: 106 },
      slotsTop: 122,
      gap: 16,
      // the HUD slot (105 x 22 art px at 2 px) 6 art rows taller, its wells 6 px lower
      slot: { artWidth: 105, artRows: 28, artPixel: 2, columnGap: 6, rowGap: 4, wellTop: 12 },
      wells: { size: 32, first: 47, perSlot: 4, badge: 14 },
      brightness: { inactive: 0.5, bond: 0.25 },
      card: { height: 96, inset: 16, textGap: 14, nameTop: 18, lineTop: 42 },
    },
    dimmed: 0.45, // a dimmed card or row (the Shop's card)
    screenShade: 0.6, // the shop under the popup: ink at 60%
  });
  const ROW_WIDTH = RUN_SHOP.teamRow.artWidth * RUN_SHOP.teamRow.artPixel, // 278
    ROW_HEIGHT = RUN_SHOP.teamRow.artRows * RUN_SHOP.teamRow.artPixel, // 76
    ROWS = 2,
    WINDOW_WIDTH =
      2 * RUN_SHOP.inset + RUN_SHOP.stack.columns * ROW_WIDTH + (RUN_SHOP.stack.columns - 1) * RUN_SHOP.stack.columnGap,
    TEAM_HEIGHT = ROWS * ROW_HEIGHT + RUN_SHOP.stack.rowGap,
    CARD_COUNT = 4,
    WINDOW_HEIGHT =
      RUN_SHOP.contentTop +
      TEAM_HEIGHT +
      RUN_SHOP.stack.sectionGap +
      RUN_SHOP.card.height +
      RUN_SHOP.stack.sectionGap +
      RUN_SHOP.buttons.height +
      RUN_SHOP.inset;
  const SLOT_WIDTH = RUN_SHOP.popup.slot.artWidth * RUN_SHOP.popup.slot.artPixel,
    SLOT_HEIGHT = RUN_SHOP.popup.slot.artRows * RUN_SHOP.popup.slot.artPixel,
    SLOTS_WIDTH = 2 * SLOT_WIDTH + RUN_SHOP.popup.slot.columnGap,
    SLOTS_HEIGHT = 2 * SLOT_HEIGHT + RUN_SHOP.popup.slot.rowGap;
  const STATUS_ICONS = 'assets/icons/learn-status/',
    TYPE_GLYPHS = 'assets/icons/types/',
    BOND_RIM = G.Tokens.ramp('color.pink'),
    // an empty slot: no move and the HUD's empty rim
    EMPTY_SLOT = Object.freeze({
      moves: [],
      rim: {
        light: G.Tokens.color('color.grey.raised'),
        base: G.Tokens.color('color.grey.panel'),
        dark: G.Tokens.color('color.grey.panel'),
      },
    }),
    REFUSAL_TONE = 'bad'; // every shop refusal is red (decision 2026-12-06-228-shop-steps-and-learn-status)
  const px = (value) => value + 'px';
  const place = (left, top) => ({ left: px(left), top: px(top) });
  /** A Silver or BoldPixels face's size and its outline pixel (css/hud-overlay.css .hud-face). */
  const face = (size, pixelsPerEm) => ({ '--face-size': px(size), '--face-pixel': px(size / pixelsPerEm) });
  const SILVER_PER_EM = 10,
    DIGITS_PER_EM = 16;
  const glyphOf = (type) => TYPE_GLYPHS + type.charAt(0).toUpperCase() + type.slice(1) + '_icon.png';
  // A type glyph's gap to its well's edge, a share of the well: the HUD slot's (css/hud-overlay.css .hud-well img, 2 of
  // 32 px each side), so the glyph clears the ring at every size (#258)
  const TYPE_GLYPH_INSET = 2 / 32;

  /** The handlers and attributes of an item the cursor can sit on: hover moves the cursor; a click refuses (the
   *  refusal's red toast by the item) or picks. */
  function cursorItem(cursor, id, refusal, onPick) {
    return {
      'data-cursor-id': id,
      'data-refusal': refusal || undefined,
      'data-refusal-tone': refusal ? REFUSAL_TONE : undefined,
      onMouseEnter: () => cursor.hover(id),
      onMouseLeave: () => cursor.hover(null),
      onClick: (event) => (refusal ? refuse(refusal, event.currentTarget, undefined, REFUSAL_TONE) : onPick()),
    };
  }
  /** A key overlay (Silver 20) at a piece's top left; none when the action has no key. */
  const KeyOverlay = ({ label }) =>
    label
      ? html`<span
          class="hud-face hud-face-silver run-shop-key"
          style=${{ ...place(RUN_SHOP.key.left, RUN_SHOP.key.top), ...face(RUN_SHOP.key.size, SILVER_PER_EM) }}
          >${label}</span
        >`
      : null;
  /** The Silver coin, the pickup sheet's first frame, size px across. */
  function SilverCoin({ size, style }) {
    const sheet = G.PickupSprites && G.PickupSprites.silver,
      scale = sheet ? size / sheet.cell : 1,
      sheetStyle = sheet
        ? {
            backgroundImage: `url(${sheet.src})`,
            backgroundSize: `${sheet.n * (sheet.cell + G.PickupSprites.pad) * scale}px auto`,
            backgroundPosition: `0 ${-sheet.y * scale}px`,
          }
        : {};
    return html`<div
      class="run-shop-coin"
      style=${{ width: px(size), height: px(size), ...sheetStyle, ...style }}
    ></div>`;
  }

  // ---------- the window ----------
  /** The window's header: the title, its line in teal and the divider under them. */
  function RunShopHeader({ title, line }) {
    const { inset, header } = RUN_SHOP;
    return html`<div
        class="run-shop-title"
        style=${{ ...place(inset, header.titleTop), fontSize: px(RUN_SHOP.title.size) }}
      >
        ${title}
      </div>
      <div class="run-shop-line" style=${place(inset, header.lineTop)}>${line}</div>
      <div class="run-shop-divider" style=${{ left: px(inset), right: px(inset), top: px(header.dividerTop) }}></div>`;
  }
  /**
   * One of the window's buttons (button.glitch at the buttons' height) at a left and top, with its key overlay.
   * button: { id, label, intent, width, keyLabel, refusal, onPress }; a refused press shows the red toast.
   */
  function RunShopButton({ cursor, left, top, button }) {
    return html`<div class="run-shop-button" style=${place(left, top)}>
      <${CursorButton}
        cursor=${cursor}
        id=${button.id}
        label=${button.label}
        look="glitch"
        intent=${button.intent}
        width=${button.width}
        height=${RUN_SHOP.buttons.height}
        refusal=${button.refusal}
        refusalTone=${REFUSAL_TONE}
        onPress=${button.onPress}
      />
      <${KeyOverlay} label=${button.keyLabel} />
    </div>`;
  }
  /**
   * The window, centred on the stage. reroll: { label, keyLabel, refusal, onPress }; onLeave. children: the rows and
   * the cards (placed inside the window).
   */
  function RunShopWindow({ cursor, title, line, silver, reroll, onLeave, children }) {
    const { inset, buttons } = RUN_SHOP,
      buttonTop = WINDOW_HEIGHT - inset - buttons.height,
      leaveLeft = WINDOW_WIDTH - inset - buttons.leave,
      rerollLeft = leaveLeft - buttons.gap - buttons.reroll,
      coin = RUN_SHOP.silver;
    return html`<${CleanPanel}
      className="run-shop-window"
      style=${{
        ...place((RUN_SHOP.stage.width - WINDOW_WIDTH) / 2, (RUN_SHOP.stage.height - WINDOW_HEIGHT) / 2),
        width: px(WINDOW_WIDTH),
        height: px(WINDOW_HEIGHT),
      }}
    >
      <${RunShopHeader} title=${title} line=${line} />
      <${SilverCoin} size=${coin.coin} style=${{ right: px(inset), top: px(coin.top) }} />
      <div
        class="hud-face hud-face-digits run-shop-silver"
        style=${{ right: px(inset + coin.coin + coin.gap), top: px(coin.top), ...face(coin.size, DIGITS_PER_EM) }}
      >
        ${silver.toLocaleString('en-US')}
      </div>
      ${children}
      <${RunShopButton}
        cursor=${cursor}
        left=${rerollLeft}
        top=${buttonTop}
        button=${{ ...reroll, id: 'reroll', intent: 'positive', width: buttons.reroll }}
      />
      <${RunShopButton}
        cursor=${cursor}
        left=${leaveLeft}
        top=${buttonTop}
        button=${{ id: 'leave', label: 'Leave', intent: 'neutral', width: buttons.leave, onPress: onLeave }}
      />
    </${CleanPanel}>`;
  }

  // ---------- the team rows ----------
  /** The place of team row `index` in the 3 x 2 grid from a top. */
  const rowPlace = (index, top) => {
    const stack = RUN_SHOP.stack;
    return place(
      RUN_SHOP.inset + (index % stack.columns) * (ROW_WIDTH + stack.columnGap),
      top + Math.floor(index / stack.columns) * (ROW_HEIGHT + stack.rowGap)
    );
  };
  /**
   * One team row. member: { dex, shiny, name, types }; chosen: the selected portrait; ring: cursor.ring on the face;
   * dimmed: the row (and its key) dims, the status icon stays whole; brightness: the row's own, 0 to 1 (the bond screen); status: the learn status icon's name, or none.
   */
  function RunShopTeamRow({
    cursor,
    id,
    index,
    top,
    member,
    chosen,
    ring,
    dimmed,
    brightness = 1,
    status,
    keyLabel,
    refusal,
    onPick,
  }) {
    const row = RUN_SHOP.teamRow,
      text = RUN_SHOP.teamText,
      faceTop = (ROW_HEIGHT - row.faceSize) / 2,
      rim = typeColours(member.types[0]),
      rimRight = member.types[1] ? typeColours(member.types[1]) : undefined;
    return html`<div
      class=${'run-shop-row' + (dimmed ? ' is-dimmed' : '')}
      style=${{ ...rowPlace(index, top), width: px(ROW_WIDTH), height: px(ROW_HEIGHT) }}
      ...${cursorItem(cursor, id, refusal, onPick)}
    >
      <div class="run-shop-row-body" style=${brightness < 1 ? { filter: `brightness(${brightness})` } : undefined}>
        <${PixelPanel} left=${0} top=${0} width=${ROW_WIDTH} height=${ROW_HEIGHT} rim=${rim} rimRight=${rimRight}>
          <div class="run-shop-face" style=${{ ...place(row.faceLeft, faceTop), width: px(row.faceSize) }}>
            <${RoundPortrait}
              size=${row.faceSize}
              stroke=${row.faceStroke}
              state=${chosen ? 'selected' : undefined}
              src=${portraitSource(member.dex, member.shiny)}
              dex=${member.dex}
              onError=${portraitFallback}
            />
            ${ring ? html`<${CursorRing} />` : null}
          </div>
          <span
            class="hud-face hud-face-silver run-shop-name"
            translate="no"
            style=${{ ...place(row.textLeft, text.nameTop), ...face(RUN_SHOP.key.size, SILVER_PER_EM) }}
            >${member.name}</span
          >
          <div class="run-shop-chips" style=${{ ...place(row.textLeft, text.chipsTop), gap: px(text.chipGap) }}>
            ${member.types.map((type) => html`<${TypeChip} type=${type} />`)}
          </div>
        </${PixelPanel}>
        <${KeyOverlay} label=${keyLabel} />
      </div>
      ${
        status
          ? html`<img
              class="run-shop-status"
              src=${STATUS_ICONS + status + '.png'}
              alt=""
              style=${{
                right: px(text.statusRight),
                top: px((ROW_HEIGHT - text.statusSize) / 2),
                width: px(text.statusSize),
                height: px(text.statusSize),
              }}
            />`
          : null
      }
    </div>`;
  }

  // ---------- the cards ----------
  /** A move's type glyph in its well, size px across, inside the ring as the HUD slot's. */
  function TypeWell({ type, size }) {
    const inset = size * TYPE_GLYPH_INSET,
      glyphSize = px(size - 2 * inset);
    return html`<${Well} size=${size} fill=${typeColours(type).base}>
      <img src=${glyphOf(type)} alt="" style=${{ ...place(inset, inset), width: glyphSize, height: glyphSize }} />
    </${Well}>`;
  }
  /** The card's price where its button was: the Silver coin and the amount. */
  function CardPrice({ amount }) {
    const card = RUN_SHOP.card,
      price = RUN_SHOP.price;
    return html`<div
      class="run-shop-price"
      style=${{
        ...cardButtonPlace(card.width, card, 'shopCard'),
        width: px(card.buttonWidth),
        height: px(card.buttonHeight),
        gap: px(price.gap),
      }}
    >
      <${SilverCoin} size=${price.coin} style=${{ position: 'relative' }} />
      <span class="hud-face hud-face-digits" style=${face(price.size, DIGITS_PER_EM)}>${amount}</span>
    </div>`;
  }
  /** The left of card `index` in the centred row of four. */
  const cardLeft = (index) => {
    const card = RUN_SHOP.card,
      rowWidth = CARD_COUNT * (card.width + RUN_SHOP.cardGap) - RUN_SHOP.cardGap;
    return (WINDOW_WIDTH - rowWidth) / 2 + index * (card.width + RUN_SHOP.cardGap);
  };
  /**
   * One card. offer: { kind: 'move' (the type well) or 'tr' (the TR disc), moveId, type, name, line } or null for an
   * empty card; price: the Silver amount or none; id: the cursor id, or none (an empty card takes no cursor).
   */
  function RunShopCard({ cursor, id, index, top, offer, price, dimmed, keyLabel, refusal, onPick }) {
    const card = RUN_SHOP.card,
      picture = !offer
        ? null
        : offer.kind === 'tr'
          ? html`<${IconCanvas} icon=${'ps:tm.' + offer.type} size=${card.iconSize} />`
          : html`<${TypeWell} type=${offer.type} size=${RUN_SHOP.typeWell} />`;
    const attrs = id ? cursorItem(cursor, id, refusal, onPick) : {};
    return html`<div
      class=${'run-shop-card' + (offer ? '' : ' is-empty') + (dimmed || !offer ? ' is-dimmed' : '')}
      style=${place(cardLeft(index), top)}
      ...${attrs}
    >
      <${VerticalCard}
        width=${card.width}
        sizes=${card}
        frame="shopCard"
        picture=${picture && html`<div class="run-shop-card-picture">${picture}</div>`}
        name=${offer ? html`<span class="run-shop-card-name">${offer.name}</span>` : ''}
        description=${offer ? html`<span class="run-shop-card-line">${offer.line}</span>` : ''}
        button=${offer && price != null ? html`<${CardPrice} amount=${price} />` : null}
      />
      <${KeyOverlay} label=${keyLabel} />
      ${id ? cursor.cornersIf(cursor.isShownOn(id)) : null}
    </div>`;
  }

  // ---------- the forget popup ----------
  /** One Pokemon's four slots for the popup: { rim, bond, moves: [{ id, type, name, fill, glyph, badge }] }. */
  function readMoveSlots(member) {
    const moveType = (move) => move.type || G.MoveInfo.type(move.id) || 'normal';
    return member.slots.map((group) => ({
      bond: group.length > 1,
      rim: group.length > 1 ? BOND_RIM : typeColours(moveType(group[0])),
      moves: group.map((move) => ({
        id: move.id,
        type: moveType(move),
        name: G.MoveInfo.name(move.id),
        fill: typeColours(moveType(move)).base,
        glyph: glyphOf(moveType(move)),
        badge: G.Icons.badge(G.MoveInfo.badge(move.id)),
      })),
    }));
  }
  const wellCentre = (index) => {
    const wells = RUN_SHOP.popup.wells,
      last = SLOT_WIDTH - wells.first;
    return wells.first + ((last - wells.first) * index) / (wells.perSlot - 1);
  };
  /** One move slot. slot: readMoveSlots' or EMPTY_SLOT; id: its cursor id, or none (it takes no cursor); under: the
   *  cursor.ring sits on its first well; picked: marks it for the smokes; refusal: the red toast a pick on it shows. */
  function MoveSlot({ cursor, id, slot, left, top, under, picked, brightness, keyLabel, refusal, onPick }) {
    const look = RUN_SHOP.popup.slot,
      wells = RUN_SHOP.popup.wells,
      attrs = id ? cursorItem(cursor, id, refusal, onPick) : {};
    const wellPieces = slot.moves.slice(0, wells.perSlot).map((move, well) => {
      const wellLeft = wellCentre(well) - wells.size / 2;
      return html`<div class="hud-well" style=${place(wellLeft, look.wellTop)}>
          <${Well} size=${wells.size} fill=${move.fill}><img src=${move.glyph} alt="" /></${Well}>
          ${under && well === 0 ? html`<${CursorRing} />` : null}
        </div>
        ${
          move.badge
            ? html`<img
                class="hud-well-badge"
                src=${move.badge}
                alt=""
                style=${place(wellLeft + wells.size - wells.badge, look.wellTop + wells.size - wells.badge)}
              />`
            : null
        }`;
    });
    return html`<div
      class=${'run-shop-slot' + (id ? '' : ' is-fixed')}
      data-picked=${picked ? '' : undefined}
      style=${{
        ...place(left, top),
        width: px(SLOT_WIDTH),
        height: px(SLOT_HEIGHT),
        filter: `brightness(${brightness})`,
      }}
      ...${attrs}
    >
      <${SlantedPanel}
        artWidth=${look.artWidth}
        artRows=${look.artRows}
        artPixel=${look.artPixel}
        rim=${slot.rim}
        body=${PATTERNS.slotGridUnified}
        className="run-shop-slot-panel"
      >
        ${wellPieces}
      </${SlantedPanel}>
      <${KeyOverlay} label=${keyLabel} />
    </div>`;
  }
  /** A popup slot's brightness: lit under the ring, dimmed when it may be replaced, darker when not (a bond). */
  function popupSlotBrightness(allowed, under) {
    const brightness = RUN_SHOP.popup.brightness;
    if (!allowed) return brightness.bond;
    return under ? 1 : brightness.inactive;
  }
  /** The wide card under the slots: one move (of readMoveSlots) with its type well, its name and a line. */
  function MoveCard({ left, top, width, move, line }) {
    const card = RUN_SHOP.popup.card,
      textLeft = card.inset + RUN_SHOP.typeWell + card.textGap;
    return html`<${CleanPanel}
      className="panel-shop-card run-shop-move-card"
      style=${{ ...place(left, top), width: px(width), height: px(card.height) }}
    >
      <div style=${{ position: 'absolute', ...place(card.inset, (card.height - RUN_SHOP.typeWell) / 2) }}>
        <${TypeWell} type=${move.type} size=${RUN_SHOP.typeWell} />
      </div>
      <div class="run-shop-card-title" style=${{ ...place(textLeft, card.nameTop), right: px(card.inset) }}>
        ${move.name}
      </div>
      <div class="run-shop-card-text" style=${{ ...place(textLeft, card.lineTop), right: px(card.inset) }}>
        ${line}
      </div>
    </${CleanPanel}>`;
  }
  /**
   * run.hud.forgetMove over the shop. slots: readMoveSlots; allowed: the slot indexes that may be replaced; under: the
   * slot under the ring; keyLabels: the attack keys; line: the line under the title.
   */
  function ForgetMovePopup({ cursor, slots, allowed, under, keyLabels, line, onPick, onCancel }) {
    const popup = RUN_SHOP.popup,
      width = SLOTS_WIDTH + 2 * popup.padding,
      cardTop = popup.slotsTop + SLOTS_HEIGHT + popup.gap,
      cancelTop = cardTop + popup.card.height + popup.gap,
      height = cancelTop + RUN_SHOP.buttons.height + popup.padding,
      shownMove = slots[under] && slots[under].moves[0];
    return html`<div class="run-shop-shade" style=${{ opacity: RUN_SHOP.screenShade }}></div>
      <${CleanPanel}
        className="run-shop-popup"
        style=${{
          ...place((RUN_SHOP.stage.width - width) / 2, (RUN_SHOP.stage.height - height) / 2),
          width: px(width),
          height: px(height),
        }}
      >
        <div class="run-shop-title" style=${{ ...place(popup.padding, popup.header.titleTop), fontSize: px(RUN_SHOP.title.size) }}>
          Replace which move?
        </div>
        <div
          class="run-shop-line"
          style=${{ ...place(popup.padding, popup.header.lineTop), width: px(width - 2 * popup.padding) }}
        >
          ${line}
        </div>
        <div
          class="run-shop-divider"
          style=${{ left: px(popup.padding), right: px(popup.padding), top: px(popup.header.dividerTop) }}
        ></div>
        <div class="run-shop-slots" style=${{ ...place(popup.padding, popup.slotsTop), width: px(SLOTS_WIDTH) }}>
          ${slots.map(
            (slot, index) =>
              html`<${MoveSlot}
                cursor=${cursor}
                id=${allowed.includes(index) ? 'slot-' + index : null}
                slot=${slot}
                left=${(index % 2) * (SLOT_WIDTH + popup.slot.columnGap)}
                top=${Math.floor(index / 2) * (SLOT_HEIGHT + popup.slot.rowGap)}
                under=${index === under}
                brightness=${popupSlotBrightness(allowed.includes(index), index === under)}
                keyLabel=${keyLabels[index]}
                onPick=${() => onPick(index)}
              />`
          )}
        </div>
        ${
          shownMove
            ? html`<${MoveCard}
                left=${popup.padding}
                top=${cardTop}
                width=${SLOTS_WIDTH}
                move=${shownMove}
                line=${G.MoveInfo.desc(shownMove.id)}
              />`
            : null
        }
        <div class="run-shop-button" style=${place(width - popup.padding - RUN_SHOP.buttons.leave, cancelTop)}>
          <${CursorButton}
            cursor=${cursor}
            id="forget-cancel"
            label="Cancel"
            look="glitch"
            intent="neutral"
            width=${RUN_SHOP.buttons.leave}
            height=${RUN_SHOP.buttons.height}
            onPress=${onCancel}
          />
        </div>
      </${CleanPanel}>`;
  }

  /** Where the two sections sit in the window: the team and the cards, one over the other. */
  const sectionTops = (teamFirst) => {
    const below = RUN_SHOP.contentTop + RUN_SHOP.stack.sectionGap;
    return teamFirst
      ? { team: RUN_SHOP.contentTop, cards: below + TEAM_HEIGHT }
      : { cards: RUN_SHOP.contentTop, team: below + RUN_SHOP.card.height };
  };

  return {
    ready: true,
    RUN_SHOP,
    REFUSAL_TONE,
    CARD_COUNT,
    BOND_RIM,
    EMPTY_SLOT,
    WINDOW: Object.freeze({ width: WINDOW_WIDTH, teamHeight: TEAM_HEIGHT }),
    SLOT: Object.freeze({ width: SLOT_WIDTH, height: SLOT_HEIGHT }),
    sectionTops,
    cursorItem,
    KeyOverlay,
    TypeWell,
    RunShopHeader,
    RunShopButton,
    RunShopWindow,
    RunShopTeamRow,
    RunShopCard,
    MoveSlot,
    MoveCard,
    ForgetMovePopup,
    readMoveSlots,
  };
})();
