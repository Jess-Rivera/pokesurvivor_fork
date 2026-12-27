/* ============ pause-menu.js: the in-run pause menu (#82, slice 1 #88; rebuilt in the UI library, #233) ============
 * Spec: docs/specs/ui/pause-menu.md. Layout: the board page mockups/pause (decisions 2026-12-06-233-pause-menu-mockup-rulings
 * and 2026-12-06-233-build-plan-rulings). The old Team summary screen (scr-pause) is the
 * fallback while a library fails to load.
 *
 * Four columns, centred on a 1920 x 1080 stage (scaled down to fit smaller windows, never up), over the dimmed run:
 *   1. the roster (js/ui/pause-pokemon.js RosterColumn)
 *   2. the detail panel (pause-pokemon.js PokemonDetail: the Team menu's panel with the pause props)
 *   3. the middle column, top to bottom: the held item square, the berry pocket, the team items pocket, the Trash
 *      pocket (js/ui/pause-inventory.js), the button panel (here), pause.pokemonRunStats (pause-pokemon.js)
 *   4. pause.runInfoDetailed (js/ui/pause-run-info.js)
 * Each of the 9 panels is one CRT panel ([data-crt]): entry, each panel plays the CRT (a dot, a line, then the panel)
 * for CRT.panelMs, the button panel first and the rest in a random order, each starting CRT.overlapMs after the one
 * before; exit, every panel plays it in reverse at once, and the game resumes when the exit ends (close(onClosed)).
 * Esc during the exit does nothing.
 *
 * Buttons: the button panel (panel.clean) holds three button.glitch, Resume and Settings neutral, End Run negative. Up
 * and Down move the focus, Enter presses the focused one. What they do is wired by G.Game (wire()).
 * Asks (modal.dialog.negative through G.UI.ask, opening on Cancel): End Run asks "End Run?"; Resume with items in the
 * Trash pocket asks "Destroy Items?" with their names in the note. G.Game asks blockResume() before every resume
 * (Resume, Esc, P). While an ask is open the pause key does nothing (answerPauseKey); Esc is the dialog's back-out.
 * Q and E show the previous and next Pokemon.
 *
 * Run Review (#92, docs/specs/ui/pause-menu.md section 7): the end of run reopens this menu read-only (openReview): no berry,
 * team items or Trash pocket, the held item square with its tooltip only, nothing accepts an item, the Morale panel
 * (pause.pokemonMorale, #236) under the run stats, and one button, Back (Enter or Esc too), which closes the menu and
 * returns to the end of run screen.
 */
