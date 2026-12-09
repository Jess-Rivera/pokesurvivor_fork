/* ============ menu-team-bag.js: the Team menu's bag (G.MenuTeamBag; #139 Part F, 8c part 2) ============
 * The Bag button opens a two-row list, EXP Bag and Items Bag, and each row opens its pocket's popup over the button:
 *   EXP Bag    one row per Exp Candy size (count, name, icon in a well), the candy in hand and Level Up
 *   Items Bag  an inventory of what was bought in the Shop to use on a Pokemon: the fatigue items, then the evolution
 *              items. A fatigue item lowers fatigue (G.FatigueItems); an evolution item starts that Pokemon's Evolve.
 * By mouse a row is dragged (Shift: 10), or Ctrl-click takes it in hand (Ctrl+Shift: 10) and a click puts it down. By
 * keys Enter lifts it as it does a Pokemon, with the same Ctrl and Shift. An evolution item is always taken one at a
 * time. Nothing leaves a pocket until it is given. Sketch: assets/excalidraw/team-menu.excalidraw; decisions
 * 2026-11-24-139-part-f-candy-in-the-team-menu and 2026-11-29-139-8c-opening-rulings (D4); plan docs/AI Outputs/
 * Issue-139/139 - 8c Build Plan Part 2.md. Pinning is #158.
 * The rules are G.Candy's, G.FatigueItems' and G.Evolution's; js/ui/menu-team.js makes one bag (create) and hands it
 * to the drawn pieces as `menu.bag`.
 */
