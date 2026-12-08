/* ============ level-up-screen.js: the level-up cards (G.LevelUpScreen; #238, #232) ============
 * Opened by G.Game on a level gained, with the run paused. G.LevelUp deals the cards (js/systems/levelup.js); this
 * file only draws and routes input. Design D (decision 2026-12-08-238-level-up-design-d), its colours in decision
 * 2026-12-08-238-level-up-card-colors; board tools/library/levelup-mockups.js (mockups/level-up, tab Current).
 *   Window      the run shops' window (panel.clean, their header and Reroll; js/ui/run-shop-kit.js) at this screen's
 *               size: three card.vertical cards on panel.shopCard, 320 x 400.
 *   Card        its well (104 px): the card's white icon centred on its family's base (a Type card: its type's well
 *               and glyph; Pick a Vitamin: its three stats' colours dithered round the well), the upgrade badge at
 *               the well's top right on every upgrade card; the name, the description, the moves it works on as a
 *               note in teal (Jess 2026-12-08: no "Works on:" label), the family chip.two.
 *   Vitamins    Pick a Vitamin opens its stat step on the same window: one card per stat in the stat's colours, its
 *               item sprite on the stat's dark; Back (or Backspace) returns to the cards.
 *   Reroll      the button or the reroll key; at 0 rerolls it stays and refuses with the red "No rerolls left" (#232).
 * Keys: one menu cursor (arrows, Enter, Space) on keydown; the attack keys, the reroll key and Backspace each frame
 * through keys(). The co-op wait line is not here (deferred to #250).
 */
