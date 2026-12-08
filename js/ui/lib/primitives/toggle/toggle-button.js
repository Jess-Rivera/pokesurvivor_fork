/* ============ toggle-button.js: the toggle button group (G.Lib.ToggleButton; #239) ============
 *   toggle.button  ToggleButtons: a value that stays picked (Fullscreen | Windowed). One panel.clean strip, the picked
 *                  segment filled teal.base with its label in grey.ink; the keys' cursor edges the strip yellow.base,
 *                  as field.text's. A new pick sends the fill over (TOGGLE_BUTTON_MOVE): the fill closes to a line on
 *                  the old value, the line slides to the new value, and it opens there (past full height once, one
 *                  flicker, as cursor.bar's CRT on). Look A, ported from the board (tools/library/toggle-button-draft.js).
 *                  button.glitch stays the action button and toggle.power the on and off switch. Props only. Style:
 *                  toggle-button.css.
 */
G.Lib = G.Lib || {};
G.Lib.ToggleButton = (() => {
  const preact = window.preact,
    preactHooks = window.preactHooks,
    htmFactory = window.htm;
  if (!preact || !preactHooks || !htmFactory) return { ready: false };
  const html = htmFactory.bind(preact.h);
  const TOGGLE_BUTTON = Object.freeze({ height: 36 });
  // the move's three steps (Jess 2026-12-08: much snappier, about half the first try)
  const TOGGLE_BUTTON_MOVE = Object.freeze({
    closeMs: 40,
    slideMs: 60,
    openMs: 60,
    line: 0.08, // the closed fill's height, a share of the full height
    overshoot: 1.12, // the open fill passes full height once
    flicker: 0.3, // its one dip of opacity before it settles
  });

  const segmentBox = (segment) => ({ left: segment.offsetLeft + 'px', width: segment.offsetWidth + 'px' });
  /** Plays the move on a fill element from one segment to another; resolves when it has opened. */
  async function playMove(fill, from, to) {
    const move = TOGGLE_BUTTON_MOVE,
      line = `scaleY(${move.line})`;
    Object.assign(fill.style, segmentBox(from), { display: 'block' });
    const steps = [
      [[{ transform: 'scaleY(1)' }, { transform: line }], move.closeMs, 'ease-in'],
      [
        [
          { ...segmentBox(from), transform: line },
          { ...segmentBox(to), transform: line },
        ],
        move.slideMs,
        'ease-in-out',
      ],
    ];
    for (const [frames, duration, easing] of steps)
      await fill.animate(frames, { duration, easing, fill: 'forwards' }).finished;
    Object.assign(fill.style, segmentBox(to));
    to.classList.add('is-arriving'); // the label turns ink as the fill opens under it
    const opening = [
      { transform: line, opacity: 1 },
      { transform: `scaleY(${move.overshoot})`, opacity: 1, offset: 0.55 },
      { transform: 'scaleY(1)', opacity: move.flicker, offset: 0.75 },
      { transform: 'scaleY(1)', opacity: 1 },
    ];
    await fill.animate(opening, { duration: move.openMs, easing: 'ease-out', fill: 'forwards' }).finished;
    to.classList.remove('is-arriving');
    fill.getAnimations().forEach((animation) => animation.cancel());
    fill.style.display = 'none';
  }

  /**
   * One strip. options: [{ value, label }]; picked: the picked value; cursor: the keys' cursor is on it; onPick(value):
   * a click on a value. The fill shows on the picked segment once its move has played.
   */
  function ToggleButtons({ options, picked, cursor, onPick }) {
    const [shown, setShown] = preactHooks.useState(picked),
      strip = preactHooks.useRef(null),
      fill = preactHooks.useRef(null);
    preactHooks.useEffect(() => {
      if (picked === shown) return;
      const segmentOf = (value) => strip.current.querySelector(`[data-value="${CSS.escape(String(value))}"]`),
        from = segmentOf(shown),
        to = segmentOf(picked);
      if (!from || !to) return setShown(picked);
      setShown(null); // no segment filled while the fill travels
      playMove(fill.current, from, to).then(() => setShown(picked));
    }, [picked]);
    return html`<span
      ref=${strip}
      class=${'panel-clean toggle-button' + (cursor ? ' is-cursor' : '')}
      style=${{ height: TOGGLE_BUTTON.height + 'px' }}
    >
      <span ref=${fill} class="toggle-button-fill" style=${{ display: 'none' }}></span>
      ${options.map(
        (option) =>
          html`<span
            key=${option.value}
            class=${'toggle-button-segment' + (option.value === shown ? ' is-picked' : '')}
            data-value=${option.value}
            aria-pressed=${option.value === picked}
            onClick=${() => onPick(option.value)}
          >
            ${option.label}
          </span>`
      )}
    </span>`;
  }

  return { ready: true, TOGGLE_BUTTON, TOGGLE_BUTTON_MOVE, ToggleButtons };
})();
