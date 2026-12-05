// tools/smokes/lib/hud.js: steps the HTML HUD tests share (#213, from smoke-hud-overlay.js; docs/HUD-STYLE.md). The HUD
// has fixed pixel sizes measured at 1080p, so every HUD test runs in a 1920 x 1080 window (HUD_VIEWPORT). The older
// panels' expected numbers are hand-copied from HUD-STYLE; the roster, the bags and the DPS panel's place read their
// panel's own layout tables (#218, decision 2026-12-02-213-the-retune-test).
'use strict';
const { startTestRun, waitUntil } = require('./setup.js');

const HUD_VIEWPORT = Object.freeze({ width: 1920, height: 1080 });
// #62 character info panel, HUD-STYLE "Panel sizes at 1080p" hand-copied: x from the screen centre (960), y from the
// bottom edge (1080) to the piece's bottom. Screen top = 1080 - y - height.
const PANEL = Object.freeze({
  life: { left: 960 - 252, top: 1080 - 140 - 24, width: 462 },
  portrait: { left: 960 - 281 - 58, top: 1080 - 36 - 116, size: 116 },
  slots: [
    { left: 744, top: 1080 - 84 - 44 },
    { left: 960, top: 1080 - 84 - 44 },
    { left: 744, top: 1080 - 36 - 44 },
    { left: 960, top: 1080 - 36 - 44 },
  ],
  slotWidth: 210,
  slotHeight: 44, // the rip's 44 rows (Jess, 2026-11-10)
  well: 36,
  chip: { left: 960 - 244, top: 1080 - 172 - 24, width: 70, height: 24 },
  prompt: { top: 1080 - 304 - 48, height: 48, centre: 960 - 21 }, // above the four chip lines (#76)
  // #76: chip lines, as tops: the bad band at y 172 and 202, the good band at 238 and 268
  chipLineTops: { bad: [1080 - 172 - 24, 1080 - 202 - 24], good: [1080 - 238 - 24, 1080 - 268 - 24] },
  item: { left: 960 + 222, top: 1080 - 74 - 40, size: 40 }, // right of the slots (swapped with Lv, 2026-11-10)
  coin: { right: 960 - 260, top: 1080 - 160 - 32, size: 32 }, // 12 px below the chips' line
  levelRight: 960 - 351, // left of the portrait, right-aligned (swapped with the held item)
  hpTextLeft: 960 + 218,
  timerCentre: 960 - 3,
  bondPink: '#ff8ad8',
  slotGrid: 'url(#hud-slot-grid)', // the B2 grid, dark squares 50% larger (Jess, 2026-11-10)
  parFill: 'rgb(239, 173, 0)', // #efad00
  badPoisonShade: 'rgb(57, 16, 66)', // #391042
  attackFill: 'rgb(239, 204, 24)', // the Attack stat colour
  // SV Base, as computed colours (HUD-STYLE "Type colours")
  typeBase: {
    normal: 'rgb(159, 161, 159)',
    fire: 'rgb(230, 40, 41)',
    water: 'rgb(41, 128, 239)',
    grass: 'rgb(63, 161, 41)',
    electric: 'rgb(250, 192, 0)',
    ice: 'rgb(61, 206, 243)',
    fighting: 'rgb(255, 128, 0)',
    poison: 'rgb(145, 65, 203)',
    ground: 'rgb(145, 81, 33)',
    flying: 'rgb(129, 185, 239)',
    psychic: 'rgb(239, 65, 121)',
    bug: 'rgb(145, 161, 25)',
    rock: 'rgb(175, 169, 129)',
    ghost: 'rgb(112, 65, 112)',
    dragon: 'rgb(80, 96, 225)',
    dark: 'rgb(98, 77, 78)',
    steel: 'rgb(96, 161, 184)',
    fairy: 'rgb(239, 112, 239)',
  },
});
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
        const card = G.UI.isOpen('scr-levelup') && document.querySelector('#cards .card');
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
      const card = !window.__holdCards && G.UI.isOpen('scr-levelup') && document.querySelector('#cards .card');
      if (card) card.click();
    }, everyMs);
    return player.slots.map((group) => group.length);
  }, HUD.keepEveryMs);
}

