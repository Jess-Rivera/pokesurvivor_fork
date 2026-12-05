/* ============ hud-bags-panel.js: the team items and berry pockets (#63, #218, on the HTML HUD) ============
 * A panel of js/ui/hud-overlay.js (the core and its kit). Layout: decisions
 * 2026-11-20-155-team-items-and-berries-stacked-pixel-pockets-lower-right and 2026-12-05-218-run-hud-slice-start; the
 * board's Full Screen Mockups, In Run - Active, "Trial: roster top left, DPS selectable". Look and numbers:
 * docs/HUD-STYLE.md "Roster, berry bag and run items".
 *
 * Two bags, both the kit's Pocket: the team items pocket in the bottom right corner (one well per unlocked slot,
 * G.Items.runSlots) and the berry pocket stacked above it (one well per bought slot, G.Grounds.berrySlots), both
 * right-aligned. Each holds
 * its wells in one row, icons only: no names and no live trackers (the pause menu rework shows them). Reads the team's
 * items once per frame, never writes them.
 *
 * Positions are fixed CSS pixels from the screen's bottom right.
 */
G.HudBagsPanel = (() => {
  const overlay = G.HudOverlay;
  if (!overlay.ready) return { ready: false };
  const { html, signal, Pocket, pocketSize } = overlay.kit;

  // ---------- places (the board's TEAM_ITEMS: today's run item column, the berry pocket 12 px above) ----------
  const POCKETS = Object.freeze({ right: 24, bottom: 42, gap: 12 });
  const ITEMS_RIM = G.Tokens.ramp('color.rim.pocketItems'),
    BERRIES_RIM = G.Tokens.ramp('color.rim.pocketBerries');

  // ---------- state the page shows (signals) ----------
  const visible = signal(false),
    items = signal([]), // per unlocked team item slot, slot 1 first: { key, icon } (icon null when empty)
    berries = signal([]); // per bought berry slot, the same

  // ---------- components ----------
  function BagsPanel() {
    if (!visible.value) return null;
    const itemsHeight = items.value.length ? pocketSize(items.value.length).height : 0,
      berriesBottom = POCKETS.bottom + itemsHeight + POCKETS.gap;
    return html`<div class="hud-bags">
      ${
        items.value.length
          ? html`<${Pocket}
              slots=${items.value}
              rim=${ITEMS_RIM}
              className="is-items"
              style=${{ right: POCKETS.right + 'px', bottom: POCKETS.bottom + 'px' }}
            />`
          : null
      }
      ${
        berries.value.length
          ? html`<${Pocket}
              slots=${berries.value}
              rim=${BERRIES_RIM}
              className="is-berries"
              style=${{ right: POCKETS.right + 'px', bottom: berriesBottom + 'px' }}
            />`
          : null
      }
    </div>`;
  }

  // ---------- the per-frame read ----------
  let lastItemsKey = '',
    lastBerriesKey = '';
  const iconsKey = (slots) => slots.map((slot) => slot.icon || '-').join('|');

  function readItems(player) {
    const slotCount = G.Items.runSlots(G.DB.save),
      held = player.runItems || [],
      next = [];
    for (let index = 0; index < slotCount; index++) {
      const def = held[index] && G.Items.BY[held[index]];
      next.push({ key: 'run' + index, icon: def ? def.icon || held[index] : null });
    }
    const key = iconsKey(next);
    if (key !== lastItemsKey) {
      lastItemsKey = key;
      items.value = next;
    }
  }

  function readBerries(player) {
    const slotCount = G.Grounds.berrySlots(G.DB.save),
      held = player.berries || [],
      next = [];
    for (let index = 0; index < slotCount; index++) {
      const def = held[index] && G.Grounds.BY[held[index]];
      next.push({ key: 'berry' + index, icon: def ? 'ps:' + def.icon : null });
    }
    const key = iconsKey(next);
    if (key !== lastBerriesKey) {
      lastBerriesKey = key;
      berries.value = next;
    }
  }

  function sync(showing) {
    const player = showing && G.Game.player;
    visible.value = !!player;
    if (!player) return;
    readItems(player);
    readBerries(player);
  }

  overlay.addPanel({ id: 'bags', View: BagsPanel, sync });
  return { ready: true, POCKETS };
})();
