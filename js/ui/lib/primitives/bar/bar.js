/* ============ bar.js: the bars (G.Lib.Bar; #155 155c-3, #218) ============
 * The library's bars, named as Jess chose (2026-11-18):
 *   bar.life   the B2 dark HP bar (b2-upper A1 to L3, HUD-STYLE "Enemy name bar"): the B2 background (outline,
 *              checker, body row, drop shadow), the HP tab (3 x 5 pixel letters on an ink plate) and a 5-row track
 *              with a fill in the HP band's colours (decision
 *              2026-11-19-155-bar-life-keeps-the-b2-background-with-the-new-hp-part): any width, 14 art rows. The
 *              enemy name bar and the pause menu's Pokemon detail
 *   bar.hpExp  run.hud.playerActive.bar (decision 2026-11-19-155-hud-bar-one-bar-for-hp-and-exp): B2's EXP version of
 *              the dark bar, one holder with the HP track on top and a two-row EXP strip under it, 215 x 17 art
 *              pixels. The character info panel
 *   bar.timer  TimerBar: a thin strip that drains as time runs out (the chips, the Shake Off prompt, the weather card)
 *   bar.exp    ExpBar: the 4 px line of a Pokemon's Exp Candy XP, two rows full and two empty (#139 Part F)
 * A hit cuts the lost piece off the life and hpExp tracks: it flashes white and hops up, goes grey and falls (decision
 * 2026-11-19-155-bars-unified-and-the-hit-flash; BAR_MOTION). Props only, never game state. The HUD kit's
 * createLifeBar (js/ui/hud-kit-hp-bars.js) keeps the per-frame reading and the falling pieces' list, and draws these
 * pieces. Style: bar.css. Board: tools/library.html, Bars (bars-draft.js) and run.hud.playerActive.bar
 * (hud-exp-draft.js); Primitives, Bars (bar.story.js). Look and motion: docs/HUD-STYLE.md "Motion".
 */
