// tools/smokes/lib/pause-menu.js: steps the Poke Ball pause menu tests share (#213, from #88, #89, #91, #83; spec
// docs/PAUSE-MENU.md). The run: Squirtle leads, Bulbasaur in slot 2, slot 3 empty, Charmander in slot 4 (the gap shows
// an empty frame and makes the arrows skip it). The tests run at 1920 x 1080, the stage's authored size (scale 1).
'use strict';
const { startTestRun, waitUntil, pollUntil, waitFrames, isPauseMenuSettled, openPauseMenu } = require('./setup.js');

const MENU = Object.freeze({
  viewport: { width: 1920, height: 1080 },
  team: [7, 1, null, 4], // Squirtle, Bulbasaur, an empty slot, Charmander
  exhaustedFatigue: 0.85, // past the 80% where the down arrow shows (#139 8c part 3)
  restPoint: { x: 5, y: 5 }, // a window corner with no button, card or tooltip anchor
  smallWindow: { width: 1280, height: 720 }, // a window the 1920 x 1080 stages scale down into (2 / 3)
  scaleDigits: 3,
  settledFrames: 2,
  // the key is read on the next frame and each step timer lands on a frame: up to six frames late is still on time, a
  // frame being as long as this page draws them (#213: a fixed 100 ms, six 60 fps frames, failed on the work laptop)
  timerSlackFrames: 6,
  fastestFrameMs: 1000 / 60,
  closingFrames: 15, // past the 0.16 s closing: a menu still open after these is staying open
});

/**
 * Starts the menu run (menu shut). Options: exhaustedLead (the lead's copy at 85% fatigue) and upgradedLead (the
 * lead's copy holds every #97 upgrade at its top level). Either gives the lead a Pokebox copy; without them the team
 * is plain species with no copies.
 */
async function startMenuRun(page, { exhaustedLead = false, upgradedLead = false } = {}) {
  if (!exhaustedLead && !upgradedLead) return startTestRun(page, { team: [...MENU.team] });
  await page.evaluate(
    ({ team, fatigue, upgraded }) => {
      const save = G.DB.save,
        lead = G.Copies.add(save, { dex: team[0], from: 'debug' }),
        leadUid = G.Copies.longId(lead.u);
      if (upgraded)
        for (const upgrade of G.Upgrades.LIST) G.Copies.setUpgradeLevel(save, leadUid, upgrade.id, upgrade.levels);
      if (fatigue != null) G.Copies.setFatigue(save, leadUid, fatigue);
      const slots = team.map((dex) => (dex == null ? null : { dex, shiny: false }));
      slots[0].uid = leadUid;
      save.team = [...slots, ...Array(6 - slots.length).fill(null)];
      save.partner = team[0];
      save.partnerShiny = false;
    },
    { team: MENU.team, fatigue: exhaustedLead ? MENU.exhaustedFatigue : null, upgraded: upgradedLead }
  );
  return startTestRun(page, { team: null });
}

/** The menu run with the pause menu fully open. */
async function openMenuRun(page, options) {
  await startMenuRun(page, options);
  await openPauseMenu(page);
}

/** Shuts and reopens the menu at once (the game stays paused), so its panels read the run again. */
async function reopenPauseMenu(page) {
  await page.evaluate(() => {
    G.PauseMenu.hideNow();
    G.PauseMenu.open();
  });
  await waitUntil(page, isPauseMenuSettled);
}

/** Clicks Settings on the menu and waits until it is up for a frame or two: the game marks the Esc that closes
 *  Settings as spent only once a frame has run with Settings open, and no player presses Esc in that same frame. */
async function openSettingsOverMenu(page) {
  await page.click('.pm-button[data-action="settings"]');
  await waitUntil(page, () => G.SettingsUI.isOpen);
  await waitFrames(page, MENU.settledFrames);
}

/** Waits until the ball's buttons have stopped sliding (End Run's question slides them in and out). */
function waitButtonsSettled(page) {
  return waitUntil(page, () => document.querySelector('.pm-buttons').getAnimations({ subtree: true }).length === 0);
}

/** Whether menu steps designed to take designedMs finished on time: no sooner, and at most timerSlackFrames frames
 *  later, a frame as long as the mean of frameStamps (the page's own frame times over the same stretch, never shorter
 *  than a 60 fps frame). Returns { onTime, frameMs } so a failure can say how long the frames were. */
function finishedOnTime(tookMs, designedMs, frameStamps) {
  const frames = frameStamps.length - 1;
  const measuredMs = frames > 0 ? (frameStamps[frames] - frameStamps[0]) / frames : MENU.fastestFrameMs;
  const frameMs = Math.max(MENU.fastestFrameMs, measuredMs);
  return { onTime: tookMs >= designedMs && tookMs <= designedMs + MENU.timerSlackFrames * frameMs, frameMs };
}

async function moveMouseToRest(page) {
  await page.mouse.move(MENU.restPoint.x, MENU.restPoint.y);
}

