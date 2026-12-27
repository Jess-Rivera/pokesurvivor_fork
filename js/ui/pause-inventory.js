/* ============ pause-inventory.js: the pause menu's items and held item moves (#82, slice 3 #90; #233) ============
 * Spec: docs/specs/ui/pause-menu.md section 3 (the bags) and section 4 (moving held items). Layout: the board page mockups/pause
 * (decision 2026-12-06-233-pause-menu-mockup-rulings). js/ui/pause-menu.js mounts four panels into its middle column
 * and the carried item's ghost over the stage; js/ui/pause-pokemon.js marks its roster faces as places an item can go.
 *
 * The four panels, top to bottom: the held item square of the shown Pokemon (square.detail), the berry pocket, the
 * team items pocket and the Trash pocket (the kit's Pocket, as the run screen's bags). Each pocket shows only its
 * bought wells (G.Grounds.berrySlots, G.Items.runSlots; the run screen does the same); the Trash pocket shows 4 wells,
 * always open, in the Status moves' greys. Every filled well has a hover tooltip: the name as the title and the
 * description as the body; a team item with a live tracker (G.Items.runHud: Snowball Badge, Brass Knuckles, Sharp
 * Scissors, Pikachu's Tear) adds the tracker line after the body in color.teal.base (#227). Berries and team items
 * move only between their own pocket and the Trash pocket (to set them aside and destroy them on resume, Jess
 * 2026-11-12); places "berry:<index>", "run:<index>".
 *
 * Moving held items (Jess, 2026-11-11): click, or drag and drop, between the held item square, the Trash pocket and the
 * roster faces. A click picks the item up and a second click puts it down; a drag puts it down where the pointer lets
 * go. Anywhere that is not a fitting place, Esc, or the item's own slot returns it; nothing highlights where it can go.
 * Onto a Pokemon holding an item, the two swap. Places carry data-drop: "held:<slot>", "team:<slot>", "pocket:<index>".
 * The moves themselves are the Team's (swapWithPocket, swapPocketSlots) and the Player's (swapHeldItem), so every
 * item's on / off effects stay exact.
 */
