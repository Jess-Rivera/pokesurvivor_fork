// tools/smokes/lib/hud.js: steps the HTML HUD tests share (#213, from smoke-hud-overlay.js; docs/HUD-STYLE.md). The HUD
// has fixed pixel sizes measured at 1080p, so every HUD test runs in a 1920 x 1080 window (HUD_VIEWPORT). The roster,
// the bags, the DPS panel and the character info panel read their panel's own layout tables (G.HudPlayerPanel.LAYOUT
// and the rest), never hand-copied numbers (#218, decision 2026-12-02-213-the-retune-test).
'use strict';
const { startTestRun, waitUntil } = require('./setup.js');

const HUD_VIEWPORT = Object.freeze({ width: 1920, height: 1080 });
const HUD = Object.freeze({
  keepEveryMs: 20,
  unfaintableHp: 1e6,
  farBelowLeaderPx: 400, // far from the leader: no hits but the test's own
});

/** Starts a run (Squirtle, no wild spawns), opens gym N at the given loop, walks in, keeps you alive and far from the
 *  leader, takes any level card, and stops the leader from swapping or dodging. Resolves once the name bar shows. */
async function enterGymFar(page, gymNumber, loop) {
  await startTestRun(page);
  await page.evaluate(
    ([number, loopNumber]) => {
      G.Gym.debugLoop(loopNumber);
      G.Debug.gym(number);
    },
    [gymNumber, loop]
  );
  await waitUntil(page, () => !!G.GymArena.gate);
  await page.evaluate(() => G.GymArena.enterRequest());
  await waitUntil(page, () => G.GymArena.inArena && G.EnemyMgr.all().some((enemy) => enemy.boss && !enemy.dead));
  await page.evaluate(
    ({ everyMs, hp, belowPx }) => {
      setInterval(() => {
        const player = G.Game.player;
        if (player && !player.dead) {
          player.maxHp = player.hp = hp;
          player.x = G.GymArena.arena.x;
          player.y = G.GymArena.arena.y + belowPx;
        }
        const card = G.UI.isOpen('scr-levelup') && document.querySelector('#scr-levelup [data-cursor-id="card-0"]');
        if (card) card.click();
      }, everyMs);
      G.Debug.leaderAI({ swaps: false, dodges: false }); // only the test swaps
    },
    { everyMs: HUD.keepEveryMs, hp: HUD.unfaintableHp, belowPx: HUD.farBelowLeaderPx }
  );
  await waitUntil(page, () => !!document.querySelector('.hud-boss'));
}

/** The enemy name bar (.hud-boss): its name line, the bar's box, the cut pieces and the portrait circles; null when
 *  it is not shown. */
function readBossBar(page) {
  return page.evaluate(() => {
    const panel = document.querySelector('.hud-boss');
    if (!panel) return null;
    const line = panel.querySelectorAll('.hud-boss-line span'),
      bar = panel.querySelector('.hud-boss-bar svg').getBoundingClientRect(),
      pieces = [...panel.querySelectorAll('.hud-lifebar-piece')];
    return {
      name: line[0] && line[0].textContent,
      level: line[1] && line[1].textContent,
      panelTop: panel.getBoundingClientRect().top,
      barLeft: bar.left,
      barWidth: bar.width,
      barRightGap: innerWidth - bar.right,
      // a test's own hit is 30% of the bar; a leader's Life Orb costs (1% a cast) cut small pieces of their own
      barHeight: bar.height,
      label: !!panel.querySelector('.hud-hp-label'), // the old italic HP label (bar.life draws its HP as pixels)
      bigPieces: pieces.filter((piece) => piece.offsetWidth > 100).length,
      growing: !!panel.querySelector('.hud-lifebar-fill.is-growing'),
      circles: [...panel.querySelectorAll('.hud-circle')].map((circle) => {
        const box = circle.getBoundingClientRect();
        return {
          left: box.left,
          size: box.width,
          active: circle.classList.contains('is-active'),
          pulsing: circle.classList.contains('is-pulsing'),
          fainted: circle.classList.contains('is-fainted'),
          stroke: getComputedStyle(circle).borderTopColor,
          image: circle.querySelector('img').getAttribute('src'),
        };
      }),
    };
  });
}