G.LevelUpScreen = (() => {
  const kit = G.RunShopKit,
    overlay = G.HudOverlay,
    windowKit = G.MenuWindowKit,
    library = G.Lib || {},
    screen = document.getElementById('scr-levelup');
  const pieces = [library.Panel, library.Chip, library.Well, library.Pixels, library.MenuCursor];
  if (!kit || !kit.ready || !overlay || !overlay.ready || !windowKit || !windowKit.ready || !screen)
    return { ready: false, isOpen: false };
  if (!pieces.every((piece) => piece && piece.ready)) return { ready: false, isOpen: false };
  const { html, preact, IconCanvas } = overlay.kit,
    { RUN_SHOP, cursorItem, KeyOverlay, TypeWell, RunShopHeader, RunShopButton } = kit,
    { CleanPanel, VerticalCard, CARD, cardButtonPlace } = library.Panel,
    { TwoChip, CHIP_TWO } = library.Chip,
    { Well } = library.Well,
    { PixelShape } = library.Pixels,
    { refuse } = library.MenuCursor;

  // ---------- sizes (stage px; the board's LEVEL_CARDS) ----------
  const LEVEL_CARD = Object.freeze({
    ...CARD,
    width: 320,
    height: 400,
    textInset: 20,
    iconSize: 104,
    iconTop: 24,
    dividerTop: 148,
    nameTop: 162,
    descriptionTop: 216, // under a name of two lines
    nameSize: 20,
    nameLineHeight: 24,
    descriptionSize: 15,
    lineHeight: 19,
    buttonWidth: CHIP_TWO.width,
    buttonHeight: CHIP_TWO.rows * CHIP_TWO.artPixel,
    buttonBottom: 20,
  });
  const CARD_COUNT = 3,
    CARD_GAP = 24,
    WINDOW_WIDTH = 2 * RUN_SHOP.inset + CARD_COUNT * LEVEL_CARD.width + (CARD_COUNT - 1) * CARD_GAP,
    WINDOW_HEIGHT =
      RUN_SHOP.contentTop + LEVEL_CARD.height + RUN_SHOP.stack.sectionGap + RUN_SHOP.buttons.height + RUN_SHOP.inset;
  const ICON_INSET = 0.16; // the icon's room inside its well, a share of the well: the drawing clears the rim
  // the upgrade badge: its height, and how far it sits out past the well's top-right corner, as shares of the well;
  // an ink outline (px) keeps it clear on any colour
  const BADGE = Object.freeze({ file: 'upgrade-badge.png', height: 0.46, out: 0.06, outline: 2 });
  const WELL_RING = 2; // the well's ink ring (px), which the dither stays inside
  const SPRITE_CELL = 32, // a pokesprite item cell (px)
    SPRITE_SHARE = 0.85; // an item sprite's share of its well, in whole multiples of its cell
  const ICON_FOLDER = 'assets/icons/upgrade-card-icons/';
  const TYPE_CARD_PREFIX = 'type:';
  // ---------- the Vitamins dither (decision 2026-12-08-238-level-up-card-colors) ----------
  // each art pixel takes one of two neighbouring colours, by its place between them against a 4 x 4 Bayer threshold;
  // the middle `blend` of the way between two colours dithers, the rest is solid
  const DITHER = Object.freeze({
    wellPixel: 2,
    blend: 0.7,
    bayer: [
      [0, 8, 2, 10],
      [12, 4, 14, 6],
      [3, 11, 1, 9],
      [15, 7, 13, 5],
    ],
  });

  // ---------- what each card shows ----------
  // each card id's white icon in ICON_FOLDER (tools/make_upgrade_card_icons.py makes them); a Type card has none
  const CARD_ICONS = Object.freeze({
    area: 'size-up',
    presence: 'width-up',
    count: 'projectile-count-up',
    pierce: 'pierce-up',
    chain: 'chain-up',
    reach: 'range-up',
    delay: 'impact-speed-up',
    velocity: 'projectile-speed-up',
    time: 'lifetime-up',
    cooldown: 'cooldown-rate-up',
    damage: 'damage-up',
    knockback: 'knockback-up',
    ailment: 'ailment-up',
    heal: 'heal-up',
    shield: 'shield-up',
    recoil: 'recoil-reduction-up',
    gate: 'stat-climb-up',
    duration: 'stat-duration-up',
    regen: 'bench-regen-up',
    vitamins: 'vitamin',
  });
  // each Vitamin stat (G.TeamCards.STATS id): its stat colour ramp and its pokesprite item
  const VITAMINS = Object.freeze({
    hp: { ramp: 'color.stat.hp', sprite: 'ps:medicine.hp-up' },
    atk: { ramp: 'color.stat.attack', sprite: 'ps:medicine.protein' },
    def: { ramp: 'color.stat.defense', sprite: 'ps:medicine.iron' },
    spa: { ramp: 'color.stat.specialAttack', sprite: 'ps:medicine.calcium' },
    spd: { ramp: 'color.stat.specialDefense', sprite: 'ps:medicine.zinc' },
    spe: { ramp: 'color.stat.speed', sprite: 'ps:medicine.carbos' },
  });
  const TEXT = Object.freeze({
    line: 'Pick a card. Every card works for the whole team.',
    vitaminLine: 'Pick the stat this Vitamin raises.',
    vitaminChip: 'Vitamins',
    back: 'Back',
    backKey: 'Bksp',
    noRerolls: 'No rerolls left',
  });

  // { level, cards, onPick, vitamins: the Pick a Vitamin card while its stat step shows, or null; cursor }
  let current = null;

  const px = (value) => value + 'px';
  const place = (left, top) => ({ left: px(left), top: px(top) });
  const percent = (value) => Math.round(value * 100) + '%';
  /** The rerolls left this run: 1 free and the ones bought in Upgrades. */
  function rerollsLeft() {
    const player = G.Game.player;
    return player ? Math.max(0, 1 + (player.rerollBonus || 0) - (player.rerolls || 0)) : 0;
  }

  // ---------- the cards' looks ----------
  /** One art pixel's colour: where it sits along the colours (0 to 1), against its Bayer threshold. round: the
   *  colours close into a ring (the last runs back into the first). */
  function ditherColour(colours, position, column, row, round) {
    const spans = round ? colours.length : colours.length - 1,
      along = Math.min(position * spans, spans - 1e-9),
      index = Math.floor(along),
      solid = (1 - DITHER.blend) / 2,
      mix = Math.min(1, Math.max(0, (along - index - solid) / DITHER.blend)),
      threshold = (DITHER.bayer[row % 4][column % 4] + 0.5) / 16;
    return mix > threshold ? colours[(index + 1) % colours.length] : colours[index];
  }
  /** paintRow for a grid whose every art pixel takes colourAt(column, row); runs of one colour joined. */
  const pixelRows = (artWidth, colourAt) => (row) => {
    const runs = [];
    for (let column = 0; column < artWidth; column++) {
      const colour = colourAt(column, row),
        last = runs[runs.length - 1];
      if (last && last[2] === colour) last[1]++;
      else runs.push([column, 1, colour]);
    }
    return runs;
  };
  /** Pick a Vitamin's well: its stats' bases dithered clockwise from the top, inside the ink ring. */
  function WellDither({ colours, size }) {
    const inner = size - 2 * WELL_RING,
      artWidth = inner / DITHER.wellPixel,
      middle = (artWidth - 1) / 2,
      turn = (column, row) => (Math.atan2(column - middle, middle - row) / (2 * Math.PI) + 1) % 1;
    return html`<div
      class="level-up-dither"
      style=${{ ...place(WELL_RING, WELL_RING), width: px(inner), height: px(inner) }}
    >
      <${PixelShape}
        artWidth=${artWidth}
        artRows=${artWidth}
        artPixel=${DITHER.wellPixel}
        paintRow=${pixelRows(artWidth, (column, row) => ditherColour(colours, turn(column, row), column, row, true))}
      />
    </div>`;
  }
  /** The round well: a Type card's type well; a stat's item sprite on its dark; else the white icon centred on the
   *  family's base (Pick a Vitamin: on its stats' dither). */
  function CardWellFace({ view, size }) {
    if (view.typeName) return html`<${TypeWell} type=${view.typeName} size=${size} />`;
    if (view.sprite) {
      const spriteSize = SPRITE_CELL * Math.round((size * SPRITE_SHARE) / SPRITE_CELL),
        offset = (size - spriteSize) / 2;
      return html`<${Well} size=${size} fill=${view.tones.dark}>
        <div style=${place(offset, offset)}><${IconCanvas} icon=${view.sprite} size=${spriteSize} /></div>
      </${Well}>`;
    }
    const inset = Math.round(size * ICON_INSET),
      fill = view.dither ? view.dither[0].base : view.tones.base;
    return html`<${Well} size=${size} fill=${fill}>
      ${view.dither ? html`<${WellDither} colours=${view.dither.map((tones) => tones.base)} size=${size} />` : null}
      <img
        class="level-up-icon"
        src=${ICON_FOLDER + view.icon + '.png'}
        alt=""
        style=${{ ...place(inset, inset), width: px(size - 2 * inset), height: px(size - 2 * inset) }}
      />
    </${Well}>`;
  }
  /** The card's picture: its well and, on an upgrade card, the upgrade badge out past the well's top right. */
  function CardPicture({ view }) {
    const size = LEVEL_CARD.iconSize,
      out = Math.round(size * BADGE.out);
    return html`<div class="level-up-picture" style=${{ width: px(size), height: px(size) }}>
      <${CardWellFace} view=${view} size=${size} />
      ${
        view.badge
          ? html`<img
              class="level-up-badge"
              src=${ICON_FOLDER + BADGE.file}
              alt=""
              style=${{
                right: px(-out),
                top: px(-out),
                height: px(Math.round(size * BADGE.height)),
                '--badge-outline': px(BADGE.outline),
              }}
            />`
          : null
      }
    </div>`;
  }
  /** The family chip in the button's place: the card's ramp, or Pick a Vitamin's stats dithered left to right. */
  function CardChip({ view }) {
    const artWidth = LEVEL_CARD.buttonWidth / CHIP_TWO.artPixel,
      tone = (part) => (part === 'fill' ? 'base' : 'dark'),
      toneAt = view.dither
        ? (column, row, part) =>
            ditherColour(
              view.dither.map((tones) => tones[tone(part)]),
              column / (artWidth - 1),
              column,
              row,
              false
            )
        : (column, row, part) => view.tones[tone(part)];
    return html`<div
      class="level-up-chip"
      style=${{ ...cardButtonPlace(LEVEL_CARD.width, LEVEL_CARD, 'shopCard'), width: px(LEVEL_CARD.buttonWidth) }}
    >
      <${TwoChip} label=${view.chip} width=${LEVEL_CARD.buttonWidth} toneAt=${toneAt} />
    </div>`;
  }

  // ---------- the cards' views (what each card shows, read from G.LevelUp's card) ----------
  const vitaminTones = (statId) => G.Tokens.ramp(VITAMINS[statId].ramp);
  /** An offered card: a team card in its family's (or type's) colours, or Pick a Vitamin. */
  function offerView(card) {
    const isType = String(card.team).startsWith(TYPE_CARD_PREFIX),
      isVitamins = card.type === 'vitamins';
    return {
      name: card.title,
      description: card.desc,
      note: card.note || null,
      chip: isVitamins ? TEXT.vitaminChip : card.tag,
      tones: G.Tokens.ramp(card.ramp),
      typeName: isType ? card.team.slice(TYPE_CARD_PREFIX.length) : null,
      icon: CARD_ICONS[card.team],
      dither: isVitamins ? card.options.map((option) => vitaminTones(option.id)) : null,
      badge: !isVitamins,
    };
  }
  /** One stat of the Vitamins step: the stat's colours and its item sprite. */
  function statView(option) {
    return {
      name: option.label + ': ' + option.stat + ' +' + percent(option.next - option.now),
      description: option.stat + ' bonus +' + percent(option.now) + ' to +' + percent(option.next),
      chip: TEXT.vitaminChip,
      tones: vitaminTones(option.id),
      sprite: VITAMINS[option.id].sprite,
      badge: false,
    };
  }

  // ---------- picks and refusals ----------
  const cardViews = () => (current.vitamins ? current.vitamins.options.map(statView) : current.cards.map(offerView));
  /** The red toast's words a pick on this item shows instead of acting, or null. */
  const refusalFor = (id) => (id === 'reroll' && rerollsLeft() <= 0 ? TEXT.noRerolls : null);
  /** A pick on an item by a click, Enter, Space or an action key: its refusal, or its action. */
  function attempt(id) {
    if (!current) return;
    const refusal = refusalFor(id);
    if (refusal) return refuse(refusal, current.cursor.elementOf(id), undefined, kit.REFUSAL_TONE);
    if (id === 'reroll') return rerollNow();
    if (id === 'back') return back();
    if (id.startsWith('card-')) pickCard(+id.slice('card-'.length));
  }
  function pickCard(index) {
    const vitamins = current.vitamins;
    if (vitamins) {
      const option = vitamins.options[index];
      if (!option) return;
      vitamins.choice = option.id;
      return finish(vitamins);
    }
    const card = current.cards[index];
    if (!card) return;
    if (card.type !== 'vitamins') return finish(card);
    G.Audio.sfx('select');
    current.vitamins = card;
    draw();
  }
  function rerollNow() {
    if (current.vitamins) return;
    const player = G.Game.player;
    player.rerolls = (player.rerolls || 0) + 1;
    G.Audio.sfx('select');
    const shownKeys = current.cards.map((card) => card.key);
    current.cards = G.LevelUp.offer(player, CARD_COUNT, G.Game.roster, shownKeys);
    // #166: the new hand is an offer too, so the run trace's pick rate never counts a pick it never saw offered
    G.SimBus.emit('card:offer', {
      level: player.level,
      options: current.cards.map((card) => card.key || card.title),
      reroll: true,
    });
    draw();
  }
  /** Back from the Vitamins step to the cards. */
  function back() {
    if (!current.vitamins) return;
    G.Audio.sfx('select');
    current.vitamins = null;
    draw();
  }
  function finish(card) {
    const onPick = current.onPick;
    close();
    onPick(card);
  }

  // ---------- drawing ----------
  /** The ids the cursor may sit on now. */
  function eligibleItems() {
    if (!current) return [];
    const cardIds = cardViews().map((view, index) => 'card-' + index);
    return [...cardIds, current.vitamins ? 'back' : 'reroll'];
  }
  function LevelCard({ view, index }) {
    const id = 'card-' + index,
      cursor = current.cursor;
    return html`<div
      class="level-up-card"
      style=${place(RUN_SHOP.inset + index * (LEVEL_CARD.width + CARD_GAP), RUN_SHOP.contentTop)}
      ...${cursorItem(cursor, id, null, () => attempt(id))}
    >
      <${VerticalCard}
        width=${LEVEL_CARD.width}
        sizes=${LEVEL_CARD}
        frame="shopCard"
        picture=${html`<${CardPicture} view=${view} />`}
        name=${view.name}
        description=${html`${view.description}${
          view.note ? html`<span class="level-up-note">${view.note}</span>` : null
        }`}
        button=${html`<${CardChip} view=${view} />`}
      />
      <${KeyOverlay} label=${G.Input.keyLabel('attack_' + (index + 1))} />
      ${cursor.cornersIf(cursor.isShownOn(id))}
    </div>`;
  }
  /** Reroll with its count, or Back on the Vitamins step. */
  function windowButton() {
    if (current.vitamins)
      return {
        id: 'back',
        label: TEXT.back,
        intent: 'neutral',
        keyLabel: TEXT.backKey,
        onPress: () => attempt('back'),
      };
    const left = rerollsLeft();
    return {
      id: 'reroll',
      label: 'Reroll (' + left + ')',
      intent: 'positive',
      keyLabel: G.Input.keyLabel('reroll'),
      refusal: refusalFor('reroll'),
      onPress: () => attempt('reroll'),
    };
  }
  function Screen() {
    if (!current) return null;
    const width = RUN_SHOP.buttons.reroll;
    return html`<div class="pm-stage run-shop-stage">
      <${CleanPanel}
        className="run-shop-window level-up-window"
        style=${{
          ...place((RUN_SHOP.stage.width - WINDOW_WIDTH) / 2, (RUN_SHOP.stage.height - WINDOW_HEIGHT) / 2),
          width: px(WINDOW_WIDTH),
          height: px(WINDOW_HEIGHT),
        }}
      >
        <${RunShopHeader}
          title=${'Level ' + current.level}
          line=${current.vitamins ? TEXT.vitaminLine : TEXT.line}
        />
        ${cardViews().map((view, index) => html`<${LevelCard} view=${view} index=${index} />`)}
        <${RunShopButton}
          cursor=${current.cursor}
          left=${WINDOW_WIDTH - RUN_SHOP.inset - width}
          top=${WINDOW_HEIGHT - RUN_SHOP.inset - RUN_SHOP.buttons.height}
          button=${{ ...windowButton(), width }}
        />
      </${CleanPanel}>
    </div>`;
  }

  const host = document.createElement('div');
  host.className = 'run-shop-host';
  screen.appendChild(host);
  const fitStage = overlay.kit.fitToStage(host);
  // the version changes on every draw: the signals' Preact hook skips a component whose props did not change
  let drawCount = 0;
  const draw = () => preact.render(html`<${Screen} version=${++drawCount} />`, host);

  addEventListener('keydown', (event) => current && current.cursor.onKey(event));

  // ---------- open and close ----------
  /** Shows the cards for a level; onPick(card) runs once a card (with its stat, for Pick a Vitamin) is picked. */
  function open(level, cards, onPick) {
    // the Vitamin sprites load while the player reads the cards, so the Vitamins step draws them at once (G.Icons
    // fills each sprite once the item sheet has loaded and keeps it)
    for (const vitamin of Object.values(VITAMINS)) G.Icons.canvas(vitamin.sprite);
    current = { level, cards, onPick, vitamins: null };
    current.cursor = windowKit.createMenuCursor({
      host,
      isOpen: () => !!current,
      eligibleItems,
      home: 'card-0',
      press: attempt,
      escape: () => current && current.vitamins && back(),
    });
    draw();
    G.UI.show('scr-levelup');
    fitStage();
  }
  function close() {
    current = null;
    draw();
    G.UI.hide('scr-levelup');
  }

  /** Each frame while the cards show (G.Game routes the keys here): the attack keys pick, the reroll key rerolls,
   *  Backspace goes back from the Vitamins step. Arrows, Enter and Space go to the cursor on keydown. */
  function keys() {
    if (!current) return;
    for (let index = 0; index < CARD_COUNT; index++)
      if (G.Input.action('attack_' + (index + 1))) return attempt('card-' + index);
    if (current.vitamins) {
      if (G.Input.tap('backspace')) attempt('back');
      return;
    }
    if (G.Input.action('reroll')) attempt('reroll');
  }

  return {
    ready: true,
    open,
    close,
    keys,
    /** The window, for the confetti's corners. */
    get windowElement() {
      return current ? host.querySelector('.level-up-window') : null;
    },
    get isOpen() {
      return !!current;
    },
  };
})();
