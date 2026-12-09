/* ============ chip.js: the type chip and the status chip (G.Lib.Chip; #167, #218) ============
 *   chip.type    TypeChip: the B2 capsule at 1 px per art pixel, 60 x 17: the type's base fill, its dark rim, its name
 *                in capitals (Silver 10). Ported from the board (tools/library/chips-draft.js). Props only.
 *   chip.status  StatusChip: the same capsule, 40 x 17: a status's fill over its shade rim (a hollow minor status: a
 *                dark body, the text in the rim's colour), its tag (Silver 10), a sliding glow clipped to the fill and
 *                a 1 px timer along the lowest fill row while the status runs out. First on the run HUD's roster
 *                circles (decision 2026-12-05-218-run-hud-slice-start); the board's chip.status. Props only: the chip
 *                is the HUD kit's chip read ({ label, fill, shade, text, timer }, js/ui/hud-kit-chips.js), which holds
 *                the Unified colours (decision 2026-11-18-155-status-chip-colours).
 *   chip.two     TwoChip: the capsule at 2 px per art pixel, 116 x 32 by default, a label in capitals (Silver 20 with
 *                a 2 px ink outline); the screen gives each art pixel's colour (the level-up family chip, #238).
 * Style: chip.css.
 */
G.Lib = G.Lib || {};
G.Lib.Chip = (() => {
  const preact = window.preact,
    htmFactory = window.htm,
    bars = G.Lib.Bar;
  if (!preact || !htmFactory || !bars || !bars.ready) return { ready: false };
  const html = htmFactory.bind(preact.h);
  const CHIP = { width: 60, rows: 17, rim: 2, corner: [2, 2, 1, 1] };
  const STATUS_CHIP = { width: 40, timer: 1 }; // px at 1 px per art pixel; the board's CHIP_SCALES.one tag and timer
  /** Per row of a capsule `rows` tall: how far its outline sits in from the sides (the cut corners). */
  const capsuleEdges = (rows) => [
    ...CHIP.corner,
    ...Array(rows - 2 * CHIP.corner.length).fill(0),
    ...[...CHIP.corner].reverse(),
  ];
  /** Per row: how far the fill sits in from the sides, or null for a row all rim. */
  const capsuleFills = (edges) =>
    edges.map((edge, row) => {
      if (row < CHIP.rim || row >= edges.length - CHIP.rim) return null;
      return Math.max(...edges.slice(row - CHIP.rim, row + CHIP.rim + 1)) + CHIP.rim;
    });
  const EDGES = capsuleEdges(CHIP.rows),
    FILLS = capsuleFills(EDGES);
  const capsuleRows = (width, fill, rim) => (row) => {
    const edge = EDGES[row],
      inner = FILLS[row];
    if (inner == null) return [[edge, width - 2 * edge, rim]];
    return [
      [edge, inner - edge, rim],
      [inner, width - 2 * inner, fill],
      [width - inner, inner - edge, rim],
    ];
  };
  const paints = new Map(); // one painter per type, and one per status colour pair

  function TypeChip({ type }) {
    if (!paints.has(type)) {
      const tone = (part) => G.Tokens.color('color.type.' + type + '.' + part);
      paints.set(type, capsuleRows(CHIP.width, tone('base'), tone('dark')));
    }
    return html`<span class="chip-type" data-type=${type}>
      <${G.Lib.Pixels.PixelShape}
        artWidth=${CHIP.width}
        artRows=${CHIP.rows}
        artPixel=${1}
        paintRow=${paints.get(type)}
      />
      <span class="chip-type-text">${type}</span>
    </span>`;
  }

  // ---------- chip.status ----------
  /** The glow's clip: the fill's stepped outline, so the glow never crosses the rim. */
  const STATUS_FILL_CLIP = (() => {
    const leftSide = [],
      rightSide = [];
    FILLS.forEach((inset, row) => {
      if (inset == null) return;
      const right = STATUS_CHIP.width - inset;
      leftSide.push(inset + 'px ' + row + 'px', inset + 'px ' + (row + 1) + 'px');
      rightSide.unshift(right + 'px ' + row + 'px', right + 'px ' + (row + 1) + 'px');
    });
    return 'polygon(' + leftSide.concat(rightSide).join(', ') + ')';
  })();
  /** The timer: along the lowest fill row, inside the cut corners. */
  const STATUS_TIMER_PLACE = (() => {
    const inset = FILLS[CHIP.rows - CHIP.rim - 1];
    return { left: inset + 'px', width: STATUS_CHIP.width - 2 * inset + 'px', bottom: CHIP.rim + 'px' };
  })();

  /** chip.status. chip: { label, fill, shade, text (a hollow chip's colour, or none), timer (0 to 1, or none) }. */
  function StatusChip({ chip }) {
    const paintKey = 'status:' + chip.fill + '/' + chip.shade;
    if (!paints.has(paintKey)) paints.set(paintKey, capsuleRows(STATUS_CHIP.width, chip.fill, chip.shade));
    return html`<span class="chip-status" style=${{ width: STATUS_CHIP.width + 'px' }}>
      <${G.Lib.Pixels.PixelShape}
        artWidth=${STATUS_CHIP.width}
        artRows=${CHIP.rows}
        artPixel=${1}
        paintRow=${paints.get(paintKey)}
      />
      <span class="chip-status-text" style=${chip.text ? { color: chip.text } : null}>${chip.label}</span>
      <span class="chip-status-glow" style=${{ clipPath: STATUS_FILL_CLIP }}></span>
      ${
        chip.timer != null
          ? html`<${bars.TimerBar}
              fraction=${chip.timer}
              height=${STATUS_CHIP.timer}
              className="chip-status-timer"
              style=${STATUS_TIMER_PLACE}
            />`
          : null
      }
    </span>`;
  }

  // ---------- chip.two: the capsule at 2 px per art pixel, 16 rows, a label in Silver 20 (#238) ----------
  // The board's CHIP_SCALES.two (tools/library/chips-draft.js): 116 px wide so ELECTRIC clears the rim. First on the
  // level-up cards, as the family chip in the button's place.
  const CHIP_TWO = { artPixel: 2, rows: 16, width: 116 };
  const TWO_EDGES = capsuleEdges(CHIP_TWO.rows),
    TWO_FILLS = capsuleFills(TWO_EDGES);
  /** paintRow for a chip.two artWidth art pixels wide: each art pixel's colour from toneAt, runs of one colour joined. */
  const twoChipRows = (artWidth, toneAt) => (row) => {
    const edge = TWO_EDGES[row],
      inner = TWO_FILLS[row],
      runs = [];
    for (let column = edge; column < artWidth - edge; column++) {
      const inFill = inner != null && column >= inner && column < artWidth - inner,
        colour = toneAt(column, row, inFill ? 'fill' : 'shade'),
        last = runs[runs.length - 1];
      if (last && last[2] === colour) last[1]++;
      else runs.push([column, 1, colour]);
    }
    return runs;
  };
  /**
   * chip.two: label in capitals, width px wide. toneAt(column, row, part) gives each art pixel's colour, part 'fill'
   * (inside) or 'shade' (the rim): one colour per part for a plain chip, or a pattern (a dither) across the chip.
   */
  function TwoChip({ label, width = CHIP_TWO.width, toneAt }) {
    return html`<span class="chip-two" style=${{ width: width + 'px' }}>
      <${G.Lib.Pixels.PixelShape}
        artWidth=${width / CHIP_TWO.artPixel}
        artRows=${CHIP_TWO.rows}
        artPixel=${CHIP_TWO.artPixel}
        paintRow=${twoChipRows(width / CHIP_TWO.artPixel, toneAt)}
      />
      <span class="chip-two-text">${label}</span>
    </span>`;
  }

  return { ready: true, CHIP, STATUS_CHIP, CHIP_TWO, TypeChip, StatusChip, TwoChip };
})();
