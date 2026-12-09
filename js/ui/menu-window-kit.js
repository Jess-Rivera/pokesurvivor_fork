/* ============ menu-window-kit.js: pieces the Main Menu windows share (G.MenuWindowKit; #149d) ============
 * The Main Menu Shop (js/ui/gacha-ui.js) and the Inventory (js/ui/inventory-ui.js) are windows on the menu screens'
 * 1920 x 1080 stage. They share the selection cursor and the item card (moved here from gacha-ui.js, 149c), so a later
 * screen (#126) can take them too. Styles: css/bw-shop.css (the shop- class names stay).
 *   createMenuCursor  one screen's selection cursor: G.Lib.MenuCursor (js/ui/lib/behavior/menu-cursor.js, #186, the
 *                     keys, mouse, arrows and the delayed tooltip) plus this kit's corners and scroll margin
 *   CursorButton      a button inside a box the cursor can sit on: button.rounded at 3 px per art pixel, or
 *                     button.glitch at any size (#128 S6), which shows the cursor by its own focus swipe
 *   ItemCard          a team item card (the library's card.vertical): icon, name, description, one button
 *   SearchStop        a search bar as a cursor stop at the top of its area
 *   Dropdown          a multi-select filter box whose grouped choices open in a list under it (#149 149f, the TMs tab)
 *   TabbedWindow      a panel.clean window with a title, tab.rail on the left, a content area and Back (#239 Settings,
 *                     #240 Missions and Achievements); stepTab is Q and E on its rail, sidewaysOf reads Left and Right
 */
