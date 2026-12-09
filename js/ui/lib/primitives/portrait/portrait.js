/* ============ portrait.js: the round portrait (G.Lib.Portrait; #155 155c-5) ============
 * The library's portrait:
 *   portrait.round  RoundPortrait: a face in a circle with a stroke in a rim colour, dimmed when fainted; with a ring
 *                   (the EXP ring) it sits inside a band that fills clockwise from the top; a second rim colour splits
 *                   the stroke, the first on the left half and the second on the right (a two-type Pokemon, the run
 *                   HUD roster; decision 2026-12-05-218-run-hud-slice-start)
 *                   states (#167): selected (yellow.base and a sliding shimmer), cursor (the same stroke, no
 *                   shimmer), sale (picked for sale: red.dark and a dark shimmer)
 *                   stateOutside (the pause roster, #233): selected and cursor draw their yellow as a ring of the
 *                   stroke's width outside the rim, no gap, so the rim (split too) keeps its type colours
 *                   silhouette (a species not owned; a flag of its own, so it holds under any state, selected
 *                   included): no picture, the screen draws its shape as a child, since a portrait's own background is
 *                   solid
 *                   exhausted (#139 8c part 3): a down arrow inside the face's lower left, over every state
 * Props only, never game state: the screen passes the image's address (the kit's portraitSource knows which shinies
 * have no face of their own), its fallback, the size and the colours. Each screen keeps its own states on top (the
 * boss circles' active rim and flicker, the pause menu's shimmer, the TMs tab's chosen and hover rims).
 * Style: portrait.css. Board: tools/library.html, Primitives, Portraits (portrait.story.js).
 * Plan: docs/AI Outputs/Issue-155/155c-5 - Slanted Panel and Round Portrait Plan.md. Look: docs/HUD-STYLE.md "Assets".
 */
G.Lib = G.Lib || {};
G.Lib.Portrait = (() => {
  const preact = window.preact,
    htmFactory = window.htm;
  if (!preact || !htmFactory) return { ready: false };
  const html = htmFactory.bind(preact.h);
  // the ring: a 2 px outline, then one 12 px band (the EXP blue over the empty track's grey; Jess, 2026-11-10)
  const RING = { outline: 2, band: 12 };
  const FULL_TURN = 360; // degrees

  /** The exhausted mark (#139 8c part 3, decision 2026-11-29-139-8c-opening-rulings D8): a down arrow, lower left. */
  const ExhaustedMark = () =>
    html`<span class="portrait-exhausted" data-tip="Exhausted">
      <svg viewBox="0 0 10 10"><path d="M5 9.5 L9.5 4.5 H6.5 V0.5 H3.5 V4.5 H0.5 Z" /></svg>
    </span>`;

  /** The face: the circle, its stroke and the picture (src null draws an empty circle). */
  function Face(props) {
    const {
      size,
      stroke,
      rim,
      rimRight,
      src,
      dex,
      onError,
      lazy,
      fainted,
      silhouette,
      exhausted,
      state,
      stateOutside,
      className,
      style,
      attrs,
      children,
    } = props;
    const faceStyle = { ...style };
    if (size) faceStyle.width = faceStyle.height = size + 'px';
    if (stroke != null) faceStyle['--portrait-stroke'] = stroke + 'px';
    if (rim) faceStyle['--portrait-rim'] = rim;
    // a state's own stroke colour and a silhouette's body win over the split, unless the state sits outside the rim
    const splitRim = !!rimRight && (!state || !!stateOutside) && !silhouette;
    if (splitRim) faceStyle['--portrait-rim-right'] = rimRight;
    const classes = [
      'portrait-round',
      fainted && 'is-fainted',
      silhouette && 'is-silhouette',
      state && 'is-' + state,
      state && stateOutside && 'is-state-outside',
      splitRim && 'is-split-rim',
    ];
    return html`<div class=${[...classes, className].filter(Boolean).join(' ')} style=${faceStyle} ...${attrs || {}}>
      ${src ? html`<img src=${src} data-dex=${dex} alt="" onError=${onError} loading=${lazy ? 'lazy' : null} />` : null}
      ${children} ${exhausted ? html`<${ExhaustedMark} />` : null}
    </div>`;
  }

  /**
   * portrait.round. size: px across (none: the screen's CSS sizes it); stroke: px; rim: the stroke's colour (the
   * outline by default); rimRight: a second colour for the stroke's right half (a two-type Pokemon; none: one colour,
   * and a state or a silhouette ignores it); src, dex, onError, lazy: the picture; fainted: dimmed; silhouette: a species not owned (above);
   * exhausted: the down arrow at the face's lower left (the screen asks G.Friendship.isExhausted);
   * state: one of the states above, or none; stateOutside: its yellow as a ring outside the rim. ring: { fraction
   * (0 to 1), fill, track } draws the band around the face (size is then the whole, ring included); ringClass and
   * faceClass add the ring's and the face's classes, className the outer one's. style places it; attrs adds
   * attributes; children are drawn on top (a selection cursor).
   */
  function RoundPortrait(props) {
    const { ring, size, className, style, attrs, ringClass, faceClass, ...face } = props;
    if (!ring) return html`<${Face} ...${face} size=${size} className=${className} style=${style} attrs=${attrs} />`;
    const ringStyle = { ...style, width: size + 'px', height: size + 'px' };
    // the band's filled angle (the variable is named for the EXP ring, its first use)
    ringStyle['--exp'] = Math.round(ring.fraction * FULL_TURN) + 'deg';
    if (ring.fill) ringStyle['--ring-fill'] = ring.fill;
    if (ring.track) ringStyle['--ring-track'] = ring.track;
    const faceInset = RING.outline + RING.band;
    const ringedClass = 'portrait-ringed' + (className ? ' ' + className : '');
    return html`<div class=${ringedClass} style=${ringStyle} ...${attrs || {}}>
      <div class=${'portrait-ring' + (ringClass ? ' ' + ringClass : '')} style=${{ inset: RING.outline + 'px' }}></div>
      <${Face} ...${face} className=${faceClass} style=${{ position: 'absolute', inset: faceInset + 'px' }} />
    </div>`;
  }

  return { ready: true, RING, RoundPortrait };
})();