G.Lib = G.Lib || {};
G.Lib.Bar = (() => {
  const preact = window.preact,
    htmFactory = window.htm,
    pixels = G.Lib.Pixels;
  if (!preact || !htmFactory || !pixels || !pixels.ready) return { ready: false };
  const html = htmFactory.bind(preact.h),
    { PATTERNS } = pixels;
  const colour = (name) => G.Tokens.color(name);
  const HP_COLOURS = {};
  for (const band of ['high', 'middle', 'low'])
    HP_COLOURS[band] = { fill: colour('color.hp.' + band + '.fill'), shade: colour('color.hp.' + band + '.shade') };

  // ---------- the art's letters ----------
  // o outline, b and c the checker (c on odd x + y), d the drop shadow, s and l the track's shade and light, W the HP
  // letters, E the EXP letters, m and p the empty EXP strip's dark and light
  const LETTER_TOKENS = {
    o: 'color.hud.outline',
    b: 'color.hud.body',
    c: 'color.hud.checker',
    d: 'color.hud.checker',
    s: 'color.hud.trackShade',
    l: 'color.hud.trackLight',
    W: 'color.grey.white',
    E: 'color.blue.base',
    m: 'color.grey.mid',
    p: 'color.grey.paper',
  };
  /** A cell's paint: none for an empty cell ('.'), the checker pattern where the cell is in the pattern's phase, else
   *  the letter's colour. */
  function cellPaint(letter, x, y) {
    if (!LETTER_TOKENS[letter]) return null;
    if ((letter === 'c' && (x + y) % 2 === 1) || (letter === 'b' && (x + y) % 2 === 0)) return PATTERNS.barChecker;
    return colour(LETTER_TOKENS[letter]);
  }
  const runsCache = new Map();
  /** Rows of letters as [x, width, paint] runs per row, for PixelShape (kept per rows array). */
  function letterRuns(rows) {
    if (runsCache.has(rows)) return runsCache.get(rows);
    const runs = rows.map((row, y) => {
      const rowRuns = [];
      let start = 0;
      for (let x = 1; x <= row.length; x++) {
        if (x < row.length && cellPaint(row[x], x, y) === cellPaint(row[start], start, y)) continue;
        const paint = cellPaint(row[start], start, y);
        if (paint) rowRuns.push([start, x - start, paint]);
        start = x;
      }
      return rowRuns;
    });
    runsCache.set(rows, runs);
    return runs;
  }

  // ---------- bar.life: the B2 background with the new HP part, at any width ----------
  // Each span: [rip row, left offset, right offset from the bar's right edge R]. R is the top row's last pixel.
  const SHADOW_SPANS = [
    [14, 4, 2],
    [15, 4, 3],
    [16, 4, 3],
    [17, 4, 2],
    [18, 4, 2],
    [19, 6, 1],
    [20, 7, 1],
  ];
  const OUTLINE_SPANS = [
    [10, 2, 0],
    [11, 1, 1],
    [12, 1, 2],
    [13, 0, 2],
    [14, 0, 1],
    [15, 1, 1],
    [16, 2, 0],
    [17, 3, 0],
    [18, 4, -1],
  ];
  const CHECKER_SPANS = [
    [11, 2, 0],
    [12, 2, 1],
    [13, 1, 1],
    [14, 1, 0],
    [15, 2, 0],
    [16, 3, -1],
  ];
  const SOLID_BODY_SPANS = [[17, 4, -1]];
  // the HP tab's ink plate and letters (bar.hpExp's rows 4 to 8, its columns 5 to 13), one row per track row
  const HP_PLATE = ['oWoWoWWoo', 'oWoWoWoWo', 'oWWWoWWoo', 'oWoWoWooo', 'oWoWoWooo'];
  const TRACK_LETTERS = ['s', 'l', 'l', 's', 's']; // the empty track: a shade row, two light rows, two shade rows
  const LIFE_BAR = {
    ripRows: 12, // rip rows 9 to 20: the tab, the bar and its drop shadow
    artRows: 14, // the background's fourth row repeats twice, so the edges keep their slant
    plateLeft: 8, // the HP plate's left column
    trackLeft: 17, // the track's first column, right after the plate
    trackTop: 2,
    trackRightInset: 3, // the track ends where the EXP track ends on the EXP version of the bar (b2-upper L6)
  };
  const LIFE_ROW_ORDER = [0, 1, 2, 3, 3, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  /** The bar's right edge R, in art columns: the top row's last pixel. */
  const lifeBarRightEdge = (artWidth) => artWidth - 4;
  const lifeRowsCache = new Map();
  /** bar.life's rows of letters for a bar artWidth art pixels wide (the board's bars-draft.js lifeRows). */
  function lifeRows(artWidth) {
    if (lifeRowsCache.has(artWidth)) return lifeRowsCache.get(artWidth);
    const right = lifeBarRightEdge(artWidth),
      rip = Array.from({ length: LIFE_BAR.ripRows }, () => Array(artWidth).fill('.'));
    const paint = (spans, letter) => {
      for (const [ripRow, leftOffset, rightOffset] of spans)
        for (let x = leftOffset; x <= right + rightOffset; x++) rip[ripRow - 9][x] = letter;
    };
    paint(SHADOW_SPANS, 'd');
    paint(OUTLINE_SPANS, 'o');
    paint(CHECKER_SPANS, 'c');
    paint(SOLID_BODY_SPANS, 'b');
    const rows = LIFE_ROW_ORDER.map((index) => [...rip[index]]),
      trackFrame = right - LIFE_BAR.trackRightInset;
    HP_PLATE.forEach((plate, row) => {
      const y = LIFE_BAR.trackTop + row;
      [...plate].forEach((letter, index) => (rows[y][LIFE_BAR.plateLeft + index] = letter));
      for (let x = LIFE_BAR.trackLeft; x < trackFrame; x++) rows[y][x] = TRACK_LETTERS[row];
      rows[y][trackFrame] = 'o';
    });
    for (let x = LIFE_BAR.plateLeft; x <= trackFrame; x++) rows[LIFE_BAR.trackTop + HP_PLATE.length][x] = 'o';
    // the checker in step with the pattern: c on odd x + y, b on even
    rows.forEach((row, y) =>
      row.forEach((letter, x) => {
        if (letter === 'c') row[x] = (x + y) % 2 ? 'c' : 'b';
      })
    );
    const done = rows.map((row) => row.join(''));
    lifeRowsCache.set(artWidth, done);
    return done;
  }

  // ---------- bar.hpExp: the B2 EXP bar (the board's hud-exp-draft.js EXP_ROWS) ----------
  // Each row as [its first 40 columns, a two-column unit repeated 77 times, its last 21 columns]: 215 columns
  const HP_EXP_ROWS = [
    ['........................................', '..', '.....................'],
    ['...ooooooooooooooooooooooooooooooooooooo', 'oo', 'ooooooooooooooo......'],
    ['..ocbcbcbcbcbcbcbcbcbcbcbcbcbcbcbcbcbcbc', 'bc', 'bcbcbcbcbcbcbcbo.....'],
    ['..obcooooooooocbcbcbcbcbcbcbcbcbcbcbcbcb', 'cb', 'cbcbcbcbcbcbcbcbo....'],
    ['.obcboWoWoWWoossssssssssssssssssssssssss', 'ss', 'ssssssssssssocbcbo...'],
    ['.ocbcoWoWoWoWollllllllllllllllllllllllll', 'll', 'llllllllllllobcbcbo..'],
    ['ocbcboWWWoWWoollllllllllllllllllllllllll', 'll', 'llllllllllllocbcbbo..'],
    ['obcbcoWoWoWooossssssssssssssssssssssssss', 'ss', 'ssssssssssssobcbbod..'],
    ['.obcboWoWoWooossssssssssssssssssssssssss', 'ss', 'ssssssssssssocbbbodd.'],
    ['..obcooooooooooooooooooooooooooooooooooo', 'oo', 'ooooooooooooobcboddd.'],
    ['...obcbcbcbcbcbcbcbcoooooooooooooooooooo', 'oo', 'oooooooooobcbcbbodd..'],
    ['....obcbcbcbcbcbcbcboEEEoEoEoEEooppppppp', 'pp', 'pppppppppocbcbboddd..'],
    ['.....obcbcbcbcbcbcbcoEoooEoEoEoEommmmmmm', 'mm', 'mmmmmmmmmobbbbbodd...'],
    ['......oooooooooooooooEEoooEooEEooooooooo', 'oo', 'oooooooooooooooddd...'],
    ['........ddddddddddddoEoooEoEoEoooddddddd', 'dd', 'ddddddddddddddddd....'],
    ['.........dddddddddddoEEEoEoEoEoooddddddd', 'dd', 'ddddddddddddddddd....'],
    ['....................ooooooooooooo.......', '..', '.....................'],
  ].map(([left, unit, right]) => left + unit.repeat(77) + right);
  /** A row's first and last cell of the given letters, as { left, width } in art pixels. */
  const spanOf = (row, letters) => {
    const cells = [...HP_EXP_ROWS[row]].map((cell, x) => (letters.includes(cell) ? x : -1)).filter((x) => x >= 0);
    return { left: cells[0], width: cells[cells.length - 1] - cells[0] + 1 };
  };
  const HP_EXP_BAR = Object.freeze({
    artWidth: HP_EXP_ROWS[0].length,
    artRows: HP_EXP_ROWS.length,
    firstInkRow: HP_EXP_ROWS.findIndex((row) => /[^.]/.test(row)), // the bar's top row is empty
    hpTop: 4,
    track: spanOf(5, 'l'), // the HP track's first light row
    stripTop: 11,
    strip: spanOf(11, 'mp'), // the EXP strip
  });

  // ---------- the tracks both bars share: 5 rows, a fill and its cut pieces ----------
  /** Where a bar's track sits, in art pixels: { left, top, innerArt }. kind: 'life' (any width) or 'hpExp'. */
  function barTrack(kind, artWidth) {
    if (kind === 'hpExp')
      return { left: HP_EXP_BAR.track.left, top: HP_EXP_BAR.hpTop, innerArt: HP_EXP_BAR.track.width };
    const innerArt = lifeBarRightEdge(artWidth) - LIFE_BAR.trackRightInset - LIFE_BAR.trackLeft;
    return { left: LIFE_BAR.trackLeft, top: LIFE_BAR.trackTop, innerArt };
  }
  /** The fill in screen pixels for a fraction of HP: whole art pixels, one while alive, none once fainted. */
  function barFill(kind, artPixel, artWidth, fraction, alive) {
    const artUnits = alive ? Math.max(1, Math.round(fraction * barTrack(kind, artWidth).innerArt)) : 0;
    return artUnits * artPixel;
  }
  /** bar.life's fill (the board and the stories): barFill for a life bar. */
  const lifeBarFill = (artPixel, artWidth, fraction, alive) => barFill('life', artPixel, artWidth, fraction, alive);
  /** bar.life's right edge in art columns (the enemy name line ends there): { rightEdge }. */
  const lifeBarLayout = (artPixel, artWidth) => ({ rightEdge: lifeBarRightEdge(artWidth) });

  // the track's five rows: one shade row, two fill rows, two shade rows
  const stripes = (fill, shade, artPixel) =>
    `linear-gradient(${shade} 0 ${artPixel}px, ${fill} ${artPixel}px ${3 * artPixel}px, ${shade} ${3 * artPixel}px)`;
  const trackStyle = (artPixel, track, left, width, background) => ({
    left: track.left * artPixel + left + 'px',
    top: track.top * artPixel + 'px',
    width: width + 'px',
    height: TRACK_LETTERS.length * artPixel + 'px',
    background,
  });
  // the cut piece (decision 2026-11-19-155-bars-unified-and-the-hit-flash): white for flashMs while it hops up hopPx,
  // then grey, falling fallPx over fallMs and drifting driftPx right the whole way (bar.css keeps the keyframes)
  const BAR_MOTION = Object.freeze({ flashMs: 80, fallMs: 400, hopPx: 4, fallPx: 40, driftPx: 8 });
  const PIECE = {
    fill: colour('color.grey.paper'),
    shade: colour('color.grey.mid'),
    flash: colour('color.grey.white'),
  };

  /** A bar's shape. kind: 'life' (artWidth art pixels wide) or 'hpExp'. */
  function BarShape({ kind, artPixel, artWidth }) {
    const rows = kind === 'hpExp' ? HP_EXP_ROWS : lifeRows(artWidth),
      runs = letterRuns(rows);
    return html`<${pixels.PixelShape}
      artWidth=${rows[0].length}
      artRows=${rows.length}
      artPixel=${artPixel}
      paintRow=${(row) => runs[row]}
    />`;
  }
  /** The fill: fillPixels of the track in the band's colours (from barFill); growing eases a heal in. */
  function BarFill({ kind, artPixel, artWidth, fillPixels, band, growing }) {
    const track = barTrack(kind, artWidth),
      innerPixels = track.innerArt * artPixel,
      colours = HP_COLOURS[band];
    const style = trackStyle(artPixel, track, 0, innerPixels, stripes(colours.fill, colours.shade, artPixel));
    style.transform = `scaleX(${innerPixels ? fillPixels / innerPixels : 0})`;
    return html`<div class=${'hud-lifebar-fill' + (growing ? ' is-growing' : '')} style=${style}></div>`;
  }
  /** One lost piece of a hit (left and width in px along the track): it flashes, hops, goes grey and falls. */
  function BarPiece({ kind, artPixel, artWidth, left, width, onFallen }) {
    const grey = stripes(PIECE.fill, PIECE.shade, artPixel),
      style = trackStyle(artPixel, barTrack(kind, artWidth), left, width, grey);
    style['--bar-flash'] = PIECE.flash;
    style['--bar-flash-ms'] = BAR_MOTION.flashMs + 'ms';
    style['--bar-fall-ms'] = BAR_MOTION.flashMs + BAR_MOTION.fallMs + 'ms';
    style['--bar-hop'] = BAR_MOTION.hopPx + 'px';
    style['--bar-fall'] = BAR_MOTION.fallPx + 'px';
    style['--bar-drift'] = BAR_MOTION.driftPx + 'px';
    const fallen = (event) => event.animationName === 'hud-piece-fall' && onFallen && onFallen();
    return html`<div class="hud-lifebar-piece" style=${style} onAnimationEnd=${fallen}></div>`;
  }
  /** bar.hpExp's EXP strip: fraction (0 to 1) of the strip, light over dark, in whole art pixels. */
  function HpExpStrip({ artPixel, fraction }) {
    const { strip, stripTop } = HP_EXP_BAR,
      width = Math.round(Math.max(0, Math.min(1, fraction)) * strip.width) * artPixel,
      light = colour('color.blue.base'),
      dark = colour('color.blue.dark');
    return html`<div
      class="hud-lifebar-exp"
      style=${{
        left: strip.left * artPixel + 'px',
        top: stripTop * artPixel + 'px',
        width: width + 'px',
        height: 2 * artPixel + 'px',
        background: `linear-gradient(${light} 0 ${artPixel}px, ${dark} ${artPixel}px)`,
      }}
    ></div>`;
  }
  /** bar.life whole, from values (the board, the stories): pieces [{ id, left, width }]. */
  function LifeBar({ artPixel, artWidth, fillPixels, band, growing, pieces = [], onPieceFallen }) {
    const common = { kind: 'life', artPixel, artWidth };
    return html`<div class="hud-lifebar">
      <${BarShape} ...${common} />
      <${BarFill} ...${common} fillPixels=${fillPixels} band=${band} growing=${growing} />
      ${pieces.map(
        (piece) =>
          html`<${BarPiece}
            key=${piece.id}
            ...${common}
            left=${piece.left}
            width=${piece.width}
            onFallen=${onPieceFallen && (() => onPieceFallen(piece.id))}
          />`
      )}
    </div>`;
  }

  // ---------- bar.timer: a thin strip that drains (white by default) ----------
  const TIMER_WHITE = G.Tokens.color('color.text.label');
  /**
   * fraction: 0 to 1, the time left. height in px. colour: one colour, or light and base for two rows (the weather
   * card's Light over Base). drainsRight: holds its right end and runs out toward it (the weather card at the screen
   * edge); otherwise it holds its left end. style places it (left, top or bottom, width); className keeps the caller's.
   */
  function TimerBar({ fraction, height, colour = TIMER_WHITE, light, base, drainsRight = false, className, style }) {
    const half = height / 2,
      background = light ? `linear-gradient(${light} 0 ${half}px, ${base} ${half}px ${height}px)` : colour;
    return html`<div
      class=${'bar-timer' + (drainsRight ? ' is-drain-right' : '') + (className ? ' ' + className : '')}
      style=${{ ...style, height: height + 'px', background, transform: 'scaleX(' + fraction + ')' }}
    ></div>`;
  }

  // ---------- bar.exp: the XP line (style: bar.css) ----------
  /** fraction: 0 to 1, how far to the next level. style places it (left, top, width); className keeps the caller's. */
  function ExpBar({ fraction, className, style }) {
    return html`<div class=${'bar-exp' + (className ? ' ' + className : '')} style=${style}>
      <div style=${{ width: fraction * 100 + '%' }}></div>
    </div>`;
  }

  return {
    ready: true,
    LIFE_BAR,
    HP_EXP_BAR,
    BAR_MOTION,
    barTrack,
    barFill,
    lifeBarFill,
    lifeBarLayout,
    BarShape,
    BarFill,
    BarPiece,
    HpExpStrip,
    LifeBar,
    TimerBar,
    ExpBar,
  };
})();