/** Starts a run for the character info panel: Squirtle with three more moves, the first two bonded (slots: a bond of
 *  two, one, one, empty), Leftovers held, held at 140 / 300 HP and half its EXP, level cards taken unless
 *  window.__holdCards. Returns the move count per slot. */
async function startPanelRun(page) {
  await startTestRun(page, { keepAlive: false });
  return page.evaluate((everyMs) => {
    const player = G.Game.player;
    const extra = Object.keys(G.MoveDefs).filter((id) => !player.hasMove(id) && !G.MoveDefs[id].persistent);
    for (const id of extra.slice(0, 3)) player.addMove(id, true);
    player.bonds = 1;
    const option = player.bondOptions();
    if (option) player.fuse(option.loose.slice(0, 2));
    player.bonds = 0;
    player.setActive(0, true);
    player.item = 'leftovers';
    setInterval(() => {
      const active = G.Game.player;
      if (!active || active.dead) return;
      active.maxHp = 300;
      active.hp = 140;
      active.xp = active.xpNext * 0.5;
      const card =
        !window.__holdCards &&
        G.UI.isOpen('scr-levelup') &&
        document.querySelector('#scr-levelup [data-cursor-id="card-0"]');
      if (card) card.click();
    }, everyMs);
    return player.slots.map((group) => group.length);
  }, HUD.keepEveryMs);
}

/** The character info panel (.hud-player, #218): boxes, the bar and its EXP strip, move slots and wells, chips, the
 *  Shake Off prompt, item, Silver, Lv, bond and timer, with the faces they use; null when it is not shown. Every box is
 *  in screen pixels. */