G.PauseInventory = (() => {
  const overlay = G.HudOverlay;
  if (!overlay || !overlay.ready) return { ready: false };
  const { html, signal, ItemGrid, IconCanvas, Pocket, hideTooltip } = overlay.kit;

  const HELD_ART_SIZE = 24, // square.detail: 48 px (the board's SQUARE_SIZES.detail)
    TRASH_WELLS = 4, // the Trash pocket is always open
    DRAG_START_DISTANCE = 6; // px the pointer moves before a press becomes a drag
  const RIMS = {
    berries: G.Tokens.ramp('color.rim.pocketBerries'),
    teamItems: G.Tokens.ramp('color.rim.pocketItems'),
    trash: G.Tokens.ramp('color.attack.status'), // the board's color.attackStatus
  };

  // ---------- state ----------
  const version = signal(0), // bumped on each read and after each move, so the inventory redraws from the team
    carried = signal(null), // { from, icon, mode: 'click' | 'drag' } while an item is picked up
    ghostAt = signal({ x: 0, y: 0 }); // the pointer, for the carried item's ghost
  let pressed = null, // { from, icon, x, y } between a press on an item and its drag or click
    swallowNextClick = false; // a put-down or cancel by pointer must not also press what is under it

  const team = () => (G.Game && G.Game.player && G.Game.player.team) || null;
  const memberIn = (slot) => ((G.Game && G.Game.roster) || []).find((member) => member.teamSlot === slot) || null;
  const save = () => (G.DB && G.DB.save) || null;
  const heldTip = (id) => {
    const item = G.Items.BY[id];
    return item ? { name: item.name, lines: [item.desc] } : null;
  };
  /** A team item's tooltip: its name, its description, then its live tracker line in teal when it has one (#227). */
  const teamItemTip = (id) => {
    const hud = G.Items.runHud(id, G.Game.player);
    if (!hud) return null;
    const tracker = hud.live ? html`<span class="pm-tracker">${hud.live}</span>` : null;
    return { name: hud.name, lines: [hud.desc, tracker] };
  };
  const heldIcon = (id) => {
    const item = G.Items.BY[id];
    return item ? item.icon || id : null;
  };
  const berryTip = (id) => {
    const berry = G.Grounds.BY[id];
    return berry ? { name: berry.name, lines: [berry.desc] } : null;
  };
  const berryIcon = (id) => {
    const berry = G.Grounds.BY[id];
    return berry ? 'ps:' + berry.icon : null;
  };
  // Held items and run items are both G.Items entries; berries are ground items.
  const iconOf = (kind, id) => (kind === 'berry' ? berryIcon(id) : heldIcon(id));
  const tipOf = (kind, id) => (kind === 'berry' ? berryTip(id) : heldTip(id));
  /** How many store slots of a kind are bought (the berry bag or the run items). */
  const boughtSlots = (kind) =>
    !save() ? 0 : kind === 'berry' ? G.Grounds.berrySlots(save()) : kind === 'run' ? G.Items.runSlots(save()) : 0;

  /** What sits at a place key: { icon } for an item that can be picked up, or null. Roster faces only take items (a
   *  press on one picks which Pokemon the detail panel shows). */
  function itemAt(place) {
    const [kind, number] = place.split(':'),
      index = +number;
    if (kind === 'team') return null;
    if (kind === 'pocket') {
      const entry = team() && team().pocket[index];
      return entry ? { icon: iconOf(entry.kind, entry.id) } : null;
    }
    if (kind === 'berry' || kind === 'run') {
      const id = team() && team().storeOf(kind)[index];
      return id ? { icon: iconOf(kind, id) } : null;
    }
    const member = memberIn(index);
    return member && member.item ? { icon: heldIcon(member.item) } : null;
  }

  // ---------- the moves ----------
  /** Put the item from place `from` down on place `to`. True when it moved (false returns it, nothing changes). */
  function move(from, to) {
    if (!from || !to || from === to) return false;
    const [fromKind, fromNumber] = from.split(':'),
      [toKind, toNumber] = to.split(':');
    const owner = team();
    if (!owner) return false;
    const isStore = (kind) => kind === 'berry' || kind === 'run';
    // berries and run items: only between their own store and the pocket (Team checks kinds, copies and groups)
    if (isStore(fromKind)) return toKind === 'pocket' && owner.storeToPocket(fromKind, +fromNumber, +toNumber);
    if (isStore(toKind))
      return fromKind === 'pocket' && owner.pocketToStore(toKind, +fromNumber, +toNumber, boughtSlots(toKind));
    if (fromKind === 'pocket') {
      if (toKind === 'pocket') return owner.swapPocketSlots(+fromNumber, +toNumber);
      const receiver = memberIn(+toNumber);
      return !!receiver && owner.swapWithPocket(receiver, +fromNumber);
    }
    const giver = memberIn(+fromNumber);
    if (!giver || !giver.item) return false;
    if (toKind === 'pocket') return owner.swapWithPocket(giver, +toNumber);
    const receiver = memberIn(+toNumber);
    return !!receiver && receiver !== giver && !!giver.swapHeldItem(receiver);
  }

  function changed() {
    version.value = version.value + 1;
    if (G.PausePokemon && G.PausePokemon.refresh) G.PausePokemon.refresh();
  }
  /** Put the carried item down on `place` (or return it when that is not a fitting place). */
  function putDown(place) {
    const holding = carried.value;
    carried.value = null;
    if (!holding) return;
    if (place && move(holding.from, place)) {
      G.Audio.sfx('confirm');
      changed();
    } else G.Audio.sfx('back');
  }
  /** Esc while an item is picked up: it goes back. True when there was one (the menu then stays open). */
  function cancelCarry() {
    pressed = null;
    if (!carried.value) return false;
    carried.value = null;
    G.Audio.sfx('back');
    return true;
  }
  const placeUnder = (x, y) => {
    const element = document.elementFromPoint(x, y);
    const target = element && element.closest('[data-drop]');
    return target ? target.getAttribute('data-drop') : null;
  };
  const menuReady = () => G.PauseMenu && G.PauseMenu.isFullyOpen() && !G.PauseMenu.isAsking();

  /** A press on a place: with an item there, it may become a click or a drag. */
  function pressPlace(event, place) {
    if (event.button !== 0 || carried.value || !menuReady()) return;
    const item = itemAt(place);
    if (!item) return;
    pressed = { from: place, icon: item.icon, x: event.clientX, y: event.clientY };
  }
  /** The attributes that make an element a place an item can go (and, with an item there, a place to pick one up). */
  const placeAttributes = (place) => ({
    'data-drop': place,
    onPointerDown: (event) => pressPlace(event, place),
  });

  // Document listeners: while an item is carried by click, the next press anywhere puts it down (capture, before the
  // menu's own buttons see it); a press that moves far enough becomes a drag, and letting go puts it down.
  document.addEventListener(
    'pointerdown',
    (event) => {
      swallowNextClick = false;
      const holding = carried.value;
      if (!holding || holding.mode !== 'click') return;
      event.stopPropagation();
      event.preventDefault();
      swallowNextClick = true;
      putDown(placeUnder(event.clientX, event.clientY));
    },
    true
  );
  document.addEventListener('pointermove', (event) => {
    if (pressed && !carried.value) {
      const distance = Math.hypot(event.clientX - pressed.x, event.clientY - pressed.y);
      if (distance >= DRAG_START_DISTANCE) {
        carried.value = { from: pressed.from, icon: pressed.icon, mode: 'drag' };
        pressed = null;
        hideTooltip(); // no tooltip while an item is carried
        G.Audio.sfx('select');
      }
    }
    if (carried.value) ghostAt.value = { x: event.clientX, y: event.clientY };
  });
  document.addEventListener('pointerup', (event) => {
    const holding = carried.value;
    if (holding && holding.mode === 'drag') {
      swallowNextClick = true;
      putDown(placeUnder(event.clientX, event.clientY));
    } else if (pressed) {
      // a click: the item is picked up until the next press
      carried.value = { from: pressed.from, icon: pressed.icon, mode: 'click' };
      ghostAt.value = { x: event.clientX, y: event.clientY };
      hideTooltip(); // no tooltip while an item is carried
      G.Audio.sfx('select');
    }
    pressed = null;
  });
  document.addEventListener(
    'click',
    (event) => {
      if (!swallowNextClick) return;
      swallowNextClick = false;
      event.stopPropagation();
      event.preventDefault();
    },
    true
  );

  // ---------- components ----------
  /** One well: `place` makes it a place items can go; it greys while its item is carried; no tip while carrying. */
  function wellOf({ key, icon, tip, place }) {
    const holding = carried.value;
    return {
      key,
      icon,
      tip: holding ? null : tip,
      className: holding && holding.from === place ? 'is-lifted' : '',
      attrs: placeAttributes(place),
    };
  }

  /** The held item square (square.detail) of the Pokemon the detail panel shows. readOnly (the Run Review): its tooltip
   *  only, not a place. */
  function HeldItemSquare({ readOnly = false }) {
    version.value; // redraw on each read and move
    const holding = carried.value,
      slot = G.PausePokemon && G.PausePokemon.ready ? G.PausePokemon.shownSlot() : 0,
      member = memberIn(slot),
      held = member && member.item ? member.item : null,
      place = 'held:' + slot;
    const square = {
      key: 'held',
      icon: held ? heldIcon(held) : null,
      tip: held && !holding ? heldTip(held) : null,
      className: 'pm-held-slot' + (holding && holding.from === place ? ' is-lifted' : ''),
      attrs: member && !readOnly ? placeAttributes(place) : null,
    };
    return html`<div class="pm-held"><${ItemGrid} slots=${[square]} artSize=${HELD_ART_SIZE} columns=${1} /></div>`;
  }

  /** A store's pocket (berries or team items): one well per bought slot. */
  function StorePocket({ kind, rim, className, tipFor }) {
    version.value;
    const owner = team();
    if (!owner) return null;
    const wells = [];
    for (let index = 0; index < boughtSlots(kind); index++) {
      const id = owner.storeOf(kind)[index];
      wells.push(
        wellOf({
          key: kind + index,
          icon: id ? iconOf(kind, id) : null,
          tip: id ? tipFor(id) : null,
          place: kind + ':' + index,
        })
      );
    }
    return wells.length ? html`<${Pocket} slots=${wells} rim=${rim} className=${className} />` : null;
  }
  const BerryPocket = () =>
    html`<${StorePocket} kind="berry" rim=${RIMS.berries} className="pm-berries" tipFor=${berryTip} />`;
  const TeamItemsPocket = () =>
    html`<${StorePocket} kind="run" rim=${RIMS.teamItems} className="pm-team-items" tipFor=${teamItemTip} />`;

  /** The Trash pocket: 4 wells, always open; what is set aside here is destroyed on resume (pause-menu.js asks). */
  function TrashPocket() {
    version.value;
    const owner = team();
    if (!owner) return null;
    const wells = [];
    for (let index = 0; index < TRASH_WELLS; index++) {
      const entry = owner.pocket[index];
      wells.push(
        wellOf({
          key: 'pocket' + index,
          icon: entry ? iconOf(entry.kind, entry.id) : null,
          tip: entry ? tipOf(entry.kind, entry.id) : null,
          place: 'pocket:' + index,
        })
      );
    }
    return html`<${Pocket} slots=${wells} rim=${RIMS.trash} className="pm-trash" />`;
  }

  /** The carried item, following the pointer (over the stage, outside its scaling). */
  function CarryGhost() {
    const holding = carried.value;
    if (!holding) return null;
    const at = ghostAt.value;
    return html`<div class="pm-carry-ghost" style=${{ left: at.x + 'px', top: at.y + 'px' }}>
      <${IconCanvas} icon=${holding.icon} size=${32} className="hud-item-icon" />
    </div>`;
  }

  /** The menu opened: drop anything half picked up and redraw. */
  function read() {
    pressed = null;
    carried.value = null;
    hideTooltip();
    changed();
  }

  /** How many items the Trash pocket holds (the resume gate). */
  const pocketCount = () => (team() ? team().pocketCount() : 0);
  /** The names of the Trash pocket's items, in well order (the Destroy Items ask's note). */
  const trashNames = () =>
    team()
      ? team()
          .pocket.filter(Boolean)
          .map((entry) => (tipOf(entry.kind, entry.id) || { name: entry.id }).name)
      : [];
  /** Destroy the Trash pocket's items (the Destroy Items ask's confirm). */
  function destroyPocket() {
    const lost = team() ? team().emptyPocket() : 0;
    changed();
    return lost;
  }

  return {
    ready: true,
    HeldItemSquare,
    BerryPocket,
    TeamItemsPocket,
    TrashPocket,
    CarryGhost,
    placeAttributes,
    isCarried: (place) => !!carried.value && carried.value.from === place,
    isCarrying: () => !!carried.value,
    carriedSignal: carried,
    cancelCarry,
    read,
    pocketCount,
    trashNames,
    destroyPocket,
    move,
  };
})();
