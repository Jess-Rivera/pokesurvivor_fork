/* ============ menu-team-detail.js: the Team menu's detail panel and its Moves popup (G.MenuTeamDetail; #167) ============
 * The pause menu's two-tier panel for one Pokemon: name (a pencil renames), favorite and lock, level, types, the six stat
 * rows or the stat hex, nature, ability, size, starting move, Moves, and Evolve beside it (#139 8b). Level Up, the
 * XP bar, candy dropped on the panel (#139 Part F). Friendship as 8 binary hearts and the fatigue bar with its
 * exhausted tick, each with a hover tooltip (#139 8c part 3; assets/excalidraw/team-menu-v2.excalidraw).
 * js/ui/menu-team.js owns the state and hands it in as `menu`.
 * ShortPanel (#173): the same panel without rename, Level Up, starting move and Moves, for the catch screen and the
 * keep-or-sell list. It takes the copy itself (a wild or held catch is not in the save), the screen's own Hex state and
 * cursor, and (an owned copy only) toggleMark, which adds the level, the EXP bar and the favorite and lock marks.
 *   cursor  { at: the id the keys' cursor is on, hover(id | null), area, Bar: ({ id, height }) => the cursor bar }
 *   hex     { on, toggle, id }
 * PausePanel (#233): the same panel with the pause menu's props (the board's main.team.detail, pause): the run level,
 * the HP bar and the Q and E arrows; js/ui/pause-pokemon.js gives it the stat hex, Cards Taken and Moves as children.
 */
