/* ============ hud-roster-panel.js: the team roster, compact circles top left (#63, #218, on the HTML HUD) ============
 * A panel of js/ui/hud-overlay.js (the core and its kit). Layout: decisions 2026-12-04-126-run-hud-corners-layout and
 * 2026-12-05-218-run-hud-slice-start; the board's Full Screen Mockups, In Run - Active, "Current". Look and
 * numbers: docs/HUD-STYLE.md "Roster, berry bag and run items".
 *
 * One unit per filled team slot, stacked top to bottom in slot order with no gap for an empty slot (each keeps its
 * key): portrait.round in a 48 px circle, its stroke the first type's base (a two-type Pokemon's split, the second
 * type on the right half), the key at its top left, a short HP bar under it, a benched Pokemon's status chip
 * (chip.status, 40 x 17) over the circle's foot, the swap cooldown as a clock wipe (the face comes back clockwise
 * from 12 o'clock) and the field ball on the one out now (the open ball it was caught in, at the circle's top right;
 * Jess 2026-12-06, the pause roster's marker at half its size). No name and no held item: the pause menu shows
 * both. A team of one shows no roster, since the bottom panel already shows it. The bags are js/ui/hud-bags-panel.js.
 * Reads the team once per frame, never writes it.
 *
 * Positions are fixed CSS pixels from the screen's top left. layout() tells the DPS panel where the column is.
 */