G.MenuTeamBag = (() => {
  const overlay = G.HudOverlay,
    windowKit = G.MenuWindowKit,
    lib = G.Lib;
  if (!overlay || !overlay.ready || !windowKit.ready || !lib.Well || !lib.Well.ready || !lib.Field || !lib.Field.ready)
    return { ready: false };
  const { html, hooks, IconCanvas, ScrollBox } = overlay.kit;
  const { px, modifiers } = windowKit;
  const { FIELD, DropdownRows } = lib.Field;

  // ---------- sizes (panel pixels) ----------
  const PANEL = { width: 340, above: 10, padX: 18, padY: 14 },
    ROW = { height: 46, gap: 2, well: 40 },
    ITEMS_ROWS_SHOWN = 6, // the Items Bag scrolls past this many rows
    SCROLL_ROOM = 12, // the scroll bar's width beside the Items Bag's rows
    LIST = { above: 10, pad: 4 }, // the Bag button's two-row list
    ICON = 32, // the sheet's own size
    GHOST = 48;
  const rowsHeight = (count) => count * (ROW.height + ROW.gap) - ROW.gap;
  const CANDY_NAMES = { xs: 'Extra Small', s: 'Small', m: 'Medium', l: 'Large', xl: 'Extra Large' };
  const MENU_ROWS = [
    { id: 'bag-exp', pocket: 'exp', label: 'EXP Bag' },
    { id: 'bag-items', pocket: 'items', label: 'Items Bag' },
  ];

  // ---------- the two pockets ----------
  // A pocket's rows are { key, name, icon, count }; its cursor ids are prefix + key.
  const POCKETS = {
    exp: {
      prefix: 'candy-',
      rim: G.Tokens.ramp('color.rim.keyItems'),
      rows: (save) =>
        G.Candy.SIZE_ORDER.map((size) => ({
          key: size,
          name: CANDY_NAMES[size] + ' Exp Candy',
          icon: 'ps:exp-candy.' + size,
          count: G.Candy.bagOf(save)[size],
        })),
      takesMany: () => true,
    },
    items: {
      prefix: 'bagitem-',
      rim: G.Tokens.ramp('color.rim.pocketItems'),
      rows: (save) =>
        [...G.FatigueItems.owned(save), ...G.EvoItems.owned(save)].map(({ item, count }) => ({
          key: item.id,
          name: item.name,
          icon: item.icon,
          count,
        })),
      takesMany: (key) => !!G.FatigueItems.BY[key], // one evolution spends one item
    },
  };
  const ITEMS_EMPTY = 'Items bought in the Shop land here.';
  /** The pocket and row key a cursor id is for, or null. */
  function rowOf(id) {
    for (const [pocket, { prefix }] of Object.entries(POCKETS))
      if (id.startsWith(prefix)) return { pocket, key: id.slice(prefix.length) };
    return null;
  }
  /** True for a pocket row's cursor id (the slots' cursor bar is drawn beside them). */
  const isRowId = (id) => !!rowOf(id);

  // ---------- the bag's state and actions ----------
  const LEVELS = { press: 1, shift: 10 },
    TAKEN = { press: 1, shift: 10 },
    DRAG_PX = 5,
    JUST_GAVE_MS = 500; // a double-click that gave candy does not also move a Pokemon
  const REFUSALS = {
    none: 'Candy only goes to a Pokemon you own',
    max: 'That Pokemon is already Lv. 100',
    empty: 'Your candy bag is empty',
    size: 'That cannot be given',
    noneOfSize: 'You have no more of that candy',
    selling: 'Finish selling first',
    holding: 'Put down what you are holding first',
  };
  const ITEM_REFUSALS = {
    none: 'Items only go to a Pokemon you own',
    rested: 'That Pokemon is not tired',
    empty: 'You have none of that item',
    unknown: 'That cannot be given',
  };
  const takenBy = (shift) => (shift ? TAKEN.shift : TAKEN.press);
  /** A fatigue share as the toast shows it: whole percents, and "under 1%" rather than a 0% that is not 0. */
  const percent = (share) => (share > 0 && share < 0.01 ? 'under 1%' : Math.round(share * 100) + '%');
  const nameOfCopy = (uid) => {
    const copy = G.Copies.get(G.DB.save, uid);
    return copy.nickname || G.DEX_BY[copy.speciesID].name;
  };

  /**
   * One Team menu's bag. isLifting(): a Pokemon is lifted; isRenaming(); sell(): its sell mode; given(uid, levels) is
   * called after a give (saved by then), evolveWith(uid, itemId, element) when an evolution item is put on a copy,
   * closed() when the bag was closed by hand, targetAt(x, y) is the copy under a point ({ element, uid } or null),
   * redraw() after any other change, refusalAnchor() the element a refusal's toast sits by (the cursor's; a drop passes
   * its own, #209).
   */
  function create({ isLifting, isRenaming, sell, given, evolveWith, closed, targetAt, redraw, refusalAnchor }) {
    let inHand = null, // { pocket, key, icon, count, by: 'drag', 'mouse' or 'keys' }
      listOpen = false, // the Bag button's two-row list
      pocket = null, // the open pocket: 'exp', 'items' or null
      gaveAt = -Infinity;
    /** A refusal: the error sound and its toast by `anchor` (where a drop landed), else by the cursor's element. */
    const refuse = (text, anchor = refusalAnchor()) => G.Lib.MenuCursor.refuse(text, anchor);

    function release() {
      if (!inHand) return;
      inHand = null;
      redraw();
    }
    function close() {
      if (!listOpen && !pocket) return;
      listOpen = false;
      pocket = null;
      inHand = null;
      redraw();
    }
    /** The Bag button: opens the two-row list, or closes whatever of the bag is open. */
    function toggle() {
      G.Audio.sfx('click');
      if (listOpen || pocket) {
        close();
        return closed();
      }
      sell().end();
      listOpen = true;
      redraw();
    }
    /** A row of the two-row list: that pocket's popup. */
    function openPocket(key) {
      G.Audio.sfx('click');
      listOpen = false;
      pocket = key;
      inHand = null;
      redraw();
    }
    const rowsNow = () => (pocket ? POCKETS[pocket].rows(G.DB.save) : []);
    const countOf = (pocketKey, key) => {
      const row = POCKETS[pocketKey].rows(G.DB.save).find((entry) => entry.key === key);
      return row ? row.count : 0;
    };

    /** After candy went in either way. wasReady: the copy could evolve before (#139 8b: the toast says so once). */
    function finishCandy(uid, { level, gained }, note, wasReady) {
      const nowReady = !wasReady && G.Evolution.isReady(G.DB.save, uid);
      G.Audio.sfx(gained ? 'levelup' : 'confirm');
      G.DB.commit(true);
      const readyNote = nowReady ? G.Evolution.readyText(G.DB.save, [uid]) : '';
      G.UI.toast(nameOfCopy(uid) + (gained ? ' reached' : ' is at') + ` Lv. ${level}.` + note + readyNote);
      given(uid, gained);
    }
    /** Why Level Up is turned down for this copy (the button's refused look), or null. */
    function refusal(uid) {
      const copy = uid && G.Copies.get(G.DB.save, uid);
      if (!copy) return REFUSALS.none;
      if (sell().mode()) return REFUSALS.selling;
      if (isLifting() || inHand) return REFUSALS.holding;
      if (G.Candy.levelFor(copy.speciesID, copy.candyXp) >= G.GrowthCurves.MAX_LEVEL) return REFUSALS.max;
      return G.Candy.bagIsEmpty(G.DB.save) ? REFUSALS.empty : null;
    }
    function levelUp(uid) {
      const levels = modifiers.shift ? LEVELS.shift : LEVELS.press,
        wasReady = G.Evolution.isReady(G.DB.save, uid),
        result = G.Candy.levelUp(G.DB.save, uid, levels);
      if (!result.ok) return refuse(REFUSALS[result.error]);
      finishCandy(uid, result, result.ranOut ? ' The candy bag is empty.' : '', wasReady);
    }
    function giveCandy(uid, size, count, anchor) {
      const wasReady = !!uid && G.Evolution.isReady(G.DB.save, uid),
        result = uid ? G.Candy.giveMany(G.DB.save, uid, size, count) : { ok: false, error: 'none' };
      if (!result.ok) return refuse(REFUSALS[result.error], anchor);
      const left = count - result.given;
      finishCandy(uid, result, left ? ` ${left} went back in the bag.` : '', wasReady);
    }
    function giveFatigueItem(uid, id, count, anchor) {
      const result = uid ? G.FatigueItems.use(G.DB.save, uid, id, count) : { ok: false, error: 'none' };
      if (!result.ok) return refuse(ITEM_REFUSALS[result.error], anchor);
      G.Audio.sfx('confirm');
      G.DB.commit(true);
      const left = count - result.used;
      const note = left ? ` ${left} went back in the bag.` : '';
      G.UI.toast(`${nameOfCopy(uid)}'s fatigue: ${percent(result.before)} to ${percent(result.after)}.` + note);
      given(uid, 0);
    }
    /** What is in hand goes to this copy; what it cannot take stays in the bag. element: where a drag let it go (a
     *  refusal's toast sits by it); with none, the cursor's. */
    function give(uid, element) {
      const { pocket: from, key, count } = inHand;
      release();
      gaveAt = performance.now();
      if (from === 'exp') return giveCandy(uid, key, count, element);
      if (G.FatigueItems.BY[key]) return giveFatigueItem(uid, key, count, element);
      if (!uid) return refuse(ITEM_REFUSALS.none, element);
      evolveWith(uid, key, element);
    }

    /** Takes a row in hand, added to what is there when it is the same row; never more than the pocket holds. */
    function take(id, count, by) {
      if (isLifting()) return refuse(REFUSALS.holding);
      const { pocket: from, key } = rowOf(id),
        same = inHand && inHand.pocket === from && inHand.key === key,
        wanted = POCKETS[from].takesMany(key) ? (same ? inHand.count : 0) + count : 1,
        total = Math.min(countOf(from, key), wanted);
      if (!total) return refuse(from === 'exp' ? REFUSALS.noneOfSize : ITEM_REFUSALS.empty);
      const icon = POCKETS[from].rows(G.DB.save).find((entry) => entry.key === key).icon;
      inHand = { pocket: from, key, icon, count: total, by };
      G.Audio.sfx('select');
      redraw();
    }
    const isInHand = (id) => {
      const row = rowOf(id);
      return !!inHand && !!row && inHand.pocket === row.pocket && inHand.key === row.key;
    };
    /** A click on a row: with Ctrl it takes more, without it what is in hand goes back. */
    function click(id) {
      if (modifiers.ctrl) take(id, takenBy(modifiers.shift), 'mouse');
      else release();
    }
    /** Enter on a row: lifts, adds with Ctrl, and puts back what came from that row. A list row opens its pocket. */
    function press(id) {
      const listRow = MENU_ROWS.find((entry) => entry.id === id);
      if (listRow) return openPocket(listRow.pocket);
      if (isInHand(id) && !modifiers.ctrl) return release();
      take(id, takenBy(modifiers.shift), 'keys');
    }
    /** A row is pressed: past a few pixels it is a drag. Not the browser's own, which never starts while Shift is down. */
    function startDrag(event, id) {
      if (event.button !== 0 || event.ctrlKey || event.metaKey || inHand || isLifting() || isRenaming()) return;
      const start = { x: event.clientX, y: event.clientY },
        count = takenBy(event.shiftKey);
      let place = null; // the element outlined
      const mark = (element) => {
        if (place) place.classList.remove('is-drop');
        if (element) element.classList.add('is-drop');
        place = element;
      };
      const isDragging = () => inHand && inHand.by === 'drag';
      function move({ clientX, clientY, buttons }) {
        if (!buttons) return end();
        if (!inHand && Math.hypot(clientX - start.x, clientY - start.y) > DRAG_PX) take(id, count, 'drag');
        const target = isDragging() && targetAt(clientX, clientY);
        mark(target ? target.element : null);
      }
      function end() {
        mark(null);
        removeEventListener('pointermove', move);
        removeEventListener('pointerup', up);
        removeEventListener('pointercancel', end);
        if (isDragging()) release();
      }
      function up({ clientX, clientY }) {
        const target = isDragging() && targetAt(clientX, clientY);
        if (target) give(target.uid, target.element);
        end();
      }
      addEventListener('pointermove', move);
      addEventListener('pointerup', up);
      addEventListener('pointercancel', end);
    }
    /** The cursor stops the bag adds: the list's rows, or the open pocket's. */
    function items() {
      if (listOpen) return MENU_ROWS.map((entry) => entry.id);
      return pocket ? rowsNow().map((row) => POCKETS[pocket].prefix + row.key) : [];
    }
    /** True for a cursor id this bag answers Enter on. */
    const owns = (id) => MENU_ROWS.some((entry) => entry.id === id) || isRowId(id);

    return {
      inHand: () => inHand,
      isOpen: () => listOpen || !!pocket,
      listOpen: () => listOpen,
      pocket: () => pocket,
      justGave: () => performance.now() - gaveAt < JUST_GAVE_MS,
      release,
      close,
      toggle,
      openPocket,
      refusal,
      levelUp,
      give,
      click,
      press,
      startDrag,
      items,
      owns,
    };
  }

  // ---------- drawing ----------
  function Row({ menu, id, row, count, rim }) {
    return html`<div
      class=${'tm-candy' + (count ? '' : ' is-empty')}
      style=${{ height: px(ROW.height), flex: 'none' }}
      data-cursor-id=${id}
      data-cursor-area="bag"
      onMouseEnter=${() => menu.cursor.hover(id)}
      onMouseLeave=${() => menu.cursor.hover(null)}
      onClick=${() => menu.bag.click(id)}
      onPointerDown=${(event) => menu.bag.startDrag(event, id)}
    >
      <span class="tm-candy-count">${count}</span>
      <span class="tm-candy-name">${row.name}</span>
      <${lib.Well.Well} size=${ROW.well} ring=${count ? rim.base : null} className="tm-candy-well">
        <${IconCanvas} icon=${row.icon} size=${ICON} />
      </${lib.Well.Well}>
      <${menu.Bar} id=${id} height=${ROW.height} />
    </div>`;
  }

  /** The Bag button's two-row list, just above it. */
  function List({ menu, at }) {
    const { row } = menu.layout(),
      height = 2 + 2 * LIST.pad + MENU_ROWS.length * FIELD.rowHeight;
    return html`<div class="tm-catcher" onClick=${menu.bag.close}></div>
      <div
        class="panel-clean tm-list tm-bag-list"
        style=${{
          left: px(row.bagLeft),
          top: px(row.top - LIST.above - height),
          width: px(row.bagWidth),
          height: px(height),
        }}
      >
        <div style=${{ position: 'absolute', left: px(LIST.pad), top: px(LIST.pad), right: px(LIST.pad) }}>
          <${DropdownRows}
            rows=${MENU_ROWS.map((entry) => ({ id: entry.id, label: entry.label, kind: 'choice' }))}
            at=${at}
            press=${menu.bag.press}
            hover=${menu.cursor.hover}
            attrsFor=${(id) => ({ 'data-cursor-id': id, 'data-cursor-area': 'list' })}
          />
        </div>
      </div>`;
  }

  /** The open pocket's rows, less what is in hand. */
  function PocketRows({ menu, pocket, rows }) {
    const inHand = menu.bag.inHand(),
      { prefix, rim } = POCKETS[pocket];
    return rows.map((row) => {
      const taken = inHand && inHand.pocket === pocket && inHand.key === row.key ? inHand.count : 0;
      return html`<${Row}
        key=${row.key}
        menu=${menu}
        id=${prefix + row.key}
        row=${row}
        count=${row.count - taken}
        rim=${rim}
      />`;
    });
  }

  function Popup({ menu, at }) {
    if (menu.bag.listOpen()) return html`<${List} menu=${menu} at=${at} />`;
    const pocket = menu.bag.pocket();
    if (!pocket) return null;
    const { row } = menu.layout(),
      rows = POCKETS[pocket].rows(G.DB.save),
      shown = Math.max(1, Math.min(ITEMS_ROWS_SHOWN, rows.length)),
      scrolls = rows.length > ITEMS_ROWS_SHOWN,
      inner = rowsHeight(pocket === 'exp' ? rows.length : shown),
      height = 2 * PANEL.padY + inner,
      innerWidth = PANEL.width - 2 * PANEL.padX;
    const list = html`<div
      class="tm-candies"
      style=${{ width: px(innerWidth - (scrolls ? SCROLL_ROOM : 0)), gap: px(ROW.gap) }}
    >
      <${PocketRows} menu=${menu} pocket=${pocket} rows=${rows} />
    </div>`;
    return html`<${lib.Panel.PixelPanel}
      className=${'tm-exp-bag tm-bag-' + pocket}
      left=${row.bagLeft + row.bagWidth - PANEL.width}
      top=${row.top - PANEL.above - height}
      width=${PANEL.width}
      height=${height}
      rim=${POCKETS[pocket].rim}
    >
      ${
        !rows.length
          ? html`<div
              class="tm-candy-name tm-bag-empty"
              style=${{
                position: 'absolute',
                left: px(PANEL.padX),
                top: px(PANEL.padY),
                width: px(innerWidth),
                height: px(ROW.height),
                display: 'flex',
                alignItems: 'center',
                whiteSpace: 'normal', // two short lines fit the one-row panel; one line of row height would not
              }}
            >
              ${ITEMS_EMPTY}
            </div>`
          : scrolls
            ? html`<${ScrollBox}
                box=${{ left: PANEL.padX, top: PANEL.padY, width: innerWidth, height: inner }}
                trackRight=${0}
                resetOn=${[pocket]}
              >
                ${list}
              </${ScrollBox}>`
            : html`<div style=${{ position: 'absolute', left: px(PANEL.padX), top: px(PANEL.padY) }}>${list}</div>`
      }
    </${lib.Panel.PixelPanel}>`;
  }

  // where the mouse last was: what a click took is drawn there at once
  const pointer = { x: 0, y: 0 };
  addEventListener('pointermove', (event) => Object.assign(pointer, { x: event.clientX, y: event.clientY }), true);

  /** What is in hand: at the mouse, or (taken by keys) on the item the cursor is on. */
  function Ghost({ menu, at, stage }) {
    const ref = hooks.useRef(null),
      shown = menu.bag.inHand();
    hooks.useLayoutEffect(() => {
      if (!shown) return undefined;
      const place = (x, y) => {
        const frame = stage.getBoundingClientRect();
        ref.current.style.left = x - frame.left - GHOST / 2 + 'px';
        ref.current.style.top = y - frame.top - GHOST / 2 + 'px';
      };
      if (shown.by === 'keys') {
        const element = at && menu.cursor.elementOf(at),
          rect = element && element.getBoundingClientRect();
        if (rect) place(rect.right, rect.top);
        return undefined;
      }
      const follow = () => place(pointer.x, pointer.y);
      follow();
      addEventListener('pointermove', follow);
      return () => removeEventListener('pointermove', follow);
    });
    return html`<div ref=${ref} class=${'tm-ghost tm-candy-ghost' + (shown ? '' : ' is-hidden')}>
      ${
        shown
          ? html`<${IconCanvas} icon=${shown.icon} size=${ICON} /> <span class="tm-silver">${'x' + shown.count}</span>`
          : null
      }
    </div>`;
  }

  return { ready: true, create, Popup, Ghost, isRowId };
})();