G.MenuTeamDetail = (() => {
  const overlay = G.HudOverlay,
    windowKit = G.MenuWindowKit,
    lib = G.Lib,
    slots = G.MenuTeamSlots;
  if (
    !overlay ||
    !overlay.ready ||
    !windowKit.ready ||
    !lib.StatRow ||
    !lib.StatRow.ready ||
    !lib.Bar.ready ||
    !slots.ready ||
    !G.MenuTeamEvolve ||
    !G.MenuTeamEvolve.ready
  )
    return { ready: false };
  const { html, hooks, IconCanvas, ScrollBox, typeColours, tooltipHandlers } = overlay.kit;
  const { px, CursorButton } = windowKit;
  const { MarkToggle, NameText } = slots;

  // ---------- sizes and places (panel pixels; the panel's own come from the layout) ----------
  // the two bars are the same size: a band, and a deeper end down a 45 degree step (top right, bottom left)
  // bottomEnd: the short panel's bottom deep end; the Team menu's reaches past Moves and Evolve (TEAM_BOTTOM_END)
  const BARS = { band: 48, deep: 68, step: 20, topEnd: 103, bottomEnd: 136, border: 4 },
    LEVEL_UP = { left: 104, top: 56, width: 104, height: 26, fontSize: 11 },
    STATS = { top: 102, height: 334 },
    HEX = { width: 515, height: 276, radius: 0.33 },
    MOVES_BUTTON = { left: 8, width: 120, height: 44, fontSize: 15 },
    EVOLVE_GAP = 12, // between Moves and Evolve (#139 8b)
    EVOLVE_LEFT = MOVES_BUTTON.left + MOVES_BUTTON.width + EVOLVE_GAP,
    // the Team menu's bottom deep end holds Moves and Evolve, with Moves' margin after Evolve (Jess 2026-11-30)
    TEAM_BOTTOM_END = EVOLVE_LEFT + G.MenuTeamEvolve.BUTTON.width + MOVES_BUTTON.left,
    // #139 8c part 3 (team-menu-v2 mockup): friendship as 8 hearts, one binary digit each, in the top bar's deep end
    // under the marks; the fatigue bar above the bottom bar's band, from right of Evolve to the panel's edge
    // (Jess 2026-11-30 feel test: the hearts span the deep end's width, the marks shrink to the corner above them)
    HEARTS = { digits: 8, size: 12, gap: 1, right: 4, top: 51 },
    MARKS = { size: 20, top: 6, right: 8, gap: 6 },
    FATIGUE = { gapLeft: 12, right: 8, height: 4, border: 1, hitHeight: 14, tickWidth: 2, tickHeight: 10 },
    MOVES = { width: 640, height: 700, rowsTop: 70, pad: 16, close: { width: 150, height: 44 } };
  // #173: the Team panel's width; its height ends below the size rows (infos top 446 + three 36 px rows and two 8 px gaps
  // + 12) plus the deep bar
  const SHORT_PANEL = { width: 549, height: 650 };
  // #233: the pause menu's panel, the Team menu panel's size; its run level in the top deep end, the HP bar under the
  // name, and the Q and E arrows (assets/icons/toggle/prev-next-arrow.png turned up and down) in the bottom deep end
  const PAUSE_PANEL = { width: 549, height: 975 },
    RUN_LEVEL = { right: 14, top: 8 },
    PAUSE_HP = { left: 18, top: 54 },
    STEP_ARROWS = {
      left: 20,
      size: 40,
      gap: 24,
      prevTurn: -90,
      nextTurn: 90,
      image: 'assets/icons/toggle/prev-next-arrow.png',
    };
  // the game's stat order (HP, Atk, Def, SpA, SpD, Spe) as the stat tokens' keys
  const STAT_KEYS = ['hp', 'attack', 'defense', 'specialAttack', 'specialDefense', 'speed'];
  const STAT_LABELS = ['HP', 'Attack', 'Defense', 'Sp. Atk', 'Sp. Def', 'Speed'];
  const AREA = 'detail'; // the cursor area: Up and Down stay in the panel
  const IV_MOST = 31,
    EV_MOST = 252;

  const pointList = (points) => points.map(([x, y]) => x + ',' + y).join(' ');
  /** The side of each bar that meets the body, from one panel edge to the other. */
  const topContact = ({ width }) => [
    [width, BARS.deep],
    [width - BARS.topEnd, BARS.deep],
    [width - BARS.topEnd - BARS.step, BARS.band],
    [0, BARS.band],
  ];
  const bottomContact = ({ width, height }, bottomEnd) => [
    [0, height - BARS.deep],
    [bottomEnd, height - BARS.deep],
    [bottomEnd + BARS.step, height - BARS.band],
    [width, height - BARS.band],
  ];
  /** One bar (the board's pause.pokemonDetail.background): its type's base, a border in its dark on the contact side. */
  function TypeBar({ id, contact, outerY, colours }) {
    const [start] = contact,
      end = contact[contact.length - 1],
      shape = pointList([...contact, [end[0], outerY], [start[0], outerY]]);
    return html`<clipPath id=${id}><polygon points=${shape} /></clipPath>
      <polygon points=${shape} fill=${colours.base} />
      <polyline
        points=${pointList(contact)}
        fill="none"
        stroke=${colours.dark}
        stroke-width=${BARS.border * 2}
        clip-path=${`url(#${id})`}
      />`;
  }
  const UNKNOWN = { base: 'var(--color-grey-slate)', dark: 'var(--color-grey-mid)' }; // a species not owned

  // ---------- the stats: rows or hex, the box itself still while its content plays the CRT ----------
  function StatRows({ species, copy }) {
    return STAT_KEYS.map((stat, index) => {
      const changed = copy && copy.natureUp !== copy.natureDown;
      const nature = changed && copy.natureUp === index ? 'up' : changed && copy.natureDown === index ? 'down' : null;
      return html`<${lib.StatRow.StatRow}
        key=${stat}
        stat=${stat}
        label=${STAT_LABELS[index]}
        nature=${nature}
        base=${species.stats[index]}
        iv=${copy ? { value: copy.iv[index], most: IV_MOST } : null}
        ev=${copy ? { value: copy.ev[index], most: EV_MOST } : null}
      />`;
    });
  }
  function StatHex({ species, copy }) {
    const host = hooks.useRef(null);
    hooks.useEffect(() => {
      const colour = G.U.TYPE_COLOR[species.types[0]];
      const options = { radius: HEX.radius, teamHex: true, iv: copy ? copy.iv : null };
      host.current.replaceChildren(G.StatChart.make(species.stats, colour, HEX.width, HEX.height, options));
    }, [species, copy && copy.pokemonUUID]);
    return html`<div ref=${host} class="tm-hex"></div>`;
  }
  /** The stats box: the six rows or the hex, and the foot row with the Hex toggle. hexView: the caller's own hex (the
   *  pause menu's three bands, #233); none draws the base stats and IVs (StatHex). */
  function Stats({ species, copy, hex, cursor, hexView = null }) {
    const { pressMs, releaseMs } = lib.Button.GLITCH_TIMING;
    const [view, setView] = hooks.useState({ hex: hex.on, phase: '' });
    hooks.useEffect(() => {
      if (view.hex === hex.on) return undefined;
      setView({ ...view, phase: 'off' });
      const timers = [
        setTimeout(() => setView({ hex: hex.on, phase: 'on' }), pressMs),
        setTimeout(() => setView({ hex: hex.on, phase: '' }), pressMs + releaseMs),
      ];
      return () => timers.forEach(clearTimeout);
    }, [hex.on]);
    return html`<div class="panel-clean tm-stats" style=${{ top: px(STATS.top), height: px(STATS.height) }}>
      <div
        class=${'tm-stats-view' + (view.phase ? ' crt-' + view.phase : '')}
        style=${{ '--crt-off': pressMs + 'ms', '--crt-on': releaseMs + 'ms' }}
      >
        ${
          view.hex
            ? hexView || html`<${StatHex} species=${species} copy=${copy} />`
            : html`<${StatRows} species=${species} copy=${copy} />`
        }
      </div>
      <div class="tm-stats-foot">
        <span>${'No. ' + String(species.dex).padStart(3, '0')}</span>
        <span>${G.MenuUI.REGION_NAMES[species.gen - 1]}</span>
        <span>${G.T(G.Copies.RARITY_NAME[species.rarity])}</span>
        <span>${'BST ' + species.bst}</span>
        <${lib.Toggle.PowerToggle}
          on=${hex.on}
          label="Hex"
          cursor=${cursor.at === hex.id}
          onPress=${hex.toggle}
          attrs=${{
            'data-cursor-id': hex.id,
            'data-cursor-area': cursor.area,
            onMouseEnter: () => cursor.hover(hex.id),
            onMouseLeave: () => cursor.hover(null),
          }}
        />
      </div>
    </div>`;
  }

  // ---------- the name, and renaming ----------
  function RenameField({ menu, copy, species }) {
    const input = hooks.useRef(null),
      [text, setText] = hooks.useState(copy.nickname);
    hooks.useEffect(() => {
      input.current.focus();
      input.current.select();
    }, []);
    function onChange(typed, element) {
      const clean = G.Copies.cleanNickname(typed, true);
      if (clean !== typed) {
        const caret = Math.max(0, element.selectionStart - (typed.length - clean.length));
        element.value = clean;
        element.setSelectionRange(caret, caret);
      }
      setText(clean);
    }
    return html`<div class="tm-rename">
      <${lib.Field.TextField}
        inputRef=${input}
        value=${text}
        onChange=${onChange}
        onEnter=${() => menu.finishRename(input.current.value)}
        onEscape=${() => menu.finishRename(null)}
        onBlur=${() => menu.finishRename(null)}
        placeholder=${species.name}
        maxLength=${G.Copies.NICK_MAX}
        width=${360}
      />
    </div>`;
  }
  function Name({ menu, copy, species, owned }) {
    if (copy && menu.renaming()) return html`<${RenameField} menu=${menu} copy=${copy} species=${species} />`;
    return html`<div class="tm-silver tm-detail-name">
      ${owned ? html`<${NameText} copy=${copy} species=${species} />` : '???'}
      ${
        copy
          ? html`<span
              class="tm-mark is-on tm-pencil"
              data-cursor-id="rename"
              data-cursor-area=${AREA}
              data-tip=${'Rename (up to ' + G.Copies.NICK_MAX + ' characters)'}
              onMouseEnter=${() => menu.cursor.hover('rename')}
              onMouseLeave=${() => menu.cursor.hover(null)}
              onClick=${menu.startRename}
            >
              <${IconCanvas} icon="pencil" size=${16} />
              <${menu.Bar} id="rename" height=${16} />
            </span>`
          : null
      }
    </div>`;
  }

  // ---------- the rows under the stats ----------
  const abilityText = (ability) => ability.name + (ability.hidden ? ' (Hidden)' : '');
  function infoOf(copy, dex) {
    if (copy)
      return {
        nature: copy.natureName,
        ability: abilityText({ name: copy.abilityName, hidden: copy.abilityHidden }),
        height: copy.heightM.toFixed(2) + ' m',
        weight: copy.weightKg.toFixed(1) + ' kg',
      };
    const species = G.Copies.species(dex);
    return {
      nature: '',
      ability: species.abilities.map(abilityText).join(' / '),
      height: species.heightM.toFixed(1) + ' m',
      weight: species.weightKg.toFixed(1) + ' kg',
    };
  }
  const InfoRow = ({ label, value }) =>
    html`<div class="panel-clean tm-info"><span>${label}</span><span>${value}</span></div>`;

  function StartingMove({ dex }) {
    const id = G.startMoveOf(dex),
      def = G.MoveInfo.def(id);
    return html`<div class="panel-clean tm-start-move">
      <div class="is-name">${G.MoveInfo.name(id)}</div>
      <div class="is-prose">${(def && def.flavor_text) || ''}</div>
      <div class="is-short">${G.MoveInfo.desc(id)}</div>
    </div>`;
  }

  /** What a species can learn: its starting move first. */
  const learnsetOf = (species) => {
    const start = G.startMoveOf(species.dex);
    return [start, ...G.Moves.poolFor(species).filter((id) => id !== start)];
  };

  /** The level and its EXP bar (an owned copy's out-of-run level, G.Candy). */
  function LevelLine({ species, copy, width }) {
    return html`<${lib.Bar.ExpBar}
        className="tm-exp"
        fraction=${G.Candy.levelProgress(species.dex, copy.candyXp)}
        style=${{ top: px(BARS.band), width: px(width - BARS.topEnd - BARS.step) }}
      />
      <div class="tm-level">${'Lv. ' + G.Candy.levelFor(species.dex, copy.candyXp)}</div>`;
  }

  // ---------- friendship and fatigue (#139 8c part 3) ----------
  const HEART_PATH = 'M5 8.5 L1.2 4.6 A2.2 2.2 0 0 1 5 1.9 A2.2 2.2 0 0 1 8.8 4.6 Z';
  /** Friendship (0 to 255) as 8 hearts, its binary digits with the highest on the left: a filled heart is a 1. */
  function Hearts({ friendship }) {
    const digits = friendship.toString(2).padStart(HEARTS.digits, '0');
    return html`<div
      class="tm-hearts"
      style=${{ right: px(HEARTS.right), top: px(HEARTS.top), gap: px(HEARTS.gap) }}
      ...${tooltipHandlers({ name: 'Friendship', lines: [String(friendship)] })}
    >
      ${[...digits].map(
        (digit, index) =>
          html`<svg
            key=${index}
            class=${'tm-heart' + (digit === '1' ? ' is-full' : '')}
            width=${HEARTS.size}
            height=${HEARTS.size}
            viewBox="0 0 10 10"
          >
            <path d=${HEART_PATH} />
          </svg>`
      )}
    </div>`;
  }

  const PERCENT = 100;
  /** Fatigue as a whole percent, rounded down from its saved hundredths (79.99% reads 79). */
  const wholePercent = (fatigue) => Math.floor(Math.round(fatigue * G.Copies.FATIGUE_UNITS) / PERCENT);
  /** The fatigue bar: fills to fatigue in the sleep greys over a clear track with an ink border, a tick where exhausted
   *  starts. */
  function FatigueBar({ fatigue, left }) {
    const tickAt = G.Friendship.TUNE.exhaustedFrom * PERCENT + '%';
    return html`<div
      class="tm-fatigue"
      style=${{ left: px(left), right: px(FATIGUE.right), bottom: px(BARS.band), height: px(FATIGUE.hitHeight) }}
      ...${tooltipHandlers({ name: 'Fatigue', lines: [wholePercent(fatigue) + '%/100%'] })}
    >
      <div
        class="tm-fatigue-track"
        style=${{ height: px(FATIGUE.height + 2 * FATIGUE.border), borderWidth: px(FATIGUE.border) }}
      >
        <${lib.Bar.TimerBar}
          fraction=${fatigue}
          height=${FATIGUE.height}
          light="var(--color-statusSleep-fill)"
          base="var(--color-statusSleep-shade)"
          style=${{ left: 0, top: 0, width: '100%' }}
        />
        <div
          class="tm-fatigue-tick"
          style=${{ left: `calc(${tickAt} - ${FATIGUE.tickWidth / 2}px)`, width: px(FATIGUE.tickWidth), height: px(FATIGUE.tickHeight) }}
        ></div>
      </div>
    </div>`;
  }

  /** The types, the stats and the rows under them; infoExtras go last in the rows (the Team menu's starting move). */
  function PanelContent({ species, copy, hex, cursor, infoExtras = null }) {
    const info = infoOf(copy, species.dex);
    return html`<div class="tm-detail-types">
        ${species.types.map((type) => html`<${lib.Chip.TypeChip} key=${type} type=${type} />`)}
      </div>
      <${Stats} key=${'stats'} species=${species} copy=${copy} hex=${hex} cursor=${cursor} />
      <div class="tm-infos">
        <${InfoRow} label="Nature" value=${info.nature} />
        <${InfoRow} label="Ability" value=${info.ability} />
        <div class="tm-info-pair">
          <${InfoRow} label="Height" value=${info.height} />
          <${InfoRow} label="Weight" value=${info.weight} />
        </div>
        ${infoExtras}
      </div>`;
  }

  /** The two type bars behind a panel; the ids must differ between panels on one page. bottomEnd: where the bottom
   *  bar's deep end steps up. */
  const PanelBars = ({ idPrefix, panel, top, bottom, bottomEnd = BARS.bottomEnd }) =>
    html`<svg class="tm-detail-bars" width=${panel.width} height=${panel.height}>
      <${TypeBar} id=${idPrefix + '-top'} contact=${topContact(panel)} outerY=${0} colours=${top} />
      <${TypeBar}
        id=${idPrefix + '-bottom'}
        contact=${bottomContact(panel, bottomEnd)}
        outerY=${panel.height}
        colours=${bottom}
      />
    </svg>`;
  /** Where a favorite or lock mark sits: the panel's top right corner, the lock outermost. */
  const markPlace = (which) => ({
    right: px(MARKS.right + (which === 'lock' ? 0 : MARKS.size + MARKS.gap)),
    top: px(MARKS.top),
  });
  /** A species' two bar colours: its first type above, its second (or first) below. */
  function typeRims(species) {
    const rims = species.types.map(typeColours);
    return { top: rims[0], bottom: rims[1] || rims[0] };
  }

  function Known({ menu, species, copy, at }) {
    const cursor = { at, hover: menu.cursor.hover, area: AREA },
      hex = { on: menu.showHex(), toggle: menu.toggleHex, id: 'hex' };
    return html`${copy ? html`<${LevelLine} species=${species} copy=${copy} width=${menu.layout().detail.width} />` : null}
      ${copy ? html`<${Hearts} friendship=${copy.friendship} />` : null}
      ${
        copy
          ? html`<${CursorButton}
              cursor=${menu.cursor}
              id="levelup"
              label="Level Up"
              look="glitch"
              width=${LEVEL_UP.width}
              height=${LEVEL_UP.height}
              fontSize=${LEVEL_UP.fontSize}
              area=${AREA}
              refusal=${menu.bag.refusal(copy.pokemonUUID)}
              onPress=${() => menu.bag.levelUp(copy.pokemonUUID)}
              style=${{ left: px(LEVEL_UP.left), top: px(LEVEL_UP.top) }}
            />`
          : null
      }
      <${PanelContent}
        species=${species}
        copy=${copy}
        hex=${hex}
        cursor=${cursor}
        infoExtras=${html`<${StartingMove} dex=${species.dex} />`}
      />
      <${CursorButton}
        cursor=${menu.cursor}
        id="moves"
        label="Moves"
        look="glitch"
        width=${MOVES_BUTTON.width}
        height=${MOVES_BUTTON.height}
        fontSize=${MOVES_BUTTON.fontSize}
        onPress=${menu.openMoves}
        area=${AREA}
        style=${{ left: px(MOVES_BUTTON.left), bottom: px((BARS.deep - MOVES_BUTTON.height) / 2) }}
      />
      ${
        copy
          ? html`<${G.MenuTeamEvolve.EvolveButton}
              menu=${menu}
              copy=${copy}
              area=${AREA}
              style=${{ left: px(EVOLVE_LEFT), bottom: px((BARS.deep - MOVES_BUTTON.height) / 2) }}
            />`
          : null
      }
      ${
        copy
          ? html`<${FatigueBar} fatigue=${copy.fatigue} left=${TEAM_BOTTOM_END + BARS.step + FATIGUE.gapLeft} />`
          : null
      }`;
  }

  // ---------- the short panel (#173): the catch screen and the keep-or-sell list ----------
  /**
   * One Pokemon's short panel at SHORT_PANEL's size. copy: a full copy (G.Copies.read), or null for the species alone
   * (an old save's held catch). toggleMark(which): given only for a copy in the save, which then shows its level, EXP
   * bar and marks. children: the screen's own pieces (Sell).
   */
  function ShortPanel({ species, copy, idPrefix, hex, cursor, toggleMark = null, children = null }) {
    const rims = typeRims(species),
      owned = !!(copy && toggleMark),
      marksMenu = owned && { cursor, toggleMark: (uid, which) => toggleMark(which), Bar: cursor.Bar };
    const mark = (which, on) =>
      html`<${MarkToggle}
        menu=${marksMenu}
        id=${idPrefix + '-' + which}
        uid=${copy.pokemonUUID}
        which=${which}
        on=${on}
        size=${MARKS.size}
        area=${cursor.area}
        style=${markPlace(which)}
      />`;
    return html`<div
      class="panel-clean tm-detail tm-short"
      style=${{ width: px(SHORT_PANEL.width), height: px(SHORT_PANEL.height) }}
      data-dex=${species.dex}
      data-uid=${copy ? copy.pokemonUUID : ''}
    >
      <${PanelBars} idPrefix=${idPrefix} panel=${SHORT_PANEL} top=${rims.top} bottom=${rims.bottom} />
      <div class="tm-silver tm-detail-name"><${NameText} copy=${copy} species=${species} /></div>
      ${
        owned
          ? html`${mark('favorite', copy.isFavorite)} ${mark('lock', copy.isLocked)}
              <${LevelLine} species=${species} copy=${copy} width=${SHORT_PANEL.width} />`
          : null
      }
      <${PanelContent} species=${species} copy=${copy} hex=${hex} cursor=${cursor} />
      ${children}
    </div>`;
  }

  // ---------- the pause panel (#233): the pause menu's props of this panel ----------
  /**
   * The pause menu's panel at PAUSE_PANEL's size (the board's main.team.detail, pause props): the two type bars, the
   * name, the run level in the top deep end, the HP bar, the type chips, and the Q and E arrows in the bottom deep end.
   * A sibling of Detail and ShortPanel: Detail needs the Team menu's own state, and one panel for the three would need
   * several flags. copy: the member's copy (its nickname and gender), or null. hpBar: the caller's HP bar and its
   * numbers. onStep(-1 | 1): an arrow pressed. children: the caller's boxes (the stat hex, Cards Taken, Moves), placed
   * by the caller inside the panel. No EXP ring, no rename, no marks.
   */
  function PausePanel({ species, copy, runLevel, hpBar, onStep, children = null }) {
    const rims = typeRims(species);
    const arrow = (direction, action, turn, left) =>
      html`<button
        type="button"
        tabindex="-1"
        class="tm-step-arrow"
        data-step=${direction > 0 ? 'next' : 'prev'}
        style=${{ left: px(left), bottom: px((BARS.deep - STEP_ARROWS.size) / 2) }}
        onMouseDown=${(event) => event.preventDefault()}
        onClick=${() => onStep(direction)}
      >
        <img src=${STEP_ARROWS.image} alt="" style=${{ transform: `rotate(${turn}deg)` }} />
        <span class="tm-step-key">${G.Input.keyLabel(action)}</span>
      </button>`;
    return html`<div
      class="panel-clean tm-detail tm-pause"
      style=${{ width: px(PAUSE_PANEL.width), height: px(PAUSE_PANEL.height) }}
      data-dex=${species.dex}
    >
      <${PanelBars} idPrefix="tm-pause" panel=${PAUSE_PANEL} top=${rims.top} bottom=${rims.bottom} />
      <div class="tm-silver tm-detail-name"><${NameText} copy=${copy} species=${species} /></div>
      <div class="tm-run-level" style=${{ right: px(RUN_LEVEL.right), top: px(RUN_LEVEL.top) }}>
        <div class="tm-silver tm-run-level-label">Lv.</div>
        <div class="tm-silver tm-run-level-value">${runLevel}</div>
      </div>
      <div class="tm-pause-hp" style=${{ left: px(PAUSE_HP.left), top: px(PAUSE_HP.top) }}>${hpBar}</div>
      <div class="tm-detail-types" style=${{ right: px(BARS.topEnd + BARS.step) }}>
        ${species.types.map((type) => html`<${lib.Chip.TypeChip} key=${type} type=${type} />`)}
      </div>
      ${children} ${arrow(-1, 'cycle_prev', STEP_ARROWS.prevTurn, STEP_ARROWS.left)}
      ${arrow(1, 'cycle_next', STEP_ARROWS.nextTurn, STEP_ARROWS.left + STEP_ARROWS.size + STEP_ARROWS.gap)}
    </div>`;
  }

  function Detail({ menu, at }) {
    const { dex, uid } = menu.selected();
    const panel = menu.layout().detail,
      place = { left: px(panel.left), top: px(panel.top), width: px(panel.width), height: px(panel.height) };
    if (dex == null)
      return html`<div class="panel-clean tm-detail" style=${place}>
        <div class="tm-empty">Slot ${menu.slot() + 1} is empty.</div>
      </div>`;
    const species = G.DEX_BY[dex],
      copy = uid ? G.Copies.get(G.DB.save, uid) : null,
      owned = !!copy || !!G.DB.save.owned[dex],
      rims = owned ? typeRims(species) : { top: UNKNOWN, bottom: UNKNOWN };
    const mark = (which, on) =>
      html`<${MarkToggle}
        menu=${menu}
        id=${'detail-' + which}
        uid=${uid}
        which=${which}
        on=${on}
        size=${MARKS.size}
        area=${AREA}
        style=${markPlace(which)}
      />`;
    return html`<div
      class="panel-clean tm-detail"
      style=${place}
      data-dex=${dex}
      data-uid=${uid || ''}
      onClick=${menu.clickDetail}
    >
      <${PanelBars}
        idPrefix="tm-detail"
        panel=${panel}
        top=${rims.top}
        bottom=${rims.bottom}
        bottomEnd=${TEAM_BOTTOM_END}
      />
      <${Name} menu=${menu} copy=${copy} species=${species} owned=${owned} />
      ${copy ? [mark('favorite', copy.isFavorite), mark('lock', copy.isLocked)] : null}
      ${
        owned
          ? html`<${Known} menu=${menu} species=${species} copy=${copy} at=${at} />`
          : html`<div class="tm-empty">You have not caught this Pokemon yet.</div>`
      }
    </div>`;
  }

  // ---------- the Moves popup: the learnset ----------
  const MOVE_ROW = 'move-';
  function MovesPopup({ menu, at }) {
    if (!menu.movesOpen()) return null;
    const stage = menu.layout(),
      left = (stage.width - MOVES.width) / 2,
      top = (stage.height - MOVES.height) / 2,
      species = G.DEX_BY[menu.selected().dex],
      start = G.startMoveOf(species.dex),
      width = MOVES.width - 2 * MOVES.pad,
      height = MOVES.height - MOVES.rowsTop - MOVES.close.height - 2 * MOVES.pad;
    return html`<div class="tm-dim" onClick=${menu.closeMoves}></div>
      <div
        class="panel-clean tm-moves"
        style=${{ left: px(left), top: px(top), width: px(MOVES.width), height: px(MOVES.height) }}
      >
        <div class="tm-moves-title">${species.name} moves</div>
        <${ScrollBox}
          box=${{ left: MOVES.pad, top: MOVES.rowsTop, width: width - 16, height }}
          trackRight=${MOVES.pad}
          look="clean"
          resetOn=${[species.dex]}
        >
          ${learnsetOf(species).map(
            (id) =>
              html`<div
                key=${id}
                class=${'tm-move' + (at === MOVE_ROW + id ? ' is-cursor' : '')}
                data-move=${id}
                data-cursor-id=${MOVE_ROW + id}
                data-cursor-area="moves"
              >
                <${IconCanvas} icon=${'move:' + id} size=${32} />
                <div class="tm-move-text">
                  <div class=${'tm-move-name' + (id === start ? ' is-start' : '')}>${G.MoveInfo.name(id)}</div>
                  <div class="tm-move-desc">${G.MoveInfo.desc(id)}</div>
                </div>
                <${lib.Chip.TypeChip} type=${G.MoveInfo.type(id)} />
              </div>`
          )}
        </${ScrollBox}>
        <${CursorButton}
          cursor=${menu.cursor}
          id="moves-close"
          label="Close"
          look="glitch"
          width=${MOVES.close.width}
          height=${MOVES.close.height}
          fontSize=${15}
          onPress=${menu.closeMoves}
          style=${{ left: px(MOVES.width - MOVES.pad - MOVES.close.width), bottom: px(MOVES.pad) }}
        />
      </div>`;
  }
  /** The popup's cursor stops. */
  const movesItems = (species) => [...learnsetOf(species).map((id) => MOVE_ROW + id), 'moves-close'];

  return {
    ready: true,
    Detail,
    MovesPopup,
    movesItems,
    ShortPanel,
    SHORT_PANEL,
    PausePanel,
    PAUSE_PANEL,
    Stats,
    HEX,
    wholePercent, // #236: Run Review's Morale panel shows fatigue the same way
  };
})();