G.HudRosterPanel = (() => {
  const overlay = G.HudOverlay,
    chips = G.Lib && G.Lib.Chip; // chip.status on a benched circle's foot
  if (!overlay.ready || !chips || !chips.ready) return { ready: false };
  const { html, signal, typeColours, hpBand } = overlay.kit;
  const { createChipReader, RoundPortrait, portraitSource, portraitFallback, FieldBall, caughtBall } = overlay.kit;
  const { StatusChip } = chips;

  // ---------- sizes and places (the board's COMPACT: run.hud.gymLeader's 48 px circle and its 4 px stroke) ----------
  const CIRCLE = Object.freeze({ size: 48, stroke: 4, left: 16, top: 24, barGap: 4, stackGap: 10 }),
    // the HP bar: the HP band's fill over a 2 px shade, in a 1 px outline, the circle's width
    BAR = Object.freeze({ height: 6, shade: 2, outline: 1 }),
    KEY_PLACE = Object.freeze({ left: -4, top: -6 }), // the key over the circle's top left
    CHIP_DROP = 4, // the status chip's bottom this far below the circle's foot
    SHADE_STEPS = 50; // the swap shade moves in whole 2% steps
  const UNIT_HEIGHT = CIRCLE.size + CIRCLE.barGap + BAR.height,
    PITCH = UNIT_HEIGHT + CIRCLE.stackGap; // 68 px from one key's top to the next
  const HP_COLOURS = {};
  for (const band of ['high', 'middle', 'low'])
    HP_COLOURS[band] = {
      fill: G.Tokens.color('color.hp.' + band + '.fill'),
      shade: G.Tokens.color('color.hp.' + band + '.shade'),
    };
  const BAR_OUTLINE = G.Tokens.color('color.hud.outline'),
    BAR_TRACK = G.Tokens.color('color.grey.panel');

  // ---------- state the page shows (signals) ----------
  const rows = signal([]), // per filled slot, top to bottom: see readRow
    showRoster = signal(false),
    visible = signal(false);

  // ---------- components ----------
  /** The short HP bar under a circle: whole pixels of the circle's width, one while alive. */
  function MiniHpBar({ fraction, band }) {
    const colours = HP_COLOURS[band],
      fill = fraction > 0 ? Math.max(1, Math.round(fraction * CIRCLE.size)) : 0,
      fillTop = BAR.height - BAR.shade;
    return html`<div
      class="hud-roster-bar"
      style=${{
        top: CIRCLE.size + CIRCLE.barGap + 'px',
        width: CIRCLE.size + 'px',
        height: BAR.height + 'px',
        background: BAR_TRACK,
        boxShadow: `0 0 0 ${BAR.outline}px ${BAR_OUTLINE}`,
      }}
    >
      <div
        style=${{
          width: fill + 'px',
          height: '100%',
          background: `linear-gradient(${colours.fill} 0 ${fillTop}px, ${colours.shade} ${fillTop}px)`,
        }}
      ></div>
    </div>`;
  }

  /** One team slot: the circle with its shade and ring, the HP bar, the chip and the key. */
  function RosterCircle({ row, index }) {
    const shadeFrom = Math.round((1 - row.cooldown) * 360);
    return html`<div
      class=${'hud-roster-circle' + (row.fainted ? ' is-fainted' : '')}
      style=${{
        left: CIRCLE.left + 'px',
        top: CIRCLE.top + index * PITCH + 'px',
        width: CIRCLE.size + 'px',
        height: UNIT_HEIGHT + 'px',
      }}
    >
      <div class="hud-roster-face-host" style=${{ width: CIRCLE.size + 'px', height: CIRCLE.size + 'px' }}>
        <${RoundPortrait}
          className="hud-roster-face"
          size=${CIRCLE.size}
          stroke=${CIRCLE.stroke}
          rim=${row.rim}
          rimRight=${row.rimRight}
          fainted=${row.fainted}
          exhausted=${row.exhausted}
          src=${portraitSource(row.dex, row.shiny)}
          dex=${row.dex}
          onError=${portraitFallback}
        />
        ${
          row.cooldown > 0
            ? html`<div
                class="hud-roster-shade"
                data-shade=${row.cooldown}
                style=${{ '--shade-from': shadeFrom + 'deg' }}
              ></div>`
            : null
        }
        ${row.fieldBall ? html`<${FieldBall} ball=${row.fieldBall} faceSize=${CIRCLE.size} />` : null}
      </div>
      <${MiniHpBar} fraction=${row.hpFraction} band=${row.band} />
      ${
        row.chips.length
          ? html`<div class="hud-roster-chip" style=${{ top: CIRCLE.size + CHIP_DROP + 'px' }}>
              <${StatusChip} key=${row.chips[0].key} chip=${row.chips[0]} />
            </div>`
          : null
      }
      <span class="hud-text hud-roster-key" style=${{ left: KEY_PLACE.left + 'px', top: KEY_PLACE.top + 'px' }}
        >${row.keyLabel}</span
      >
    </div>`;
  }

  function RosterPanel() {
    if (!visible.value || !showRoster.value) return null;
    return html`<div class="hud-roster">
      ${rows.value.map((row, index) => html`<${RosterCircle} key=${row.key} row=${row} index=${index} />`)}
    </div>`;
  }

  // ---------- the per-frame read ----------
  const chipReaders = new Map(); // one per team slot, so each benched Pokemon's timer bars run from their own start
  let lastRowsKey = '';

  function readRow(member, isActive, swapShade) {
    const slot = member.teamSlot,
      fainted = !!member.dead;
    if (!chipReaders.has(slot)) chipReaders.set(slot, createChipReader());
    const chipRead = chipReaders.get(slot)(member); // read every frame, so the peaks stay current while active
    const fraction = member.maxHp > 0 ? Math.min(1, Math.max(0, member.hp / member.maxHp)) : 0;
    const types = (member.mon && member.mon.types) || [],
      type = types[0] || 'normal',
      secondType = !fainted && types[1]; // a two-type rim (#128 catch.window); fainted stays grey
    return {
      key: 'slot' + slot,
      keyLabel: G.Input.keyLabel('swap_' + (slot + 1)) || String(slot + 1),
      dex: member.dex,
      shiny: !!member.shiny,
      rim: fainted ? null : typeColours(type).base, // fainted: the outline's dark stroke, as the board draws it
      rimRight: secondType ? typeColours(secondType).base : null,
      rimKey: fainted ? 'fainted' : type + (secondType ? '/' + secondType : ''),
      active: isActive && !fainted,
      fieldBall: isActive && !fainted ? caughtBall(member.copyUid) : null, // read for the one out now only
      fainted,
      exhausted: G.Friendship.isExhausted(G.DB.save, member.copyUid), // fatigue is fixed for the run (#139 8c part 3)
      hpFraction: member.hp > 0 && !fainted ? Math.round(fraction * CIRCLE.size) / CIRCLE.size : 0,
      band: hpBand(fraction),
      cooldown: !isActive && !fainted ? swapShade : 0,
      chips: isActive || fainted ? [] : chipRead.chips, // the active Pokemon's chips are on the bottom panel
      chipsKey: isActive || fainted ? '' : chipRead.key,
    };
  }

  function readRoster() {
    const roster = G.Game.roster || [],
      active = G.Game.player,
      swapShade =
        G.Game.swapMax > 0
          ? Math.round(G.U.clamp(G.Game.swapCooldown / G.Game.swapMax, 0, 1) * SHADE_STEPS) / SHADE_STEPS
          : 0;
    const next = roster
      .slice()
      .sort((first, second) => first.teamSlot - second.teamSlot)
      .map((member) => readRow(member, member === active, swapShade));
    const key = next
      .map((row) =>
        [
          row.key,
          row.keyLabel,
          row.dex,
          +row.shiny,
          row.rimKey,
          +row.exhausted,
          +row.active,
          row.fieldBall,
          row.hpFraction,
          row.band,
          row.cooldown,
          row.chipsKey,
        ].join(':')
      )
      .join('|');
    if (key !== lastRowsKey) {
      lastRowsKey = key;
      rows.value = next;
    }
    showRoster.value = roster.length >= 2;
  }

  function sync(showing) {
    const player = showing && G.Game.player;
    visible.value = !!player;
    if (!player) return;
    readRoster();
  }

  /** Where the column is, px from the screen's top left: shown (false for a team of one or off the run screen), its
   *  left, top and right edges, and its bottom (the last unit's HP bar). The DPS panel places itself by it. */
  function layout() {
    const count = rows.value.length;
    return {
      shown: visible.value && showRoster.value,
      left: CIRCLE.left,
      top: CIRCLE.top,
      right: CIRCLE.left + CIRCLE.size,
      bottom: CIRCLE.top + count * PITCH - CIRCLE.stackGap,
    };
  }

  /** Where the canvas buff chips start (js/ui/hud.js, only without the player panel): the bottom left holds no HUD
   *  piece now (#218), so the column's own left edge. */
  const buffsLeft = () => CIRCLE.left;

  overlay.addPanel({ id: 'roster', View: RosterPanel, sync });
  return { ready: true, CIRCLE, PITCH, layout, buffsLeft };
})();