/** The menu as the tests see it: state, opening steps, the ball's buttons and focus, the panels shown, the HUD. */
function readMenu(page) {
  return page.evaluate(() => {
    const layer = document.querySelector('.pause-menu');
    const visible = (element) => {
      const box = element.getBoundingClientRect(),
        style = getComputedStyle(element);
      return box.width > 0 && box.height > 0 && style.opacity > 0.95 && box.right > 0 && box.left < innerWidth;
    };
    const focused = document.querySelector('.pm-button.focused');
    return {
      state: G.Game.state,
      open: G.PauseMenu.isOpen(),
      closing: G.PauseMenu.isClosing(),
      fullyOpen: G.PauseMenu.isFullyOpen(),
      asking: G.PauseMenu.isAsking(),
      steps: [1, 2].filter((step) => layer.classList.contains('pm-step' + step)),
      ballShown: visible(document.querySelector('.pm-centre')),
      buttons: [...document.querySelectorAll('.pm-buttons > .pm-button')].map((button) => button.textContent.trim()),
      buttonsShown: getComputedStyle(document.querySelector('.pm-buttons')).opacity > 0.95,
      panels: [...document.querySelectorAll('.pm-panel')].filter(visible).map((panel) => panel.dataset.panel),
      focus: focused ? focused.textContent.trim() : null,
      hudOpacity: +getComputedStyle(document.querySelector('.hud-overlay')).opacity,
      hudVisibility: getComputedStyle(document.querySelector('.hud-overlay')).visibility,
      settingsOpen: G.SettingsUI.isOpen,
      oldPauseScreen: G.UI.isOpen('scr-pause'),
      askDialog: G.UI.isOpen('scr-ask'),
    };
  });
}

/** Counts world frames (G.Projectiles.draw runs once per render) and HUD reads (G.HudOverlay.sync) from now on. */
function countRedraws(page) {
  return page.evaluate(() => {
    window.__redraws = { world: 0, hud: 0 };
    if (window.__redrawsWrapped) return;
    window.__redrawsWrapped = true;
    const drawWorld = G.Projectiles.draw,
      syncHud = G.HudOverlay.sync;
    G.Projectiles.draw = function () {
      window.__redraws.world++;
      return drawWorld.apply(this, arguments);
    };
    G.HudOverlay.sync = function () {
      window.__redraws.hud++;
      return syncHud.apply(this, arguments);
    };
  });
}

/** The counts since countRedraws, after `frameCount` more browser frames. */
function readRedrawsAfter(page, frameCount) {
  return page.evaluate(async (frames) => {
    for (let frame = 0; frame < frames; frame++) await new Promise((resolve) => requestAnimationFrame(resolve));
    return { ...window.__redraws };
  }, frameCount);
}

/** The stage fit a window size should give (the kit's fitToStage, #104b), rounded for comparing. */
const expectedStageScale = (size) =>
  +Math.min(size.width / MENU.viewport.width, size.height / MENU.viewport.height).toFixed(MENU.scaleDigits);

/** Resizes the window and returns a screen's stage fit (--pm-scale on its root), rounded, once it has settled. */
async function stageScaleAt(page, selector, size) {
  await page.setViewportSize(size);
  const readScale = () =>
    page.evaluate(
      (rootSelector) => Number(document.querySelector(rootSelector).style.getPropertyValue('--pm-scale')),
      selector
    );
  const settled = await pollUntil(
    page,
    readScale,
    (scale) => +scale.toFixed(MENU.scaleDigits) === expectedStageScale(size),
    'the stage fit at ' + size.width + ' x ' + size.height
  ).catch(() => null);
  return +(settled === null ? await readScale() : settled).toFixed(MENU.scaleDigits);
}

/** The Pokemon detail panel and the team panel: who is shown, and the shown member's numbers to compare with. */
function readDetail(page) {
  return page.evaluate(() => {
    const detail = document.querySelector('.pm-detail'),
      fill = detail.querySelector('.hud-lifebar-fill'),
      fillScale = /scaleX\(([0-9.]+)\)/.exec((fill && fill.style.transform) || ''),
      member = G.Game.roster.find((each) => each.teamSlot === +detail.dataset.slot),
      cards = [...document.querySelectorAll('.pm-team-card')];
    return {
      slot: +detail.dataset.slot,
      fieldSlot: G.Game.player.teamSlot,
      name: detail.querySelector('.pm-detail-name').textContent,
      level: detail.querySelector('.pm-detail-lv').textContent,
      hpText: detail.querySelector('.pm-detail-hp').textContent.trim(),
      hpFill: fillScale ? +fillScale[1] : null,
      topColour: detail.querySelector('.pm-detail-top').getAttribute('fill'),
      bottomColour: detail.querySelector('.pm-detail-bottom').getAttribute('fill'),
      layers: ['start', 'now', 'run'].filter((layer) => detail.querySelector('.pm-hex-' + layer)),
      moveRows: detail.querySelectorAll('.pm-move').length,
      cards: cards.length,
      emptyFrames: document.querySelectorAll('.pm-team-empty').length,
      cardsWithShownStroke: cards.filter((card) => card.querySelector('.pm-face-shown')).length,
      teamShown: +document.querySelector('.pm-team').dataset.shown,
      member: {
        name: member.mon.name,
        level: String(member.level),
        hpText: Math.ceil(member.hp) + ' / ' + Math.round(member.maxHp),
        hpFraction: member.hp / member.maxHp,
        moves: (member.slots.length ? member.slots : member.moves.map((move) => [move])).flat().length,
        topColour: G.U.TYPE_COLOR[member.mon.types[0]],
        bottomColour: G.U.TYPE_COLOR[member.mon.types[1] || member.mon.types[0]],
      },
    };
  });
}

