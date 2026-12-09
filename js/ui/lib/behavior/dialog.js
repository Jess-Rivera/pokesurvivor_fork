/* ============ dialog.js: a dialog's keys and focus (G.Lib.Dialog; #186) ============
 * Moved from G.UI.ask in js/ui/ui.js. Behavior layer (decision 2026-11-30-126-ui-behaviour-layer): no looks, no markup. G.UI.ask keeps the promise and
 * the drawing; this holds which button has the focus and whether it shows. Button 0 is the confirm.
 *   open({ count, opening, redraw, answer })  count buttons, the focus on opening; redraw() draws again from focus()
 *     and focusShown(); answer(confirmed) once a button is pressed (true for the confirm) or Esc (false). Gives back
 *     focus(), focusShown(), moveTo(index) and press(index) for the drawing's onHover and onPress, and stop().
 * Keys: Left and Right (the arrows or the movement keys, as in every menu) move the focus; Enter or Space presses it; Esc cancels at once. The focus shows only while the
 * keyboard is in use (G.Lib.Input): with the mouse no button shows it. A key after the mouse first shows the focus
 * (Enter or Space only reveal it, an arrow reveals and moves it), from the last button the mouse touched (decision
 * 2026-11-19-155-dialog-clean-cancel-state-and-input-modes). Reads G.Audio only when called.
 */
G.Lib = G.Lib || {};
G.Lib.Dialog = (() => {
  const preactSignals = window.preactSignals,
    input = G.Lib.Input;
  if (!preactSignals || !input || !input.ready) return { ready: false };
  const { inputMode } = input;

  function open({ count, opening, redraw, answer }) {
    let focus = opening,
      focusShown = inputMode.value === 'keys';
    const clampFocus = (index) => Math.max(0, Math.min(count - 1, index));
    function moveTo(index) {
      if (index === focus) return;
      focus = index;
      if (focusShown) G.Audio.sfx('hover');
      redraw();
    }
    function press(index) {
      G.Audio.sfx(index === 0 ? 'confirm' : 'click');
      answer(index === 0);
    }
    // the mouse took over: the focus hides until a key shows it again. inputMode is read first so the effect always
    // follows it (an effect follows only the signals its first run reads).
    const stopWatchingMouse = preactSignals.effect(() => {
      if (inputMode.value !== 'mouse' || !focusShown) return;
      focusShown = false;
      preactSignals.untracked(redraw); // the redraw reads no signal this effect should follow
    });
    const onKey = (event) => {
      const direction = G.Lib.MenuCursor.directionOf(event),
        step = direction ? direction[0] : 0,
        pressKey = event.key === 'Enter' || event.key === ' ';
      if (event.key === 'Escape') answer(false);
      else if (!focusShown && (step || pressKey)) {
        // after the mouse the first key only shows the focus (an arrow moves it too), so no key presses unseen
        focus = clampFocus(focus + (step || 0));
        focusShown = true;
        G.Audio.sfx('hover');
        redraw();
      } else if (step) moveTo(clampFocus(focus + step));
      else if (pressKey) press(focus);
      else return;
      event.preventDefault();
      event.stopPropagation(); // the game must not also read this key
    };
    addEventListener('keydown', onKey, true);
    function stop() {
      stopWatchingMouse();
      removeEventListener('keydown', onKey, true);
    }
    return { focus: () => focus, focusShown: () => focusShown, moveTo, press, stop };
  }

  return { ready: true, open };
})();
