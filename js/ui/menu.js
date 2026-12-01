/* ============ menu.js: the Main Menu (its rows) and the region select before a run ============
 * Starts the menu screens split out of it (#154): menu-dex-grid.js, menu-pokedex.js, menu-team.js,
 * menu-team-copies.js, menu-upgrades.js. Other modules call only G.MenuUI (init, open, GEN_NAMES, REGION_NAMES).
 * The rows and the region cards are Preact pieces drawn into dev.html's hosts (#206); their keys and mouse follow
 * G.Lib.MenuCursor, as the Shop, Inventory and Team menu do (decision 2026-12-01-206-main-menu-keys-match-the-other-menus).
 * The look stays as it was until #127 (css/bw-menu.css). */
G.MenuUI = (() => {
  const $ = G.UI.$;
  const { preact, html, signal } = G.HudKit;
  const GEN_NAMES = ['Kanto', 'Johto', 'Hoenn', 'Sinnoh', 'Teselia', 'Kalos', 'Alola', 'Galar', 'Paldea'];
  // Region select cards (new English text; GEN_NAMES above is the old key list other screens use, #208).
  const REGION_CARDS = ['Kanto', 'Johto', 'Hoenn', 'Sinnoh', 'Unova', 'Kalos', 'Alola', 'Galar', 'Paldea'];
  // Generations you can pick for now. TODO: unlock the rest by region completion (BOSS-REWORK). Random stays locked
  // because it rolls any generation.
  const REGIONS_OPEN = [1];
  const RANDOM_GENERATION = 0;

  // The rows, top to bottom: the cursor id (also data-go), the title, the line under it when nothing live replaces it
  // (liveLines), and what a press opens.
  const MAIN_MENU_ROWS = [
    { id: 'play', label: 'Play', line: 'Enter the dungeon', action: playOrRoom },
    { id: 'team', label: 'Team', line: '', action: () => G.MenuTeam.open() },
    { id: 'inventory', label: 'Inventory', line: 'Team items for your run', action: () => G.InventoryUI.open() },
    { id: 'gacha', label: 'Shop', line: 'Poke Balls, upgrades, team items and TMs', action: () => G.GachaUI.open() },
    { id: 'goals', label: 'Missions', line: 'Missions, achievements and profile', action: () => G.GoalsUI.open() },
    { id: 'friends', label: 'Friends', line: 'Play in a group, up to 4', action: () => G.FriendsUI.open() },
    { id: 'rank', label: 'Leaderboard', line: 'Who survives longest', action: () => G.RankingUI.open() },
    {
      id: 'settings',
      label: 'Settings',
      line: 'Sound, graphics, controls and account',
      action: () => G.SettingsUI.open(),
    },
  ];
  const ROW_IDS = MAIN_MENU_ROWS.map((row) => row.id);
  const REGION_CARD_LIST = [
    ...REGION_CARDS.map((name, index) => ({ name, line: `Generation ${index + 1}`, generation: index + 1 })),
    { name: 'Random', line: 'Random Selection', generation: RANDOM_GENERATION },
  ].map((card) => ({ ...card, id: 'region-' + card.generation, open: REGIONS_OPEN.includes(card.generation) }));
  const OPEN_CARD_IDS = REGION_CARD_LIST.filter((card) => card.open).map((card) => card.id);

  // ---------- state ----------
  const pickerOpen = signal(false);
  const liveLines = signal({}); // row id -> { text, gold }: the lines open() and socialLine() write

  /** The Main Menu is the top screen: nothing (Settings, a dialog, another screen) open over it. */
  const menuOnTop = () => G.UI.isOpen('scr-menu') && document.querySelectorAll('.scr:not(.hidden)').length === 1;

  // Enter and Space press an item by clicking its element, so the page's click listener plays its sound (G.UI).
  const rowsHost = document.querySelector('#scr-menu .bw-list'),
    cardsHost = $('rg-cards');
  const rowsCursor = G.Lib.MenuCursor.create({
    host: rowsHost,
    isOpen: () => menuOnTop() && !pickerOpen.value,
    eligibleItems: () => ROW_IDS,
    home: 'play',
    press: (id) => rowsCursor.elementOf(id).click(),
    escape: () => {}, // Esc does nothing on the Main Menu
  });
  const pickerCursor = G.Lib.MenuCursor.create({
    host: cardsHost,
    isOpen: () => pickerOpen.value,
    eligibleItems: () => OPEN_CARD_IDS,
    home: OPEN_CARD_IDS[0],
    press: (id) => pickerCursor.elementOf(id).click(),
    escape: () => {
      G.Audio.sfx('back');
      closeRegionPicker();
    },
  });

  // ---------- drawn pieces ----------
  /** One Main Menu row. By keys the cursor's row is lit, with the mouse the hovered row; while the picker is out only
   *  Play is lit and the other rows ignore the mouse (they are dimmed). Each row is measured from its right edge
   *  (data-cursor-anchor): the rows share it, so Left and Right find no row and do nothing, as before (Jess,
   *  2026-12-01; by centre, Play's wider left margin made Left from any row jump to Play). */
  function MainMenuRow({ row }) {
    const lit = pickerOpen.value ? row.id === 'play' : rowsCursor.cursorOn() === row.id;
    const live = liveLines.value[row.id];
    const hoverIfRowsActive = (id) => () => !pickerOpen.value && rowsCursor.hover(id);
    return html`<button
      class=${'bw-row' + (row.id === 'play' ? ' play' : '') + (lit ? ' sel' : '')}
      data-go=${row.id}
      data-cursor-id=${row.id}
      data-cursor-anchor="right"
      data-sfx=${row.id === 'play' ? 'confirm' : 'click'}
      onClick=${row.action}
      onPointerEnter=${hoverIfRowsActive(row.id)}
      onPointerLeave=${hoverIfRowsActive(null)}
      onFocus=${hoverIfRowsActive(row.id)}
    >
      ${row.label}<small class=${live && live.gold ? 'gold' : ''}>${live ? live.text : row.line}</small>
    </button>`;
  }
  const MainMenuRows = () => MAIN_MENU_ROWS.map((row) => html`<${MainMenuRow} key=${row.id} row=${row} />`);

  /** One region card; a locked card takes no cursor, no hover and no click. */
  function RegionCard({ card, index }) {
    const lit = card.open && pickerCursor.cursorOn() === card.id;
    const className = 'rg-card' + (card.open ? '' : ' locked') + (lit ? ' sel' : '');
    const text = html`<b translate="no">${card.name}</b><small>${card.line}</small>`;
    if (!card.open)
      return html`<button class=${className} style=${{ '--i': index }} aria-disabled="true" tabindex="-1">
        ${text}
      </button>`;
    return html`<button
      class=${className}
      style=${{ '--i': index }}
      data-cursor-id=${card.id}
      data-sfx="confirm"
      onClick=${() => startRegion(card.generation)}
      onPointerEnter=${() => pickerCursor.hover(card.id)}
      onPointerLeave=${() => pickerCursor.hover(null)}
    >
      ${text}
    </button>`;
  }
  const RegionCards = () =>
    REGION_CARD_LIST.map((card, index) => html`<${RegionCard} key=${card.id} card=${card} index=${index} />`);

  function init() {
    // Preload the row art and fonts, so the first hover and the first open never draw half a menu.
    for (const art of ['row', 'row-sel', 'play', 'play-sel']) new Image().src = `assets/ui/menu/${art}.png`;
    for (const art of ['btn', 'btn-sel', 'arrow']) new Image().src = `assets/ui/team/${art}.png`;
    if (document.fonts) {
      document.fonts.load('16px PokeBW').catch(() => {});
      document.fonts.load('16px Michroma').catch(() => {});
    }
    preact.render(html`<${MainMenuRows} />`, rowsHost);
    // A key it handles goes no further: Enter or Space on Play opens the region picker, whose listener comes next and
    // would read the same key as picking the first card (the run started without showing the picker; #153).
    addEventListener('keydown', rowsCursor.onKey);
    // The screens' own listeners, in the order menu.js always registered them (a key one handles goes no further).
    G.MenuTeam.init();
    document.querySelectorAll('[data-back]').forEach((backButton) => {
      backButton.onclick = open;
    });
    initRegionPicker();
    G.Social.on(() => {
      if (G.UI.isOpen('scr-menu')) socialLine();
    });
    $('btn-logout').onclick = async () => {
      if (
        G.DB.guest &&
        !(await G.UI.ask("You're a guest: all your progress will be lost. Log out?", {
          title: 'Sign out',
          ok: 'Sign out',
          intent: 'negative',
        }))
      )
        return;
      G.Audio.music(null);
      G.DB.logout().then(() => G.Flow.toLogin());
    };
  }

  // ---------------- main menu ----------------

  function open() {
    const save = G.DB.save;
    closeRegionPicker();
    G.UI.chrome(true);
    G.UI.show('scr-menu');

    const owned = Object.keys(save.owned).filter((dex) => G.DEX_BY[dex]).length;
    const shinies = Object.keys(save.shiny || {}).length;
    const stats = save.stats;
    $('menu-stats').innerHTML =
      `Runs <b>${stats.runs}</b> · Best <b>${G.U.mmss(stats.bestTime)}</b> · ` +
      `Lv <b>${stats.bestLevel}</b> · KOs <b>${stats.totalKills.toLocaleString('en')}</b>`;
    $('guest-note').classList.toggle('hidden', !G.DB.guest);

    // Mission prizes to claim.
    G.Progress.checkAch();
    const rewardsToClaim = G.Progress.pending();
    liveLines.value = {
      ...liveLines.value,
      team: { text: `${owned}/${G.DEX.length} - ${shinies} shiny`, gold: false }, // under Team (no separate Pokémon row)
      goals: rewardsToClaim
        ? { text: `${rewardsToClaim} ${rewardsToClaim === 1 ? 'reward' : 'rewards'} to claim`, gold: true }
        : null,
    };
    socialLine();
    // With a cloud account: friends online, invitations and (once) the nickname.
    if (G.DB.online && !G.Social.started) {
      G.Social.start().then((result) => {
        if (result === 'need-nick' && !G.NickUI.skipped && G.UI.isOpen('scr-menu')) G.NickUI.open();
        socialLine();
      });
    }
    G.InvitePop.refresh();
  }

  /** The lines under "Play" and "Friends": the room you are in, who is online, friend requests. */
  function socialLine() {
    const room = G.Social.room;
    const friends = G.Social.friends;
    const onlineCount = friends.filter((friend) => friend.status === 'ok' && friend.online).length;
    const requestCount = friends.filter((friend) => friend.status === 'in').length;
    const parts = [];
    if (onlineCount) parts.push(onlineCount + ' online');
    if (requestCount) parts.push(requestCount + (requestCount === 1 ? ' request' : ' requests'));
    liveLines.value = {
      ...liveLines.value,
      play: room ? { text: `Back to your room (${room.members.length}/${G.Social.MAX_PLAYERS})`, gold: false } : null,
      friends: parts.length ? { text: parts.join(' · '), gold: requestCount > 0 } : null,
    };
  }

  /** Play: back to your room when you are in one, else the region picker. */
  function playOrRoom() {
    if (G.Social.room) G.LobbyUI.open();
    else openRegionPicker();
  }

  /** Region select before a solo run: the cards slide out from under the main panel over a dimmed overworld
   *  (css/bw-menu.css .rg). Pick a generation; only it and the earlier ones spawn this run. Per-run, not saved. */
  function initRegionPicker() {
    preact.render(html`<${RegionCards} />`, cardsHost);
    // Any click that is not on a card (the dim, the panel, the space by the bars) folds the cards back and does nothing else.
    $('scr-menu').addEventListener(
      'click',
      (event) => {
        if (!pickerOpen.value || event.target.closest('.rg-card')) return;
        event.stopPropagation();
        event.preventDefault();
        G.Audio.sfx('back');
        closeRegionPicker();
      },
      true
    );
    addEventListener('keydown', pickerCursor.onKey);
  }

  function openRegionPicker() {
    pickerOpen.value = true;
    pickerCursor.moveTo(OPEN_CARD_IDS[0]);
    rowsCursor.moveTo('play'); // Play stays lit, the other rows dim
    $('rg').classList.add('open');
    $('scr-menu').classList.add('rg-on');
  }

  function closeRegionPicker() {
    pickerOpen.value = false;
    $('rg').classList.remove('open');
    $('scr-menu').classList.remove('rg-on');
  }

  /** Commit the region choice and start the run. */
  function startRegion(generation) {
    closeRegionPicker(); // or its key handler stays live in the run, and Space or Enter starts a new one
    G.Enemies.setRegion(generation);
    G.Flow.play();
  }

  return { init, open, GEN_NAMES, REGION_NAMES: REGION_CARDS };
})();