/**
 * The stat hex on the detail panel: each corner's shown number with the final stat it should show and the hover line
 * it should read; the edge number and where its label sits against the middle of the HP to Atk side; whether the
 * outer line is open there; how far HP's level 1 point reaches (a share of the radius); the level 1 fill and the
 * first type's colour.
 */
function readHex(page) {
  return page.evaluate(() => {
    const detail = document.querySelector('.pm-detail'),
      member = G.Game.roster.find((each) => each.teamSlot === +detail.dataset.slot);
    const statIndex = { HP: 0, Atk: 1, Def: 2, SpA: 3, SpD: 4, Spe: 5 };
    const incKey = { 1: 'atk', 2: 'def', 3: 'spa', 4: 'spd', 5: 'spe' };
    const finalStat = (index) =>
      index === 0
        ? Math.round(member.maxHp) // HP: the game's number, after HP_SCALAR
        : Math.round(
            G.Stats.statValue(
              member.raisedBaseStat(index), // the species base raised by the copy's #97 upgrades
              member.level,
              member.statIv(index),
              member.statEv(index),
              member.statNat(index)
            ) *
              (1 + Math.max(0, member.incOf(incKey[index])))
          );
    const hexBox = detail.querySelector('.pm-hex'),
      centreY = hexBox.offsetHeight / 2 + 4,
      radius = +hexBox.dataset.radius,
      edgeLabel = hexBox.querySelector('.pm-hex-edge');
    const probe = document.createElement('div');
    probe.style.color = G.U.TYPE_COLOR[member.mon.types[0]];
    document.body.appendChild(probe);
    const typeColour = getComputedStyle(probe).color;
    probe.remove();
    return {
      corners: [...detail.querySelectorAll('.pm-hex-label')].map((label) => {
        const index = statIndex[label.dataset.stat];
        return {
          stat: label.dataset.stat,
          shown: label.querySelector('.pm-hex-value').textContent.trim(),
          expected: String(finalStat(index)),
          expectedTip:
            'Base: ' + member.mon.stats[index] + ', IV: ' + member.statIv(index) + ', EV: ' + member.statEv(index),
        };
      }),
      edge: +hexBox.dataset.edge,
      edgeLabel: edgeLabel.textContent.trim(),
      edgeLabelAt: [parseFloat(edgeLabel.style.left), parseFloat(edgeLabel.style.top)],
      sideMiddle: [
        hexBox.offsetWidth / 2 + (radius * Math.cos(-Math.PI / 6)) / 2,
        centreY - radius / 2 - (radius * 0.5) / 2,
      ],
      edgeOpen: !/Z\s*$/.test(hexBox.querySelector('.pm-hex-ring.is-edge').getAttribute('d')),
      hpStartReach: (centreY - +hexBox.querySelector('.pm-hex-start').getAttribute('points').split(/[ ,]/)[1]) / radius,
      startFill: detail.querySelector('.pm-hex-start').style.fill,
      typeColour,
    };
  });
}

/** The team slots that hold a member, in order (the arrows and keys step through these). */
const filledSlots = (page) =>
  page.evaluate(() => G.Game.roster.map((member) => member.teamSlot).sort((first, second) => first - second));

/** Gives the field Pokemon Tackle (Physical) and Growl (Status, a stat move) beside its Water Gun (Special). */
function giveAllMoveClasses(page) {
  return page.evaluate(() => {
    G.Game.player.addMove('tackle');
    G.Game.player.addMove('growl');
  });
}

/** Team cards taken this run (#83, G.Debug.cards): id and picks. With giveAllMoveClasses they fill Cards Taken with a
 *  Gate row (Growl is a stat move), a Bench Regeneration row (a team of three) and Vitamins by name (Protein). */
const SEEDED_CARDS = [
  ['damage', 2],
  ['cooldown', 2],
  ['ailment', 3],
  ['vitamins:atk', 2],
  ['gate', 2],
  ['regen', 1],
  ['chain', 1],
];

function seedTeamCards(page) {
  return page.evaluate((cards) => {
    for (const [id, picks] of cards) G.Debug.cards(id, picks);
  }, SEEDED_CARDS);
}

module.exports = {
  MENU,
  seedTeamCards,
  startMenuRun,
  openMenuRun,
  reopenPauseMenu,
  moveMouseToRest,
  openSettingsOverMenu,
  waitButtonsSettled,
  readMenu,
  countRedraws,
  readRedrawsAfter,
  expectedStageScale,
  stageScaleAt,
  readDetail,
  readHex,
  filledSlots,
  giveAllMoveClasses,
  finishedOnTime,
};