G.MenuWindowKit = (() => {
  const kitOverlay = G.HudOverlay,
    panel = G.Lib && G.Lib.Panel, // the card is the UI library's card.vertical (#155 155c)
    buttons = G.Lib && G.Lib.Button, // button.glitch (#128 S6)
    menuCursor = G.Lib && G.Lib.MenuCursor; // the cursor's behavior (#186)
  const tabs = G.Lib && G.Lib.Tabs; // tab.rail (#239)
  const libraryReady =
    panel && panel.ready && buttons && buttons.ready && menuCursor && menuCursor.ready && tabs && tabs.ready;
  if (!kitOverlay || !kitOverlay.ready || !libraryReady) return { ready: false };
  const {
    html,
    IconCanvas,
    Cursor,
    inputMode,
    RoundedButton,
    REST_RIM,
    FOCUS_RIM,
    showTooltip,
    hideTooltip,
    ScrollBox,
  } = kitOverlay.kit;
  const { GlitchButton } = buttons;

  const px = (value) => value + 'px';
  // whether Shift and Ctrl (Cmd on a Mac) were down on the last press anywhere: a button's press does not say
  const modifiers = { shift: false, ctrl: false };
  for (const kind of ['pointerdown', 'keydown'])
    addEventListener(
      kind,
      (event) => Object.assign(modifiers, { shift: event.shiftKey, ctrl: event.ctrlKey || event.metaKey }),
      true
    );
  // the windows' buttons write a price from 1,000 up short (G.U.compact): "Buy 9k", "Belt 2 10k", "Buy 7.5k"; the ask
  // before a buy, its note and the toasts keep the whole number (Jess 2026-11-18)
  const SHORT_PRICE_FROM = 1000;
  // ---------- sizes (stage pixels) ----------
  const BUTTON = { artPixel: 3, artRows: 18 }; // the team menu button at 3 px per art pixel: 54 px tall
  BUTTON.height = BUTTON.artRows * BUTTON.artPixel;
  // the item card's sizes (149c, 186 x 350): the library's card.vertical owns them
  const { CARD, cardButtonPlace, VerticalCard } = panel;
  const DROPDOWN_RIM = 2; // the open list's rim (css/bw-shop.css .shop-dropdown-list)
  // room inside a scroll box for the cursor's corners, which sit 4 px outside an item (Jess 2026-11-17)
  const CURSOR_ROOM = 6;
  const SCROLL_COLOURS = {
    track: G.Tokens.color('color.scroll.track'),
    thumb: G.Tokens.color('color.scroll.thumb'), // the mockups' teal bar
    thumbRim: G.Tokens.color('color.scroll.thumbRim'),
  };

  /**
   * One screen's selection cursor: G.Lib.MenuCursor.create (js/ui/lib/behavior/menu-cursor.js, #186; its options are
   * listed there) with this kit's scroll margin (CURSOR_ROOM) and tooltip, plus cornersIf(shown): the cursor's corners,
   * only while the keys are in use (a look, so it stays here).
   */
  function createMenuCursor(options) {
    const cursor = menuCursor.create({ ...options, scrollMargin: CURSOR_ROOM, showTooltip, hideTooltip });
    cursor.cornersIf = (shown) => (shown && inputMode.value === 'keys' ? html`<${Cursor} />` : null);
    return cursor;
  }
  const { refuse } = menuCursor;

  /**
   * A button in a box the cursor can sit on. A disabled button never takes the cursor. refusal (#151, decision
   * 2026-11-17-unaffordable-buttons-take-the-cursor): the toast a press shows instead of acting ("Unable to Afford", or
   * a Full pocket's line); the button still takes the cursor and shows its refused look (this box keeps its refused
   * class, which the smokes read). refusalTone: the toast's tone ('bad' for the red one, the run shops, #228); the box
   * carries it as data-refusal-tone for the keys' press. style places the box; area puts it in a cursor area; action
   * is the button's data-action (the cursor id by default). look:
   *   rounded  the team menu button at 3 px per art pixel, artWidth art pixels wide; the cursor's corners sit on the
   *            box; focusRim: the rim's colours under the cursor (the kit's green by default)
   *   glitch   button.glitch, width x height px (its bar included), label fontSize px, in its intent (#128 S6). It
   *            shows the cursor by its own focus swipe, so no corners; the box carries data-cursor-shown while the
   *            keys' cursor is on it, and a key press plays the button's press; held: a toggle that is on
   * cursorRight: the cursor id Right goes to from this button (data-cursor-right; see G.Lib.MenuCursor's stepFocus),
   * else the nearest.
   */
  function CursorButton({
    cursor,
    id,
    action = id,
    label,
    artWidth,
    disabled = false,
    held = false,
    mirrored = false, // button.glitch only: the shape flipped left to right, the label not
    refusal = null,
    refusalTone,
    onPress,
    className,
    style,
    area,
    cursorRight,
    focusRim = FOCUS_RIM,
    look = 'rounded',
    intent,
    width,
    height = BUTTON.height,
    fontSize,
  }) {
    const focused = cursor.cursorOn() === id,
      pressNow = () =>
        refusal ? refuse(refusal, cursor.elementOf(id), undefined, refusalTone) : !disabled && onPress(), // by its box
      glitch = look === 'glitch';
    return html`<div
      class=${'shop-button' + (refusal ? ' refused' : '') + (className ? ' ' + className : '')}
      data-cursor-id=${id}
      data-cursor-area=${area}
      data-cursor-right=${cursorRight}
      data-refusal=${refusal || undefined}
      data-refusal-tone=${(refusal && refusalTone) || undefined}
      data-cursor-shown=${glitch && cursor.isShownOn(id) ? '' : undefined}
      style=${{
        ...style,
        width: px(glitch ? width : artWidth * BUTTON.artPixel),
        height: px(glitch ? height : BUTTON.height),
      }}
      onMouseEnter=${() => cursor.hover(disabled ? null : id)}
      onMouseLeave=${() => cursor.hover(null)}
    >
      ${
        glitch
          ? html`<${GlitchButton}
              id=${action}
              label=${label}
              intent=${intent}
              width=${width}
              height=${height}
              fontSize=${fontSize}
              focused=${focused}
              held=${held}
              mirrored=${mirrored}
              refused=${!!refusal}
              disabled=${disabled}
              pressCount=${cursor.keyPressCountOf(id)}
              onPress=${pressNow}
            />`
          : html`<${RoundedButton}
                id=${action}
                label=${label}
                artWidth=${artWidth}
                artPixel=${BUTTON.artPixel}
                rim=${REST_RIM}
                focusRim=${focusRim}
                focused=${focused}
                disabled=${disabled}
                refused=${!!refusal}
                onPress=${pressNow}
              />
              ${cursor.cornersIf(focused)}`
      }
    </div>`;
  }

  /**
   * A team item card (149c): the library's card.vertical, handed the item's icon and a CursorButton at the bottom (its
   * id is the cursor's, in the given area). width: the Shop's 186 by default; the Inventory's are wider. refusal: as
   * CursorButton's. picture: drawn in the icon box in place of the item's icon (the Shop's ball cards, 149e); dimmed:
   * the whole card at the locked look (a ball not unlocked yet); buttonLit (#137c): with dimmed, everything but the
   * button dims, so a locked ball you can afford shows an Unlock you can press. sizes and frame: the card's (the
   * library's CARD and panel.thin by default; card.vertical); look and intent: its button's (CursorButton's), a glitch
   * button sized by sizes.buttonWidth, buttonHeight and buttonFontSize. className: an extra class on the card (the
   * Shop's evolution item cards, #140).
   */
  function ItemCard({
    cursor,
    item,
    buttonId,
    buttonLabel,
    disabled,
    refusal,
    onPress,
    area,
    width = CARD.width,
    sizes = CARD,
    frame = 'thin',
    look = 'rounded',
    intent,
    picture,
    dimmed,
    buttonLit,
    className,
  }) {
    return html`<${VerticalCard}
      width=${width}
      sizes=${sizes}
      frame=${frame}
      picture=${picture || html`<${IconCanvas} icon=${item.icon || item.id} size=${sizes.iconSize} />`}
      name=${item.name}
      description=${item.desc}
      dimmed=${dimmed}
      buttonLit=${buttonLit}
      className=${className}
      attrs=${{ 'data-item': item.id, 'data-cursor-whole': '' }}
      button=${html`<${CursorButton}
        cursor=${cursor}
        id=${buttonId}
        label=${buttonLabel}
        artWidth=${CARD.buttonArtWidth}
        look=${look}
        intent=${intent}
        width=${sizes.buttonWidth}
        height=${sizes.buttonHeight}
        fontSize=${sizes.buttonFontSize}
        disabled=${disabled}
        refusal=${refusal}
        onPress=${onPress}
        className="shop-card-buy"
        area=${area}
        style=${cardButtonPlace(width, sizes, frame)}
      />`}
    />`;
  }

  /**
   * A search bar as a cursor stop at the top of its area, for the keys only: no corners on it, its own green rim shows
   * the cursor is there (Jess 2026-11-17); Enter starts typing (the screen's press focuses its input). The mouse just
   * clicks into it.
   */
  function SearchStop({ id, area, at, className, children }) {
    return html`<div
      class=${'shop-search-host ' + className + (at === id ? ' is-cursor' : '')}
      data-cursor-id=${id}
      data-cursor-area=${area}
      data-cursor-search
    >
      ${children}
    </div>`;
  }

  /**
   * A multi-select filter box (#149 149f): a box the height of a search bar showing its label (with the count chosen),
   * and when open, a list of choices under it, in groups with a header each. A choice toggles; within a group any chosen
   * choice matches, across groups each must (the screen's filter does the matching). The box and each choice take the
   * selection cursor (its corners; Jess 2026-11-17), the mouse shows a green rim; open, the cursor stays inside it (the screen offers only dropdownItems) and
   * Esc or a click outside closes it.
   *   id, area     the box's cursor id and area; each choice's id is id + ':' + key, in the area id while open
   *   groups       [{ name, choices: [{ key, label }] }]
   *   chosen       the chosen keys; at: the id the cursor is on
   *   box, list    places in the parent: { left, top, width } and { left, top, width, height }
   */
  function Dropdown({ cursor, id, area, label, groups, chosen, at, isOpen, onOpenChange, onToggle, box, list }) {
    const count = chosen.length;
    return html`<div
        class=${'shop-search-host shop-dropdown' + (isOpen ? ' is-open' : '')}
        data-cursor-id=${id}
        data-cursor-area=${isOpen ? id : area}
        style=${{ left: px(box.left), top: px(box.top), width: px(box.width) }}
        onMouseEnter=${() => cursor.hover(id)}
        onMouseLeave=${() => cursor.hover(null)}
        onClick=${() => onOpenChange(!isOpen)}
      >
        <div class="hud-search shop-dropdown-box">${count ? label + ' (' + count + ')' : label}</div>
        ${cursor.cornersIf(at === id)}
      </div>
      ${
        isOpen
          ? html`<div class="shop-dropdown-catcher" onClick=${() => onOpenChange(false)}></div>
              <div
                class="shop-dropdown-list"
                style=${{ left: px(list.left), top: px(list.top), width: px(list.width), height: px(list.height) }}
              >
                <${ScrollBox}
                  box=${{ left: 0, top: 0, width: list.width - 2 * DROPDOWN_RIM, height: list.height - 2 * DROPDOWN_RIM }}
                  trackRight=${0}
                  colours=${SCROLL_COLOURS}
                >
                  ${groups.map(
                    (group) =>
                      html`<div key=${group.name} class="hud-text shop-dropdown-group">${group.name}</div>
                        ${group.choices.map((choice) => {
                          const choiceId = id + ':' + choice.key;
                          return html`<div
                            key=${choice.key}
                            class="shop-dropdown-choice"
                            data-cursor-id=${choiceId}
                            data-cursor-area=${id}
                            data-choice=${choice.key}
                            onMouseEnter=${() => cursor.hover(choiceId)}
                            onMouseLeave=${() => cursor.hover(null)}
                            onClick=${() => onToggle(choice.key)}
                          >
                            <span class=${'shop-check' + (chosen.includes(choice.key) ? ' is-on' : '')}></span>
                            <span class="hud-text">${choice.label}</span>
                            ${cursor.cornersIf(at === choiceId)}
                          </div>`;
                        })}`
                  )}
                </${ScrollBox}>
              </div>`
          : null
      }`;
  }
  /** The cursor ids of an open dropdown: its box, then each choice in order. */
  const dropdownItems = (id, groups) => [
    id,
    ...groups.flatMap((group) => group.choices.map((choice) => id + ':' + choice.key)),
  ];

  // ---------- the tabbed window (#239, #240; the board's SETTINGS frame in tools/library/settings-mockups.js) ----------
  const TABBED_WINDOW = Object.freeze({
    stage: { width: 1920, height: 1080 },
    width: 1340,
    height: 820,
    inset: 28,
    titleTop: 24,
    titleSize: 24,
    dividerTop: 70,
    railTop: 96,
    contentLeft: 308, // right of the rail
    backWidth: 156,
    scrollRoom: 32, // px between the content and the scroll bar: room for the cursor bar and the buttons' bars, and air
    buttonHeight: 54,
  });
  const TABBED_CONTENT = {
    left: TABBED_WINDOW.contentLeft,
    top: TABBED_WINDOW.railTop,
    height: TABBED_WINDOW.height - TABBED_WINDOW.railTop - 2 * TABBED_WINDOW.inset - TABBED_WINDOW.buttonHeight,
  };
  /**
   * The window, centred on the stage: the title and a divider, tab.rail (tabs: [{ id, label }], open: the open id,
   * onTab(id): a click), the content in a scroll box from the rail's top (contentWidth px wide, the rest of the window
   * by default; it scrolls back to the top on a tab change), aside: more pieces placed in the window (the Settings hint
   * box), and Back (button.glitch Neutral, cursor id 'back', no key mark) at the bottom right.
   */
  function TabbedWindow({ cursor, title, tabs: tabList, open, onTab, onBack, contentWidth, aside, children }) {
    const frame = TABBED_WINDOW,
      width = contentWidth || frame.width - frame.contentLeft - frame.inset;
    return html`<${panel.CleanPanel}
      className="tabbed-window"
      style=${{
        left: px((frame.stage.width - frame.width) / 2),
        top: px((frame.stage.height - frame.height) / 2),
        width: px(frame.width),
        height: px(frame.height),
      }}
    >
      <div
        class="tabbed-window-title"
        style=${{ left: px(frame.inset), top: px(frame.titleTop), fontSize: px(frame.titleSize) }}
      >
        ${title}
      </div>
      <div
        class="tabbed-window-divider"
        style=${{ left: px(frame.inset), right: px(frame.inset), top: px(frame.dividerTop) }}
      ></div>
      <div class="tabbed-window-rail" style=${{ left: px(frame.inset), top: px(frame.railTop) }}>
        <${tabs.TabRail} tabs=${tabList} open=${open} onPick=${onTab} />
      </div>
      <${ScrollBox}
        box=${{ ...TABBED_CONTENT, width }}
        trackRight=${frame.width - TABBED_CONTENT.left - width}
        colours=${SCROLL_COLOURS}
        resetOn=${[open]}
      >
        <div style=${{ paddingRight: px(frame.scrollRoom) }}>${children}</div>
      </${ScrollBox}>
      ${aside}
      <${CursorButton}
        cursor=${cursor}
        id="back"
        label="Back"
        look="glitch"
        intent="neutral"
        width=${frame.backWidth}
        height=${frame.buttonHeight}
        onPress=${onBack}
        style=${{
          position: 'absolute',
          left: px(frame.width - frame.inset - frame.backWidth),
          top: px(frame.height - frame.inset - frame.buttonHeight),
        }}
      />
    </${panel.CleanPanel}>`;
  }
  /** Q and E on a rail: the tab step places from the open one, or null past an end (the rail does not wrap). */
  function stepTab(tabList, open, step) {
    const index = tabList.findIndex((tab) => tab.id === open) + step;
    return index >= 0 && index < tabList.length ? tabList[index].id : null;
  }

  /** Left (-1) or Right (1) from a key press (the arrows, or the move keys as bound), else 0: the tabbed windows change
   *  the value under the cursor with it before the cursor would move sideways. */
  const SIDEWAYS = { arrowleft: -1, arrowright: 1 };
  function sidewaysOf(event) {
    const code = (event.code || event.key).toLowerCase();
    if (SIDEWAYS[code]) return SIDEWAYS[code];
    if (G.Input.bindingsOf('move_left').includes(code)) return -1;
    if (G.Input.bindingsOf('move_right').includes(code)) return 1;
    return 0;
  }

  /** A filter for a search bar: the item's name holds the typed text (any case); empty text keeps every item. */
  function nameHas(query) {
    const text = query.trim().toLowerCase();
    return (item) => !text || item.name.toLowerCase().includes(text);
  }

  return {
    ready: true,
    BUTTON,
    CARD,
    CURSOR_ROOM,
    SCROLL_COLOURS,
    SHORT_PRICE_FROM,
    modifiers,
    px,
    createMenuCursor,
    CursorButton,
    ItemCard,
    SearchStop,
    Dropdown,
    dropdownItems,
    nameHas,
    TABBED_WINDOW,
    TABBED_CONTENT,
    TabbedWindow,
    stepTab,
    sidewaysOf,
  };
})();
