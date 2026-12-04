/* ============ toast.js: the toast's look (G.Lib.Toast; #209) ============
 * The library's toast, the approved board look (tools/library, Toast page, Look tab, approved 2026-12-03; decision
 * 2026-12-03-209-toasts-replicate-base-ui). panel.clean's grey.panel body with the tone's edge (teal.base news,
 * red.base bad news) and a grey.ink ring, Michroma in grey.white: Base UI's Title over its Description, then its
 * Action (button.glitch, Positive) and Close (a pixel X). An anchored toast is as wide as its words up to the width and
 * has no Close. Props only, never game state: the layer (G.Lib.ToastLayer, js/ui/lib/behavior/toast-layer.js) passes
 * the toast, where it stands in the stack and its handlers. Mirrors the tooltip's split (tooltip.js the look,
 * tooltip-layer.js the behavior).
 *   Toast(props)  one toast's frame; the data-* attributes on it are what the layer and the smokes read.
 *   ToastStack, ToastAnchoredLayer, ToastAnchoredPlace  the layer's two viewports and an anchored toast's positioned
 *       wrapper (hidden until the layer places it), as tooltip.js draws the tooltip's.
 *   CloseIcon()  the 12 x 12 pixel X, a port of the board's (tools/library/tooltip-draft.js TOOLTIP_ICONS.close);
 *       #158's pinned tooltips reuse it rather than drawing a second one.
 * Style: toast.css. Board: tools/library, Toast page.
 */
