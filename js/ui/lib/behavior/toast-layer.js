/* ============ toast-layer.js: the page's toast layer (G.Lib.ToastLayer; #209) ============
 * Behavior layer (decision 2026-11-30-126-ui-behaviour-layer). Base UI's toast behavior with our look (decision
 * 2026-12-03-209-toasts-replicate-base-ui; the approved numbers are TOAST, tuned on the board's Toast page, Live tab).
 * The rules live in G.Lib.ToastStore (toast-store.js); the look is G.Lib.Toast. One Preact root on layer.toast with two
 * viewports, neither taking the pointer (only the toasts do):
 *   the stack  bottom left, TOAST.edge in, on every screen (decision 2026-12-04-209-toasts-bottom-left-everywhere).
 *       Collapsed, the newest in front and each older one peeking out behind it, smaller; hovered or focused, it
 *       spreads out. Hover, focus and a background window pause it (anchored toasts run on, decision
 *       2026-12-04-209-anchored-run-on-close-then-remove). No swipe (decision
 *       2026-12-04-209-no-swipe-pause-holds-toasts).
 *   anchored  each toast by its anchor, placed the way a tooltip is (G.Lib.TooltipLayer's placeTooltip, at the anchor's
 *       screen scale); an anchor gone or hidden hides its toast, whose timer runs on.
 *   addToast(options)  options { text, timeout, tone, id, anchor, title, action }: G.UI.toast hands these on. Returns
 *       the toast's id. closeToast(id)  closes it. holdToasts(stopped)  the run stopped or resumed.
 * A press on a toast stops there. A toast takes focus by a click only (tabindex -1, out of the tab order; Tab stays the
 * game's), and a press outside the toasts takes it away again; Escape on a focused toast closes it and stops the key
 * there (decision 2026-12-04-209-toast-box-english-only-no-f6, amended). No toast key (F6). The root is English-only
 * (translate="no"). With no Preact it returns ready: false and toasts do nothing, as the tooltip layer does.
 */
