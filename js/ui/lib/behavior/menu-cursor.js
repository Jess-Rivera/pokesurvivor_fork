/* ============ menu-cursor.js: one screen's selection cursor (G.Lib.MenuCursor; #186) ============
 * Behavior layer (decision 2026-11-30-126-ui-behaviour-layer): no looks, no markup. Moved from js/ui/menu-window-kit.js,
 * whose createMenuCursor wraps it: the kit hands in the scroll margin (its CURSOR_ROOM) and the tooltip, and adds the
 * corners (cornersIf), which are a look.
 *   create  keys, mouse, arrows to the nearest item, areas, search stops, scrolling into view, refusals, the delayed
 *           cursor tooltip
 *   refuse  a press a button turns down: the error sound and its toast, by the element refused (#209)
 *   directionOf  the way a key moves a menu ([x, y]): an arrow or a bound movement key; the dialog reads it too
 *   refusalId  a refused button's toast id: its screen and its cursor id, so a repeat updates its one toast
 * Reads G.Input, G.Audio and G.UI only when called (this file loads before js/core).
 */
G.Lib = G.Lib || {};
G.Lib.MenuCursor = (() => {
  const preactSignals = window.preactSignals,
    preactHooks = window.preactHooks,
    input = G.Lib.Input;
  if (!preactSignals || !preactHooks || !input || !input.ready) return { ready: false };
  const { signal } = preactSignals,
    { inputMode } = input;

  // the cursor moves with the arrows and with the movement keys (Jess 2026-11-17), as bound in Settings (WASD by default)
  const MOVE_ACTIONS = [
    ['move_left', -1, 0],
    ['move_right', 1, 0],
    ['move_up', 0, -1],
    ['move_down', 0, 1],
  ];
  const ARROWS = { arrowleft: [-1, 0], arrowright: [1, 0], arrowup: [0, -1], arrowdown: [0, 1] };
  /** The way a key press moves the cursor ([x, y]), or null when it is not an arrow or a movement key. */
  function directionOf(event) {
    const code = (event.code || event.key).toLowerCase();
    if (ARROWS[code]) return ARROWS[code];
    const action = MOVE_ACTIONS.find(([name]) => G.Input.bindingsOf(name).includes(code));
    return action ? [action[1], action[2]] : null;
  }

  /**
   * A press a button turns down (#151): the error sound and the refusal's toast; nothing else happens. anchor: the
   * element refused, which the toast sits by (#209; none puts it in the stack); time: the caller's, else the store's
   * anchored default; tone: 'bad' for a red one.
   */
  function refuse(refusal, anchor, time, tone) {
    G.Audio.sfx('error');
    G.UI.toast(refusal, time, tone, { anchor, id: refusalId(anchor) });
  }
  /** A refused button's toast id: its screen and its cursor id (a settings row: its data-rebind), so a repeat on the
   *  same button updates its one toast and restarts its time; undefined with no anchor, or one outside a screen. */
  function refusalId(anchor) {
    const screen = anchor && anchor.closest('[id^="scr-"]'),
      item = anchor && anchor.closest('[data-cursor-id], [data-rebind]');
    if (!screen || !item) return undefined;
    return 'refusal:' + screen.id + ':' + (item.dataset.cursorId || item.dataset.rebind);
  }

  /**
   * One screen's selection cursor.
   *   host          the element holding the screen's drawn items (each eligible item's element carries data-cursor-id)
   *   isOpen        () => whether the screen is showing (the keys belong to it)
   *   eligibleItems () => the ids the cursor may sit on now
   *   home          where it rests when its last item can no longer take it (Exit)
   *   press(id)     Enter on the item under the cursor
   *   escape()      Esc
   *   keys          more keys: { lower-case key: () => {} } (the Shop's Q and E)
   *   tipFor(id)    the tooltip for an item the cursor rests on by keys, or null (shown after the Tooltip Delay)
   *   nextItem(from, x, y)  the screen's own arrow steps: the id the way [x, y] from an item, or null for none (the
   *                 bond screen, #222). Left out, the arrows go to the nearest item on the screen
   *   scrollMargin  px kept between a scrolled-to item and its scroll box's edge (room for the corners)
   *   showTooltip(element, tip), hideTooltip(element)  the tooltip that tipFor's text shows in (G.Lib.TooltipLayer, which
   *                 applies the Tooltip Delay and the warm window)
   *
   * The cursor follows the device in use (decision 2026-11-16-selection-cursor-follows-the-device-in-use): focus is the
   * last item it was on; hovered is the eligible item under the mouse, or null. Using the keys (inputMode 'keys') it
   * shows on focus; with the mouse no corners show (decision 2026-11-17-no-selection-cursor-with-the-mouse), the item
   * under it shows its own green rim.
   */
  function create({
    host,
    isOpen,
    eligibleItems,
    home,
    press,
    escape,
    keys = {},
    tipFor,
    nextItem,
    scrollMargin,
    showTooltip,
    hideTooltip,
  }) {
    const focus = signal(home),
      hovered = signal(null),
      keyPress = signal({ id: null, count: 0 }); // the last item Enter or Space pressed, so its button plays the press

    /** Where the cursor is: by keys, the last item it was on (home if it can no longer take it); by mouse, the item under the pointer. */
    function cursorOn() {
      const items = eligibleItems();
      if (inputMode.value === 'keys') return items.includes(focus.value) ? focus.value : home;
      return items.includes(hovered.value) ? hovered.value : null;
    }
    /** Whether the keys' cursor shows on this item now (a piece that draws its own cursor marks itself with it). */
    const isShownOn = (id) => inputMode.value === 'keys' && cursorOn() === id;
    /** For a cursor.ring (G.Lib.Cursor.useRingTravel): the round item the keys' cursor is on, or null. isRound(id) says
     *  which items are round. */
    function ringOn(isRound) {
      const at = inputMode.value === 'keys' ? cursorOn() : null;
      return at && isRound(at) ? at : null;
    }
    /** How many times the keys have pressed this item since the last press elsewhere (0 if that press was not it). */
    const keyPressCountOf = (id) => (keyPress.value.id === id ? keyPress.value.count : 0);
    /** The mouse entered (an id) or left (null) an eligible item; entering also makes it the keys' starting point. */
    function hover(id) {
      hovered.value = id;
      if (id) focus.value = id;
    }
    /** Puts the cursor on an item (an opening, or a screen moving it itself). */
    function moveTo(id) {
      focus.value = id;
      hovered.value = null;
    }
    /** The element an eligible item is drawn in (it carries data-cursor-id), or null. */
    const elementOf = (id) => host.querySelector('[data-cursor-id="' + CSS.escape(id) + '"]');

    /**
     * The arrows (149c): the nearest eligible item that way, measured between the items' centres on the screen, a step
     * across the way counting double; none that way keeps the cursor where it is. What it lands on scrolls into view.
     * Up and down stay inside the item's own area (data-cursor-area) while it has an item that way, so the top item's Up
     * goes to that area's search bar (data-cursor-search), not another area (Jess 2026-11-17). The search bar comes only
     * after the area's top row (a row scrolled out of sight above still comes first), and sideways moves never land on
     * one. Up never leaves an area; Down with nothing below in the area goes on to the items outside it.
     */
    function stepFocus(directionX, directionY) {
      const from = cursorOn() || focus.value,
        fromElement = elementOf(from);
      if (!fromElement) return;
      if (nextItem) {
        const next = nextItem(from, directionX, directionY);
        if (!next || !eligibleItems().includes(next)) return;
        focus.value = next;
        return G.Audio.sfx('hover');
      }
      // An item marked data-cursor-anchor="right" is measured from its right edge, where its cursor bar shows (the Team
      // menu's slots: their own buttons sit left of it, the grid right; Jess 2026-11-26). Others from their centre.
      const centre = (element) => {
        const rect = element.getBoundingClientRect(),
          x = element.dataset.cursorAnchor === 'right' ? rect.right : rect.left + rect.width / 2;
        return { x, y: rect.top + rect.height / 2, width: rect.width };
      };
      // An item may name where Left or Right goes from it (data-cursor-left, data-cursor-right): a Team menu slot names
      // its Level Up, and its right-most buttons name the slot (Jess 2026-11-26)
      const namedTarget =
        directionX < 0 ? fromElement.dataset.cursorLeft : directionX > 0 && fromElement.dataset.cursorRight;
      if (namedTarget && eligibleItems().includes(namedTarget) && elementOf(namedTarget)) {
        focus.value = namedTarget;
        showInScrollBox(elementOf(namedTarget));
        return G.Audio.sfx('hover');
      }
      const start = centre(fromElement),
        fromArea = fromElement.dataset.cursorArea;
      const nearestIn = (allowed) => {
        let best = null,
          bestScore = Infinity;
        for (const id of eligibleItems()) {
          const element = id !== from && elementOf(id);
          if (!element || !allowed(element)) continue;
          const point = centre(element);
          if (!point.width) continue; // not drawn
          const dx = point.x - start.x,
            dy = point.y - start.y;
          const along = dx * directionX + dy * directionY,
            across = Math.abs(directionX ? dy : dx);
          if (along <= 1) continue;
          const score = along + 2 * across;
          if (score < bestScore) {
            bestScore = score;
            best = { id, element };
          }
        }
        return best;
      };
      const isSearch = (element) => 'cursorSearch' in element.dataset,
        inArea = (element) => element.dataset.cursorArea === fromArea;
      const best = !directionY
        ? (isSearch(fromElement) && nearestIn((element) => isSearch(element) && inArea(element))) || // the next one in its row
          nearestIn((element) => !isSearch(element)) // else sideways never lands on a search bar
        : fromArea
          ? nearestIn((element) => inArea(element) && !isSearch(element)) || // the next row in the area, scrolled or not
            nearestIn(inArea) || // only from the top row: the area's search bar
            (directionY > 0 ? nearestIn(() => true) : null) // Down with nothing below leaves the area
          : nearestIn(() => true);
      if (!best) return;
      focus.value = best.id;
      showInScrollBox(best.element);
      G.Audio.sfx('hover');
    }

    /**
     * Scrolls the item's own scroll box (only that box: the window never moves) so the whole of it shows: for a card's
     * button, the whole card (data-cursor-whole; Jess 2026-11-17). scrollMargin keeps the corners in view too.
     */
    function showInScrollBox(element) {
      const box = element.closest('.hud-scroll-box');
      if (!box) return;
      const target = element.closest('[data-cursor-whole]') || element,
        boxRect = box.getBoundingClientRect(),
        targetRect = target.getBoundingClientRect(),
        screenScale = boxRect.height / box.clientHeight; // the stage is scaled to fit the window
      if (targetRect.top < boxRect.top) box.scrollTop -= (boxRect.top - targetRect.top) / screenScale + scrollMargin;
      else if (targetRect.bottom > boxRect.bottom)
        box.scrollTop += (targetRect.bottom - boxRect.bottom) / screenScale + scrollMargin;
    }

    // ---------- keys (the Main Menu screens read the page's keydown, as menu.js does) ----------
    // The screen adds onKey in its init(), after menu.js has added its own: a key that closes the screen must not then
    // reach the Main Menu's listener (Enter on Exit would press the Main Menu's selected row). A key it handles goes no
    // further either: Enter on the Shop's Inventory opens the Inventory, whose listener comes next and would otherwise
    // read the same Enter (Jess 2026-11-17: by keys the Shop closed and the Inventory never showed).
    function onKey(event) {
      if (!isOpen() || G.UI.isOpen('scr-ask') || event.target.closest('input, textarea, select')) return;
      const key = event.key,
        extraKey = keys[key.toLowerCase()],
        direction = directionOf(event);
      if (key === 'Escape') escape();
      else if (key === 'Enter' || key === ' ') {
        // Enter and Space both press (#153, decision 2026-11-17-one-menu-key-set)
        const at = cursorOn(),
          atElement = at && elementOf(at),
          refusal = atElement && atElement.dataset.refusal;
        if (at) keyPress.value = { id: at, count: keyPress.value.count + 1 };
        if (refusal) refuse(refusal, atElement, undefined, atElement.dataset.refusalTone);
        else if (at) press(at);
      } else if (extraKey) extraKey();
      else if (direction) stepFocus(direction[0], direction[1]);
      else return;
      event.preventDefault();
      event.stopImmediatePropagation();
    }

    /**
     * By keys, the cursor resting on an item with a tooltip asks the layer for it, which shows it after the Tooltip
     * Delay setting as it does for the mouse (Jess 2026-11-17: keyboard and, later, controller players see tooltips
     * too; #102: one delay and warm window for both). Drawn once by the screen.
     */
    function CursorTip() {
      const at = cursorOn(),
        byKeys = inputMode.value === 'keys';
      preactHooks.useEffect(() => {
        const tip = byKeys && at && tipFor ? tipFor(at) : null,
          element = tip && elementOf(at);
        if (!element) return undefined;
        showTooltip(element, tip);
        return () => hideTooltip(element); // only its own: a mouse hover may be waiting by now
      }, [at, byKeys]);
      return null;
    }

    return {
      cursorOn,
      isShownOn,
      ringOn,
      keyPressCountOf,
      hover,
      moveTo,
      elementOf,
      onKey,
      CursorTip,
    };
  }

  return { ready: true, create, refuse, refusalId, directionOf };
})();