G.Lib = G.Lib || {};
G.Lib.Toast = (() => {
  const preact = window.preact,
    htmFactory = window.htm,
    button = G.Lib.Button;
  if (!preact || !htmFactory || !button || !button.ready) return { ready: false };
  const html = htmFactory.bind(preact.h);

  // the approved board sizes (tools/library/toast-draft.js TOAST_LOOK, Jess 2026-12-03), in px
  const TOAST_LOOK = Object.freeze({
    width: 360, // every stacked toast, so the collapsed stack lines up; an anchored one at most this
    padding: Object.freeze({ top: 10, right: 12, bottom: 12, left: 14 }),
    titleSize: 16,
    titleLine: 20,
    textSize: 14,
    textLine: 20,
    titleGap: 4, // the title to the text
    closeGap: 10, // the words to the action and the close button
    outline: 2, // the grey.ink ring
    actionWidth: 84,
    actionHeight: 28,
    actionSize: 12,
    iconPixel: 1, // the close X's art pixel: 12 x 12 art, 12 x 12 px
  });
  // k the outline (grey.ink), w the X (grey.white), . nothing
  const CLOSE_ART = Object.freeze([
    '.kk......kk.',
    'kwwk....kwwk',
    'kwwwk..kwwwk',
    '.kwwwkkwwwk.',
    '..kwwwwwwk..',
    '...kwwwwk...',
    '...kwwwwk...',
    '..kwwwwwwk..',
    '.kwwwkkwwwk.',
    'kwwwk..kwwwk',
    'kwwk....kwwk',
    '.kk......kk.',
  ]);
  const ICON_CLASS = { k: 'toast-icon-outline', w: 'toast-icon-fill' };

  /** The art as runs of one letter per row: [{ x, y, width, letter }]. */
  function artRuns(rows) {
    const runs = [];
    rows.forEach((line, y) => {
      let start = 0;
      for (let x = 1; x <= line.length; x++) {
        if (x < line.length && line[x] === line[start]) continue;
        if (line[start] !== '.') runs.push({ x: start, y, width: x - start, letter: line[start] });
        start = x;
      }
    });
    return runs;
  }
  const CLOSE_RUNS = Object.freeze(artRuns(CLOSE_ART));

  /** The pixel X. */
  function CloseIcon() {
    const artSize = CLOSE_ART.length,
      size = artSize * TOAST_LOOK.iconPixel;
    return html`<svg
      class="toast-icon"
      width=${size}
      height=${size}
      viewBox=${`0 0 ${artSize} ${artSize}`}
      shape-rendering="crispEdges"
      aria-hidden="true"
    >
      ${CLOSE_RUNS.map(
        (run) => html`<rect x=${run.x} y=${run.y} width=${run.width} height="1" class=${ICON_CLASS[run.letter]} />`
      )}
    </svg>`;
  }

  const padding = TOAST_LOOK.padding;
  // the sizes as the CSS variables toast.css reads
  const LOOK_STYLE = Object.freeze({
    '--toast-padding': `${padding.top}px ${padding.right}px ${padding.bottom}px ${padding.left}px`,
    '--toast-title-size': TOAST_LOOK.titleSize + 'px',
    '--toast-title-line': TOAST_LOOK.titleLine + 'px',
    '--toast-text-size': TOAST_LOOK.textSize + 'px',
    '--toast-text-line': TOAST_LOOK.textLine + 'px',
    '--toast-title-gap': TOAST_LOOK.titleGap + 'px',
    '--toast-close-gap': TOAST_LOOK.closeGap + 'px',
    '--toast-outline': TOAST_LOOK.outline + 'px',
  });
  /** A data-* attribute that is there or not (Preact writes false as the text "false"). */
  const flag = (on) => (on ? '' : undefined);

  /**
   * One toast. toast: { id, text, title, tone, action ({ label }) } from the store. anchored: no Close, as wide as its
   * words. order: 0 for the newest shown toast (undefined while it ends); index: its place in the stack (0 in front);
   * limited, starting, ending, expanded: the states the stack draws (data-limited, data-starting-style,
   * data-ending-style, data-expanded). onClose and onAction: the buttons; onClick, onPointerDown and onMouseDown: a
   * press on the toast stops there.
   */
  function Toast(props) {
    const { toast, anchored, order, index, limited, starting, ending, expanded } = props;
    const bad = toast.tone === 'bad';
    return html`<div
      class=${'toast panel-clean' + (bad ? ' bad' : '')}
      style=${LOOK_STYLE}
      role="dialog"
      aria-modal="false"
      tabindex="-1"
      inert=${limited || ending}
      data-toast-id=${toast.id}
      data-toast-order=${order}
      data-tone=${bad ? 'bad' : 'news'}
      data-limited=${flag(limited)}
      data-starting-style=${flag(starting)}
      data-ending-style=${flag(ending)}
      data-expanded=${flag(expanded)}
      onClick=${props.onClick}
      onPointerDown=${props.onPointerDown}
      onMouseDown=${props.onMouseDown}
    >
      <div class="toast-content" data-behind=${flag(index > 0)} data-expanded=${flag(expanded)}>
        <div class="toast-words">
          ${toast.title ? html`<div class="toast-title">${toast.title}</div>` : null}
          <div class="toast-description">${toast.text}</div>
        </div>
        ${
          toast.action
            ? html`<span class="toast-action" data-toast-action>
                <${button.GlitchButton}
                  label=${toast.action.label}
                  intent="positive"
                  width=${TOAST_LOOK.actionWidth}
                  height=${TOAST_LOOK.actionHeight}
                  fontSize=${TOAST_LOOK.actionSize}
                  onPress=${props.onAction}
                />
              </span>`
            : null
        }
        ${
          anchored
            ? null
            : html`<button
                type="button"
                class="toast-close"
                data-toast-close
                aria-label="Close"
                onClick=${props.onClose}
              >
                <${CloseIcon} />
              </button>`
        }
      </div>
    </div>`;
  }

  /** The stack's viewport (bottom left; the toasts hang off it). stackRef: for the layer's layout. */
  function ToastStack({ stackRef, children }) {
    return html`<div class="toast-stack" data-toast-stack ref=${stackRef}>${children}</div>`;
  }
  /** The anchored toasts' viewport, over the whole window. */
  function ToastAnchoredLayer({ children }) {
    return html`<div class="toast-anchored-layer" data-toast-anchored>${children}</div>`;
  }
  /** Where one anchored toast sits: window pixels, scaled to its anchor's screen (the layer sets the transform). */
  function ToastAnchoredPlace({ placeRef, children }) {
    return html`<div class="toast-anchored-place" ref=${placeRef} style=${{ visibility: 'hidden' }}>${children}</div>`;
  }

  return { ready: true, TOAST_LOOK, Toast, ToastStack, ToastAnchoredLayer, ToastAnchoredPlace, CloseIcon };
})();
