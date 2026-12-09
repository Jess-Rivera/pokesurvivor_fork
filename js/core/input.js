/* ============ input.js — keyboard and mouse (touch is in touch.js) ============
 * Physical keys resolve through an ACTION layer so the gameplay controls can be
 * remapped (Settings -> Controls). An action (e.g. 'attack_1', 'cycle_next',
 * 'pause', 'move_up') maps to one or more key codes; the game asks for actions,
 * not raw keys. Defaults match the classic layout (WASD/arrows, 1-4, Q/E, P/Esc).
 *
 * Only GAMEPLAY controls go through the action layer. The contextual menu keys
 * (Esc to go back, Enter/Space to skip a cinematic) stay as raw tap() checks:
 * they are tied to on-screen labels, not remappable. 'reroll' is the one menu
 * key the player can bind (#228): the level-up cards and the run shops read it.
 *
 * Bindings are saved per device via G.Settings ('keybinds'), like the other
 * controls; they are not stored in the cloud account.
 */
G.Input = (() => {
  const down = new Set();
  const pressed = new Set(); // cleared every frame
  let mx = 0,
    my = 0,
    mdown = false;

  // Layout presets (slice E1, Jess 2026-10-20): action -> list of key codes (lowercased e.code).
  //   compact  the default: one hand on WASD, the other on IJKL (skills) and H (Shake off); 1-6 pick a team slot, Z / C cycle the team
  //   full     full keyboard: WASD, 1-6 team slots, Z / C, NUM1-4 skills, NUM+ Shake off
  // Space is the dodge in both layouts.
  const COMMON = {
    dodge: ['space'],
    move_up: ['keyw', 'arrowup'],
    move_down: ['keys', 'arrowdown'],
    move_left: ['keya', 'arrowleft'],
    move_right: ['keyd', 'arrowright'],
    cycle_prev: ['keyq'],
    cycle_next: ['keye', 'tab'],
    pause: ['keyp', 'escape'],
    swap_prev: ['keyz'],
    swap_next: ['keyc'],
    swap_1: ['digit1'],
    swap_2: ['digit2'],
    swap_3: ['digit3'],
    swap_4: ['digit4'],
    swap_5: ['digit5'],
    swap_6: ['digit6'],
    reroll: ['keyr'],
    bond: ['keyb'],
  };
  const PRESETS = {
    compact: Object.assign({}, COMMON, {
      attack_1: ['keyi', 'numpad1'],
      attack_2: ['keyj', 'numpad2'],
      attack_3: ['keyk', 'numpad3'],
      attack_4: ['keyl', 'numpad4'],
      shake_off: ['keyh'],
    }),
    full: Object.assign({}, COMMON, {
      attack_1: ['numpad1'],
      attack_2: ['numpad2'],
      attack_3: ['numpad3'],
      attack_4: ['numpad4'],
      shake_off: ['numpadadd'],
    }),
  };
  const DEFAULTS = PRESETS.compact;
  // The order and labels used by the Settings rebind screen.
  const ACTIONS = [
    'move_up',
    'move_down',
    'move_left',
    'move_right',
    'dodge',
    'attack_1',
    'attack_2',
    'attack_3',
    'attack_4',
    'cycle_prev',
    'cycle_next',
    'pause',
    'swap_prev',
    'swap_next',
    'swap_1',
    'swap_2',
    'swap_3',
    'swap_4',
    'swap_5',
    'swap_6',
    'shake_off',
    'reroll',
    'bond',
  ];

  // Keys that must never be bound (would soft-lock or fight the browser).
  const RESERVED = new Set([
    'f5',
    'f11',
    'f12',
    'escape',
    'metaleft',
    'metaright',
    'controlleft',
    'controlright',
    'altleft',
    'altright',
  ]);

  let binds = loadBinds();

  function loadBinds() {
    const b = {};
    for (const a of ACTIONS) b[a] = DEFAULTS[a].slice();
    try {
      const saved = G.Settings && G.Settings.get('keybinds');
      if (saved && typeof saved === 'object') {
        for (const a of ACTIONS) if (Array.isArray(saved[a])) b[a] = saved[a].slice();
        // An action added after the player saved their keys (shake_off, reroll, bond) takes its default key only if no saved binding already uses it.
        for (const a of ACTIONS) {
          if (Array.isArray(saved[a])) continue;
          b[a] = b[a].filter((k) => !ACTIONS.some((o) => o !== a && Array.isArray(saved[o]) && saved[o].includes(k)));
        }
      }
    } catch (e) {
      /* defaults */
    }
    return b;
  }
  function saveBinds() {
    try {
      G.Settings.set('keybinds', binds);
    } catch (e) {
      /* no storage: the keys last this session only */
    }
  }

  function code(e) {
    return (e.code || e.key).toLowerCase();
  }

  /** True for a text field (input, textarea, select, contenteditable): the browser keeps its own keys there. */
  function typing(t) {
    return !!t && (/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName || '') || !!t.isContentEditable);
  }

  addEventListener('keydown', (e) => {
    const c = code(e);
    if (!down.has(c)) pressed.add(c);
    down.add(c);
    // Prevents the browser from scrolling with arrows/space during the game. A text field is left alone, so Tab
    // moves to the next field, Space types a space and the arrows move the cursor.
    if (!typing(e.target) && ['arrowup', 'arrowdown', 'arrowleft', 'arrowright', 'space', 'tab'].includes(c))
      e.preventDefault();
  });
  addEventListener('keyup', (e) => down.delete(code(e)));
  addEventListener('blur', () => {
    down.clear();
  });
  addEventListener('mousemove', (e) => {
    mx = e.clientX;
    my = e.clientY;
  });
  addEventListener('mousedown', () => (mdown = true));
  addEventListener('mouseup', () => (mdown = false));

  return {
    /** Player movement vector (keyboard actions or touch joystick). */
    axis() {
      const t = G.Touch && G.Touch.vector();
      if (t && (t[0] || t[1])) return t;
      let x = 0,
        y = 0;
      if (this.actionHeld('move_left')) x -= 1;
      if (this.actionHeld('move_right')) x += 1;
      if (this.actionHeld('move_up')) y -= 1;
      if (this.actionHeld('move_down')) y += 1;
      return G.U.norm(x, y);
    },

    // --- raw keys (contextual menu shortcuts, not remappable) ---
    held(c) {
      return down.has(c);
    },
    /** true only on the frame it was pressed. */
    tap(c) {
      return pressed.has(c);
    },

    // --- actions (remappable gameplay controls) ---
    /** true on the frame any key bound to `name` was pressed. */
    action(name) {
      const ks = binds[name];
      return !!ks && ks.some((k) => pressed.has(k));
    },
    /** true while any key bound to `name` is held. */
    actionHeld(name) {
      const ks = binds[name];
      return !!ks && ks.some((k) => down.has(k));
    },

    // --- rebinding API (used by settings-ui.js) ---
    get actionList() {
      return ACTIONS.slice();
    },
    bindingsOf(name) {
      return (binds[name] || []).slice();
    },
    isReserved(c) {
      return RESERVED.has(c);
    },
    /** Short display label for an action's first bound key (e.g. 'J', '1', '↑'). */
    keyLabel(name) {
      const c = (binds[name] || [])[0];
      if (!c) return '';
      const MAP = {
        arrowup: '↑',
        arrowdown: '↓',
        arrowleft: '←',
        arrowright: '→',
        space: 'Spc',
        escape: 'Esc',
        tab: 'Tab',
        enter: 'Ent',
        numpadadd: 'Num+',
      };
      if (MAP[c]) return MAP[c];
      let m;
      if ((m = /^key([a-z])$/.exec(c))) return m[1].toUpperCase();
      if ((m = /^digit(\d)$/.exec(c))) return m[1];
      if ((m = /^numpad(\d)$/.exec(c))) return 'N' + m[1];
      return c.toUpperCase();
    },
    /** Bind key `c` to `name` (removing it from any other action first). */
    rebind(name, c) {
      c = (c || '').toLowerCase();
      if (!binds[name] || RESERVED.has(c)) return false;
      for (const a of ACTIONS) binds[a] = binds[a].filter((k) => k !== c);
      binds[name] = [c];
      saveBinds();
      return true;
    },
    resetBindings() {
      this.applyPreset('compact');
    },
    /** Load a whole layout ('compact' | 'full') and save it. */
    applyPreset(name) {
      const P = PRESETS[name] || PRESETS.compact;
      binds = {};
      for (const a of ACTIONS) binds[a] = P[a].slice();
      saveBinds();
    },
    /** Keys bound to more than one action: [{ key, actions }]. */
    conflicts() {
      const seen = {},
        out = [];
      for (const a of ACTIONS) for (const k of binds[a]) (seen[k] || (seen[k] = [])).push(a);
      for (const k in seen) if (seen[k].length > 1) out.push({ key: k, actions: seen[k] });
      return out;
    },
    presets() {
      return Object.keys(PRESETS);
    },
    defaultsFor(name) {
      return (DEFAULTS[name] || []).slice();
    },

    mouse() {
      return { x: mx, y: my, down: mdown };
    },
    endFrame() {
      pressed.clear();
    },
  };
})();
