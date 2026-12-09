/* ============ input.js: the input mode (G.Lib.Input; #186, moved from js/ui/hud-kit.js) ============
 * Behavior layer (decision 2026-11-30-126-ui-behaviour-layer): no looks, no markup. Which device moves the selection
 * cursor (Jess, 2026-11-16, #149a): 'keys' after any key press, 'mouse' once the mouse really moves or clicks. One
 * page-wide signal, inputMode; the HUD kit passes it on under the same name. Not G.Input (js/core/input.js, the key
 * bindings and the game's held keys): this one only says which device the menus follow.
 */
G.Lib = G.Lib || {};
G.Lib.Input = (() => {
  const preactSignals = window.preactSignals;
  if (!preactSignals) return { ready: false };
  // 'keys' after any key press: the cursor shows on the last item it was on. 'mouse' once the mouse really moves (more
  // than MOUSE_JITTER_PX from where it was when the keys took over, so a jitter does not count) or clicks: the cursor
  // shows only on the eligible item under the mouse, or nowhere. Screens read inputMode.value.
  const MOUSE_JITTER_PX = 6;
  const inputMode = preactSignals.signal('keys');
  let mouseAnchor = null; // where the mouse was first seen since the keys took over
  addEventListener(
    'keydown',
    () => {
      mouseAnchor = null;
      if (inputMode.value !== 'keys') inputMode.value = 'keys';
    },
    true
  );
  addEventListener(
    'mousemove',
    (event) => {
      if (inputMode.value === 'mouse') return;
      if (!mouseAnchor) mouseAnchor = { x: event.clientX, y: event.clientY };
      else if (Math.hypot(event.clientX - mouseAnchor.x, event.clientY - mouseAnchor.y) > MOUSE_JITTER_PX)
        inputMode.value = 'mouse';
    },
    true
  );
  addEventListener('mousedown', () => (inputMode.value = 'mouse'), true);

  return { ready: true, inputMode };
})();
