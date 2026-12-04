/* ============ tooltip-layer.js: the page's one tooltip layer (G.Lib.TooltipLayer; #102) ============
 * Behavior layer (decision 2026-11-30-126-ui-behaviour-layer). Moved from js/ui/hud-kit-items.js, which passes it on to
 * the screens. One tooltip at a time, drawn in ONE layer on the page: the body's last child, z 1000, click-through
 * (decision 2026-11-16-one-universal-tooltip-layer); the look is G.Lib.Tooltip. Placed and timed the way Base UI's
 * Tooltip is (decision 2026-12-01-102-tooltips-modelled-on-base-ui; the approved numbers are TOOLTIP, tuned on the board's
 * Tooltip page, Placement tab):
 *   showTooltip(anchor, content)  asks for a tooltip on anchor; content { name, nameIcon, lines }. It opens after the
 *       Tooltip Delay setting, at once (no animation) while one is open or within the warm window of the last closing.
 *       Asking again for the anchor already open or waiting does not restart the timer (its content is updated).
 *   hideTooltip(anchor)  closes now: a scroll, a redraw, an item picked up, the menu closing. With an anchor element,
 *       only that anchor's tooltip (open or waiting) closes (the selection cursor leaving its item).
 *   leaveTooltip(goingTo)  the pointer left an anchor for goingTo: closes unless it went onto the box or back onto the
 *       shown anchor (the pointer may rest on the box).
 *   tooltipHandlers(content)  an anchor's hover handlers; content may be a function read on each show.
 *   data-tip="text"  any element: one listener on the page asks for a tooltip of one white line on pointer enter.
 * Placement, in window pixels: top and centre of its own anchor; no room there, flip to bottom, then right, then left;
 * slid inside the window's edge padding; with room nowhere it slides inside over its anchor and hides its arrow.
 * Followed every frame from the anchor (a sliding panel carries it), and closed when the anchor is gone or hidden. Drawn
 * at its screen's scale (a menu stage fitted to the window draws its tooltips fitted). Esc with a tooltip open closes
 * it and stops the key there. Not built: a stack, pinning, keys into a tooltip (#158).
 * Reads G.Settings only when called (this file loads before js/core, as menu-cursor.js does).
 */
