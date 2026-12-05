/* ============ hud-player-panel.js: the character info panel, bottom centre (#62, #218, on the HTML HUD) ============
 * A panel of js/ui/hud-overlay.js (the core and its kit). Look and places: the board's run.hud.playerActive.area,
 * Unified tab (tools/library/hud-area-draft.js) and decisions 2026-11-19-155-player-active-area-aligns-to-the-slots,
 * 2026-11-19-155-hud-bar-one-bar-for-hp-and-exp, 2026-11-20-155-move-slots-dim-the-inactive-and-wells-clear-the-bands
 * and 2026-12-05-218-bottom-panel-joins-the-slice. Numbers: docs/HUD-STYLE.md "Character info panel".
 *
 * The column lines up on the four move slots and stacks upward on one 8 px gap: the slots, the HP and EXP bar
 * (bar.hpExp) on the slots' outer edges with the HP numbers right of it, the bad chip band, the good chip band
 * (chip.status, two lines each, always at their places), then the Shake Off prompt centred on the slots. The left side
 * mirrors the held item's 12 px gap: the 88 px portrait (its stroke the first type's base, split for two types), Lv
 * left of it, Silver over it and the bond count over Silver. The slot the keys use draws as it is; the other three are
 * dimmed to half brightness. The run timer sits centred under the slots. Reads your active Pokemon once per frame,
 * never writes game state. Keyboard only for now: touch is #72.
 *
 * Positions are fixed CSS pixels measured from the screen's bottom centre: x from the centre line, y from the bottom
 * edge up to the piece's bottom edge. LAYOUT holds every place, for the smokes.
 */