/** The character info panel (.hud-player): boxes, move slots, chips, the Shake Off prompt, item, Silver, level and
 *  timer; null when it is not shown. */
function readPlayerPanel(page) {
  return page.evaluate(() => {
    const panel = document.querySelector('.hud-player');
    if (!panel) return null;
    const box = (selector) => {
      const element = panel.querySelector(selector);
      if (!element) return null;
      const rect = element.getBoundingClientRect();
      return { left: rect.left, top: rect.top, right: rect.right, width: rect.width, height: rect.height };
    };
    const text = (selector) => {
      const element = panel.querySelector(selector);
      return element ? element.textContent.trim() : null;
    };
    const slots = [...panel.querySelectorAll('.hud-slot')].map((slot) => {
      const rect = slot.getBoundingClientRect();
      return {
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        active: slot.classList.contains('is-active'),
        cursors: slot.querySelectorAll('.hud-cursor').length,
        wells: [...slot.querySelectorAll('.hud-well')].map((well) => well.getBoundingClientRect().width),
        icons: slot.querySelectorAll('.hud-well-disc img').length,
        glyphs: [...slot.querySelectorAll('.hud-well-disc img')].map((image) => image.getAttribute('src')),
        discs: [...slot.querySelectorAll('.hud-well-disc')].map((disc) => getComputedStyle(disc).backgroundColor),
        badges: slot.querySelectorAll('.hud-well-badge').length,
        wipes: [...slot.querySelectorAll('.hud-well-shade')].map((shade) => shade.style.getPropertyValue('--wipe')),
        key: slot.querySelector('.hud-slot-key').textContent,
        fills: [...slot.querySelectorAll('rect')].map((shapeRect) => shapeRect.getAttribute('fill').toLowerCase()),
      };
    });
    const chips = [...panel.querySelectorAll('.hud-chip')].map((chip) => {
      const rect = chip.getBoundingClientRect(),
        pixels = [...chip.querySelectorAll('.hud-chip-shape rect')],
        shade = pixels[0] ? getComputedStyle(pixels[0]).fill : null,
        fillPixel = pixels.find((pixel) => getComputedStyle(pixel).fill !== shade);
      return {
        label: chip.textContent.trim(),
        left: rect.left,
        top: rect.top,
        width: rect.width,
        height: rect.height,
        fill: fillPixel ? getComputedStyle(fillPixel).fill : null,
        shade,
        cornerCut: !!pixels[0] && Number(pixels[0].getAttribute('x')) > 0, // the top row starts in from the side
        timer: !!chip.querySelector('.hud-chip-timer'),
      };
    });
    return {
      life: box('.hud-life svg'),
      portrait: box('.hud-portrait'),
      face: panel.querySelector('.hud-portrait-face img')?.getAttribute('src'),
      exp: panel.querySelector('.hud-portrait').style.getPropertyValue('--exp'),
      slots,
      chips,
      prompt: box('.hud-prompt'),
      promptText: text('.hud-prompt-text'),
      item: box('.hud-item'),
      itemName: text('.hud-item-name'),
      coin: box('.hud-silver-coin'),
      silver: text('.hud-silver-count'),
      level: text('.hud-lv-number'),
      rattling: !!panel.querySelector('.hud-lv-number.is-rattling'),
      levelBox: box('.hud-lv-number'),
      hpText: text('.hud-hp-text'),
      hpTextBox: box('.hud-hp-text'),
      timer: box('.hud-timer'),
      timerText: text('.hud-timer'),
    };
  });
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
        rings: circle.querySelectorAll('.cursor-ring').length,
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
  startDpsRun,
  readDpsPanel,
  finishedDpsSeconds,
  readMapPanel,
  startMapRun,
  PANEL,
  enterGymFar,
  readBossBar,
  startPanelRun,
  readPlayerPanel,
  chipLabels,
  startRosterRun,
  readRoster,
};
