/* ============ settings-ui.js: the Settings screen (G.SettingsUI; #239) ============
 * A window from the UI library (G.MenuWindowKit.TabbedWindow): the title, tab.rail with the five tabs (Graphics,
 * Controls, Sound, Account, About), one column of rows, the hint box with the hint of the row under the cursor or the
 * mouse, and Back. It opens over whatever is there (the Main Menu, or the pause menu, whose Settings button opens the
 * Sound tab) and on closing returns there. Rulings: decisions 2026-12-08-239-settings-design and
 * 2026-12-08-239-240-slice-opening; board: mockups/settings (tools/library/settings-mockups.js).
 * Each row comes from one table entry (the *Rows functions): its kind picks its piece.
 *   toggle  toggle.power naming the value     choice  field.cycler (more than 2 values) or toggle.button (2)
 *   slider  slider.track and its readout      key     button.glitch, "Press a key…" while it waits
 *   action  button.glitch per action          info    the label and its value
 * Keys: Q and E change the tab; Up and Down move between rows; Left and Right change a cycler, a toggle button group,
 * a slider (one step) or a toggle.power, and move between an action row's buttons; Enter presses a button or flips a
 * toggle.power; Esc closes the screen, or cancels a key capture. The settings belong to this device (G.Settings and
 * G.Audio in the browser) and apply the moment they change.
 */
