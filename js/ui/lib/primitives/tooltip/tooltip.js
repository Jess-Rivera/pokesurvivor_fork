/* ============ tooltip.js: the tooltip's look (G.Lib.Tooltip; #102) ============
 * The library's tooltip, the approved board look (tools/library, Tooltip page, Unified and Placement tabs; decision
 * 2026-11-20-155-tooltip-is-panel-clean-yellow-frame-three-states, 2026-12-01-102-tooltips-modelled-on-base-ui):
 *   tooltip  Tooltip: panel.clean (the panel-clean class) with a 1 px yellow.base edge, an optional name line in
 *            yellow.base with an optional pixel badge (a move's damage class, #145), white text lines, and the arrow
 *            (body fill, edge stroke) the layer turns to face the anchor. Michroma for every tooltip.
 * Props only, never game state: the layer (G.Lib.TooltipLayer, js/ui/lib/behavior/tooltip-layer.js) passes the content,
 * whether it opens animated, a ref for measuring, and the pointer handlers that let the pointer rest on it. It keeps the
 * hud-tip class names, which the smokes read. Not built: the pin bar and the pin and close icons (#158).
 * Style: tooltip.css. Board: tools/library, Tooltip page.
 */
G.Lib = G.Lib || {};
G.Lib.Tooltip = (() => {
  const preact = window.preact,
    htmFactory = window.htm;
  if (!preact || !htmFactory) return { ready: false };
  const html = htmFactory.bind(preact.h);
  const ARROW = Object.freeze({ size: 8, edgeWidth: 1 }); // its depth (twice that wide) and panel.clean's edge

  /** The arrow, drawn pointing up; the layer places and turns it. Body fill, edge stroke. */
  function TooltipArrow() {
    const points = `0,${ARROW.size} ${ARROW.size},0 ${2 * ARROW.size},${ARROW.size}`;
    return html`<svg
      class="hud-tip-arrow"
      width=${2 * ARROW.size}
      height=${ARROW.size}
      viewBox=${`0 0 ${2 * ARROW.size} ${ARROW.size}`}
      shape-rendering="crispEdges"
    >
      <polygon points=${points} class="hud-tip-arrow-body" />
      <polyline points=${points} class="hud-tip-arrow-edge" stroke-width=${2 * ARROW.edgeWidth} />
    </svg>`;
  }

  /**
   * One tooltip in its positioned wrapper (hidden until the layer places it). name: the yellow line (optional);
   * nameIcon: a badge beside it; lines: the white text lines; opening / closing: plays that animation; timing:
   * { gap, openMs, closeMs, fromScale } (the layer's numbers, for the bridge and the animations); placeRef and tipRef:
   * the wrapper and the box, for the layer's placing and measuring; onPointerEnter / onPointerLeave: the pointer resting
   * on the box.
   */
  function Tooltip(props) {
    const { name, nameIcon, lines, opening, closing, timing, placeRef, tipRef, onPointerEnter, onPointerLeave } = props;
    const stateClass = closing ? ' is-closing' : opening ? ' is-opening' : '';
    const placeStyle = {
      visibility: 'hidden', // until placed, before the first paint
      '--tip-gap': timing.gap + 'px',
      '--tip-open-ms': timing.openMs + 'ms',
      '--tip-close-ms': timing.closeMs + 'ms',
      '--tip-from-scale': timing.fromScale,
    };
    return html`<div class="hud-tip-place" ref=${placeRef} style=${placeStyle}>
      <div
        class=${'hud-tip panel-clean' + stateClass}
        ref=${tipRef}
        onPointerEnter=${onPointerEnter}
        onPointerLeave=${onPointerLeave}
      >
        ${
          name
            ? html`<div class="hud-tip-name">
                ${name}${nameIcon ? html`<img class="hud-tip-name-icon" src=${nameIcon} alt="" />` : null}
              </div>`
            : null
        }
        ${lines.map((line, index) => html`<div key=${index} class="hud-tip-line">${line}</div>`)}
        <${TooltipArrow} />
      </div>
    </div>`;
  }

  return { ready: true, Tooltip, ARROW };
})();
