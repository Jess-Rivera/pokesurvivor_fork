/* ============ pause-pokemon.js: the pause menu's Pokemon views (#82, slice 2 #89; library rebuild #233) ============
 * Spec: docs/specs/ui/pause-menu.md sections 4 and 5. Layout: the board page mockups/pause (decision
 * 2026-12-06-233-pause-menu-mockup-rulings). js/ui/pause-menu.js mounts three of these into its CRT panels:
 *   RosterColumn     the first column: the six team slots as portrait.round faces (96 px), each rimmed in its types
 *                    (split for two types). The shown Pokemon wears the `selected` state (the yellow ring and the
 *                    shimmer), outside the type rim (stateOutside: portrait, type rim, ring, from the inside out).
 *                    The Pokemon on the field always shows the field ball (the kit's FieldBall: the open ball it was
 *                    caught in, over the rim at the top right; Jess 2026-12-06), shown or not. A click shows
 *                    that Pokemon; each face is also a place a held item can be dropped on ("team:<slot>", #90).
 *                    Under them, while the team holds a bond, the bond well (#222), which opens the bond screen.
 *   PokemonDetail    the second column: the Team menu's panel with the pause props (G.MenuTeamDetail.PausePanel: the
 *                    type bars, name, run level, HP bar, type chips, the Q and E arrows), and as its children the
 *                    Team menu's stats box (G.MenuTeamDetail.Stats: the six rows or the hex, the foot row and its Hex
 *                    toggle; the hex view is the three-band stat hex below), then Cards Taken and Moves (panel.pixel
 *                    boxes in the first type). No EXP ring.
 *   PokemonRunStats  pause.pokemonRunStats in the middle column: the shown Pokemon's name, a divider, the twelve rows
 *                    of its run (#91-3).
 * Q and E (or the arrows) show the previous and next Pokemon (pause-menu.js keys()).
 *
 * Cards Taken (#83, Jess 2026-11-12) is the DPS panel's list: each card's name and pick count, only the cards that
 * touch this Pokemon (G.TeamCards.takenBy). What a card does to a move is in that move's tooltip; the three team-only
 * cards show their real number on hover. Moves: bonded groups framed together, a type coloured scroll bar.
 *
 * Stat hex (Jess, 2026-11-11; kept by #233 D3; the Team hex's size, place and fonts since the #233 feel test, the
 * G.StatChart team look): the real stats from the game's formula (G.Stats, HP at mainline size)
 * with the species' base stats and this copy's IVs, EVs and nature, as three bands growing out from each other, each
 * filled 35% as the Team hex (Jess 2026-12-06 feel test): the first type's colour = the stats at level 1 (every
 * member starts the run there); white = the growth from level 1 to its level now; yellow = what cards and run effects
 * add (the bonus combat uses: incOf, and the real max HP). The
 * edge is 300, 600 or 1000 (the smallest that holds the highest drawn stat), printed in a break of the outer line
 * between HP and Atk; every value is drawn between 10% and 100% of the radius. Each corner shows the final stat (HP as
 * the game has it) with the yellow "+X%"; hovering it shows the copy's make-up, "Base: N, IV: N, EV: N".
 *
 * Every hover tooltip here is drawn in the page's one tooltip layer (the kit's, the body's last child at z-index 1000).
 * In the Run Review (#92, the end of run's read-only look back, setReadOnly) no face is a place: the tooltips stay,
 * nothing moves.
 *
 * The game is paused while this shows, so it reads the team when the menu opens, when another Pokemon is picked and
 * after a held item moves, never per frame. It never writes game state (the moves are pause-inventory.js's).
 */