G.Lib = G.Lib || {};
G.Lib.ToastLayer = (() => {
  const preact = window.preact,
    preactHooks = window.preactHooks,
    preactSignals = window.preactSignals,
    look = G.Lib.Toast,
    Store = G.Lib.ToastStore,
    tips = G.Lib.TooltipLayer;
  if (!preact || !preactHooks || !preactSignals || !look || !look.ready || !Store || !tips || !tips.ready)
    return { ready: false };
  const { signal } = preactSignals;
  const h = preact.h; // markup stays in G.Lib.Toast; this file only places its pieces

  // the approved board numbers (tools/library/toast-draft.js TOAST_BEHAVIOUR, Jess 2026-12-03), px and ms
  const TOAST = Object.freeze({
    edge: 30, // the stack from the window's left and bottom
    gap: 10, // between toasts while the stack is spread out
    peek: 10, // how far each older toast shows behind the front one while collapsed
    scaleStep: 0.1, // each older toast this much smaller while collapsed
    moveMs: 500, // the stack's slide
    fadeMs: 250, // a hidden toast's text fading in, an anchored toast appearing
  });
  const exitMs = Math.max(TOAST.moveMs, TOAST.fadeMs); // an ending toast is removed once its exit has played

  // ---------- state ----------
  const shownToasts = signal([]); // the store's toasts(), newest first
  const stackExpanded = signal(false); // hovered or focused
  let hovering = false,
    focused = false,
    windowFocused = document.hasFocus();
  const pendingRemovals = new Set(); // ids whose ending toast is waiting to be removed
  const store = Store.createToastStore(
    {
      now: () => performance.now(),
      setTimeout: (run, ms) => setTimeout(run, ms),
      clearTimeout: (handle) => clearTimeout(handle), // called as clock.clearTimeout: the window's needs its own this
    },
    onStoreChange
  );
  const layerElement = document.createElement('div');
  const stackElement = { current: null };
  const anchoredPlaces = new Map(); // key: the positioned wrapper of each anchored toast
  let following = false;

  function onStoreChange() {
    const toasts = store.toasts();
    shownToasts.value = toasts;
    toasts.filter((toast) => toast.ending).forEach((toast) => scheduleRemoval(toast.id));
    if (!toasts.some((toast) => !toast.anchored && !toast.ending)) {
      hovering = false; // nothing left under the pointer or holding the focus
      focused = false;
    }
    syncStackPause();
    if (toasts.some((toast) => toast.anchored) && !following) {
      following = true;
      requestAnimationFrame(followAnchors);
    }
  }
  function scheduleRemoval(id) {
    if (pendingRemovals.has(id)) return;
    pendingRemovals.add(id);
    setTimeout(() => {
      pendingRemovals.delete(id);
      store.remove(id); // a second ending toast with this id is scheduled by the change this makes
    }, exitMs);
  }
  /** Base UI pauses the stack while it is hovered or focused, or the window is out of focus. */
  function syncStackPause() {
    stackExpanded.value = hovering || focused;
    store.pauseStack(hovering || focused || !windowFocused);
  }

  function addToast(options) {
    const anchor = options.anchor || null;
    return store.add({
      ...options,
      anchor,
      anchored: !!anchor,
      anchorPresent: !!anchor && !tips.anchorHidden(anchor),
    });
  }
  const closeToast = (id) => store.close(id);
  const holdToasts = (stopped) => store.holdRun(!!stopped);
  /** Closes a toast from its own button or key, giving up the focus first so the stack can run again. */
  function closeFromToast(id) {
    if (layerElement.contains(document.activeElement)) document.activeElement.blur();
    store.close(id);
  }
  const stopHere = (event) => event.stopPropagation(); // a press on a toast never reaches the game under it

  // ---------- one toast ----------
  function ToastItem({ toast, anchored, order, index, expanded }) {
    const [starting, setStarting] = preactHooks.useState(true);
    preactHooks.useEffect(() => {
      // two frames, so the starting style is drawn before it goes and the slide in runs
      const frame = requestAnimationFrame(() => requestAnimationFrame(() => setStarting(false)));
      return () => cancelAnimationFrame(frame);
    }, []);
    const runAction = () => {
      toast.action.onClick();
      closeFromToast(toast.id);
    };
    return h(look.Toast, {
      toast,
      anchored,
      order,
      index,
      limited: toast.limited,
      starting,
      ending: toast.ending,
      expanded,
      onClose: () => closeFromToast(toast.id),
      onAction: runAction,
      onClick: stopHere,
      onPointerDown: stopHere,
      onMouseDown: stopHere,
    });
  }

  // ---------- the stack: the CSS variables Base UI's Root sets ----------
  /** A toast's natural height, measured with the stack's clamp off (Base UI's recalculateHeight). */
  function naturalHeight(element) {
    const previous = element.style.height;
    element.style.height = 'auto';
    const height = element.offsetHeight;
    element.style.height = previous;
    return height;
  }
  function layoutStack() {
    const stack = stackElement.current;
    if (!stack) return;
    let offset = 0,
      openIndex = 0,
      frontHeight = 0;
    stack.querySelectorAll(':scope > .toast').forEach((element, domIndex) => {
      const height = naturalHeight(element),
        ending = element.hasAttribute('data-ending-style');
      element.style.setProperty('--toast-index', ending ? domIndex : openIndex);
      element.style.setProperty('--toast-offset-y', offset + 'px');
      element.style.setProperty('--toast-height', height + 'px');
      if (ending) return;
      if (!frontHeight) frontHeight = height;
      openIndex++;
      offset += height;
    });
    stack.style.setProperty('--toast-frontmost-height', frontHeight + 'px');
  }
  function Stack({ toasts, orderOf, expanded }) {
    preactHooks.useLayoutEffect(layoutStack);
    const open = toasts.filter((toast) => !toast.ending);
    const items = toasts.map((toast, position) =>
      h(ToastItem, {
        key: toast.key,
        toast,
        anchored: false,
        order: orderOf(toast),
        index: toast.ending ? position : open.indexOf(toast),
        expanded,
      })
    );
    return h(look.ToastStack, { stackRef: stackElement }, items);
  }

  // ---------- anchored toasts: placed every frame from their anchors ----------
  function placeAnchored(toast) {
    const place = anchoredPlaces.get(toast.key);
    if (!place) return;
    const hidden = tips.anchorHidden(toast.anchor);
    place.toggleAttribute('data-anchor-hidden', hidden);
    if (hidden) return;
    const scale = tips.anchorScale(toast.anchor),
      box = toast.anchor.getBoundingClientRect(),
      frame = place.firstElementChild;
    const at = tips.placeTooltip(
      { x: box.left, y: box.top, width: box.width, height: box.height },
      { width: frame.offsetWidth * scale, height: frame.offsetHeight * scale },
      { width: innerWidth, height: innerHeight },
      tips.TOOLTIP.gap * scale
    );
    place.style.transform = `translate(${at.left}px, ${at.top}px) scale(${scale})`;
    place.style.visibility = '';
  }
  function followAnchors() {
    const anchoredToasts = shownToasts.value.filter((toast) => toast.anchored);
    if (!anchoredToasts.length) {
      following = false;
      return;
    }
    anchoredToasts.forEach(placeAnchored);
    requestAnimationFrame(followAnchors);
  }
  function Anchored({ toasts, orderOf }) {
    preactHooks.useLayoutEffect(() => toasts.forEach(placeAnchored));
    const places = toasts.map((toast) => {
      const placeRef = (element) =>
        element ? anchoredPlaces.set(toast.key, element) : anchoredPlaces.delete(toast.key);
      const item = h(ToastItem, { toast, anchored: true, order: orderOf(toast), index: 0, expanded: false });
      return h(look.ToastAnchoredPlace, { key: toast.key, placeRef }, item);
    });
    return h(look.ToastAnchoredLayer, null, places);
  }

  // ---------- the layer ----------
  function ToastLayer() {
    const toasts = shownToasts.value,
      expanded = stackExpanded.value,
      open = toasts.filter((toast) => !toast.ending);
    const orderOf = (toast) => (toast.ending ? undefined : open.indexOf(toast));
    return [
      h(Stack, { key: 'stack', toasts: toasts.filter((toast) => !toast.anchored), orderOf, expanded }),
      h(Anchored, { key: 'anchored', toasts: toasts.filter((toast) => toast.anchored), orderOf }),
    ];
  }
  layerElement.className = 'toast-layer';
  layerElement.setAttribute('translate', 'no'); // English-only text
  const behaviourStyle = {
    '--toast-width': look.TOAST_LOOK.width + 'px',
    '--toast-edge': TOAST.edge + 'px',
    '--toast-gap': TOAST.gap + 'px',
    '--toast-peek': TOAST.peek + 'px',
    '--toast-scale-step': TOAST.scaleStep,
    '--toast-move-ms': TOAST.moveMs + 'ms',
    '--toast-fade-ms': TOAST.fadeMs + 'ms',
  };
  for (const name in behaviourStyle) layerElement.style.setProperty(name, behaviourStyle[name]);
  document.body.appendChild(layerElement);
  preact.render(preact.h(ToastLayer), layerElement);

  // ---------- page listeners: hover, focus, the window, Escape ----------
  const inStack = (element) => !!element && !!element.closest && !!element.closest('[data-toast-stack] .toast');
  layerElement.addEventListener('pointerover', (event) => {
    if (hovering || !inStack(event.target)) return;
    hovering = true;
    syncStackPause();
  });
  layerElement.addEventListener('pointerout', (event) => {
    if (!hovering || inStack(event.relatedTarget)) return;
    hovering = false;
    syncStackPause();
  });
  layerElement.addEventListener('focusin', (event) => {
    if (focused || !inStack(event.target)) return;
    focused = true;
    syncStackPause();
  });
  layerElement.addEventListener('focusout', (event) => {
    if (!focused || inStack(event.relatedTarget)) return;
    focused = false;
    syncStackPause();
  });
  // a press anywhere but on a toast takes the focus off a toast (the game's screens may keep the page's focus)
  addEventListener(
    'pointerdown',
    (event) => {
      if (layerElement.contains(document.activeElement) && !layerElement.contains(event.target))
        document.activeElement.blur();
    },
    true
  );
  addEventListener('blur', () => {
    windowFocused = false;
    syncStackPause();
  });
  addEventListener('focus', () => {
    windowFocused = true;
    syncStackPause();
  });
  // Esc on a focused toast closes it and stops the key there, before the menu cursors and input.js (bubble listeners)
  // see it, so it never also opens the pause menu or backs out of a menu (the tooltip layer's own Esc pattern).
  addEventListener(
    'keydown',
    (event) => {
      if (event.key !== 'Escape') return;
      const element = document.activeElement && document.activeElement.closest('.toast');
      if (!element || !layerElement.contains(element) || element.hasAttribute('data-ending-style')) return;
      closeFromToast(element.dataset.toastId);
      event.preventDefault();
      event.stopImmediatePropagation();
    },
    true
  );

  return { ready: true, TOAST, addToast, closeToast, holdToasts };
})();
