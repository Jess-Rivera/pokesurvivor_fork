/* ============ hud-kit-items.js: the HUD kit's scroll box and item pieces (G.HudKitItems) ============
 * Part of the HUD kit (js/ui/hud-kit.js has the overview); it reads G.HudKit and the UI library (the item squares and
 * the run item box are its square.item, grid.item and card.horizontal, 155c-2: this file draws their icons and wires
 * their tooltips). Panels and screens take these from G.HudOverlay.kit. Split out of js/ui/hud-overlay.js on
 * 2026-11-14 (structural review F1). The tooltip layer moved to G.Lib.TooltipLayer (#102); this file passes its
 * showTooltip, hideTooltip, leaveTooltip and tooltipHandlers on.
 */
G.HudKitItems = (() => {
  const coreKit = G.HudKit,
    square = G.Lib && G.Lib.Square, // the item squares are the UI library's square.item and grid.item (155c-2)
    panel = G.Lib && G.Lib.Panel, // the run item box is its card.horizontal; the belt and the pocket its panel.pixel
    pixels = G.Lib && G.Lib.Pixels, // the ball belt's body is its Unified slot grid
    well = G.Lib && G.Lib.Well, // the pocket's slots
    tooltipLayer = G.Lib && G.Lib.TooltipLayer; // every tooltip (#102)
  if (!coreKit.ready || ![square, panel, pixels, well, tooltipLayer].every((piece) => piece && piece.ready))
    return { ready: false };
  const { html, hooks: preactHooks } = coreKit;
  const { showTooltip, hideTooltip, leaveTooltip, tooltipHandlers } = tooltipLayer;

  /**
   * An item icon (Pokesprite cell or app icon, through G.Icons.draw) painted on a small canvas at 1x. It paints on a change,
   * then again at 0.5, 1, 2 and 4 s, since a Pokesprite cell paints only once its sheet has loaded.
   */
  function IconCanvas({ icon, size, className }) {
    const canvasRef = preactHooks.useRef(null);
    preactHooks.useEffect(() => {
      const canvas = canvasRef.current;
      if (!canvas) return undefined;
      const paint = () => {
        const context = canvas.getContext('2d');
        context.imageSmoothingEnabled = false;
        context.clearRect(0, 0, size, size);
        if (icon) G.Icons.draw(context, icon, 0, 0, size);
      };
      paint();
      const timers = [500, 1000, 2000, 4000].map((delay) => setTimeout(paint, delay));
      return () => timers.forEach(clearTimeout);
    }, [icon, size]);
    return html`<canvas class=${className || ''} width=${size} height=${size} ref=${canvasRef}></canvas>`;
  }

  /**
   * The held item square (the library's square.item): the item's icon at 1x in its centre; the Lv yellow rim when it
   * holds something, slate when empty (HUD-STYLE "Character info panel"). artSize is in 2 px art pixels.
   */
  function ItemSquare({ icon, artSize }) {
    return html`<${square.ItemSquare}
      artSize=${artSize}
      filled=${!!icon}
      picture=${icon ? html`<${IconCanvas} icon=${icon} size=${32} className="hud-item-icon" />` : null}
    />`;
  }

  /**
   * The tight 2x2 item grid (#90, HUD-STYLE "Berry bag"; the library's grid.item): item squares in two columns, half a
   * square between them, filling row by row. Used by the run screen's berry bag and the pause menu's Run Inventory.
   * slots: [{ key, icon, locked, tip: { name, desc }, className, attrs, overlay }]: icon null = empty; locked = dimmed
   * (not bought); tip = the hover tooltip (none on the run screen), drawn in the page's tooltip layer; attrs = extra
   * attributes for the slot's element (data-*, handlers); overlay = drawn over the square (a selection cursor).
   * columns: squares per row (2 by default; the Main Menu Shop's owned items use 4, #149c).
   */
  function ItemGrid({ slots, artSize, columns, className }) {
    const librarySlots = slots.map((slot) => ({
      key: slot.key,
      filled: !!slot.icon,
      picture: slot.icon ? html`<${IconCanvas} icon=${slot.icon} size=${32} className="hud-item-icon" />` : null,
      locked: slot.locked,
      className: slot.className,
      overlay: slot.overlay,
      attrs: { ...(slot.tip && slot.icon ? itemTipHandlers(slot.tip) : {}), ...(slot.attrs || {}) },
    }));
    return html`<${square.ItemGrid}
      slots=${librarySlots}
      artSize=${artSize}
      columns=${columns}
      className=${className}
    />`;
  }
  const itemTipHandlers = (tip) => tooltipHandlers({ name: tip.name, lines: tip.desc ? [tip.desc] : [] });

  /**
   * A scrolling box with the pause menu's thin scroll bar (dex-buttons AF2-AF20). Made for the move list in #89,
   * shared in #91-2 so Run Info and Cards Taken use the same one. The page's own bar is hidden; the thumb follows
   * the scroll, at least 24 px tall, and hides when the content fits. The wheel scrolls it, and the thumb can be
   * dragged (#91-2 DD1).
   * box: { left, top, width, height } in px, the scrolling area; trackRight: the bar's gap to the parent's right edge;
   * colours: { track, thumb, thumbRim }; resetOn: values that send it back to the top when one changes (fixed length);
   * look: 'clean' draws scroll.bar (#167: a 4 px track under an 8 px square thumb, its colours from CSS, no colours prop);
   * onScroll: called on every scroll, before the thumb moves (the move list drops its hover tooltip there).
   */
  function ScrollBox({ box, trackRight, colours, resetOn = [], onScroll, look = '', children }) {
    const scrollRef = preactHooks.useRef(null),
      thumbState = preactHooks.useRef({ top: 0, height: 0 }); // the thumb, in px
    const [, redraw] = preactHooks.useState(0);
    const drag = preactHooks.useRef(null); // { pointerY, scrollTop } while the thumb is held
    const measure = () => {
      const element = scrollRef.current;
      if (!element) return;
      const ratio = element.clientHeight / Math.max(1, element.scrollHeight);
      const next =
        ratio >= 1
          ? { top: 0, height: 0 }
          : {
              top: (element.scrollTop / element.scrollHeight) * element.clientHeight,
              height: Math.max(24, ratio * element.clientHeight),
            };
      if (next.top !== thumbState.current.top || next.height !== thumbState.current.height) {
        thumbState.current = next;
        redraw((count) => count + 1);
      }
    };
    preactHooks.useLayoutEffect(() => {
      if (scrollRef.current) scrollRef.current.scrollTop = 0;
      measure();
    }, resetOn);
    const holdThumb = (event) => {
      const element = scrollRef.current;
      if (!element) return;
      event.preventDefault();
      event.currentTarget.setPointerCapture(event.pointerId);
      drag.current = { pointerY: event.clientY, scrollTop: element.scrollTop };
    };
    const dragThumb = (event) => {
      const element = scrollRef.current;
      if (!drag.current || !element) return;
      const screenScale = element.getBoundingClientRect().height / element.clientHeight; // the menu is scaled to fit
      const movedThumb = (event.clientY - drag.current.pointerY) / screenScale;
      element.scrollTop = drag.current.scrollTop + movedThumb * (element.scrollHeight / element.clientHeight);
    };
    const dropThumb = () => (drag.current = null);
    const thumbNow = thumbState.current;
    return html`<div
        class="hud-scroll-box"
        ref=${scrollRef}
        onScroll=${() => {
          if (onScroll) onScroll();
          measure();
        }}
        style=${{ left: box.left + 'px', top: box.top + 'px', width: box.width + 'px', height: box.height + 'px' }}
      >
        ${children}
      </div>
      <div
        class=${'hud-scroll-track' + (look ? ' is-' + look : '')}
        style=${{
          right: trackRight + 'px',
          top: box.top + 'px',
          height: box.height + 'px',
          background: colours && colours.track,
        }}
      >
        ${
          thumbNow.height
            ? html`<div
                class="hud-scroll-thumb"
                onPointerDown=${holdThumb}
                onPointerMove=${dragThumb}
                onPointerUp=${dropThumb}
                onPointerCancel=${dropThumb}
                style=${{
                  top: thumbNow.top + 'px',
                  height: thumbNow.height + 'px',
                  background: colours && colours.thumb,
                  borderColor: colours && colours.thumbRim,
                }}
              ></div>`
            : null
        }
      </div>`;
  }

  /**
   * A search box (#149c, the Main Menu Shop's mockups): one line of HUD text on the panel body with a thin white rim.
   * value and onChange(text) keep it in the screen's own state; Enter or Esc while typing hands the keys back to the
   * screen (the box lets go of the keyboard; that key press itself goes no further). Player-typed text, so never translated.
   */
  function SearchBar({ value, onChange, placeholder = 'Search', width, className }) {
    return html`<input
      type="text"
      class=${'hud-search' + (className ? ' ' + className : '')}
      translate="no"
      spellcheck="false"
      autocomplete="off"
      placeholder=${placeholder}
      value=${value}
      style=${width ? { width: width + 'px' } : null}
      onInput=${(event) => onChange(event.currentTarget.value)}
      onKeyDown=${(event) => {
        if (event.key !== 'Enter' && event.key !== 'Escape') return;
        event.stopPropagation(); // this key belongs to the box: the screen must not also read it (Esc would close it)
        event.currentTarget.blur();
      }}
    />`;
  }

  // ---------- the run item box: a team item slot (the library's card.horizontal, 155c-2) ----------
  // The run screen draws it at 2 px per art pixel and 140 wide; the Main Menu Inventory sizes it up (#149d).
  const RUN_BOX_ROWS = panel.HORIZONTAL_CARD.artRows;
  /**
   * One team item slot: the item's icon in its white patch, its name in the top band and its text (a live tracker or
   * the short description) right of the patch. item: { name, icon, text, live } or null for an empty slot. artWidth and
   * artPixel size it (the run screen: 140 and 2); dimmed draws a slot not bought yet; style places it; attrs adds
   * attributes (data-*, handlers); overlay is drawn on top (a selection cursor).
   */
  function RunItemBox({ artWidth, artPixel, item, dimmed, className, style, attrs, overlay }) {
    const picture = item
      ? html`<${IconCanvas} icon=${item.icon} size=${panel.HORIZONTAL_CARD.iconArt * artPixel} />`
      : null;
    return html`<${panel.HorizontalCard}
      artWidth=${artWidth}
      artPixel=${artPixel}
      item=${item}
      picture=${picture}
      dimmed=${dimmed}
      className=${className}
      style=${style}
      attrs=${attrs}
      overlay=${overlay}
    />`;
  }

  /**
   * One Poke Ball frame from its strip (G.BALL_SPRITES), drawn at scale (whole or half numbers keep the pixel art crisp).
   * Moved here from js/ui/catch-ui.js for the Main Menu Shop's ball cards (149e). flipped mirrors it left to right (the
   * Shop's cards, mockup Shop-Pokeballs.svg); style places it. Each frame is shifted by its centreShift (#128 S6,
   * measured by tools/make_ball_sprites.py) so the ball's filled pixels, not its frame, sit in the middle of where it
   * is placed; the shift mirrors with the ball.
   */
  function BallSprite({ ball, frame, scale, flipped, className, style }) {
    const sprites = G.BALL_SPRITES,
      size = sprites.size * scale,
      [shiftX, shiftY] = sprites.centreShift[ball][frame], // the generated table holds every ball and frame
      shift = 'translate(' + (flipped ? -shiftX : shiftX) * scale + 'px, ' + shiftY * scale + 'px)';
    return html`<div
      class=${'catch-ball' + (className ? ' ' + className : '')}
      style=${{
        ...style,
        width: size + 'px',
        height: size + 'px',
        backgroundImage: 'url(' + sprites.path(ball) + ')',
        backgroundSize: size * sprites.frames + 'px ' + size + 'px',
        backgroundPosition: -frame * size + 'px 0',
        backgroundRepeat: 'no-repeat',
        imageRendering: 'pixelated',
        transform: shift + (flipped ? ' scaleX(-1)' : ''),
      }}
    ></div>`;
  }

  // ---------- the field ball: the Pokemon on the field (Jess 2026-12-06, #233 feel test) ----------
  // The open frame of the ball the copy was caught in, centred on the face's rim at its top right, over the rim. Drawn
  // 1x on a 96 px face (the pause roster) and to the same proportion on any other (0.5x on the run HUD's 48 px).
  const FIELD_BALL = Object.freeze({ fullScaleFace: 96, angle: Math.PI / 4, fallback: 'poke' });
  /** The ball the copy `copyUid` was caught in: a Poke Ball for a copy that holds none (an old save, a starter). */
  function caughtBall(copyUid) {
    const copy = copyUid ? G.Copies.get(G.DB.save, copyUid) : null;
    return (copy && copy.caughtIn) || FIELD_BALL.fallback;
  }
  /** The field ball on a round face of `faceSize` px; the caller places it in the face's own box (its top left). */
  function FieldBall({ ball, faceSize }) {
    const scale = faceSize / FIELD_BALL.fullScaleFace,
      half = (G.BALL_SPRITES.size * scale) / 2,
      radius = faceSize / 2;
    return html`<${BallSprite}
      ball=${ball}
      frame=${G.BALL_SPRITES.animations.open[0]}
      scale=${scale}
      className="kit-field-ball"
      style=${{
        left: radius + Math.cos(FIELD_BALL.angle) * radius - half + 'px',
        top: radius - Math.sin(FIELD_BALL.angle) * radius - half + 'px',
      }}
    />`;
  }

  // ---------- the ball belt (main.shop.pokeball's, decision 2026-11-20-155-main-shop-pokeball-look; the catch screen
  // draws the same belt, decision 2026-11-20-155-catch-window-look; #128) ----------
  // A panel.pixel sized to six wells over the slot grid in the Unified greys, rimmed in the Poke Balls pocket ramp
  // (color.rim.belt, kept canon) when bought and the fainted ramp when not, its number on the top-left corner (Michroma
  // 16, white with an ink stroke; hud-overlay.css). Each screen draws its own slots (their wells, balls, keys, cursor
  // and input) in the places the belt gives.
  const BALL_BELT = { slots: 6, well: 52, gap: 8, inset: 16, ballScale: 2 };
  BALL_BELT.width = BALL_BELT.well + 2 * BALL_BELT.inset; // 84
  BALL_BELT.height = BALL_BELT.slots * BALL_BELT.well + (BALL_BELT.slots - 1) * BALL_BELT.gap + 2 * BALL_BELT.inset; // 384
  // -6: the ball's frame centred on the well
  BALL_BELT.ballAt = (BALL_BELT.well - G.BALL_SPRITES.size * BALL_BELT.ballScale) / 2;
  /** Slot index's place in its belt, px: { left, top, width, height }, the well's own box. */
  const beltSlotPlace = (index) => ({
    left: BALL_BELT.inset + 'px',
    top: BALL_BELT.inset + index * (BALL_BELT.well + BALL_BELT.gap) + 'px',
    width: BALL_BELT.well + 'px',
    height: BALL_BELT.well + 'px',
  });
  const BELT_RIM = G.Tokens.ramp('color.rim.belt');
  /**
   * One belt at left, top (px in its parent): number (1 to 3) on its corner; locked when not bought (the fainted ramp,
   * class is-locked); className adds the screen's class. slot(index, place) draws each of the six slots, place being
   * its box in the belt (beltSlotPlace), for the slot's own element's style.
   */
  function BallBelt({ left, top, number, locked, className, slot }) {
    const { PixelPanel } = panel;
    return html`<${PixelPanel}
      left=${left}
      top=${top}
      width=${BALL_BELT.width}
      height=${BALL_BELT.height}
      rim=${locked ? coreKit.FAINTED_RIM : BELT_RIM}
      body=${pixels.PATTERNS.slotGridUnified}
      className=${'ball-belt' + (locked ? ' is-locked' : '') + (className ? ' ' + className : '')}
    >
      <div class="ball-belt-number">${number}</div>
      ${Array.from({ length: BALL_BELT.slots }, (_, index) => slot(index, beltSlotPlace(index)))}
    </${PixelPanel}>`;
  }
  /** A ball in a belt well: its front frame at the belt's scale, its frame centred on the well (the well clips it). */
  const BeltBall = ({ ball }) =>
    html`<${BallSprite}
      ball=${ball}
      frame=${G.BALL_SPRITES.animations.front[0]}
      scale=${BALL_BELT.ballScale}
      style=${{ left: BALL_BELT.ballAt + 'px', top: BALL_BELT.ballAt + 'px' }}
    />`;

  // ---------- the bag pocket (run.hud.teamItems) ----------
  // Decisions 2026-11-20-155-team-items-and-berries-stacked-pixel-pockets-lower-right and
  // 2026-12-05-218-run-hud-slice-start.
  // A panel.pixel in the pocket's ramp holding one 36 px well per bought slot in one row, 6 px apart, inside a 12 px
  // rim and 4 px of padding (the board's TEAM_SLOT.berries); each side rounded up to an even number of art pixels.
  // A well holding an item takes the pocket's base as its ring and shows the 32 px icon at 1x; no names.
  const POCKET = Object.freeze({ well: 36, gap: 6, rim: 12, padding: 4, icon: 32 });
  const ICON_BOX = { width: POCKET.icon + 'px', height: POCKET.icon + 'px' }; // the icon's holder, so it centres
  const evenArtPixels = (px) => {
    const artPixel = panel.PIXEL_PANEL.artPixel;
    return 2 * Math.ceil(Math.ceil(px / artPixel) / 2) * artPixel;
  };
  /** A pocket's size in px for count wells in one row, and where the first well sits inside it. */
  function pocketSize(count) {
    const inside = 2 * (POCKET.rim + POCKET.padding),
      contentWidth = count * POCKET.well + Math.max(0, count - 1) * POCKET.gap,
      width = evenArtPixels(contentWidth + inside),
      height = evenArtPixels(POCKET.well + inside);
    return { width, height, wellLeft: (width - contentWidth) / 2, wellTop: (height - POCKET.well) / 2 };
  }
  /**
   * One pocket: slots [{ key, icon, tip, attrs, className }] (icon null for an empty bought slot) in a row, rimmed in
   * rim (a ramp); className adds the screen's class, style places it. A slot's tip ({ name, lines }, the hover
   * tooltip), attrs (data-*, handlers) and className are optional: the run screen passes none, the pause menu's pockets
   * pass all three (#233).
   */
  function Pocket({ slots, rim, className, style }) {
    const size = pocketSize(slots.length),
      iconAt = (POCKET.well - POCKET.icon) / 2;
    return html`<div
      class=${'hud-pocket' + (className ? ' ' + className : '')}
      style=${{ ...style, width: size.width + 'px', height: size.height + 'px' }}
    >
      <${panel.PixelPanel} left=${0} top=${0} width=${size.width} height=${size.height} rim=${rim}>
        ${slots.map(
          (slot, index) => html`<div
            key=${slot.key}
            class=${'hud-pocket-well' + (slot.icon ? ' is-filled' : '') + (slot.className ? ' ' + slot.className : '')}
            style=${{
              left: size.wellLeft + index * (POCKET.well + POCKET.gap) + 'px',
              top: size.wellTop + 'px',
              width: POCKET.well + 'px',
              height: POCKET.well + 'px',
            }}
            ...${{ ...(slot.tip && slot.icon ? tooltipHandlers(slot.tip) : {}), ...(slot.attrs || {}) }}
          >
            <${well.Well} size=${POCKET.well} ring=${slot.icon ? rim.base : null}>
              ${
                slot.icon
                  ? html`<div style=${{ left: iconAt + 'px', top: iconAt + 'px', ...ICON_BOX }}>
                      <${IconCanvas} icon=${slot.icon} size=${POCKET.icon} className="hud-item-icon" />
                    </div>`
                  : null
              }
            </${well.Well}>
          </div>`
        )}
      </${panel.PixelPanel}>
    </div>`;
  }

  return {
    ready: true,
    RunItemBox,
    RUN_BOX_ROWS,
    BallSprite,
    FieldBall,
    caughtBall,
    BALL_BELT,
    BallBelt,
    BeltBall,
    IconCanvas,
    ItemSquare,
    ItemGrid,
    Pocket,
    pocketSize,
    ScrollBox,
    SearchBar,
    showTooltip,
    hideTooltip,
    leaveTooltip,
    tooltipHandlers,
  };
})();