G.PausePokemon = (() => {
  // ---------- the Run Stats rows (#91-3; pure, so the offline harness loads them) ----------
  /** One Pokemon's run, from the run's record (G.RunStats) and the DPS record (G.DpsHistory), at run time `now`. */
  function runStatsNumbers(record, history, slot, now) {
    const counters = G.RunStats.member(record, slot);
    return {
      kills: counters.kills,
      field: G.DpsHistory.fieldSeconds(history, slot),
      damage: G.DpsHistory.totalDamage(history, slot),
      teamDamage: G.DpsHistory.totalDamage(history),
      bestHit: counters.bestHit,
      superDamage: counters.superDamage,
      dotDamage: counters.dotDamage,
      taken: counters.taken,
      healed: counters.healed,
      faints: counters.faints,
      down: G.RunStats.downTime(record, slot, now),
      statuses: counters.statuses,
    };
  }

  /** The twelve rows in the 91d order. Zeros always show (RS3), so the panel reads the same for every Pokemon. */
  function runStatsRows(numbers) {
    const compact = G.U.compact,
      clock = G.U.mmss;
    const percent = (part, whole) => (whole > 0 ? Math.round((part / whole) * 100) + '%' : '--');
    const statuses = G.PauseRunInfo.statusList(numbers.statuses); // Run Info's order (one list)
    const statusTotal = statuses.reduce((sum, status) => sum + status.count, 0);
    const statusTip = statuses.map((status) => status.name + ' ' + status.count).join(', ');
    const hitDamage = numbers.damage - numbers.dotDamage; // RS1: a tick is never super effective
    return [
      { label: 'Kills', value: compact(numbers.kills) },
      { label: 'Field', value: clock(numbers.field) },
      { label: 'Damage', value: compact(numbers.damage) },
      { label: 'Share', value: percent(numbers.damage, numbers.teamDamage) },
      { label: 'Best hit', value: compact(numbers.bestHit) },
      { label: 'Super eff.', value: percent(numbers.superDamage, hitDamage) },
      { label: 'Taken', value: compact(numbers.taken) },
      { label: 'Healed', value: compact(numbers.healed) },
      { label: 'Faints', value: compact(numbers.faints) },
      { label: 'Down', value: clock(numbers.down) },
      { label: 'Statuses', value: compact(statusTotal), tip: statusTip || null }, // P3: per kind on hover
      { label: 'DoT dmg', value: compact(numbers.dotDamage) },
    ];
  }

  const overlay = G.HudOverlay,
    teamDetail = G.MenuTeamDetail;
  if (!overlay || !overlay.ready || !teamDetail || !teamDetail.ready)
    return { ready: false, runStatsNumbers, runStatsRows };
  const { html, signal, hooks, typeColours, IconCanvas, ScrollBox, Box, createLifeBar } = overlay.kit;
  const { Well } = G.Lib.Well,
    { CursorRing } = G.Lib.Cursor;
  const { portraitSource, portraitFallback, tooltipHandlers, hideTooltip, FieldBall, caughtBall } = overlay.kit;
  const { RoundPortrait } = G.Lib.Portrait;
  const inventory = G.PauseInventory && G.PauseInventory.ready ? G.PauseInventory : null; // held item moves (#90)

  // ---------- sizes and places (1080p pixels; the board's main.team.detail pause props and mockups/pause) ----------
  // Cards Taken and Moves under the stats box, 8 px apart, ending 13 px over the bottom bar's deep end
  const BOXES = {
      cards: { left: 16, top: 446, width: 200, height: 448 },
      moves: { left: 224, top: 446, width: 308, height: 448 },
    },
    BOX_PAD = 16, // inside a box, clear of its rim
    BOX_ROWS_TOP = 44, // the rows start under the box title
    SCROLL_ROOM = 14, // the scroll bar and a little air
    // the HP bar under the name: 272 px, ending 12 px before two type chips (60 px each, 4 px apart, their right
    // edge 123 px from the panel's; Jess 2026-12-06 feel test)
    LIFE_ART_WIDTH = 136,
    // the Team hex (G.StatChart's team look): the corner's name and number sit 1.3 radii out, pulled 10 px back toward
    // the centre; the name line starts 16 px over that point. bonusLine: the side corners' own +X% line (#98)
    HEX_LABEL = { reach: 1.3, pullBack: 10, nameAbove: 16, bonusLine: 20 },
    EDGE_LABEL = { charWidth: 10, pad: 10 }, // the edge number's gap in the outer line: 20 px text, a little air
    ROSTER = { size: 96, stroke: 4, slots: 6 },
    BOND_WELL = { size: 40, icon: 24 }, // the bond well under the roster (#222)
    BOND_PINK = G.Tokens.color('color.pink.base'),
    RUN_STATS_ROW = 26; // px per row of pause.pokemonRunStats
  // Clockwise from the top, as the main games' summary: [index into the stat arrays, label, incOf key]
  const HEX_AXES = [
    [0, 'HP', 'hp'],
    [1, 'Atk', 'atk'],
    [2, 'Def', 'def'],
    [5, 'Spe', 'spe'],
    [4, 'SpD', 'spd'],
    [3, 'SpA', 'spa'],
  ];

  const FULL_PERCENT = 100;
  const NO_VALUE = '-'; // the Morale panel's value where the run has no saved copy (a run the dev tools start)

  // ---------- state ----------
  const shownSlot = signal(0), // the team slot the detail panel shows
    readCount = signal(0), // bumped on each read, so the panels redraw from the team as it is now
    readOnly = signal(false), // #92 Run Review: the end of run's look back, where nothing accepts an item
    reviewMorale = signal(null), // #236 Run Review: G.Friendship.settleRun's result, for the Morale panel
    // the stats box's Hex toggle: rows first; like the Team menu's, the choice holds until the page reloads
    hexOn = signal(false);
  /** Held items can be moved here: the pause menu, not the Run Review. */
  const movesItems = () => !!inventory && !readOnly.value;
  const life = createLifeBar({ artPixel: 2, artWidth: signal(LIFE_ART_WIDTH) });

  const team = () => (G.Game && G.Game.roster) || [];
  const memberIn = (slot) => team().find((member) => member.teamSlot === slot) || null;
  const filledSlots = () =>
    team()
      .map((member) => member.teamSlot)
      .sort((first, second) => first - second);
  /** English type name from the type id (G.U.TYPE_NAME is the Spanish source text, and this menu is English only). */
  const typeName = (type) =>
    String(type || 'normal')
      .charAt(0)
      .toUpperCase() + String(type || 'normal').slice(1);
  const typesOf = (member) => (member.mon && member.mon.types) || ['normal'];
  const copyOf = (member) => (member.copyUid ? G.Copies.get(G.DB.save, member.copyUid) : null);

  // ---------- the stat hex's numbers ----------
  // HP is drawn at its mainline size (Jess, 2026-11-11): the game doubles every HP (HP_SCALAR, COMBAT-RULES), which would
  // make HP tower over the other five; mainline matches the online calculators and the other stats' scale.
  const mainlineHp = (gameHp) => gameHp / (G.Stats.HP_SCALAR || 1);
  /** The six stats ([HP, Atk, Def, SpA, SpD, Spe]) at `level` from base stats raised by the copy's upgrades, IVs, EVs and
   *  nature (G.Stats), HP mainline. The raised base is part of the starting band (#95, #97). */
  function statsAt(member, level) {
    const base = (member.mon && member.mon.stats) || [0, 0, 0, 0, 0, 0];
    return base
      .map((speciesBase, index) => G.Stats.raisedBase(speciesBase, member.statProf, index))
      .map((baseStat, index) =>
        index === 0
          ? mainlineHp(G.Stats.hpForLevel(baseStat, level, member.statIv(0), member.statEv(0)))
          : G.Stats.statValue(baseStat, level, member.statIv(index), member.statEv(index), member.statNat(index))
      );
  }
  /** { start, now, withRun, bonus }: six numbers each (bonus a fraction, 0.1 = +10%). */
  function hexNumbers(member) {
    const start = statsAt(member, 1),
      now = statsAt(member, member.level),
      maxHp = mainlineHp(Math.round(member.maxHp)); // the real max HP: HP Up cards on top
    const bonus = now.map((value, index) => {
      if (index === 0) return value > 0 ? Math.max(0, maxHp / value - 1) : 0;
      const key = HEX_AXES.find(([statIndex]) => statIndex === index)[2];
      return Math.max(0, member.incOf(key));
    });
    const withRun = now.map((value, index) =>
      index === 0 ? Math.max(value, maxHp) : Math.round(value * (1 + bonus[index]))
    );
    return { start, now, withRun, bonus };
  }
  /** The hex's edge (Jess, 2026-11-11): 300 up to a highest drawn stat of 300, 600 up to 600, else 1000 (past 1000 the
   *  values clamp to the rim). */
  const hexEdge = (highest) => (highest <= 300 ? 300 : highest <= 600 ? 600 : 1000);
  const HEX_MIN_FRACTION = 0.1; // every drawn value is at least 10% of the radius, so a level 1 stat is not a dot

  // ---------- small pieces ----------
  /** Text that squeezes sideways to fit `room` px when it is wider (long species names). origin: the edge it holds. */
  function FitText({ text, room, className, style, origin = '0 50%' }) {
    const ref = hooks.useRef(null);
    hooks.useLayoutEffect(() => {
      const element = ref.current;
      if (!element) return;
      element.style.transform = '';
      const width = element.scrollWidth;
      if (width > room) element.style.transform = `scaleX(${room / width})`;
    });
    return html`<span
      ref=${ref}
      class=${'pm-fit' + (className ? ' ' + className : '')}
      style=${{ ...style, transformOrigin: origin }}
      >${text}</span
    >`;
  }

  // ---------- the stat hex ----------
  /** The three-band stat hex in the stats box's view, at the Team hex's size (G.MenuTeamDetail.HEX). */
  function Hex({ member }) {
    const numbers = hexNumbers(member),
      rim = typeColours(typesOf(member)[0]);
    const edge = hexEdge(Math.max(...numbers.withRun));
    const { width, height } = teamDetail.HEX,
      radius = Math.min(width, height) * teamDetail.HEX.radius,
      centreX = width / 2,
      centreY = height / 2 + 2;
    const corner = (axis, fraction) => {
      const angle = -Math.PI / 2 + (axis * Math.PI) / 3;
      return [centreX + Math.cos(angle) * radius * fraction, centreY + Math.sin(angle) * radius * fraction];
    };
    const shapePoints = (values) =>
      HEX_AXES.map(([statIndex], axis) =>
        corner(axis, Math.max(HEX_MIN_FRACTION, Math.min(1, values[statIndex] / edge))).map((value) => value.toFixed(1))
      );
    const shape = (values) =>
      shapePoints(values)
        .map((point) => point.join(','))
        .join(' ');
    const outline = (values) =>
      'M' +
      shapePoints(values)
        .map((point) => point.join(' '))
        .join(' L') +
      ' Z';
    /** The band between two shapes: only the growth, so the layers never mix their colours. */
    const band = (outer, inner) => outline(outer) + ' ' + outline(inner);
    const ring = (fraction) => HEX_AXES.map((axisEntry, axis) => corner(axis, fraction).join(',')).join(' ');
    const anyBonus = numbers.bonus.some((value) => value > 0);
    const labels = HEX_AXES.map(([statIndex, label], axis) => {
      const [x, y] = corner(axis, HEX_LABEL.reach),
        side = Math.abs(x - centreX) < 4 ? 'middle' : x > centreX ? 'right' : 'left';
      const percent = Math.round(numbers.bonus[statIndex] * 100),
        bonusBelow = side !== 'middle' && percent > 0; // #98: the side corners carry the +X% on a line of its own
      // where the text starts: on the point in the middle, else pulled back toward the centre (G.StatChart)
      const textX = side === 'middle' ? x : side === 'right' ? x - HEX_LABEL.pullBack : x + HEX_LABEL.pullBack,
        top = y - HEX_LABEL.nameAbove + 'px';
      const style = side === 'left' ? { right: width - textX + 'px', top } : { left: textX + 'px', top };
      // the room a value line has before it squeezes: the whole width in the middle, else out to the view's edge
      const room = side === 'middle' ? width : side === 'right' ? width - textX : textX;
      const sideOrigin = side === 'left' ? '100% 50%' : side === 'middle' ? '50% 50%' : '0 50%';
      const baseStat = ((member.mon && member.mon.stats) || [])[statIndex] || 0;
      // The corner shows the final stat (Jess, 2026-11-11): HP as the game has it (after HP_SCALAR, the HP bar's number)
      // though the shape draws it at mainline size; the others with nature, level and run effects. The yellow "+X%"
      // rides on the name line at HP and Spe, and sits under the number on the side corners (#98, Jess 2026-11-11).
      const finalStat = statIndex === 0 ? Math.round(member.maxHp) : Math.round(numbers.withRun[statIndex]);
      // hover: the copy's make-up, placed by the tooltip layer like every tooltip (#102)
      const makeUp = 'Base: ' + baseStat + ', IV: ' + member.statIv(statIndex) + ', EV: ' + member.statEv(statIndex);
      return html`<div
        key=${label}
        class=${'pm-hex-label is-' + side}
        data-stat=${label}
        style=${style}
        ...${tooltipHandlers({ lines: [makeUp] })}
      >
        <div class="pm-hex-name">
          ${label}${percent > 0 && !bonusBelow ? html`<span class="pm-hex-bonus"> +${percent}%</span>` : null}
        </div>
        <${FitText} text=${String(finalStat)} room=${room} className="pm-hex-value" origin=${sideOrigin} />
        ${
          bonusBelow
            ? html`<div class="pm-hex-bonus-line">
                <${FitText} text=${'+' + percent + '%'} room=${room} className="pm-hex-bonus" origin=${sideOrigin} />
              </div>`
            : null
        }
      </div>`;
    });
    // The edge's number sits in a break of the outer line between HP and Atk, turned to run along it (Jess, 2026-11-11).
    const [hpX, hpY] = corner(0, 1),
      [atkX, atkY] = corner(1, 1);
    const edgeText = String(edge),
      gapHalf = (edgeText.length * EDGE_LABEL.charWidth + EDGE_LABEL.pad) / 2 / radius; // as a fraction of the side
    const along = (fraction) => [hpX + (atkX - hpX) * fraction, hpY + (atkY - hpY) * fraction];
    const edgeLine = [along(0.5 + gapHalf), ...[1, 2, 3, 4, 5, 0].map((axis) => corner(axis, 1)), along(0.5 - gapHalf)]
      .map((point) => point.map((value) => value.toFixed(1)).join(' '))
      .join(' L');
    const [labelX, labelY] = along(0.5),
      edgeAngle = (Math.atan2(atkY - hpY, atkX - hpX) * 180) / Math.PI;
    return html`<div
      class="pm-hex"
      data-edge=${edge}
      data-radius=${radius.toFixed(1)}
      style=${{ width: width + 'px', height: height + 'px' }}
    >
      <svg width=${width} height=${height}>
        ${[0.25, 0.5, 0.75].map((fraction) => html`<polygon class="pm-hex-ring" points=${ring(fraction)} />`)}
        <path class="pm-hex-ring is-edge" d=${'M' + edgeLine} />
        ${HEX_AXES.map((axisEntry, axis) => {
          const [x, y] = corner(axis, 1);
          return html`<line class="pm-hex-spoke" x1=${centreX} y1=${centreY} x2=${x} y2=${y} />`;
        })}
        <polygon class="pm-hex-start" points=${shape(numbers.start)} style=${{ fill: rim.base, stroke: rim.light }} />
        <path class="pm-hex-now" d=${band(numbers.now, numbers.start)} />
        ${anyBonus ? html`<path class="pm-hex-run" d=${band(numbers.withRun, numbers.now)} />` : null}
      </svg>
      <div
        class="hud-text pm-hex-edge"
        style=${{
          left: labelX.toFixed(1) + 'px',
          top: labelY.toFixed(1) + 'px',
          transform: `translate(-50%, -50%) rotate(${edgeAngle.toFixed(1)}deg)`,
        }}
      >
        ${edgeText}
      </div>
      ${labels}
    </div>`;
  }

  /** A hover tooltip (Run Stats, Cards Taken), drawn in the page's one tooltip layer (Jess, 2026-11-12: every tooltip
   *  is the topmost layer), placed on its own row like every tooltip (#102). */
  const detailTip = (name, lines) => tooltipHandlers({ name, lines });

  /** A box's scrolling rows under its title, in a box of `box` px, the scroll bar in the box's rim. */
  const rowsArea = (box) => ({
    left: BOX_PAD,
    top: BOX_ROWS_TOP,
    width: box.width - 2 * BOX_PAD - SCROLL_ROOM,
    height: box.height - BOX_ROWS_TOP - BOX_PAD,
  });

  /** The move list in a box of `box` px: every move grouped by bond, each with its summary line; hover shows the full
   *  numbers. */
  function MoveList({ member, rim, box }) {
    const groups = member.slots.length ? member.slots : member.moves.map((move) => [move]);
    const moveTip = (move) => tooltipHandlers(() => G.Sheet.moveTipOf(member, move)); // shared with the old sheet
    const rows = groups.map((group, groupIndex) => {
      const bonded = group.length > 1;
      return html`<div key=${groupIndex} class=${'pm-move-group' + (bonded ? ' is-bonded' : '')}>
        ${bonded ? html`<div class="hud-text pm-bond-caption">Cast together</div>` : null}
        ${group.map(
          (move) =>
            html`<div key=${move.id} class="pm-move" data-move=${move.id} ...${moveTip(move)}>
              <${IconCanvas} icon=${'move:' + move.id} size=${32} className="pm-move-icon" />
              <div class="pm-move-text">
                <div class="pm-move-head">
                  <span class="hud-text pm-move-name">${move.name}</span>
                  <span
                    class="hud-text pm-type-pill"
                    style=${{ background: G.U.TYPE_COLOR[move.type], borderColor: G.U.TYPE_COLOR_DARK[move.type] }}
                    >${typeName(move.type)}</span
                  >
                </div>
                <div class="hud-text pm-move-summary">${G.Sheet.summaryOf(member, move)}</div>
              </div>
            </div>`
        )}
      </div>`;
    });
    return html`<div class="hud-text pm-box-title">Moves</div>
      <${ScrollBox}
        box=${rowsArea(box)}
        trackRight=${BOX_PAD}
        colours=${{ track: rim.dark, thumb: rim.base, thumbRim: rim.light }}
        resetOn=${[member, readCount.value]}
        onScroll=${hideTooltip}
      >
        ${rows.length ? rows : html`<div class="hud-text pm-empty-note">No moves yet.</div>`}
      </${ScrollBox}>`;
  }

  /** The Cards Taken box (#83) in a box of `box` px: the cards that touch the shown Pokemon, name and pick count in the
   *  DPS panel's order. A long name wraps to a second line rather than squeezing. Stat Climb Speed, Stat Change
   *  Duration and Bench Regeneration show their real number on hover, since no move's tooltip shows it. */
  function CardsTakenBox({ member, rim, box }) {
    const moveIds = (member.moves || []).map((move) => move.id);
    const rows = G.TeamCards.takenBy(member.teamCards, moveIds, team().length);
    const list = rows.map(
      (row) =>
        html`<div
          key=${row.id}
          class=${'pm-card-row' + (row.tip ? ' has-tip' : '')}
          data-card=${row.id}
          style=${{ minHeight: RUN_STATS_ROW + 'px' }}
          ...${row.tip ? detailTip(row.label, [row.tip]) : {}}
        >
          <span class="hud-text pm-card-label">${row.label}</span>
          <span class="hud-text pm-stats-value pm-card-picks">x${row.picks}</span>
        </div>`
    );
    return html`<div class="hud-text pm-box-title">Cards Taken</div>
      <${ScrollBox}
        box=${rowsArea(box)}
        trackRight=${BOX_PAD}
        colours=${{ track: rim.dark, thumb: rim.base, thumbRim: rim.light }}
        resetOn=${[member, readCount.value]}
        onScroll=${hideTooltip}
      >
        ${list.length ? list : html`<div class="hud-text pm-empty-note">No cards yet.</div>`}
      </${ScrollBox}>`;
  }

  // ---------- the detail panel ----------
  /** The HP bar under the name and its numbers under the bar, right-aligned (PausePanel's hpBar). */
  function HpBar({ member }) {
    const hp = Math.ceil(Math.max(0, member.hp)),
      maxHp = Math.round(member.maxHp);
    return html`<div class="pm-detail-life"><${life.View} /></div>
      <div class="pm-detail-hp-line">
        ${member.dead ? html`<span class="hud-text pm-detail-fainted">Fainted</span>` : null}
        <span class="hud-text pm-detail-hp" data-hp=${hp} data-max-hp=${maxHp}>${hp} / ${maxHp}</span>
      </div>`;
  }

  // the stats box's toggle takes the mouse only: the pause menu has no keyboard cursor inside the detail panel
  const STATS_CURSOR = { at: null, hover: () => {}, area: 'pause-detail' };

  function PokemonDetail() {
    readCount.value; // redraw on each read
    const member = memberIn(shownSlot.value);
    if (!member) return null;
    const rim = typeColours(typesOf(member)[0]);
    const box = (place, className, children) =>
      html`<${Box}
        left=${place.left}
        top=${place.top}
        width=${place.width}
        height=${place.height}
        rim=${rim}
        className=${className}
        >${children}<//
      >`;
    const hex = { on: hexOn.value, toggle: () => (hexOn.value = !hexOn.value), id: 'pause-hex' };
    return html`<div class="pm-detail" data-slot=${member.teamSlot} data-dex=${member.dex}>
      <${teamDetail.PausePanel}
        species=${member.mon}
        copy=${copyOf(member)}
        runLevel=${member.level}
        hpBar=${html`<${HpBar} member=${member} />`}
        onStep=${step}
      >
        <${teamDetail.Stats}
          species=${member.mon}
          copy=${copyOf(member)}
          hex=${hex}
          cursor=${STATS_CURSOR}
          hexView=${html`<div class="tm-hex"><${Hex} member=${member} /></div>`}
        />
        ${box(BOXES.cards, 'pm-box-cards', html`<${CardsTakenBox} member=${member} rim=${rim} box=${BOXES.cards} />`)}
        ${box(BOXES.moves, 'pm-box-moves', html`<${MoveList} member=${member} rim=${rim} box=${BOXES.moves} />`)}
      </${teamDetail.PausePanel}>
    </div>`;
  }

  // ---------- the roster column ----------
  /** One team slot's face: the shown Pokemon `selected`, the one on the field the field ball; ringed: the keys'
   *  cursor is on it. */
  function RosterFace({ slot, ringed }) {
    const member = memberIn(slot);
    if (!member)
      return html`<div class="pm-roster-unit">
        <${RoundPortrait}
          className="pm-roster-face is-empty"
          size=${ROSTER.size}
          stroke=${ROSTER.stroke}
          attrs=${{ 'data-slot': slot }}
        />
      </div>`;
    const [firstType, secondType] = typesOf(member),
      shown = slot === shownSlot.value,
      onField = member === G.Game.player && !member.dead;
    const attrs = {
      'data-slot': slot,
      onClick: () => select(slot),
      ...(movesItems() ? { 'data-drop': 'team:' + slot } : {}),
    };
    return html`<div class="pm-roster-unit">
      <${RoundPortrait}
        className=${'pm-roster-face' + (onField ? ' is-field' : '')}
        size=${ROSTER.size}
        stroke=${ROSTER.stroke}
        rim=${typeColours(firstType).base}
        rimRight=${secondType ? typeColours(secondType).base : undefined}
        src=${portraitSource(member.dex, member.shiny)}
        dex=${member.dex}
        onError=${portraitFallback}
        fainted=${!!member.dead}
        exhausted=${G.Friendship.isExhausted(G.DB.save, member.copyUid)}
        state=${shown ? 'selected' : undefined}
        stateOutside=${true}
        attrs=${attrs}
      />
      ${onField ? html`<${FieldBall} ball=${caughtBall(member.copyUid)} faceSize=${ROSTER.size} />` : null}
      ${ringed ? html`<${CursorRing} />` : null}
    </div>`;
  }

  /** The team's unspent bonds, while they can be spent (not in the Run Review). */
  const bondsToSpend = () => (readOnly.value || !G.Game || !G.Game.player ? 0 : G.Game.player.bonds);
  /** The bond well (#222): under the last face, off the column's flow so the faces never move; a press opens the bond
   *  screen. ringed: the keys' cursor is on it. */
  function BondWell({ ringed, onPress, onHover }) {
    readCount.value;
    const bonds = bondsToSpend();
    if (!bonds) return null;
    const iconSide = BOND_WELL.icon + 'px',
      iconInset = (BOND_WELL.size - BOND_WELL.icon) / 2 + 'px';
    return html`<div
      class="pm-bond-well"
      style=${{ width: BOND_WELL.size + 'px', height: BOND_WELL.size + 'px' }}
      onMouseEnter=${onHover}
      onClick=${(event) => onPress(event.currentTarget)}
    >
      <${Well} size=${BOND_WELL.size} ring=${BOND_PINK} cursor=${ringed ? html`<${CursorRing} />` : null}>
        <img
          src=${G.Icons.BOND_URL}
          alt=""
          style=${{ left: iconInset, top: iconInset, width: iconSide, height: iconSide }}
        />
      </${Well}>
      ${bonds > 1 ? html`<span class="hud-text pm-bond-count">×${bonds}</span>` : null}
    </div>`;
  }

  /** ringedFace: the keys' cursor is on the shown Pokemon's face; bondWell: BondWell's props. */
  function RosterColumn({ ringedFace, bondWell }) {
    readCount.value;
    const faces = [];
    for (let slot = 0; slot < ROSTER.slots; slot++)
      faces.push(html`<${RosterFace} key=${slot} slot=${slot} ringed=${ringedFace && slot === shownSlot.value} />`);
    return html`<div class="pm-roster" data-shown=${shownSlot.value}>${faces}<${BondWell} ...${bondWell} /></div>`;
  }

  // ---------- pause.pokemonRunStats ----------
  /** The shown Pokemon's run (#91-3), read when the panel redraws (open, a Pokemon picked, an item moved), never per
   *  frame: its name, a divider, the twelve rows; Statuses lists kinds on hover. */
  function PokemonRunStats() {
    readCount.value;
    const member = memberIn(shownSlot.value);
    if (!member) return null;
    const game = G.Game,
      history = member.team && member.team.dpsHistory;
    const rows = runStatsRows(runStatsNumbers(game.runStats, history, member.teamSlot, game.st.time));
    return html`<div class="panel-clean pm-run-stats" data-slot=${member.teamSlot}>
      <div class="pm-run-stats-name"><${G.MenuTeamSlots.NameText} copy=${copyOf(member)} species=${member.mon} /></div>
      <div class="pm-run-stats-divider"></div>
      ${rows.map(
        (row) =>
          html`<div
            key=${row.label}
            class="pm-stats-row"
            style=${{ height: RUN_STATS_ROW + 'px', lineHeight: RUN_STATS_ROW + 'px' }}
            ...${row.tip ? detailTip(row.label, [row.tip]) : {}}
          >
            <span class="hud-text pm-stats-label">${row.label}</span>
            <span class="hud-text pm-stats-value">${row.value}</span>
          </div>`
      )}
    </div>`;
  }

  // ---------- pause.pokemonMorale (#236, includes #181): Run Review only ----------
  /** The fatigue gradient's colour at a whole percent (decision 2026-12-07-236-end-screen-mockup-picks): green at 0%,
   *  the Fighting orange half way to the exhausted line, red at the line, red.dark at 100%; mixed between the two stops
   *  around it. */
  function fatigueColour(percent) {
    const tripPercent = G.Friendship.TUNE.exhaustedFrom * FULL_PERCENT,
      stops = [
        { percent: 0, colour: '--color-green-base' },
        { percent: tripPercent / 2, colour: '--color-type-fighting-base' },
        { percent: tripPercent, colour: '--color-red-base' },
        { percent: FULL_PERCENT, colour: '--color-red-dark' },
      ],
      clamped = Math.max(0, Math.min(FULL_PERCENT, percent)),
      upperIndex = Math.max(
        1,
        stops.findIndex((stop) => stop.percent >= clamped)
      ),
      lower = stops[upperIndex - 1],
      upper = stops[upperIndex],
      share = Math.round((FULL_PERCENT * (clamped - lower.percent)) / (upper.percent - lower.percent));
    return `color-mix(in srgb, var(${upper.colour}) ${share}%, var(${lower.colour}))`;
  }
  /** The After friendship: green when it rose, red when it fell, white (no colour of its own) when it stayed. */
  const friendshipColour = (before, after) =>
    after > before ? 'var(--color-green-base)' : after < before ? 'var(--color-red-base)' : undefined;
  function MoraleRow({ name, label, before, after, afterColour }) {
    return html`<div class="pm-morale-row" data-morale=${name}>
      <span class="pm-morale-label">${label}</span>
      <span class="pm-morale-value pm-morale-before">${before}</span>
      <span class="pm-morale-value pm-morale-after" style=${{ color: afterColour }}>${after}</span>
    </div>`;
  }
  /** The shown Pokemon's friendship and fatigue before and after the run, from G.Friendship.settleRun's result (the
   *  review data); a dash for each value where the run has no entry for its copy. */
  function PokemonMorale() {
    const member = memberIn(shownSlot.value);
    if (!member) return null;
    const entry = (reviewMorale.value || []).find((settled) => settled.uid === member.copyUid) || null,
      percent = (fatigue) => G.MenuTeamDetail.wholePercent(fatigue) + '%',
      rows = entry
        ? {
            friendship: [entry.friendshipBefore, entry.friendshipAfter],
            friendshipColour: friendshipColour(entry.friendshipBefore, entry.friendshipAfter),
            fatigue: [percent(entry.fatigueBefore), percent(entry.fatigueAfter)],
            fatigueColour: fatigueColour(G.MenuTeamDetail.wholePercent(entry.fatigueAfter)),
          }
        : { friendship: [NO_VALUE, NO_VALUE], fatigue: [NO_VALUE, NO_VALUE] };
    return html`<div class="panel-clean pm-morale" data-slot=${member.teamSlot}>
      <div class="pm-morale-title">Morale</div>
      <div class="pm-run-stats-divider"></div>
      <div class="pm-morale-row pm-morale-head">
        <span class="pm-morale-label"></span>
        <span class="pm-morale-value">Before</span>
        <span class="pm-morale-value">After</span>
      </div>
      <${MoraleRow}
        name="friendship"
        label="Friendship"
        before=${rows.friendship[0]}
        after=${rows.friendship[1]}
        afterColour=${rows.friendshipColour}
      />
      <${MoraleRow}
        name="fatigue"
        label="Fatigue"
        before=${rows.fatigue[0]}
        after=${rows.fatigue[1]}
        afterColour=${rows.fatigueColour}
      />
    </div>`;
  }

  // ---------- reading and picking ----------
  function refreshLife() {
    const member = memberIn(shownSlot.value);
    if (member) life.update(member.hp, member.maxHp, member.dead, member);
  }
  /** The menu opened: show the Pokemon on the field. */
  function read() {
    const active = G.Game && G.Game.player;
    const slots = filledSlots();
    shownSlot.value = active && active.teamSlot != null ? active.teamSlot : slots.length ? slots[0] : 0;
    hideTooltip();
    life.reset();
    refreshLife();
    readCount.value = readCount.value + 1;
  }
  function select(slot) {
    if (!memberIn(slot) || slot === shownSlot.value) return;
    shownSlot.value = slot;
    hideTooltip();
    refreshLife();
    G.Audio.sfx('select');
  }
  /** Previous (-1) or next (+1) Pokemon, wrapping, skipping empty slots. */
  function step(direction) {
    const slots = filledSlots();
    if (slots.length < 2) return;
    const here = Math.max(0, slots.indexOf(shownSlot.value));
    select(slots[(here + direction + slots.length) % slots.length]);
  }

  /** Redraw from the team as it is now (a held item moved, js/ui/pause-inventory.js). */
  function refresh() {
    hideTooltip(); // a pointer move over the same row shows it again with the new numbers
    readCount.value = readCount.value + 1;
  }

  /** #92 Run Review: true while the panels are a read-only look back (no face takes an item). */
  function setReadOnly(flag) {
    readOnly.value = !!flag;
  }
  /** #236 Run Review: G.Friendship.settleRun's result for the Morale panel ([{ uid, friendshipBefore, friendshipAfter,
   *  fatigueBefore, fatigueAfter }]), or null once the review ends. */
  function setReviewMorale(list) {
    reviewMorale.value = list || null;
  }

  const shown = () => shownSlot.value;
  const runStats = { runStatsNumbers, runStatsRows };
  const panels = {
    ready: true,
    RosterColumn,
    filledSlots,
    bondsToSpend,
    PokemonDetail,
    PokemonRunStats,
    PokemonMorale,
    read,
    refresh,
    step,
    select,
    setReadOnly,
    setReviewMorale,
    shownSlot: shown,
  };
  return Object.assign(panels, runStats);
})();
