/* ============ settings.js — this device's settings ============
 * Stored in the browser (not in the account): each PC or phone has its
 * own. The volume is stored separately by audio.js.
 *
 *   quality     'auto' | 'high' | 'mid' | 'low'   effects and particles
 *   dmgNumbers  true/false                        damage numbers
 *   calm        true/false                        less shake and flashing
 *   fps         true/false                        FPS counter
 *   vignette    true/false                        darkened screen edges, run and menu world (default off, 2026-11-12)
 *   autoShake   true/false                        accessibility: Shake off taps itself at 3 taps/s (status slice E2e)
 *   showDpsPanel true/false                       the HUD's DPS-Upgrades panel during a run (#66; default on)
 *   dpsPanelOpacity 0.2 .. 1                      that whole panel's opacity, box, text and graph together (default 0.6)
 *   dpsPanelPosition 'BelowRoster' | 'NextToRoster' | 'BelowWeatherNotice' | 'CenteredRight'
 *                                                 where that panel sits (#218; default 'NextToRoster'; an unknown value
 *                                                 reads as the default)
 *   cursorTooltipDelay 0 .. 2 (0.05 steps)        seconds the pointer or the selection cursor rests on something before
 *                                                 its tooltip shows (default 0.4; #149c, #102 slider)
 *   tooltipDelayMoved true/false                  a saved 1 s (the old default) was moved to 0.4 s once (#102); absent
 *                                                 in older stores, read as false, so a later 1 s choice is kept
 *   teamBackgroundMoves true/false                the Team menu's background is animated, or one still frame (#168)
 *   levelUpStarburst true/false                   a level up plays a starburst in that background (#168)
 *   catchDetail, catchHex  true/false             the catch screen's Detail and Hex toggles, remembered (#173)
 *   keepSellDetail, keepSellHex  true/false       the keep-or-sell list's Detail and Hex toggles, remembered (#173)
 *   stick       0.8 | 1 | 1.25                    touch joystick size
 *   stickMode   'float' | 'fixed'                 joystick where you put your finger, or always in place
 *   pad         { bar, pause, stick } | null      where the buttons go on mobile (centered, in
 *                                                 proportion to the screen); set by layout-ui.js
 *
 *   G.Settings.get('quality')  ·  G.Settings.set('fps', true)  ·  G.Settings.on(fn)
 *   G.Settings.fx   effective level 0 (low) .. 2 (high), 'auto' already resolved
 */
G.Settings = (() => {
  const KEY = 'ps.settings';
  const DEF = {
    quality: 'auto',
    dmgNumbers: true,
    calm: false,
    fps: false,
    vignette: false,
    autoShake: false,
    showDpsPanel: true,
    dpsPanelOpacity: 0.6,
    dpsPanelPosition: 'NextToRoster',
    cursorTooltipDelay: 0.4,
    tooltipDelayMoved: false,
    teamBackgroundMoves: true,
    levelUpStarburst: true,
    catchDetail: false,
    catchHex: false,
    keepSellDetail: false,
    keepSellHex: false,
    stick: 1,
    stickMode: 'float',
    pad: null,
  };
  let s = Object.assign({}, DEF);
  try {
    Object.assign(s, JSON.parse(localStorage.getItem(KEY) || '{}'));
  } catch (e) {
    /* nothing */
  }
  // #102 (the plan's decision 3): the old 1 s default becomes 0.4 s once; the flag keeps a later 1 s choice
  const OLD_TOOLTIP_DELAY = 1;
  if (!s.tooltipDelayMoved) {
    if (s.cursorTooltipDelay === OLD_TOOLTIP_DELAY) s.cursorTooltipDelay = DEF.cursorTooltipDelay;
    s.tooltipDelayMoved = true;
    save();
  }
  const fns = new Set();

  // Automatic quality: starts high (medium on mobile) and drops if it stutters.
  const touchy = matchMedia('(pointer: coarse)').matches;
  let autoLevel = touchy ? 1 : 2;
  let acc = 0,
    frames = 0,
    slowT = 0,
    fastT = 0;

  function save() {
    try {
      localStorage.setItem(KEY, JSON.stringify(s));
    } catch (e) {
      /* nothing */
    }
  }
  function get(k) {
    return s[k];
  }
  function set(k, v) {
    s[k] = v;
    save();
    fns.forEach((fn) => {
      try {
        fn(k, v);
      } catch (e) {
        /* nothing */
      }
    });
  }

  /** Called by the game loop every frame (only during the game). */
  function sample(dt) {
    if (s.quality !== 'auto' || dt <= 0) return;
    acc += dt;
    frames++;
    if (acc < 1) return;
    const fps = frames / acc;
    acc = 0;
    frames = 0;
    // 3 s straight below 45 FPS: drop a level; 8 s above 57: raise.
    if (fps < 45) {
      slowT++;
      fastT = 0;
    } else if (fps > 57) {
      fastT++;
      slowT = 0;
    } else {
      slowT = fastT = 0;
    }
    if (slowT >= 3 && autoLevel > 0) {
      autoLevel--;
      slowT = 0;
    }
    if (fastT >= 8 && autoLevel < (touchy ? 1 : 2)) {
      autoLevel++;
      fastT = 0;
    }
  }

  return {
    get,
    set,
    sample,
    DEF,
    on(fn) {
      fns.add(fn);
    },
    get all() {
      return Object.assign({}, s);
    },
    get fx() {
      return s.quality === 'auto' ? autoLevel : s.quality === 'high' ? 2 : s.quality === 'mid' ? 1 : 0;
    },
    get autoLevel() {
      return autoLevel;
    },
    get touch() {
      return touchy;
    },
  };
})();