G.SettingsUI = (() => {
  const $ = G.UI.$;
  const overlay = G.HudOverlay,
    windowKit = G.MenuWindowKit,
    settingsScreen = document.getElementById('scr-settings');
  const pieces = [G.Lib.Toggle, G.Lib.ToggleButton, G.Lib.Slider, G.Lib.Field, G.Lib.Button, G.Lib.Cursor];
  if (
    !overlay ||
    !overlay.ready ||
    !windowKit ||
    !windowKit.ready ||
    !settingsScreen ||
    !pieces.every((piece) => piece.ready)
  ) {
    console.warn('[Settings] the UI library did not load: Settings cannot open');
    return { init() {}, open() {}, close() {}, isOpen: false };
  }
  const { html, preact, fitToStage } = overlay.kit,
    { TabbedWindow, CursorButton, TABBED_WINDOW, stepTab, sidewaysOf, px } = windowKit,
    { PowerToggle } = G.Lib.Toggle,
    { ToggleButtons } = G.Lib.ToggleButton,
    { SliderTrack } = G.Lib.Slider,
    { Cycler } = G.Lib.Field,
    { GlitchButton } = G.Lib.Button,
    { CursorBar } = G.Lib.Cursor;

  const VERSION = '1.2 · 2026-10-09';
  const TABS = [
    { id: 'gfx', label: 'Graphics' },
    { id: 'ctl', label: 'Controls' },
    { id: 'sound', label: 'Sound' },
    { id: 'acc', label: 'Account' },
    { id: 'about', label: 'About' },
  ];
  const NO_HINT = { label: 'Settings', hint: 'Point at an option to read what it does.' };
  // stage px (the board's SETTINGS in tools/library/settings-mockups.js)
  const LAYOUT = Object.freeze({
    rowsWidth: 628,
    rowHeight: 42,
    cyclerWidth: 260,
    keyWidth: 170, // a key row's button
    button: { height: 36, fontSize: 14, charWidth: 13, padding: 34 }, // a small button.glitch, sized by its label
  });
  const HINT_BOX = (() => {
    const frame = TABBED_WINDOW,
      left = frame.contentLeft + LAYOUT.rowsWidth + frame.inset;
    return {
      left,
      top: frame.railTop,
      width: frame.width - left - frame.inset,
      height: frame.height - frame.railTop - 2 * frame.inset - frame.buttonHeight,
    };
  })();
  const smallButtonWidth = (label) =>
    label.length * LAYOUT.button.charWidth + LAYOUT.button.padding + G.Lib.Button.GLITCH.barWidth;
  const VALUE_KINDS = ['toggle', 'choice', 'slider', 'key', 'info']; // the row itself takes the cursor

  // ---------------- fullscreen ----------------
  const canFull = () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
  const isFull = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  // iPhone: Safari does not let a site go fullscreen. Opening it from the home screen does.
  const IOS =
    /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  const standalone = () =>
    !!navigator.standalone ||
    (window.matchMedia && matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches);
  const iosTip = () => IOS && !canFull() && !standalone();
  const IOS_TIP =
    'On iPhone, Safari does not let websites go fullscreen. Tap Share, then "Add to Home Screen": opening the game from that icon plays it fullscreen.';
  const FULLSCREEN_REDRAW_MS = 300; // the browser changes the fullscreen state a moment after the request
  function toggleFull() {
    if (!canFull()) {
      if (iosTip()) G.UI.toast(IOS_TIP, 9000);
      return;
    }
    if (isFull()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
    else {
      const root = document.documentElement;
      const request = (root.requestFullscreen || root.webkitRequestFullscreen).call(root);
      // On a phone, it also tries to lock the screen to landscape.
      if (request && request.then)
        request
          .then(() => {
            try {
              screen.orientation.lock('landscape').catch(() => {});
            } catch (error) {
              /* nothing to do */
            }
          })
          .catch(() => {});
    }
    setTimeout(() => isOpen() && draw(), FULLSCREEN_REDRAW_MS);
  }

  // ---------------- key remapping (Controls) ----------------
  const ACTION_LABEL = {
    move_up: 'Up',
    move_down: 'Down',
    move_left: 'Left',
    move_right: 'Right',
    dodge: 'Dodge',
    attack_1: 'Attack 1',
    attack_2: 'Attack 2',
    attack_3: 'Attack 3',
    attack_4: 'Attack 4',
    cycle_prev: 'Previous attack',
    cycle_next: 'Next attack',
    pause: 'Pause',
    swap_prev: 'Swap to previous',
    swap_next: 'Swap to next',
    swap_1: 'Swap to slot 1',
    swap_2: 'Swap to slot 2',
    swap_3: 'Swap to slot 3',
    swap_4: 'Swap to slot 4',
    swap_5: 'Swap to slot 5',
    swap_6: 'Swap to slot 6',
    shake_off: 'Shake off (tap fast)',
    reroll: 'Reroll',
    bond: 'Bond moves',
  };
  // Pretty-print a key code (e.g. 'keyw' -> 'W', 'arrowup' -> '↑').
  function keyName(code) {
    if (!code) return '—';
    const MAP = {
      arrowup: '↑',
      arrowdown: '↓',
      arrowleft: '←',
      arrowright: '→',
      space: 'Space',
      escape: 'Esc',
      tab: 'Tab',
      enter: 'Enter',
      numpadadd: 'Num+',
    };
    if (MAP[code]) return MAP[code];
    let m;
    if ((m = /^key([a-z])$/.exec(code))) return m[1].toUpperCase();
    if ((m = /^digit(\d)$/.exec(code))) return m[1];
    if ((m = /^numpad(\d)$/.exec(code))) return 'Num' + m[1];
    return code;
  }
  let capturing = null; // the action waiting for a key press, or null
  /** A warning line when two actions share a key, or ''. */
  function keyConflicts() {
    const shared = G.Input.conflicts();
    if (!shared.length) return '';
    const list = shared.map(
      (conflict) =>
        keyName(conflict.key) + ' (' + conflict.actions.map((action) => ACTION_LABEL[action] || action).join(', ') + ')'
    );
    return `Shared keys: ${list.join('; ')}. Use a layout button or rebind one.`;
  }
  function startCapture(action) {
    capturing = action;
    draw();
    const onCaptureKey = (event) => {
      event.preventDefault();
      event.stopPropagation();
      const code = (event.code || event.key).toLowerCase();
      removeEventListener('keydown', onCaptureKey, true);
      capturing = null;
      if (code === 'escape') return draw(); // cancel
      if (G.Input.isReserved(code)) {
        draw();
        // by the redrawn row (#209)
        const row = cursor.elementOf('key:' + action);
        G.UI.toast('That key cannot be used', 2000, '', { anchor: row, id: G.Lib.MenuCursor.refusalId(row) });
        return;
      }
      G.Input.rebind(action, code);
      draw();
    };
    addEventListener('keydown', onCaptureKey, true);
  }

  // ---------------- the rows of each tab ----------------
  const settingToggle = (key, label, hint, onText, offText) => ({
    id: key,
    kind: 'toggle',
    label,
    hint,
    onText,
    offText,
    on: !!G.Settings.get(key),
    flip: () => G.Settings.set(key, !G.Settings.get(key)),
  });
  const settingChoice = (key, label, hint, options) => ({
    id: key,
    kind: 'choice',
    label,
    hint,
    options: options.map(([value, optionLabel]) => ({ value, label: optionLabel })),
    value: G.Settings.get(key),
    pick: (value) => G.Settings.set(key, value),
  });
  /** A slider in hundredths: min, max and step are hundredths of the stored value. */
  const sliderRow = (id, label, hint, { min, max, step }, stored, store, readout) => ({
    id,
    kind: 'slider',
    label,
    hint,
    min,
    max,
    step,
    now: Math.round(stored * 100),
    readout: readout(stored),
    set: (hundredths) => store(hundredths / 100),
  });
  const percent = (fraction) => Math.round(fraction * 100) + '%';
  const actionRow = (id, label, hint, buttons) => ({ id, kind: 'action', label, hint, buttons });
  const infoRow = (id, label, value, hint = '') => ({ id, kind: 'info', label, value, hint });

  function graphicsRows() {
    const autoLevel = ['low', 'medium', 'high'][G.Settings.autoLevel];
    const rows = [
      settingChoice(
        'quality',
        'Quality',
        `How many effects and particles are drawn. Auto lowers it by itself if the game stutters (now: ${autoLevel}).`,
        [
          ['auto', 'Auto'],
          ['high', 'High'],
          ['mid', 'Medium'],
          ['low', 'Low'],
        ]
      ),
      settingToggle(
        'dmgNumbers',
        'Damage Numbers',
        'Numbers shows the figures that pop up when you hit or get hit. Vibes Only hides them.',
        'Numbers',
        'Vibes Only'
      ),
      settingToggle(
        'calm',
        'Shake & Flash',
        'Calm tones down the camera shake and the bright flashes.',
        'Calm',
        'Not Calm'
      ),
      settingToggle(
        'vignette',
        'Vignette',
        "Darkens the screen's edges. Off keeps the edges clear and runs faster on slower machines.",
        'On',
        'Off'
      ),
      settingToggle(
        'teamBackgroundMoves',
        'Team Menu Background',
        'Animated moves the mosaic behind the Team menu. Static draws one still picture and runs faster.',
        'Animated',
        'Static'
      ),
      settingToggle(
        'levelUpStarburst',
        'Level Up Starburst',
        'A level up in the Team menu sends a burst of light through its background. Needs the animated background.',
        'On',
        'Off'
      ),
      settingToggle('fps', 'Show FPS', 'Frames per second, in the bottom corner during a run.', 'Yes', 'No'),
      settingToggle(
        'showDpsPanel',
        'DPS Panel',
        "The damage per second graph and your run's upgrade cards, during a run.",
        'Yes',
        'No'
      ),
      sliderRow(
        'dpsPanelOpacity',
        'DPS Panel Opacity',
        'How see-through the DPS panel is: its box, text and graph together. Left is fainter.',
        { min: 20, max: 100, step: 5 },
        G.Settings.get('dpsPanelOpacity'),
        (value) => G.Settings.set('dpsPanelOpacity', value),
        percent
      ),
      settingChoice('dpsPanelPosition', 'DPS Panel Position', 'Where the DPS panel sits during a run.', [
        ['BelowRoster', 'Below Roster'],
        ['NextToRoster', 'Next to Roster'],
        ['BelowWeatherNotice', 'Below Weather Notice'],
        ['CenteredRight', 'Centered Right'],
      ]),
    ];
    const fullscreenHint = 'Fullscreen hides the browser bars.';
    if (canFull())
      rows.push({
        id: 'fullscreen',
        kind: 'choice',
        label: 'Fullscreen',
        hint: fullscreenHint,
        options: [
          { value: 'full', label: 'Fullscreen' },
          { value: 'windowed', label: 'Windowed' },
        ],
        value: isFull() ? 'full' : 'windowed',
        pick: (value) => (value === 'full') !== isFull() && toggleFull(),
      });
    else if (iosTip())
      rows.push(
        actionRow('fullscreen', 'Fullscreen', IOS_TIP, [{ id: 'how-to', label: 'How to', onPress: toggleFull }])
      );
    return rows;
  }

  function controlsRows() {
    const keyRows = G.Input.actionList.map((action) => ({
      id: 'key:' + action,
      kind: 'key',
      label: ACTION_LABEL[action] || action,
      hint: 'Click to change this key. Esc cancels.',
      action,
      keys: G.Input.bindingsOf(action).map(keyName).join(' / ') || '—',
    }));
    const conflicts = keyConflicts();
    return [
      { id: 'heading-accessibility', kind: 'heading', label: 'Accessibility' },
      settingToggle(
        'autoShake',
        'Auto Shake Off',
        'Shakes off sleep, freeze, paralysis, confusion, trap and daze for you, 3 taps per second. No button mashing.',
        'Yes',
        'No'
      ),
      { id: 'heading-keyboard', kind: 'heading', label: 'Keyboard' },
      sliderRow(
        'cursorTooltipDelay',
        'Tooltip Delay',
        'How long the pointer or the selection cursor rests on something before its tooltip shows.',
        { min: 0, max: 200, step: 5 },
        G.Settings.get('cursorTooltipDelay'),
        (seconds) => G.Settings.set('cursorTooltipDelay', seconds),
        (seconds) => Number(seconds).toFixed(2) + ' s'
      ),
      actionRow(
        'keyLayout',
        'Key Layout',
        'Compact: WASD move, I J K L skills. Full: WASD move, Num1-4 skills. Space is kept for the dodge.',
        [
          { id: 'keys-compact', label: 'Compact', onPress: () => G.Input.applyPreset('compact') },
          { id: 'keys-full', label: 'Full', onPress: () => G.Input.applyPreset('full') },
          { id: 'keys-reset', label: 'Reset', onPress: () => G.Input.resetBindings() },
        ]
      ),
      ...keyRows,
      ...(conflicts ? [{ id: 'note-conflicts', kind: 'note', text: conflicts, warn: true }] : []),
      {
        id: 'note-keys',
        kind: 'note',
        text:
          'Level-up cards: press 1 to 3. Compact: WASD move, I J K L skills, 1-6 team slot, Z / C team, H shake off. ' +
          'Full: WASD move, Num1-4 skills, Num+ shake off.',
      },
    ];
  }

  function soundRows() {
    const volume = (which, label, hint) =>
      sliderRow(
        which,
        label,
        hint,
        { min: 0, max: 100, step: 1 },
        G.Audio.settings[which],
        (value) => G.Audio.setVolume(which, value),
        percent
      );
    return [
      volume('music', 'Music', 'The volume of the music.'),
      volume('sfx', 'Effects', 'The volume of hits, clicks and other sound effects.'),
      {
        id: 'muted',
        kind: 'toggle',
        label: 'Mute All',
        hint: 'Turns every sound off without losing your volume levels.',
        onText: 'Yes',
        offText: 'No',
        on: G.Audio.settings.muted,
        flip: () => {
          G.Audio.toggleMute();
          $('btn-sound').innerHTML = G.Icons.html(G.Audio.settings.muted ? 'mute' : 'sound', 20);
        },
      },
    ];
  }

  let accountMessage = ''; // a Delete Account failure, under the Account rows
  let deleting = false;
  const SYNC = {
    ok: 'Saved to the cloud',
    syncing: 'Saving…',
    pending: 'Waiting to upload (uploads when you leave)',
    offline: 'Offline: uploads when back',
    local: 'Saved in this browser only',
    guest: 'Guest: not saved',
  };
  function accountRows() {
    const signOut = () => {
      close();
      leave();
    };
    if (G.DB.guest)
      return [
        infoRow('status', 'Status', 'Guest', 'You are playing as a guest: your progress is not saved when you leave.'),
        actionRow('signIn', 'Sign In or Create Account', 'Sign in so your progress is saved.', [
          { id: 'sign-in', label: 'Sign In or Create Account', onPress: signOut },
        ]),
      ];
    const nickname = G.Social.me ? G.Social.me.name : G.DB.user || '',
      accountType = G.DB.mode === 'local' ? 'This browser' : G.DB.nameAccount ? 'Name and password' : 'Google',
      syncState = G.DB.syncState;
    return [
      { ...infoRow('nickname', 'Nickname', nickname, 'It is unique and cannot be changed.'), playerText: true },
      infoRow('accountType', 'Account Type', accountType),
      infoRow('save', 'Save', SYNC[syncState] || syncState),
      actionRow('signOut', 'Sign Out', 'Back to the sign-in screen. Your progress stays saved.', [
        { id: 'sign-out', label: 'Sign Out', onPress: signOut },
      ]),
      actionRow('deleteAccount', 'Delete Account', 'Deletes your account and all your progress, forever.', [
        {
          id: 'delete-account',
          label: 'Delete Account',
          intent: 'negative',
          disabled: deleting,
          onPress: deleteAccount,
        },
      ]),
      ...(accountMessage ? [{ id: 'note-account', kind: 'note', text: accountMessage, warn: true }] : []),
    ];
  }
  async function deleteAccount() {
    const confirmed = await G.UI.confirmDelete();
    if (!confirmed) return;
    deleting = true;
    draw();
    const result = await G.DB.deleteAccount(confirmed.pass);
    deleting = false;
    if (!result.ok) {
      accountMessage = result.error;
      return draw();
    }
    close();
    G.UI.toast('Account deleted');
    G.Audio.music(null);
    G.Flow.toLogin();
  }

  const aboutRows = () => [
    infoRow('version', 'Version', VERSION),
    {
      id: 'note-about',
      kind: 'note',
      text:
        'A free fan project, non-profit: no ads, no purchases. Pokémon and its characters belong to Nintendo, ' +
        'Creatures and GAME FREAK; this project is not affiliated with them.',
    },
    {
      id: 'note-credits',
      kind: 'note',
      text:
        'Sprites: PMD SpriteCollab and its artists (CC BY-NC 4.0). Pokémon data: PokéAPI. Music and sounds: ' +
        'original, generated by the game itself. Fonts: Silver by Poppy Works (CC BY 4.0), Monogram, Pokemon B/W ' +
        'fan font, Michroma (SIL OFL).',
    },
    // the page's click listener opens the legal notice for anything inside [data-legal] (js/ui/ui.js wireLegal)
    actionRow('legal', 'Legal Notice', 'Legal notice and privacy.', [
      { id: 'legal-notice', label: 'Legal Notice', legal: true, onPress: () => {} },
    ]),
  ];

  const ROWS_OF = { gfx: graphicsRows, ctl: controlsRows, sound: soundRows, acc: accountRows, about: aboutRows };

  // ---------------- state, the cursor and the keys ----------------
  let tab = 'gfx',
    showing = false,
    rows = [],
    hintRow = NO_HINT;
  const isOpen = () => showing;
  /** The row a cursor id belongs to: the row itself, or the action row holding that button. */
  const rowOf = (id) =>
    rows.find((row) => row.id === id) ||
    rows.find((row) => row.kind === 'action' && row.buttons.some((button) => button.id === id));
  function eligibleItems() {
    const items = [];
    for (const row of rows) {
      if (VALUE_KINDS.includes(row.kind)) items.push(row.id);
      if (row.kind === 'action')
        items.push(...row.buttons.filter((button) => !button.disabled).map((button) => button.id));
    }
    return [...items, 'back'];
  }
  const firstItem = () => eligibleItems()[0];

  const host = document.createElement('div');
  host.className = 'tabbed-window-host';
  settingsScreen.appendChild(host);
  const fitStage = fitToStage(host);
  const cursor = windowKit.createMenuCursor({
    host,
    isOpen: () => showing && !capturing,
    eligibleItems,
    home: 'back',
    press,
    escape: () => {
      G.Audio.sfx('back');
      close();
    },
    keys: { q: () => pickTab(stepTab(TABS, tab, -1)), e: () => pickTab(stepTab(TABS, tab, 1)) },
  });

  /** Enter on an item: a button presses (its click, so the page's listeners hear it), a toggle.power flips, a key row
   *  waits for a key. */
  function press(id) {
    if (id === 'back') return cursor.elementOf(id).querySelector('button').click();
    const row = rowOf(id);
    if (!row) return;
    if (row.kind === 'action') return cursor.elementOf(id).querySelector('button').click();
    if (row.kind === 'toggle') return change(row.flip);
    if (row.kind === 'key') startCapture(row.action);
  }
  /** Left (-1) or Right (1) on the item under the keys' cursor; false when that item has nothing to change. */
  function adjust(direction) {
    const id = cursor.cursorOn(),
      row = id && rowOf(id);
    if (!row) return false;
    if (row.kind === 'toggle') change(row.flip);
    else if (row.kind === 'slider')
      change(() => row.set(Math.min(row.max, Math.max(row.min, row.now + direction * row.step))));
    else if (row.kind === 'choice') stepChoice(row, direction);
    else if (row.kind === 'action') {
      const buttons = row.buttons.filter((button) => !button.disabled),
        next = buttons[buttons.findIndex((button) => button.id === id) + direction];
      if (!next) return true;
      cursor.moveTo(next.id);
      G.Audio.sfx('hover');
      draw();
    } else return false;
    return true;
  }
  /** A cycler wraps at its ends; a toggle button group stops there. */
  function stepChoice(row, direction) {
    const count = row.options.length,
      index = row.options.findIndex((option) => option.value === row.value) + direction,
      wrapped = count > 2 ? (index + count) % count : Math.min(count - 1, Math.max(0, index));
    if (row.options[wrapped].value !== row.value) change(() => row.pick(row.options[wrapped].value));
  }
  function change(apply) {
    apply();
    G.Audio.sfx('click');
    draw();
  }
  function onKey(event) {
    const direction = showing && !capturing && !G.UI.isOpen('scr-ask') ? sidewaysOf(event) : 0;
    if (direction && adjust(direction)) {
      event.preventDefault();
      event.stopImmediatePropagation();
      return;
    }
    cursor.onKey(event);
  }

  function pickTab(id) {
    if (!id || id === tab) return;
    tab = id;
    G.Audio.sfx('select');
    draw(true);
  }

  // ---------------- drawing ----------------
  /** The control on a row's right. */
  function rowControl(row, shown) {
    if (row.kind === 'toggle')
      return html`<${PowerToggle}
        on=${row.on}
        label=${row.on ? row.onText : row.offText}
        cursor=${shown}
        onPress=${() => change(row.flip)}
      />`;
    if (row.kind === 'slider')
      return html`<${SliderTrack}
        share=${(row.now - row.min) / (row.max - row.min)}
        readout=${row.readout}
        cursor=${shown}
        range=${{ min: row.min, max: row.max, now: row.now }}
        onChange=${(share) => {
          const steps = Math.round((share * (row.max - row.min)) / row.step);
          row.set(row.min + steps * row.step);
          draw();
        }}
      />`;
    if (row.kind === 'choice') {
      const picked = row.options.find((option) => option.value === row.value) || row.options[0];
      return row.options.length > 2
        ? html`<${Cycler}
            label=${picked.label}
            width=${LAYOUT.cyclerWidth}
            cursor=${shown}
            onStep=${(direction) => stepChoice(row, direction)}
          />`
        : html`<${ToggleButtons}
            options=${row.options}
            picked=${row.value}
            cursor=${shown}
            onPick=${(value) => value !== row.value && change(() => row.pick(value))}
          />`;
    }
    if (row.kind === 'key') {
      const waiting = capturing === row.action;
      return html`<${GlitchButton}
        id=${row.id}
        label=${waiting ? 'Press a key…' : row.keys}
        width=${LAYOUT.keyWidth}
        height=${LAYOUT.button.height}
        fontSize=${LAYOUT.button.fontSize}
        focused=${shown || waiting}
        pressCount=${cursor.keyPressCountOf(row.id)}
        onPress=${() => startCapture(row.action)}
      />`;
    }
    if (row.kind === 'info')
      return html`<span class="settings-info" translate=${row.playerText ? 'no' : undefined}>${row.value}</span>`;
    return null;
  }

  function ActionButtons({ row }) {
    return html`<div class="settings-buttons">
      ${row.buttons.map(
        (button) =>
          html`<span key=${button.id} class="settings-button" data-legal=${button.legal ? '' : undefined}>
            <${CursorButton}
              cursor=${cursor}
              id=${button.id}
              label=${button.label}
              look="glitch"
              intent=${button.intent || 'neutral'}
              width=${smallButtonWidth(button.label)}
              height=${LAYOUT.button.height}
              fontSize=${LAYOUT.button.fontSize}
              disabled=${!!button.disabled}
              onPress=${() => {
                button.onPress();
                if (showing) draw();
              }}
            />
          </span>`
      )}
    </div>`;
  }

  function Row({ row }) {
    if (row.kind === 'heading') return html`<div class="settings-heading">${row.label}</div>`;
    if (row.kind === 'note') return html`<p class=${'settings-note' + (row.warn ? ' is-warning' : '')}>${row.text}</p>`;
    const takesCursor = VALUE_KINDS.includes(row.kind),
      shown = takesCursor && cursor.isShownOn(row.id),
      // a button.glitch shows the cursor by its own focus look, so its row draws no cursor bar
      bar = shown && row.kind !== 'key';
    const label = html`<span class="settings-label">${row.label}</span>`;
    return html`<div
      class=${'settings-row' + (row.kind === 'action' ? ' is-action' : '')}
      style=${{ minHeight: px(LAYOUT.rowHeight) }}
      data-setting=${row.id}
      data-row-kind=${row.kind}
      data-cursor-id=${takesCursor ? row.id : undefined}
      data-cursor-shown=${shown ? '' : undefined}
      onMouseEnter=${() => takesCursor && cursor.hover(row.id)}
      onMouseLeave=${() => takesCursor && cursor.hover(null)}
    >
      ${row.kind === 'action' ? html`<${ActionButtons} row=${row} />` : html`${label}${rowControl(row, shown)}`}
      ${bar ? html`<${CursorBar} height=${LAYOUT.rowHeight} />` : null}
    </div>`;
  }

  function HintBox() {
    const at = cursor.cursorOn(),
      row = at && at !== 'back' ? rowOf(at) : null;
    if (row) hintRow = row; // the mouse leaving every row keeps the last hint
    return html`<div
      class="panel-clean settings-hint"
      data-hint-box
      style=${{
        left: px(HINT_BOX.left),
        top: px(HINT_BOX.top),
        width: px(HINT_BOX.width),
        height: px(HINT_BOX.height),
      }}
    >
      <div class="settings-hint-title">${hintRow.label}</div>
      <div class="settings-hint-text">${hintRow.hint || ''}</div>
    </div>`;
  }

  // version: the draw's count, handed down so the hint box draws again on each draw (it takes no other props)
  function Screen({ version }) {
    if (!showing) return null;
    return html`<div class="pm-stage tabbed-window-stage">
      <${TabbedWindow}
        cursor=${cursor}
        title="Settings"
        tabs=${TABS}
        open=${tab}
        onTab=${pickTab}
        onBack=${() => {
          G.Audio.sfx('back');
          close();
        }}
        contentWidth=${LAYOUT.rowsWidth}
        aside=${html`<${HintBox} version=${version} />`}
      >
        <div class="settings-rows">${rows.map((row) => html`<${Row} key=${row.id} row=${row} />`)}</div>
      </${TabbedWindow}>
    </div>`;
  }

  // the version changes on every draw: the signals' Preact hook skips a component whose props did not change
  let drawCount = 0;
  /** Reads the open tab's rows again and draws. newTab: the cursor goes to the tab's first row and the hint resets. */
  function draw(newTab) {
    rows = showing ? ROWS_OF[tab]() : [];
    if (newTab) {
      hintRow = NO_HINT;
      cursor.moveTo(firstItem());
    }
    preact.render(html`<${Screen} version=${++drawCount} />`, host);
  }

  // ---------------- open and close ----------------
  function init() {
    $('btn-settings').innerHTML = G.Icons.html('gear', 20);
    $('btn-settings').onclick = () => open();
    $('btn-pause-settings').onclick = () => open('sound');
    // Fullscreen (if the browser allows it; on iPhone, how to get it).
    if (canFull() || iosTip()) {
      $('btn-full').classList.remove('hidden');
      $('btn-full').innerHTML = G.Icons.html('full', 20);
      $('btn-full').onclick = toggleFull;
    }
    addEventListener('keydown', onKey);
  }

  /** Opens on a tab ('gfx', 'ctl', 'sound', 'acc', 'about'), or the last one. */
  function open(tabId) {
    if (tabId) tab = tabId;
    // From the Main Menu: the top bar (counters) stays, the bottom bar gives way to the window's Back.
    if (G.UI.isOpen('scr-menu')) {
      G.UI.chrome(false);
      $('topbar').classList.remove('hidden');
      G.UI.refreshCoins();
    }
    accountMessage = '';
    showing = true;
    settingsScreen.classList.remove('hidden');
    fitStage();
    draw(true);
  }
  function close() {
    if (!showing) return;
    showing = false;
    capturing = null;
    draw();
    settingsScreen.classList.add('hidden');
    if (G.UI.isOpen('scr-menu')) G.UI.chrome(true);
  }

  /** Sign out (a run in progress is abandoned). */
  async function leave() {
    if (
      G.DB.guest &&
      !(await G.UI.ask("You're a guest: all your progress will be lost. Log out?", {
        title: 'Sign out',
        ok: 'Sign out',
        intent: 'negative',
      }))
    )
      return;
    if (G.Game.state !== 'ui') G.Game.quit && G.Game.quit();
    G.Audio.music(null);
    G.DB.logout().then(() => G.Flow.toLogin());
  }

  return {
    init,
    open,
    close,
    get isOpen() {
      return isOpen();
    },
  };
})();