G.HudPlayerPanel = (() => {
  const overlay = G.HudOverlay,
    library = G.Lib || {};
  const needs = [library.Bar, library.Chip, library.Well, library.Pixels];
  if (!overlay.ready || !needs.every((piece) => piece && piece.ready)) return { ready: false };
  const { html, signal, hooks, PALETTE, PixelShape, createLifeBar, typeColours } = overlay.kit;
  const { ItemSquare, hasChip, createEffectChipReader, TimerBar, SlantedPanel, RoundPortrait } = overlay.kit;
  const { portraitSource, portraitFallback } = overlay.kit;
  const { HP_EXP_BAR, HpExpStrip } = library.Bar,
    { StatusChip, STATUS_CHIP, CHIP } = library.Chip,
    { Well } = library.Well,
    { PATTERNS } = library.Pixels;

  // ---------- sizes (the board's AREA; HUD-STYLE "Panel sizes at 1080p", character info panel) ----------
  const ART_PIXEL = 2, // every shape here is drawn at 2 px per B2 art pixel
    SLOT = { artWidth: 105, artRows: 22 }, // 210 x 44 px
    GRID = { x: -216, y: 36, columnGap: 6, rowGap: 4 },
    STACK_GAP = 8, // one gap stacks the column and the left side (decision 2026-11-19, aligns to the slots)
    WELLS = { size: 32, top: 6, first: 47, perSlot: 4 }, // 2 px clear of the slot's dark bands; a bond holds up to 4
    BADGE_SIZE = 14, // the family badge, 7 x 7 art at 2 px, in the well's bottom right corner
    CHIP_LINE_GAP = 6, // between two chips and between a band's two lines
    CHIPS_PER_LINE = 6,
    PORTRAIT = { size: 88, stroke: 4 },
    LEVEL = { numberSize: 40, labelSize: 20 }, // Silver 40 and 20
    ITEM = { x: 222, y: 74, artSize: 20, nameY: 48 },
    SILVER_COIN = { size: 32, gap: 6 },
    BOND_ICON = 24,
    HP_TEXT_GAP = 8, // px from the bar's right end to the HP numbers
    // the faces' sizes in px: Silver 20 (HP, keys, the item name, "Lv.", the bond count), Michroma 20 (the prompt),
    // BoldPixels 16 (the run timer); a line is as tall as its size
    TEXT_SIZE = { silver: 20, prompt: 20, timer: 16 },
    PROMPT = { artRows: 24, padArt: 14 }, // the B2 "FIGHT!" badge: 13 art px pointed ends and a 1 art px pad
    // the draining bar (Jess, 2026-11-11): white, on the two lowest shade rows inside the outline, clear of the ends
    PROMPT_TIMER = { bottomArt: 1, heightArt: 2, insetArt: 11 },
    TIMER_Y = 10,
    INACTIVE_BRIGHTNESS = 0.5, // the slots the keys are not on: darkened, not see-through
    LEVEL_RATTLE_MS = 650; // the rattle's 0.6 s (css/hud-overlay.css hud-lv-rattle) and a frame to spare

  // ---------- places (the board's areaStack and areaLeftSide) ----------
  const SLOT_WIDTH = SLOT.artWidth * ART_PIXEL,
    SLOT_HEIGHT = SLOT.artRows * ART_PIXEL,
    SLOTS_WIDTH = 2 * SLOT_WIDTH + GRID.columnGap,
    SLOTS_TOP = GRID.y + 2 * SLOT_HEIGHT + GRID.rowGap,
    CHIP_BAND_HEIGHT = 2 * CHIP.rows + CHIP_LINE_GAP,
    BAR_Y = SLOTS_TOP + STACK_GAP, // the bar's lowest pixel (the EXP plate)
    BAR_TOP = BAR_Y + (HP_EXP_BAR.artRows - HP_EXP_BAR.firstInkRow) * ART_PIXEL,
    SIDE_GAP = ITEM.x - (GRID.x + SLOTS_WIDTH), // 12 px, the held item's
    PORTRAIT_X = GRID.x - SIDE_GAP - PORTRAIT.size,
    PORTRAIT_Y = GRID.y + (2 * SLOT_HEIGHT + GRID.rowGap - PORTRAIT.size) / 2,
    SILVER_Y = PORTRAIT_Y + PORTRAIT.size + STACK_GAP;
  const LAYOUT = Object.freeze({
    slots: { x: GRID.x, y: GRID.y, width: SLOT_WIDTH, height: SLOT_HEIGHT, ...GRID, centreX: GRID.x + SLOTS_WIDTH / 2 },
    wells: { ...WELLS, badge: BADGE_SIZE },
    inactiveBrightness: INACTIVE_BRIGHTNESS,
    bar: { x: GRID.x, y: BAR_Y, top: BAR_TOP, width: HP_EXP_BAR.artWidth * ART_PIXEL },
    hpText: {
      x: GRID.x + HP_EXP_BAR.artWidth * ART_PIXEL + HP_TEXT_GAP,
      y: BAR_Y + (HP_EXP_BAR.artRows * ART_PIXEL - TEXT_SIZE.silver) / 2, // centred on the bar's height
    },
    bands: {
      x: GRID.x,
      badY: BAR_TOP + STACK_GAP,
      goodY: BAR_TOP + STACK_GAP + CHIP_BAND_HEIGHT + STACK_GAP,
      lineWidth: CHIPS_PER_LINE * STATUS_CHIP.width + (CHIPS_PER_LINE - 1) * CHIP_LINE_GAP,
      lineGap: CHIP_LINE_GAP,
    },
    prompt: { centreX: GRID.x + SLOTS_WIDTH / 2, y: BAR_TOP + 3 * STACK_GAP + 2 * CHIP_BAND_HEIGHT },
    portrait: { x: PORTRAIT_X, y: PORTRAIT_Y, size: PORTRAIT.size },
    level: { right: PORTRAIT_X - SIDE_GAP, numberY: GRID.y, labelY: GRID.y + LEVEL.numberSize + STACK_GAP },
    silver: { right: PORTRAIT_X + PORTRAIT.size, y: SILVER_Y, coinSize: SILVER_COIN.size, gap: SILVER_COIN.gap },
    bond: { right: PORTRAIT_X + PORTRAIT.size, y: SILVER_Y + SILVER_COIN.size + STACK_GAP },
    item: ITEM,
    timer: { centreX: GRID.x + SLOTS_WIDTH / 2, y: TIMER_Y },
  });

  // Slot rims (the board's SLANTED_RIMS): one move its type's ramp, a bond the pink, an empty slot the B2 disabled rim
  const BOND_RIM = G.Tokens.ramp('color.pink');
  const EMPTY_RIM = {
    light: G.Tokens.color('color.grey.raised'),
    base: G.Tokens.color('color.grey.panel'),
    dark: G.Tokens.color('color.grey.panel'),
  };
  const WHITE = G.Tokens.color('color.grey.white');

  // Silver: the rolling count and the pop on each gain (as the canvas counter it replaces, Jess 2026-11-05).
  const SILVER_POP = 0.18, // s, the pop settles in this long
    SILVER_POP_GROWTH = 0.5, // the count grows up to 1.5x on a gain (Jess, 2026-11-10; was 1.3x)
    SILVER_ROLL = 0.25, // s, the rolling number lands in this long after the last gain
    SILVER_ROLL_MIN = 25; // coins per second, the slowest roll (small gains)

  // ---------- state the page shows (signals) ----------
  const visible = signal(false),
    centreX = signal(0),
    portrait = signal({ dex: 0, shiny: false, rim: null, rimRight: null, exhausted: false }),
    expFraction = signal(0),
    hpCurrent = signal(''),
    hpMax = signal(''),
    level = signal(''),
    levelRattle = signal(0), // counts level-ups; each one remounts the number, which replays its rattle
    levelRattling = signal(false), // true for the rattle's length after a level-up
    bonds = signal(0),
    badChips = signal([]), // { key, label, fill, shade, text, timer (0 to 1, or null) }: statuses, then stat drops
    goodChips = signal([]), // stat raises, the team's timed effects, the altar power
    prompt = signal(''), // the Shake Off text, or '' when nothing can be shaken off
    promptTimer = signal(null), // 0 to 1: time left on the status a Shake Off tap would shorten, or null
    slots = signal([]), // per slot: { key, keyLabel, rim, active, moves: [{ id, fill, glyph, badge }] }
    moveCooldowns = signal([]), // per slot, per well: { shade (0 to 1), flash (0 to 1) }
    item = signal(null), // { id, name, icon }
    silverText = signal(''),
    silverPop = signal(0),
    silverShown = signal(true),
    silverFrame = signal(0),
    timerText = signal('');
  const lifeBar = createLifeBar({ artPixel: ART_PIXEL, artWidth: signal(HP_EXP_BAR.artWidth), kind: 'hpExp' });

  const layout = () => (centreX.value = Math.floor(innerWidth / 2));
  const place = (x, y) => ({ left: x + 'px', bottom: y + 'px' });
  /** A piece whose RIGHT edge sits at x (from the centre line). */
  const placeRight = (x, y) => ({ right: -x + 'px', bottom: y + 'px' });
  /** A face's size and font pixel (its outline), as css/hud-overlay.css .hud-face reads them. */
  const face = (size, pixelsPerEm = 10) => ({ '--face-size': size + 'px', '--face-pixel': size / pixelsPerEm + 'px' });
  const DIGITS_PER_EM = 16, // BoldPixels: 16 font pixels to the em
    SILVER_20 = face(TEXT_SIZE.silver);

  // ---------- shapes ----------
  /** The slot's body (panel.slanted): the Unified slot grid; flat grey.panel for an empty slot. */
  const slotBody = (rim) => (rim === EMPTY_RIM ? PALETTE.body : PATTERNS.slotGridUnified);

  /** The B2 "FIGHT!" badge (b2-lower B12 to D12): pointed ends, an outline, a shade rim, a shade band at the bottom. */
  function promptRow(row, artWidth, fill, shade) {
    const rows = PROMPT.artRows,
      left = Math.abs(2 * row - (rows - 1)) >> 1,
      right = artWidth - 1 - left;
    if (row === 0 || row === rows - 1) return [[left, right - left + 1, PALETTE.outline]];
    const body = row === 1 || row >= rows - 4 ? shade : fill;
    return [
      [left, 1, PALETTE.outline],
      [left + 1, right - left - 1, body],
      [right, 1, PALETTE.outline],
      ...(row > 1 && row < rows - 4
        ? [
            [left + 1, 1, shade],
            [right - 1, 1, shade],
          ]
        : []),
    ];
  }

  // ---------- components ----------
  function Portrait() {
    const { dex, shiny, rim, rimRight, exhausted } = portrait.value;
    return html`<${RoundPortrait}
      className="hud-portrait"
      style=${place(LAYOUT.portrait.x, LAYOUT.portrait.y)}
      size=${PORTRAIT.size}
      stroke=${PORTRAIT.stroke}
      rim=${rim}
      rimRight=${rimRight}
      src=${dex ? portraitSource(dex, shiny) : null}
      dex=${dex}
      onError=${portraitFallback}
      exhausted=${exhausted}
    />`;
  }

  function HeldItem() {
    const held = item.value;
    return html`<div class="hud-item" style=${place(ITEM.x, ITEM.y)}>
        <${ItemSquare} icon=${held ? held.icon : null} artSize=${ITEM.artSize} />
      </div>
      ${
        held
          ? html`<div
              class="hud-face hud-face-silver hud-item-name"
              style=${{ ...place(ITEM.x, ITEM.nameY), ...SILVER_20 }}
            >
              ${held.name}
            </div>`
          : null
      }`;
  }

  /** The HP and EXP bar, and the HP numbers right of it: the current HP in a box as wide as the max's digits, so only
   *  a new max moves the slash (decision 2026-11-19-155-hud-bar-one-bar-for-hp-and-exp). */
  function LifeMeter() {
    const { bar, hpText } = LAYOUT;
    return html`<div
        class="hud-life"
        style=${{ ...place(bar.x, bar.y), width: bar.width + 'px', height: HP_EXP_BAR.artRows * ART_PIXEL + 'px' }}
      >
        <${lifeBar.View} />
        <${HpExpStrip} artPixel=${ART_PIXEL} fraction=${expFraction.value} />
      </div>
      <div class="hud-face hud-face-silver hud-hp-text" style=${{ ...place(hpText.x, hpText.y), ...SILVER_20 }}>
        <span class="hud-hp-current" style=${{ minWidth: hpMax.value.length + 'ch' }}>${hpCurrent}</span> / ${hpMax}
      </div>`;
  }

  /** One band: up to 12 chips, filling its lower line first (wrap-reverse), left to right; always at its place. */
  function ChipBand({ band, chips, y }) {
    return html`<div
      class=${'hud-chips hud-chip-band is-' + band}
      style=${{ ...place(LAYOUT.bands.x, y), width: LAYOUT.bands.lineWidth + 'px', gap: CHIP_LINE_GAP + 'px' }}
    >
      ${chips.map((chip) => html`<${StatusChip} key=${chip.key} chip=${chip} />`)}
    </div>`;
  }
  function Chips() {
    return html`<${ChipBand} band="bad" chips=${badChips.value} y=${LAYOUT.bands.badY} /><${ChipBand}
        band="good"
        chips=${goodChips.value}
        y=${LAYOUT.bands.goodY}
      />`;
  }

  function ShakePrompt() {
    const text = prompt.value;
    const textRef = hooks.useRef(null),
      [artWidth, setArtWidth] = hooks.useState(0);
    hooks.useLayoutEffect(() => {
      if (!textRef.current) return;
      const measured = Math.ceil(textRef.current.offsetWidth / ART_PIXEL) + 2 * PROMPT.padArt;
      if (measured !== artWidth) setArtWidth(measured);
    });
    if (!text) return null;
    const width = artWidth * ART_PIXEL,
      left = LAYOUT.prompt.centreX - Math.round(width / 2);
    return html`<div class="hud-prompt" style=${{ ...place(left, LAYOUT.prompt.y), width: width + 'px' }}>
      ${
        artWidth
          ? html`<${PixelShape}
                artWidth=${artWidth}
                artRows=${PROMPT.artRows}
                artPixel=${ART_PIXEL}
                paintRow=${(row) => promptRow(row, artWidth, PALETTE.lvFill, PALETTE.lvShade)}
              /><${PixelShape}
                className="hud-prompt-flash"
                artWidth=${artWidth}
                artRows=${PROMPT.artRows}
                artPixel=${ART_PIXEL}
                paintRow=${(row) => promptRow(row, artWidth, WHITE, PALETTE.lvShade)}
              />`
          : null
      }
      ${
        artWidth && promptTimer.value != null
          ? html`<${TimerBar}
              fraction=${promptTimer.value}
              height=${PROMPT_TIMER.heightArt * ART_PIXEL}
              className="hud-prompt-timer"
              style=${{
                left: PROMPT_TIMER.insetArt * ART_PIXEL + 'px',
                width: (artWidth - 2 * PROMPT_TIMER.insetArt) * ART_PIXEL + 'px',
                bottom: PROMPT_TIMER.bottomArt * ART_PIXEL + 'px',
              }}
            />`
          : null
      }
      <span class="hud-face hud-face-module hud-prompt-text" ref=${textRef} style=${face(TEXT_SIZE.prompt)}
        >${text}</span
      >
    </div>`;
  }

  /** The Shake Off bar (Jess, 2026-11-11): the status a tap would shorten, from the most time seen since it became the
   *  target down to the shake floor, where the prompt leaves. A stronger status taking over starts a full bar again. */
  let promptTimerKey = null,
    promptTimerPeak = 0;
  function readPromptTimer(player) {
    const target = G.Status.shakeTarget(player);
    if (!target) {
      promptTimerKey = null;
      promptTimer.value = null;
      return;
    }
    if (target.k !== promptTimerKey) {
      promptTimerKey = target.k;
      promptTimerPeak = 0;
    }
    promptTimerPeak = Math.max(promptTimerPeak, target.t);
    const span = promptTimerPeak - target.floor,
      fraction = span > 0 ? Math.max(0, Math.min(1, (target.t - target.floor) / span)) : 0;
    promptTimer.value = Math.round(fraction * 100) / 100;
  }

  /** Well centres along a slot, in px from its left edge: clear of the slanted ends, evenly spread. */
  const WELL_LAST = SLOT_WIDTH - WELLS.first,
    wellCentre = (index) => WELLS.first + ((WELL_LAST - WELLS.first) * index) / (WELLS.perSlot - 1);

  function Slot({ slot, index }) {
    const column = index % 2,
      row = Math.floor(index / 2),
      left = GRID.x + column * (SLOT_WIDTH + GRID.columnGap),
      bottom = GRID.y + (row === 0 ? SLOT_HEIGHT + GRID.rowGap : 0),
      cooldowns = moveCooldowns.value[index] || [];
    const wells = [];
    for (let well = 0; well < WELLS.perSlot; well++) {
      const move = slot.moves[well],
        cooldown = cooldowns[well] || { shade: 0, flash: 0 },
        wellLeft = wellCentre(well) - WELLS.size / 2;
      // a move: its type colour filling the well, the type glyph inside the ring, the cooldown as a clock wipe, the
      // cast flash; its family badge in the well's bottom right corner, outside the circle so it is not clipped
      wells.push(
        html`<div class="hud-well" style=${{ left: wellLeft + 'px', top: WELLS.top + 'px' }}>
          <${Well} size=${WELLS.size} fill=${move ? move.fill : null}>
            ${
              move
                ? html`<img src=${move.glyph} alt="" />
                    <div
                      class="hud-well-shade"
                      style=${{ '--wipe': Math.round((1 - cooldown.shade) * 360) + 'deg' }}
                    ></div>
                    <div class="hud-well-flash" style=${{ opacity: cooldown.flash }}></div>`
                : null
            }
          </${Well}>
        </div>`
      );
      const badgeCorner = {
        left: wellLeft + WELLS.size - BADGE_SIZE + 'px',
        top: WELLS.top + WELLS.size - BADGE_SIZE + 'px',
      };
      if (move && move.badge)
        wells.push(html`<img class="hud-well-badge" src=${move.badge} alt="" style=${badgeCorner} />`);
    }
    const style = place(left, bottom);
    if (!slot.active) style.filter = 'brightness(' + INACTIVE_BRIGHTNESS + ')';
    return html`<${SlantedPanel}
      artWidth=${SLOT.artWidth}
      artRows=${SLOT.artRows}
      artPixel=${ART_PIXEL}
      rim=${slot.rim}
      body=${slotBody(slot.rim)}
      className=${'hud-slot' + (slot.active ? ' is-active' : '')}
      style=${style}
    >
      ${wells}
      <span class="hud-face hud-face-silver hud-slot-key" style=${SILVER_20}>${slot.keyLabel}</span>
    </${SlantedPanel}>`;
  }

  function Slots() {
    return slots.value.map((slot, index) => html`<${Slot} key=${slot.key} slot=${slot} index=${index} />`);
  }

  function Level() {
    const { level: places, bond } = LAYOUT;
    return html`<div
        class="hud-face hud-face-silver hud-level-label"
        style=${{ ...placeRight(places.right, places.labelY), ...face(LEVEL.labelSize) }}
      >
        Lv.
      </div>
      <div
        key=${'lv' + levelRattle.value}
        class=${'hud-face hud-face-silver hud-level' + (levelRattling.value ? ' is-rattling' : '')}
        style=${{ ...placeRight(places.right, places.numberY), ...face(LEVEL.numberSize) }}
      >
        ${level}
      </div>
      ${
        bonds.value > 0
          ? html`<div class="hud-bond" style=${placeRight(bond.right, bond.y)}>
              <img src=${G.Icons.url('bond')} alt="" style=${{ width: BOND_ICON + 'px', height: BOND_ICON + 'px' }} />
              ${
                bonds.value > 1
                  ? html`<span class="hud-face hud-face-silver" style=${SILVER_20}>×${bonds.value}</span>`
                  : null
              }
            </div>`
          : null
      }`;
  }

  function Silver() {
    if (!silverShown.value) return null;
    const { right, y, coinSize, gap } = LAYOUT.silver,
      sheet = G.PickupSprites && G.PickupSprites.silver;
    const coinStyle = sheet
      ? {
          ...place(right - coinSize, y),
          backgroundImage: `url(${sheet.src})`,
          backgroundSize: `${sheet.n * (sheet.cell + G.PickupSprites.pad) * 2}px auto`,
          backgroundPosition: `${-silverFrame.value * (sheet.cell + G.PickupSprites.pad) * 2}px ${-sheet.y * 2}px`,
        }
      : place(right - coinSize, y);
    const scale = 1 + SILVER_POP_GROWTH * silverPop.value * silverPop.value;
    return html`<div class="hud-silver-coin" style=${coinStyle}></div>
      <div
        class="hud-face hud-face-digits hud-silver-count"
        style=${{
          ...placeRight(right - coinSize - gap, y),
          ...face(coinSize, DIGITS_PER_EM),
          transform: `scale(${scale})`,
        }}
      >
        ${silverText}
      </div>`;
  }

  function PlayerPanel() {
    if (!visible.value) return null;
    const { timer } = LAYOUT;
    return html`<div class="hud-player" style=${{ left: centreX.value + 'px' }}>
      <${LifeMeter} />
      <${Portrait} />
      <${HeldItem} />
      <${Chips} />
      <${Silver} />
      <${Slots} />
      <${Level} />
      <${ShakePrompt} />
      <div
        class="hud-face hud-face-digits hud-timer"
        style=${{ ...place(timer.centreX, timer.y), ...face(TEXT_SIZE.timer, DIGITS_PER_EM) }}
      >
        ${timerText}
      </div>
    </div>`;
  }

  // ---------- the per-frame read ----------
  const readChipsOf = createEffectChipReader(); // statuses (minors too, #78), stat changes and timed effects (#76)
  const silverState = { shown: -1, target: -1, rate: 0, pop: 0, at: 0, time: 0 };
  let lastSlotsKey = '',
    lastChipsKey = '',
    lastItem = undefined,
    lastPortraitKey = '',
    lastLevel = 0,
    lastPlayer = null,
    rattleEndsAt = 0;

  const moveType = (move) => move.type || (G.MoveInfo && G.MoveInfo.type(move.id)) || 'normal';
  const TYPE_GLYPH_PATH = 'assets/icons/types/';
  const glyphOf = (type) => TYPE_GLYPH_PATH + type.charAt(0).toUpperCase() + type.slice(1) + '_icon.png';

  function readSlots(player) {
    const keyOf = (group) => group.map((move) => move.id).join('+');
    const key =
      player.active +
      '|' +
      [0, 1, 2, 3].map(
        (index) => keyOf(player.slots[index] || []) + ':' + (G.Input.keyLabel('attack_' + (index + 1)) || '')
      );
    if (key !== lastSlotsKey) {
      lastSlotsKey = key;
      slots.value = [0, 1, 2, 3].map((index) => {
        const group = player.slots[index] || [];
        const rim = !group.length ? EMPTY_RIM : group.length > 1 ? BOND_RIM : typeColours(moveType(group[0]));
        return {
          key: 'slot' + index,
          keyLabel: G.Input.keyLabel('attack_' + (index + 1)) || String(index + 1),
          rim,
          active: index === player.active && group.length > 0,
          moves: group.map((move) => ({
            id: move.id,
            fill: typeColours(moveType(move)).base,
            glyph: glyphOf(moveType(move)),
            badge: G.Icons.badge(G.MoveInfo.badge(move.id)),
          })),
        };
      });
    }
    // cooldown shades and cast flashes: rounded so an unchanged look touches nothing
    const now = performance.now();
    const next = [0, 1, 2, 3].map((index) =>
      (player.slots[index] || []).map((move) => ({
        shade: Math.round(G.HUD.moveCooldownFraction(player, move) * 48) / 48,
        flash: Math.round(Math.max(0, 1 - (now - (move.castAt || 0)) / 180) * 0.55 * 20) / 20,
      }))
    );
    const previous = moveCooldowns.value;
    const changed =
      next.length !== previous.length ||
      next.some(
        (wells, index) =>
          !previous[index] ||
          wells.length !== previous[index].length ||
          wells.some(
            (well, wellIndex) =>
              well.shade !== previous[index][wellIndex].shade || well.flash !== previous[index][wellIndex].flash
          )
      );
    if (changed) moveCooldowns.value = next;
  }

  function readChips(player) {
    const read = readChipsOf(player);
    if (read.key !== lastChipsKey) {
      lastChipsKey = read.key;
      badChips.value = read.bad;
      goodChips.value = read.good;
    }
  }

  function readItem(player) {
    const id = player.item || null;
    if (id === lastItem) return;
    lastItem = id;
    const def = id && G.Items.BY[id];
    item.value = def ? { id, name: def.name, icon: def.icon || id } : null;
  }

  function readPortrait(player) {
    const exhausted = G.Friendship.isExhausted(G.DB.save, player.copyUid), // fixed for the run (#139 8c part 3)
      types = (player.mon && player.mon.types) || [],
      fainted = !!player.dead,
      key = [player.dex, +!!player.shiny, +exhausted, +fainted, types.join('/')].join(':');
    if (key === lastPortraitKey) return;
    lastPortraitKey = key;
    portrait.value = {
      dex: player.dex,
      shiny: !!player.shiny,
      exhausted,
      // the stroke is the first type's base; a second type takes the right half (answer 13 of #218's slice start)
      rim: fainted ? null : typeColours(types[0] || 'normal').base,
      rimRight: !fainted && types[1] ? typeColours(types[1]).base : null,
    };
  }

  function readSilver(runTime) {
    silverShown.value = !G.Coop.active; // hidden in co-op until co-op shops exist
    const now = performance.now() / 1000,
      elapsed = Math.min(0.1, Math.max(0, now - silverState.at)),
      target = G.Silver.whole;
    silverState.at = now;
    if (silverState.target < 0 || target < silverState.target || runTime < silverState.time) {
      silverState.shown = target; // first frame, a spend or a new run: no roll
      silverState.pop = 0;
    } else if (target > silverState.target) {
      silverState.pop = 1; // a gain restarts the pop
      silverState.rate = Math.max(SILVER_ROLL_MIN, (target - silverState.shown) / SILVER_ROLL);
    }
    silverState.target = target;
    silverState.time = runTime;
    if (silverState.shown < target)
      silverState.shown = Math.min(target, silverState.shown + silverState.rate * elapsed);
    silverState.pop = Math.max(0, silverState.pop - elapsed / SILVER_POP);
    silverText.value = Math.floor(silverState.shown).toLocaleString('en-US');
    silverPop.value = Math.round(silverState.pop * 20) / 20;
    const sheet = G.PickupSprites && G.PickupSprites.silver;
    if (sheet) silverFrame.value = Math.floor((runTime * 1000) / sheet.ms[0]) % sheet.n; // spins on the run clock
  }

  function sync(showing) {
    const player = showing && G.Game.player;
    visible.value = !!player;
    if (!player) {
      lifeBar.reset();
      return;
    }
    readPortrait(player);
    const exp = player.xpNext > 0 ? Math.max(0, Math.min(1, player.xp / player.xpNext)) : 0;
    expFraction.value = Math.round(exp * 100) / 100;
    lifeBar.update(player.hp, player.maxHp, player.dead, player);
    hpCurrent.value = String(Math.ceil(Math.max(0, player.hp)));
    hpMax.value = String(Math.round(player.maxHp));
    // level up: the number rattles. A level gained while the panel was hidden (the level-up cards) rattles as it comes
    // back; a new run (a new player) starts quiet.
    const now = performance.now();
    if (player !== lastPlayer) {
      lastPlayer = player;
      lastLevel = player.level;
    } else if (player.level > lastLevel) {
      lastLevel = player.level;
      levelRattle.value = levelRattle.value + 1;
      rattleEndsAt = now + LEVEL_RATTLE_MS;
    }
    levelRattling.value = now < rattleEndsAt;
    level.value = String(player.level);
    bonds.value = player.bonds || 0;
    readChips(player);
    readPromptTimer(player);
    prompt.value = G.Status.shakeable(player)
      ? G.Settings.get('autoShake')
        ? 'Shaking off...'
        : 'Press ' + (G.Input.keyLabel('shake_off') || '?') + ' to Shake Off!'
      : '';
    readSlots(player);
    readItem(player);
    const runTime = G.Game.st.time;
    readSilver(runTime);
    timerText.value = G.U.mmss(runTime);
  }

  layout();
  addEventListener('resize', layout);
  overlay.addPanel({ id: 'player', View: PlayerPanel, sync });
  // what this panel shows as a chip, so the canvas status list (js/ui/hud.js) leaves it out; LAYOUT for the smokes
  return { ready: true, LAYOUT, hasChip: (statusKey) => hasChip(statusKey, true) };
})();