G.Lib = G.Lib || {};
G.Lib.TooltipLayer = (() => {
  const preact = window.preact,
    preactHooks = window.preactHooks,
    preactSignals = window.preactSignals,
    look = G.Lib.Tooltip;
  if (!preact || !preactHooks || !preactSignals || !look || !look.ready) return { ready: false };
  const { signal } = preactSignals;

  // the approved board numbers (tools/library/tooltip-draft.js TOOLTIP_BEHAVIOUR, Jess 2026-12-01)
  const TOOLTIP = Object.freeze({
    side: 'top', // Base UI's side
    gap: 8, // anchor to tooltip, at the screen's own scale (Base UI's sideOffset)
    edgePadding: 5, // window pixels kept clear of the window edge (Base UI's collisionPadding)
    maxTextWidth: 300, // the text's widest; narrower when the window is
    arrowPadding: 5, // the arrow stays this far inside the tooltip's corners
    openMs: 150, // grow and fade in from the arrow's point
    closeMs: 100,
    fromScale: 0.9,
    warmMs: 600, // the next tooltip opens at once if the last one closed this recently
    closeDelayMs: 0, // Base UI's closeDelay
    defaultDelaySeconds: 0.4, // the Tooltip Delay when the setting is missing or invalid (G.Settings' default)
  });
  const OPPOSITE = { top: 'bottom', bottom: 'top', left: 'right', right: 'left' };
  // the sides to try in order: the asked one, its opposite, then across ('end' first: right, then left)
  const SIDE_ORDER = [TOOLTIP.side, OPPOSITE[TOOLTIP.side], 'right', 'left'];
  const ARROW_TURN = { bottom: 0, left: 90, top: 180, right: 270 }; // the arrow is drawn pointing up
  const arrowSize = look.ARROW.size,
    edgeWidth = look.ARROW.edgeWidth;

  /**
   * Where a tooltip goes, in window pixels, the way Base UI's Positioner places it (the board's placeTooltip with the
   * approved choices: flip, then across 'end', align centre slid inside). anchor and tipSize in window pixels.
   */
  function placeTooltip(anchor, tipSize, windowSize, gap) {
    const padding = TOOLTIP.edgePadding,
      alongAxisOf = (side) => (side === 'top' || side === 'bottom' ? 'x' : 'y'),
      crossAxisOf = (side) => (alongAxisOf(side) === 'x' ? 'y' : 'x'),
      sizeOn = (axis) => (axis === 'x' ? 'width' : 'height'),
      sideCoordinate = (side) =>
        ({
          top: anchor.y - gap - tipSize.height,
          bottom: anchor.y + anchor.height + gap,
          left: anchor.x - gap - tipSize.width,
          right: anchor.x + anchor.width + gap,
        })[side],
      fitsOn = (axis, value) => value >= padding && value + tipSize[sizeOn(axis)] <= windowSize[sizeOn(axis)] - padding,
      slideInside = (axis, value) =>
        Math.max(padding, Math.min(value, windowSize[sizeOn(axis)] - padding - tipSize[sizeOn(axis)]));
    const side = SIDE_ORDER.find((each) => fitsOn(crossAxisOf(each), sideCoordinate(each))) || TOOLTIP.side,
      crossAxis = crossAxisOf(side),
      alongAxis = alongAxisOf(side);
    // with room on no side it slides inside, over its anchor if need be (Base UI's last step)
    const wantedOnSide = sideCoordinate(side),
      onSide = slideInside(crossAxis, wantedOnSide);
    const centred = anchor[alongAxis] + (anchor[sizeOn(alongAxis)] - tipSize[sizeOn(alongAxis)]) / 2,
      along = slideInside(alongAxis, centred);
    const anchorMiddle = anchor[alongAxis] + anchor[sizeOn(alongAxis)] / 2;
    return {
      ...(alongAxis === 'x' ? { left: along, top: onSide } : { left: onSide, top: along }),
      side,
      arrowAt: anchorMiddle - along, // along the edge facing the anchor, window pixels from the tooltip's start
      arrowShown: onSide === wantedOnSide, // pointing at the anchor only while clear of it
    };
  }

  // ---------- state ----------
  const shownTooltip = signal(null); // { anchor, name, nameIcon, lines, opening, closing }
  let pending = null, // { anchor, content, timer } while the delay runs
    closeTimer = 0,
    removeTimer = 0,
    lastClosedAt = -Infinity,
    following = false,
    dismissedAnchor = null; // closed by Esc: stays closed until the pointer leaves it
  const tipElement = { current: null }; // the box, for measuring and the leave rule
  const placeElement = { current: null }; // its positioned wrapper

  const contentLines = (content) => (content && content.lines ? content.lines : []).filter(Boolean);
  const hasContent = (content) => !!content && !!(content.name || contentLines(content).length);
  const anchorHidden = (anchor) =>
    !anchor.isConnected || !anchor.getClientRects().length || getComputedStyle(anchor).visibility === 'hidden';
  /** The Tooltip Delay in ms: the setting, 0 meaning none; only a missing or invalid value takes the default. */
  function delayMs() {
    const seconds = Number(G.Settings && G.Settings.get('cursorTooltipDelay'));
    return (Number.isFinite(seconds) && seconds >= 0 ? seconds : TOOLTIP.defaultDelaySeconds) * 1000;
  }
  /** The scale the anchor's screen is drawn at: a menu stage is scaled to fit the window (--pm-scale); 1 elsewhere. */
  function anchorScale(anchor) {
    const stage = anchor.closest('.pm-stage');
    if (!stage || !stage.offsetWidth) return 1;
    return stage.getBoundingClientRect().width / stage.offsetWidth;
  }
  const isOpen = () => !!shownTooltip.value && !shownTooltip.value.closing;
  /** Whether the open or waiting tooltip is this anchor's. */
  const ownsTooltip = (anchor) =>
    (pending && pending.anchor === anchor) || (isOpen() && shownTooltip.value.anchor === anchor);

  function cancelPending() {
    if (!pending) return;
    clearTimeout(pending.timer);
    pending = null;
  }
  function open(anchor, content, instant) {
    cancelPending();
    clearTimeout(closeTimer);
    clearTimeout(removeTimer);
    if (anchorHidden(anchor)) return;
    if (layerElement !== document.body.lastElementChild) document.body.appendChild(layerElement); // stay the last child
    shownTooltip.value = {
      anchor,
      name: content.name || '',
      nameIcon: content.nameIcon || '',
      lines: contentLines(content),
      opening: !instant,
      closing: false,
    };
    if (!following) {
      following = true;
      requestAnimationFrame(follow);
    }
  }
  function hideTooltip(anchor) {
    // called as an event handler too (a scroll): only an element names an anchor
    if (anchor instanceof Element && !ownsTooltip(anchor)) return;
    cancelPending();
    clearTimeout(closeTimer);
    if (!isOpen()) return;
    lastClosedAt = performance.now();
    shownTooltip.value = { ...shownTooltip.value, opening: false, closing: true };
    removeTimer = setTimeout(() => {
      shownTooltip.value = null;
    }, TOOLTIP.closeMs);
  }
  function showTooltip(anchor, content) {
    if (!anchor || !hasContent(content)) return hideTooltip();
    if (anchor === dismissedAnchor) return;
    const shown = shownTooltip.value;
    if (isOpen() && shown.anchor === anchor) {
      clearTimeout(closeTimer);
      shownTooltip.value = {
        ...shown,
        name: content.name || '',
        nameIcon: content.nameIcon || '',
        lines: contentLines(content),
      };
      return;
    }
    if (pending && pending.anchor === anchor) {
      pending.content = content;
      return;
    }
    cancelPending();
    const warm = isOpen() || performance.now() - lastClosedAt < TOOLTIP.warmMs,
      delay = delayMs();
    if (warm || delay <= 0) return open(anchor, content, warm);
    pending = { anchor, content, timer: setTimeout(() => open(anchor, pending.content, false), delay) };
  }
  function leaveTooltip(goingTo) {
    cancelPending();
    if (dismissedAnchor && !dismissedAnchor.contains(goingTo)) dismissedAnchor = null;
    const shown = shownTooltip.value;
    if (!isOpen()) return;
    const onTheBox = goingTo && tipElement.current && tipElement.current.contains(goingTo),
      backOnAnchor = goingTo && shown.anchor.contains(goingTo);
    if (onTheBox || backOnAnchor) return;
    clearTimeout(closeTimer);
    closeTimer = setTimeout(hideTooltip, TOOLTIP.closeDelayMs);
  }
  function tooltipHandlers(content) {
    const contentNow = () => (typeof content === 'function' ? content() : content);
    const show = (event) => showTooltip(event.currentTarget, contentNow());
    return {
      onMouseEnter: show,
      // a pointer move asks again after a redraw under a still pointer (an item put down, the next Pokemon by key)
      onMouseMove: (event) => {
        const shown = shownTooltip.value;
        if (!isOpen() || shown.anchor !== event.currentTarget) show(event);
      },
      onMouseLeave: (event) => leaveTooltip(event.relatedTarget),
    };
  }

  // ---------- placing, every frame while one shows ----------
  /** Places the shown box from its anchor now; false when the anchor is gone or hidden. */
  function placeNow() {
    const shown = shownTooltip.value,
      tip = tipElement.current,
      wrapper = placeElement.current;
    if (!shown || !tip || !wrapper) return true;
    if (anchorHidden(shown.anchor)) return false;
    const scale = anchorScale(shown.anchor),
      box = shown.anchor.getBoundingClientRect(),
      textRoom = (innerWidth - 2 * TOOLTIP.edgePadding) / scale - boxChrome(tip);
    tip.style.setProperty('--tip-text-max', Math.max(0, Math.min(TOOLTIP.maxTextWidth, textRoom)) + 'px');
    const at = placeTooltip(
      { x: box.left, y: box.top, width: box.width, height: box.height },
      { width: tip.offsetWidth * scale, height: tip.offsetHeight * scale },
      { width: innerWidth, height: innerHeight },
      TOOLTIP.gap * scale
    );
    wrapper.dataset.side = at.side;
    wrapper.style.transform = `translate(${at.left}px, ${at.top}px) scale(${scale})`;
    wrapper.style.visibility = '';
    placeArrow(tip, at, at.arrowAt / scale);
    return true;
  }
  /** The box's width around its text: the side padding and the edge. */
  function boxChrome(tip) {
    const style = getComputedStyle(tip);
    return tip.offsetWidth - tip.clientWidth + parseFloat(style.paddingLeft) + parseFloat(style.paddingRight);
  }
  /** The arrow outside the edge facing the anchor, overlapping the frame by its width, kept inside the corners. */
  function placeArrow(tip, at, arrowAtLocal) {
    const arrow = tip.querySelector('.hud-tip-arrow'),
      vertical = at.side === 'top' || at.side === 'bottom',
      length = vertical ? tip.offsetWidth : tip.offsetHeight,
      edgeRoom = TOOLTIP.arrowPadding + arrowSize,
      arrowAt = Math.max(edgeRoom, Math.min(arrowAtLocal, length - edgeRoom));
    const arrowBox = vertical
      ? { left: arrowAt - arrowSize, top: at.side === 'bottom' ? edgeWidth - arrowSize : tip.offsetHeight - edgeWidth }
      : {
          left: at.side === 'right' ? edgeWidth - 1.5 * arrowSize : tip.offsetWidth - edgeWidth - arrowSize / 2,
          top: arrowAt - arrowSize / 2,
        };
    // the open and close animations grow from the arrow's point
    const faceEdge = { top: '100%', bottom: '0', left: '100%', right: '0' }[at.side];
    tip.style.transformOrigin = vertical ? `${arrowAt}px ${faceEdge}` : `${faceEdge} ${arrowAt}px`;
    arrow.style.left = arrowBox.left - edgeWidth + 'px'; // from the padding box (inside the 1 px border)
    arrow.style.top = arrowBox.top - edgeWidth + 'px';
    arrow.style.transform = `rotate(${ARROW_TURN[at.side]}deg)`;
    arrow.style.display = at.arrowShown ? '' : 'none';
  }
  function follow() {
    if (!shownTooltip.value) {
      following = false;
      return;
    }
    if (!placeNow()) {
      following = false;
      shownTooltip.value = null; // the anchor is gone: no close animation to play
      return;
    }
    requestAnimationFrame(follow);
  }

  // ---------- the layer ----------
  function TooltipLayer() {
    const shown = shownTooltip.value;
    preactHooks.useLayoutEffect(() => {
      if (shown) placeNow();
    });
    if (!shown) return null;
    return preact.h(look.Tooltip, {
      name: shown.name,
      nameIcon: shown.nameIcon,
      lines: shown.lines,
      opening: shown.opening,
      closing: shown.closing,
      timing: TOOLTIP,
      placeRef: placeElement,
      tipRef: tipElement,
      onPointerEnter: () => clearTimeout(closeTimer),
      onPointerLeave: (event) => leaveTooltip(event.relatedTarget),
    });
  }
  const layerElement = document.createElement('div');
  layerElement.className = 'hud-tip-layer';
  layerElement.setAttribute('translate', 'no'); // English-only text
  document.body.appendChild(layerElement);
  preact.render(preact.h(TooltipLayer), layerElement);

  // ---------- page listeners: Esc, and data-tip anchors ----------
  // Esc with a tooltip open closes it and stops there (the #102 plan, decision 2); with none open it does nothing.
  // Registered when this file loads, before any screen's own key listener.
  addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Escape' || !isOpen()) return;
      dismissedAnchor = shownTooltip.value.anchor;
      hideTooltip();
      event.preventDefault();
      event.stopImmediatePropagation();
    },
    true
  );
  const dataTipOf = (element) => (element && element.closest ? element.closest('[data-tip]') : null);
  document.addEventListener('pointerover', (event) => {
    const anchor = dataTipOf(event.target);
    if (anchor) showTooltip(anchor, { lines: [anchor.dataset.tip] });
  });
  document.addEventListener('pointerout', (event) => {
    const anchor = dataTipOf(event.target);
    if (anchor && !anchor.contains(event.relatedTarget)) leaveTooltip(event.relatedTarget);
  });

  // placeTooltip, anchorScale and anchorHidden are G.Lib.ToastLayer's too: it places anchored toasts the same way (#209)
  return {
    ready: true,
    TOOLTIP,
    showTooltip,
    hideTooltip,
    leaveTooltip,
    tooltipHandlers,
    placeTooltip,
    anchorScale,
    anchorHidden,
  };
})();