function readPlayerPanel(page) {
  return page.evaluate(() => {
    const panel = document.querySelector('.hud-player');
    if (!panel) return null;
    const rectOf = (element) => {
      if (!element) return null;
      const rect = element.getBoundingClientRect();
      const { left, top, right, bottom, width, height } = rect;
      return { left, top, right, bottom, width, height };
    };
    const box = (selector) => rectOf(panel.querySelector(selector));
    const text = (selector) => {
      const element = panel.querySelector(selector);
      return element ? element.textContent.trim().replace(/\s+/g, ' ') : null;
    };
    const fontOf = (selector) => {
      const element = panel.querySelector(selector);
      return element ? getComputedStyle(element).fontFamily.split(',')[0].replace(/['"]/g, '').trim() : null;
    };
    const fillsOf = (element) =>
      [...element.querySelectorAll('rect')].map((rect) => rect.getAttribute('fill').toLowerCase());
    const slots = [...panel.querySelectorAll('.hud-slot')].map((slot) => {
      const rect = slot.getBoundingClientRect(),
        wells = [...slot.querySelectorAll('.hud-well')];
      return {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        active: slot.classList.contains('is-active'),
        filter: slot.style.filter || 'none',
        wells: wells.map((well) => {
          const wellRect = well.getBoundingClientRect();
          return { size: wellRect.width, top: wellRect.top - rect.top, right: wellRect.right, bottom: wellRect.bottom };
        }),
        icons: slot.querySelectorAll('.hud-well img').length,
        glyphs: [...slot.querySelectorAll('.hud-well img')].map((image) => image.getAttribute('src')),
        discs: wells.map((well) => getComputedStyle(well.querySelector('.well')).backgroundColor),
        badges: [...slot.querySelectorAll('.hud-well-badge')].map(rectOf),
        wipes: [...slot.querySelectorAll('.hud-well-shade')].map((shade) => shade.style.getPropertyValue('--wipe')),
        key: slot.querySelector('.hud-slot-key').textContent,
        fills: fillsOf(slot),
      };
    });
    const chips = [...panel.querySelectorAll('.chip-status')].map((chip) => {
      const rect = chip.getBoundingClientRect(),
        pixels = [...chip.querySelectorAll('rect')],
        shade = pixels[0] ? pixels[0].getAttribute('fill').toLowerCase() : null,
        fillPixel = pixels.find((pixel) => pixel.getAttribute('fill').toLowerCase() !== shade);
      return {
        label: chip.textContent.trim(),
        band: chip.closest('.hud-chip-band').classList.contains('is-good') ? 'good' : 'bad',
        left: rect.left,
        top: rect.top,
        bottom: rect.bottom,
        width: rect.width,
        height: rect.height,
        fill: fillPixel ? fillPixel.getAttribute('fill').toLowerCase() : null,
        shade,
        text: getComputedStyle(chip.querySelector('.chip-status-text')).color,
        timer: !!chip.querySelector('.chip-status-timer'),
      };
    });
    const face = panel.querySelector('.hud-portrait'),
      faceStyle = face && getComputedStyle(face);
    return {
      life: box('.hud-life'),
      barSvg: box('.hud-life svg'),
      expStrip: box('.hud-lifebar-exp'),
      portrait: box('.hud-portrait'),
      ringed: !!panel.querySelector('.portrait-ringed'),
      face: face && face.querySelector('img') ? face.querySelector('img').getAttribute('src') : null,
      splitRim: !!face && face.classList.contains('is-split-rim'),
      rims: faceStyle
        ? ['--portrait-rim', '--portrait-rim-right'].map((name) =>
            faceStyle.getPropertyValue(name).trim().toLowerCase()
          )
        : [],
      slots,
      cursors: panel.querySelectorAll('.hud-cursor').length,
      chips,
      prompt: box('.hud-prompt'),
      promptText: text('.hud-prompt-text'),
      promptFont: fontOf('.hud-prompt-text'),
      item: box('.hud-item'),
      itemName: text('.hud-item-name'),
      itemNameBox: box('.hud-item-name'),
      itemNameFont: fontOf('.hud-item-name'),
      coin: box('.hud-silver-coin'),
      silver: text('.hud-silver-count'),
      silverBox: box('.hud-silver-count'),
      silverFont: fontOf('.hud-silver-count'),
      level: text('.hud-level'),
      rattling: !!panel.querySelector('.hud-level.is-rattling'),
      levelBox: box('.hud-level'),
      levelFont: fontOf('.hud-level'),
      levelLabel: text('.hud-level-label'),
      levelLabelColour: panel.querySelector('.hud-level-label')
        ? getComputedStyle(panel.querySelector('.hud-level-label')).color
        : null,
      bond: box('.hud-bond'),
      hpText: text('.hud-hp-text'),
      hpTextBox: box('.hud-hp-text'),
      hpTextFont: fontOf('.hud-hp-text'),
      timer: box('.hud-timer'),
      timerText: text('.hud-timer'),
      timerFont: fontOf('.hud-timer'),
    };
  });
}

/** The character info panel's places and the pieces' sizes from the game (#218, the retune test): the panel's LAYOUT,
 *  the bar's art, chip.status's size, the screen's centre line and the colours the tokens hold, by name. */
function readPanelLayout(page, colourNames = []) {
  return page.evaluate((names) => {
    const toRgb = (hex) => {
      const value = parseInt(hex.slice(1, 7), 16);
      return 'rgb(' + [(value >> 16) & 255, (value >> 8) & 255, value & 255].join(', ') + ')';
    };
    const colours = {};
    for (const name of names) {
      const hex = G.Tokens.color(name);
      colours[name] = { hex: hex.toLowerCase(), rgb: toRgb(hex) };
    }
    return {
      layout: G.HudPlayerPanel.LAYOUT,
      bar: G.Lib.Bar.HP_EXP_BAR,
      chip: { width: G.Lib.Chip.STATUS_CHIP.width, height: G.Lib.Chip.CHIP.rows },
      centre: Math.floor(innerWidth / 2),
      height: innerHeight,
      colours,
    };
  }, colourNames);
}

const chipLabels = (chips) => chips.map((chip) => chip.label).join(' ');

/** Starts a run for the roster (#63): Squirtle, Pikachu, slot 3 left empty, Bulbasaur, Charmander; 3 berry slots and 2
 *  run item slots bought; no wild spawns, and no member can be hurt. Resolves once the four circles show. */
async function startRosterRun(page) {
  await page.evaluate(() => {
    const save = G.DB.save;
    save.team = [{ dex: 7 }, { dex: 25 }, null, { dex: 1 }, { dex: 4 }, null];
    save.partner = 7;
    save.berrySlots = 3;
    save.runSlots = 2;
    G.Game.startRun();
  });
  await waitUntil(page, () => G.Game.player && G.Game.state === 'playing');
  await page.evaluate(() => {
    G.Spawner.update = () => {}; // this page only: no wild spawns
    G.EnemyMgr.clear();
    for (const member of G.Game.roster) member.invuln = 1e9;
  });
  await waitUntil(page, () => document.querySelectorAll('.hud-roster-circle').length === 4);
}

/** The roster circles (#218: the run screen's top left; the pause menu's team cards are another piece) and the two
 *  bags' pockets (null when a pocket is not drawn). A circle's place is its face's box; bottom is its HP bar's. */
function readRoster(page) {
  return page.evaluate(() => {
    const circles = [...document.querySelectorAll('.hud-roster-circle')].map((circle) => {
      const face = circle.querySelector('.hud-roster-face'),
        faceBox = face.getBoundingClientRect(),
        faceStyle = getComputedStyle(face),
        shade = circle.querySelector('.hud-roster-shade');
      return {
        key: circle.querySelector('.hud-roster-key').textContent.trim(),
        dex: +face.querySelector('img').dataset.dex,
        left: faceBox.left,
        top: faceBox.top,
        size: faceBox.width,
        bottom: circle.getBoundingClientRect().bottom,
        // the field ball (the one out now): its frame's width, or 0 when the circle has none
        fieldBall: (circle.querySelector('.kit-field-ball') || { offsetWidth: 0 }).offsetWidth,
        chips: [...circle.querySelectorAll('.chip-status')].map((chip) => chip.textContent.trim()),
        chipSizes: [...circle.querySelectorAll('.chip-status')].map((chip) => {
          const box = chip.getBoundingClientRect();
          return [box.width, box.height];
        }),
        // each chip's shape colours, sorted (its fill and its shade)
        chipColours: [...circle.querySelectorAll('.chip-status')].map((chip) =>
          [...new Set([...chip.querySelectorAll('rect')].map((rect) => rect.getAttribute('fill').toLowerCase()))].sort()
        ),
        shade: shade ? +shade.dataset.shade : 0,
        shadeFrom: shade ? shade.style.getPropertyValue('--shade-from') : null,
        fainted: circle.classList.contains('is-fainted'),
        exhausted: !!face.querySelector('.portrait-exhausted'),
        splitRim: face.classList.contains('is-split-rim'),
        rims: ['--portrait-rim', '--portrait-rim-right'].map((name) =>
          faceStyle.getPropertyValue(name).trim().toLowerCase()
        ),
      };
    });
    const pocket = (kind) => {
      const element = document.querySelector('.hud-pocket.is-' + kind);
      if (!element) return null;
      const box = element.getBoundingClientRect(),
        wells = [...element.querySelectorAll('.hud-pocket-well')];
      return {
        right: box.right,
        top: box.top,
        bottom: box.bottom,
        wells: wells.length,
        filled: element.querySelectorAll('.well.is-holding').length,
        icons: element.querySelectorAll('canvas').length,
        rows: new Set(wells.map((well) => Math.round(well.getBoundingClientRect().top))).size,
        text: element.textContent.trim(),
      };
    };
    return { circles, items: pocket('items'), berries: pocket('berries') };
  });
}

/** #65: the map panel (top right), the kills line and the weather card, with what the map panel should read now. */
function readMapPanel(page) {
  return page.evaluate(() => {
    const panel = document.querySelector('.hud-map'),
      kills = document.querySelector('.hud-kills'),
      card = document.querySelector('.hud-weather');
    const killsBox = kills && kills.getBoundingClientRect();
    const timer = card && card.querySelector('.hud-weather-timer');
    return {
      panelRight: panel ? Math.round(panel.getBoundingClientRect().right) : null,
      panelTop: panel ? Math.round(panel.getBoundingClientRect().top) : null,
      lines: panel
        ? [...panel.children].filter((child) => !child.matches('.hud-weather')).map((c) => c.textContent)
        : [],
      kills: kills ? kills.textContent : null,
      killsCentre: killsBox ? Math.round((killsBox.left + killsBox.right) / 2) : null,
      card: card
        ? {
            phase: ['is-enter', 'is-exit', 'is-fade'].find((name) => card.classList.contains(name)),
            name: card.querySelector('.hud-weather-name').textContent.trim(),
            nameColour: getComputedStyle(card.querySelector('.hud-weather-name')).color,
            icon: card.querySelector('img').getAttribute('src'),
            timer: !!timer,
            timerFill: timer ? getComputedStyle(timer).backgroundImage : '',
            right: Math.round(card.getBoundingClientRect().right),
            // the icon sits between the two layers of the shape: the stripe is drawn over it
            iconBetweenLayers: [...card.children]
              .map((child) => child.tagName.toLowerCase())
              .join(' ')
              .startsWith('svg img svg'),
          }
        : null,
      expectedLevel: String(Math.floor(G.Enemies.levelForTime(G.Game.st.time))),
      expectedMap: G.T(G.World.biomeName()),
    };
  });
}

/** Starts a run for the map panel tests: no wild spawns, the player cannot be hurt, 123 kills, no weather. */
async function startMapRun(page) {
  await startTestRun(page);
  await page.evaluate(() => {
    G.Game.player.invuln = 1e9;
    G.Game.player.kills = 123;
    G.Weather.clear();
  });
}

/** Starts a run for the DPS panel tests: Squirtle (Water) in slot 1, Charmander (Fire) in slot 2, no wild spawns and
 *  no member can be hurt, so the only damage is the test's own. Resolves once the panel shows. */
async function startDpsRun(page) {
  await startTestRun(page, { team: [7, 4] });
  await page.evaluate(() => {
    for (const member of G.Game.roster) member.invuln = 1e9;
  });
  await waitUntil(page, () => !!document.querySelector('.hud-dps'));
}

/** #66: the DPS-Upgrades panel (top left): box, header, the sparkline's opaque colours and swap tick columns, the card
 *  list and the fonts; null when it is hidden. */
function readDpsPanel(page) {
  return page.evaluate(() => {
    const panel = document.querySelector('.hud-dps');
    if (!panel) return null;
    const rect = panel.getBoundingClientRect(),
      canvas = panel.querySelector('.hud-dps-spark canvas'),
      pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data,
      colours = new Set();
    let tickColumns = 0;
    // a swap tick: a faint white column from top to bottom (sampled on the top row, where the line rarely is)
    for (let x = 0; x < canvas.width; x++) {
      const top = x * 4;
      if (pixels[top + 3] > 0 && pixels[top] > 200 && pixels[top + 1] > 200 && pixels[top + 2] > 200) tickColumns++;
    }
    for (let index = 0; index < pixels.length; index += 4)
      if (pixels[index + 3] === 255)
        colours.add('#' + [0, 1, 2].map((channel) => pixels[index + channel].toString(16).padStart(2, '0')).join(''));
    return {
      left: rect.left,
      top: rect.top,
      width: Math.round(rect.width),
      name: panel.querySelector('.hud-dps-name').textContent.trim(),
      number: panel.querySelector('.hud-dps-number').textContent.trim(),
      divider: !!panel.querySelector('.hud-dps-divider'),
      cards: [...panel.querySelectorAll('.hud-dps-card')].map((row) => [
        row.querySelector('.hud-dps-card-name').textContent.trim(),
        row.querySelector('.hud-dps-card-count').textContent.trim(),
      ]),
      colours: [...colours],
      tickColumns,
      fonts: ['.hud-dps-name', '.hud-dps-number', '.hud-dps-unit'].map((selector) =>
        getComputedStyle(panel.querySelector(selector)).fontFamily.split(',')[0].replace(/['"]/g, '').trim()
      ),
    };
  });
}

/** The DPS record's finished seconds so far. */
const finishedDpsSeconds = (page) => page.evaluate(() => G.DpsHistory.finishedSeconds(G.Game.player.team.dpsHistory));

module.exports = {
  HUD_VIEWPORT,
  readPanelLayout,
  startDpsRun,
  readDpsPanel,
  finishedDpsSeconds,
  readMapPanel,
  startMapRun,
  enterGymFar,
  readBossBar,
  startPanelRun,
  readPlayerPanel,
  chipLabels,
  startRosterRun,
  readRoster,
};