G.PauseMenu = (() => {
  const overlay = G.HudOverlay;
  if (!overlay || !overlay.ready || !G.Lib.Button.ready) return { ready: false };
  const { html, signal, hooks, preact, hideTooltip, fitToStage } = overlay.kit;
  const { GlitchButton } = G.Lib.Button;

  // the CRT (the board's PAUSE_SCREEN.crt): 9 panels end at 8 x 40 + 140 = 460 ms (Jess 2026-12-06: 400 to 500 ms)
  const CRT = Object.freeze({ panelMs: 140, overlapMs: 40, first: 'buttons' });
  // the button panel (the board's PAUSE_SCREEN.buttons): 210 x 54 px buttons, 14 px apart, 20 px from the panel's edge
  const BUTTON = Object.freeze({ width: 210, height: 54, gap: 14, pad: 20 });
  const BUTTONS = [
    { id: 'resume', label: 'Resume', intent: 'neutral' },
    { id: 'endRun', label: 'End Run', intent: 'negative' },
    { id: 'settings', label: 'Settings', intent: 'neutral' },
  ];
  const REVIEW_BUTTONS = [{ id: 'back', label: 'Back', intent: 'neutral' }];
  // the two asks (decision 2026-12-06-233-pause-menu-mockup-rulings)
  const END_RUN_ASK = {
    title: 'End Run?',
    ok: 'End Run',
    cancel: 'Cancel',
    note: 'You will lose any EVs earned and Pokemon caught, including the Poke Balls used.',
  };
  const DESTROY_ASK = {
    message: 'Items in Trash Pocket will be destroyed.',
    title: 'Destroy Items?',
    ok: 'Destroy Items',
    cancel: 'Cancel',
  };

  const reviewing = signal(false);
  let reviewBack = null; // what Back runs once the menu has closed
  const buttonList = () => (reviewing.value ? REVIEW_BUTTONS : BUTTONS);

  const FACE = 'face',
    BOND_WELL = 'bond';
  const focus = signal(0), // index into buttonList()
    // where in the roster column the keys' cursor is: FACE (the shown Pokemon's), BOND_WELL, or null (on a button)
    rosterFocus = signal(null),
    keyPress = signal({ index: -1, count: 0 }), // Enter pressed this button (it plays its press)
    crtRun = signal(0); // bumped for each CRT play, so the menu plays it once its panels are on the page
  let phase = 'closed', // closed, opening, open or closing
    crtDirection = 'in',
    phaseTimer = null,
    whenClosed = null,
    asking = false, // one of this menu's asks is open in scr-ask
    actions = {};

  const runInfo = G.PauseRunInfo && G.PauseRunInfo.ready ? G.PauseRunInfo : null;
  const pokemon = G.PausePokemon && G.PausePokemon.ready ? G.PausePokemon : null;
  const inventory = G.PauseInventory && G.PauseInventory.ready ? G.PauseInventory : null;

  // ---------- the panels ----------
  function ButtonPanel() {
    const list = buttonList(),
      height = list.length * BUTTON.height + (list.length - 1) * BUTTON.gap + 2 * BUTTON.pad;
    return html`<div class="panel-clean pm-button-panel" style=${{ height: height + 'px', gap: BUTTON.gap + 'px' }}>
      ${list.map(
        (button, index) =>
          html`<${GlitchButton}
            key=${button.id}
            id=${button.id}
            label=${button.label}
            intent=${button.intent}
            width=${BUTTON.width}
            height=${BUTTON.height}
            focused=${!rosterFocus.value && focus.value === index}
            pressCount=${keyPress.value.index === index ? keyPress.value.count : 0}
            onEnter=${() => {
              if (phase !== 'open') return;
              focus.value = index;
              rosterFocus.value = null;
            }}
            onPress=${() => press(index)}
          />`
      )}
    </div>`;
  }

  /** One CRT panel: the wrapper the entry and exit play on. */
  const crtPanel = (id, content) => html`<div class="pm-crt" data-crt=${id} key=${id}>${content}</div>`;

  const bondWell = () => ({
    ringed: rosterFocus.value === BOND_WELL,
    onPress: pressBondWell,
    onHover: () => focusRoster(BOND_WELL),
  });

  function Columns() {
    const review = reviewing.value,
      middle = [
        crtPanel('heldItem', inventory ? html`<${inventory.HeldItemSquare} readOnly=${review} />` : null),
        review ? null : crtPanel('berries', inventory ? html`<${inventory.BerryPocket} />` : null),
        review ? null : crtPanel('teamItems', inventory ? html`<${inventory.TeamItemsPocket} />` : null),
        review ? null : crtPanel('trash', inventory ? html`<${inventory.TrashPocket} />` : null),
        crtPanel('buttons', html`<${ButtonPanel} />`),
        crtPanel('runStats', pokemon ? html`<${pokemon.PokemonRunStats} />` : null),
        review ? crtPanel('morale', pokemon ? html`<${pokemon.PokemonMorale} />` : null) : null,
      ];
    return html`<div class="pm-columns">
      ${crtPanel('roster', pokemon ? html`<${pokemon.RosterColumn} ringedFace=${rosterFocus.value === FACE} bondWell=${bondWell()} />` : null)}
      ${crtPanel('detail', pokemon ? html`<${pokemon.PokemonDetail} />` : null)}
      <div class="pm-middle">${middle}</div>
      ${crtPanel('runInfo', runInfo ? html`<${runInfo.Panel} />` : null)}
    </div>`;
  }

  function Menu() {
    const run = crtRun.value;
    hooks.useLayoutEffect(() => {
      if (run) playCrt(crtDirection);
    }, [run]);
    return html`<div class="pm-dim"></div>
      <div class="pm-stage"><${Columns} /></div>
      ${inventory ? html`<${inventory.CarryGhost} />` : null}`;
  }

  const root = document.createElement('div');
  root.className = 'pause-menu pm-hidden';
  root.setAttribute('translate', 'no'); // English-only text
  document.body.appendChild(root);
  preact.render(html`<${Menu} />`, root);

  const fitStage = fitToStage(root);

  // ---------- the CRT entry and exit ----------
  /** A copy of list in a random order (presentation only, not the run's seeded random). */
  function shuffled(list) {
    const copy = [...list];
    for (let index = copy.length - 1; index > 0; index--) {
      const other = Math.floor(Math.random() * (index + 1));
      [copy[index], copy[other]] = [copy[other], copy[index]];
    }
    return copy;
  }
  /** Plays every panel's CRT: 'in' staggered from the button panel in a random order, 'out' all at once in reverse. */
  function playCrt(direction) {
    const panels = [...root.querySelectorAll('[data-crt]')],
      first = panels.filter((panel) => panel.dataset.crt === CRT.first),
      order = direction === 'in' ? [...first, ...shuffled(panels.filter((panel) => !first.includes(panel)))] : panels;
    order.forEach((panel, index) => {
      panel.classList.remove('is-crt-in', 'is-crt-out');
      void panel.offsetWidth; // restart the animation
      panel.style.setProperty('--crt-ms', CRT.panelMs + 'ms');
      panel.style.setProperty('--crt-delay', (direction === 'in' ? index * CRT.overlapMs : 0) + 'ms');
      panel.classList.add('is-crt-' + direction);
    });
    const lastsMs = direction === 'in' ? (order.length - 1) * CRT.overlapMs + CRT.panelMs : CRT.panelMs;
    clearTimeout(phaseTimer);
    phaseTimer = setTimeout(direction === 'in' ? finishOpen : finishClose, lastsMs);
  }
  function startCrt(direction) {
    crtDirection = direction;
    crtRun.value = crtRun.value + 1;
  }
  function finishOpen() {
    phaseTimer = null;
    if (phase === 'opening') phase = 'open';
  }
  function finishClose() {
    phaseTimer = null;
    phase = 'closed';
    root.classList.add('pm-hidden');
    root.classList.remove('is-closing');
    document.body.classList.remove('pm-open');
    const done = whenClosed;
    whenClosed = null;
    if (done) done();
  }

  /** Show the menu and play the entry. */
  function open() {
    if (phase !== 'closed') return;
    whenClosed = null;
    hideTooltip();
    focus.value = 0;
    rosterFocus.value = null;
    if (root.contains(document.activeElement)) document.activeElement.blur();
    if (runInfo) runInfo.read(); // #91-2: one snapshot of the run, the world is held still from here
    if (pokemon) pokemon.read();
    if (inventory) inventory.read();
    fitStage();
    phase = 'opening';
    root.classList.remove('pm-hidden', 'is-closing');
    document.body.classList.add('pm-open');
    startCrt('in');
  }
  /** Play the exit; onClosed runs once the menu is gone (the game resumes then). */
  function close(onClosed) {
    if (phase === 'closed') {
      if (onClosed) onClosed();
      return;
    }
    if (phase === 'closing') return;
    whenClosed = onClosed || null;
    hideTooltip();
    phase = 'closing';
    root.classList.add('is-closing');
    startCrt('out');
  }
  /** Gone at once, no animation, no callback (the run ended, or a new one starts). */
  function hideNow() {
    endReview();
    hideTooltip();
    clearTimeout(phaseTimer);
    phaseTimer = null;
    phase = 'closed';
    whenClosed = null;
    if (inventory) inventory.read(); // drops anything picked up
    root.classList.add('pm-hidden');
    root.classList.remove('is-closing');
    document.body.classList.remove('pm-open');
  }

  // ---------- #92 Run Review: the end of run's read-only look back ----------
  /** Open the menu read-only over the ended run: no pockets, one Back button, and the Morale panel under the run stats
   *  (morale: G.Friendship.settleRun's result). onBack runs once the menu has closed. False when it cannot (the menu
   *  is already showing, or no Pokemon panels). */
  function openReview(onBack, morale) {
    if (!pokemon || isOpen()) return false;
    reviewing.value = true;
    reviewBack = onBack || null;
    root.classList.add('pm-review');
    pokemon.setReadOnly(true);
    pokemon.setReviewMorale(morale);
    open();
    return true;
  }
  /** Back (the button, Enter or Esc): play the exit, then run onBack. */
  function leaveReview() {
    if (!reviewing.value || phase !== 'open') return;
    G.Audio.sfx('back');
    close(() => {
      const back = reviewBack;
      endReview();
      if (back) back();
    });
  }
  function endReview() {
    if (!reviewing.value) return;
    reviewing.value = false;
    reviewBack = null;
    focus.value = 0;
    root.classList.remove('pm-review');
    if (pokemon) {
      pokemon.setReadOnly(false);
      pokemon.setReviewMorale(null);
    }
  }
  const isReviewing = () => reviewing.value;

  const isOpen = () => phase !== 'closed';
  const isClosing = () => phase === 'closing';
  const isFullyOpen = () => phase === 'open'; // the entry has finished
  /** One of this menu's asks (End Run, Destroy Items) is open. */
  const isAsking = () => asking && G.UI.isOpen('scr-ask');

  // ---------- the asks (G.UI.ask, modal.dialog.negative) ----------
  /** Opens an ask; onAnswer(confirmed) runs once it is answered while the menu is still open. */
  function ask(message, options, onAnswer) {
    asking = true;
    G.UI.ask(message, { ...options, intent: 'negative' }).then((confirmed) => {
      asking = false;
      if (phase === 'open') onAnswer(confirmed);
    });
  }
  function askEndRun() {
    ask('', END_RUN_ASK, (confirmed) => {
      if (confirmed && actions.endRun) actions.endRun();
    });
  }
  function askDestroyItems() {
    const { message, ...options } = DESTROY_ASK;
    ask(message, { ...options, note: inventory.trashNames().join(', ') }, (confirmed) => {
      if (!confirmed) return;
      inventory.destroyPocket();
      if (actions.resume) actions.resume();
    });
  }
  /**
   * G.Game asks before every resume (Resume, Esc, P). True keeps the menu open: an item picked up goes back first, an
   * open ask stays, then items in the Trash pocket ask "Destroy Items?".
   */
  function blockResume() {
    if (phase !== 'open') return false;
    if (inventory && inventory.cancelCarry()) return true;
    if (isAsking()) return true;
    if (inventory && inventory.pocketCount() > 0) {
      askDestroyItems();
      return true;
    }
    return false;
  }
  /** The pause key (Esc or P) while G.Game is paused. False when the menu is not open (G.Game resumes on its own).
   *  Open, in this order: an ask is open (Esc already went to the dialog), nothing; an item picked up goes back, or the
   *  Trash pocket asks; the exit is playing, nothing; else the exit plays and resume runs once it is gone. */
  function answerPauseKey(resume) {
    if (!isOpen()) return false;
    if (isAsking() || blockResume() || isClosing()) return true;
    close(resume);
    return true;
  }

  // ---------- buttons and keys ----------
  function press(index) {
    if (phase !== 'open' || isAsking()) return; // opening, closing, or an ask is open
    focus.value = index;
    G.Audio.sfx('confirm');
    const id = buttonList()[index].id;
    if (id === 'endRun') askEndRun();
    else if (id === 'back') leaveReview();
    else if (actions[id]) actions[id]();
  }
  /** Puts the keys' cursor on FACE or BOND_WELL in the roster column, or back on the buttons (null). */
  function focusRoster(place) {
    if (phase !== 'open' || place === rosterFocus.value) return;
    rosterFocus.value = place;
    G.Audio.sfx('hover');
  }
  /** Left goes to the roster column (the bond well if there is one, else the shown face), Right back to the buttons. */
  function moveSideways(direction) {
    if (direction > 0) focusRoster(null);
    else if (pokemon && !rosterFocus.value) focusRoster(pokemon.bondsToSpend() ? BOND_WELL : FACE);
  }
  /** Up and Down in the roster column: the team's faces, then the bond well, wrapping. A face shows its Pokemon. */
  function moveInRoster(direction) {
    const slots = pokemon.filledSlots(),
      stops = pokemon.bondsToSpend() ? [...slots, BOND_WELL] : slots,
      here = stops.indexOf(rosterFocus.value === BOND_WELL ? BOND_WELL : pokemon.shownSlot()),
      next = stops[(here + direction + stops.length) % stops.length];
    if (next === BOND_WELL) return focusRoster(BOND_WELL);
    if (next === pokemon.shownSlot()) return focusRoster(FACE); // already shown: only the cursor moves
    rosterFocus.value = FACE;
    pokemon.select(next);
  }
  /** The bond well (#222): G.Game opens the bond screen over the menu, or refuses by the well. */
  function pressBondWell(wellElement) {
    if (phase !== 'open' || isAsking() || (inventory && inventory.cancelCarry())) return;
    if (actions.bond) actions.bond(wellElement);
  }
  /** The bond screen closed over the menu: draw the team as it is now. */
  function refresh() {
    if (!pokemon || !isOpen()) return;
    pokemon.refresh();
    if (rosterFocus.value === BOND_WELL && !pokemon.bondsToSpend()) rosterFocus.value = null;
  }
  /** Either Enter key (the main one or the number pad's) on this frame. */
  const enterTapped = () => G.Input.tap('enter') || G.Input.tap('numpadenter');
  /** Keys while paused (G.Game): Q and E show the previous and next Pokemon, Up and Down move the focus, Left goes
   *  to the roster column and Right back (#222), Enter presses the button or the bond well it is on. Not while a dialog or Settings is on top. */
  function keys() {
    if (phase !== 'open' || G.UI.isOpen('scr-ask') || G.SettingsUI.isOpen) return;
    const side = (G.Input.action('cycle_next') ? 1 : 0) - (G.Input.action('cycle_prev') ? 1 : 0);
    if (side && pokemon) pokemon.step(side);
    const move = (G.Input.action('move_down') ? 1 : 0) - (G.Input.action('move_up') ? 1 : 0);
    const count = buttonList().length;
    const sideways = (G.Input.action('move_right') ? 1 : 0) - (G.Input.action('move_left') ? 1 : 0);
    if (sideways) moveSideways(sideways);
    if (rosterFocus.value) {
      if (move) moveInRoster(move);
      if (rosterFocus.value === BOND_WELL && enterTapped()) pressBondWell(root.querySelector('.pm-bond-well'));
      return;
    }
    if (move && count > 1) {
      focus.value = (focus.value + move + count) % count;
      G.Audio.sfx('hover');
    }
    if (enterTapped()) {
      keyPress.value = { index: focus.value, count: keyPress.value.count + 1 };
      press(focus.value);
    }
  }
  /** G.Game hands in what the buttons do: { resume, endRun, settings, bond }. */
  function wire(handlers) {
    actions = handlers || {};
  }

  return {
    ready: true,
    open,
    close,
    hideNow,
    isOpen,
    isClosing,
    isFullyOpen,
    isAsking,
    blockResume,
    refresh,
    answerPauseKey,
    keys,
    wire,
    openReview,
    leaveReview,
    isReviewing,
    CRT,
  };
})();
