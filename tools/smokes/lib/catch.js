// tools/smokes/lib/catch.js: steps the catch screen (#scr-catch, #173 side panels) tests share (#213). Relations only
// (docs/process/test-first.md): names and natures are read from the game's own copies, never typed here.
'use strict';
const { startTestRun, waitUntil, pollUntil } = require('./setup.js');
const { NEWEST_TOAST } = require('./toast.js');

const CATCH = Object.freeze({
  eeveeDex: 133,
  bulbasaurDex: 1,
  ownedEevees: 3,
  awayPoint: { x: 640, y: 30 }, // a spot on no face and no panel
});

/** With three Eevee owned and Detail and Hex off, starts a run and opens a catch of an Eevee. Returns the owned uids. */
async function openEeveeCatch(page) {
  await startTestRun(page);
  const owned = await page.evaluate(
    ({ dex, count }) => {
      const save = G.DB.save;
      save.belt = { size: 6, slots: ['poke', 'poke', 'poke', null, null, null], unlocked: [] };
      for (let index = 0; index < count; index++) G.Copies.add(save, { dex, from: 'other' });
      G.Settings.set('catchDetail', false);
      G.Settings.set('catchHex', false);
      G.Settings.set('keepSellHex', false);
      G.Game.openCatch({ dex, name: 'Eevee', nature: 5, natureName: 'Timid', timeFraction: 0.5 });
      return G.Copies.all(save)
        .filter((copy) => copy.speciesID === dex)
        .map((copy) => copy.pokemonUUID);
    },
    { dex: CATCH.eeveeDex, count: CATCH.ownedEevees }
  );
  await waitUntil(page, () => G.CatchUI.isOpen);
  return owned;
}

/** The catch screen as the tests see it: which copy each side panel shows, the open tooltip, the settings. */
function readCatchView(page) {
  return page.evaluate(() => {
    const windowBox = document.querySelector('#scr-catch .catch-window').getBoundingClientRect();
    const panel = (side) => {
      const found = [...document.querySelectorAll('#scr-catch .catch-side')].find((element) => {
        const box = element.getBoundingClientRect();
        return side === 'left' ? box.right <= windowBox.left : box.left >= windowBox.right;
      });
      const short = found && found.querySelector('.tm-short');
      return short ? { uid: short.dataset.uid, text: short.textContent } : null;
    };
    const tip = document.querySelector('.hud-tip');
    const tipShowing =
      !!tip &&
      getComputedStyle(tip).display !== 'none' &&
      getComputedStyle(tip).visibility !== 'hidden' &&
      !!tip.textContent.trim();
    return {
      open: G.CatchUI.isOpen,
      left: panel('left'),
      right: panel('right'),
      tipShowing,
      detail: G.Settings.get('catchDetail'),
      hex: G.Settings.get('catchHex'),
      otherHex: G.Settings.get('keepSellHex'),
      asking: G.UI.isOpen('scr-ask'),
    };
  });
}

/** Waits until the catch view meets isDone, and returns it. */
function waitForCatchView(page, isDone, what) {
  return pollUntil(page, () => readCatchView(page), isDone, what);
}

const ownedFace = (page, index) => page.locator('#scr-catch .catch-owned-cell').nth(index);
const moveMouseAway = (page) => page.mouse.move(CATCH.awayPoint.x, CATCH.awayPoint.y);

/** Clicks the first owned face to pin it, moves the mouse away, and returns the pinned copy's uid. */
async function pinFirstFace(page) {
  await ownedFace(page, 0).click();
  await moveMouseAway(page);
  const view = await waitForCatchView(page, (now) => !!now.right, 'a pinned panel on the right');
  return view.right.uid;
}

/** A belt's slots: `count` Poke Balls in a belt of `size` slots. */
const pokeBelt = (size, count) => ({
  size,
  slots: Array.from({ length: size }, (unused, slot) => (slot < count ? 'poke' : null)),
  unlocked: [],
});

/** Starts a run and opens a catch of a Bold Bulbasaur (#148: a capture rate under a sure catch at World Level 1, and
 *  Bold allows more than one miss, so a forced miss never ends the catch). belt: the save's belt for the run (#137:
 *  nothing refills it); ownCopies: Bulbasaur copies put in the box first; keepAlive: as startTestRun. */
async function openBulbasaurCatch(page, { belt = pokeBelt(6, 6), ownCopies = 0, keepAlive = true } = {}) {
  await startTestRun(page, { keepAlive });
  await page.evaluate(
    ({ beltSlots, copies, dex }) => {
      const save = G.DB.save;
      save.belt = beltSlots;
      for (let index = 0; index < copies; index++) G.Copies.add(save, { dex, from: 'other' });
      const bold = G.SpeciesTraits.NATURES.findIndex((nature) => nature[0] === 'bold') + 1;
      G.Game.openCatch({ dex, name: G.DEX_BY[dex].name, nature: bold, natureName: 'Bold', timeFraction: 0.5 });
    },
    { beltSlots: belt, copies: ownCopies, dex: CATCH.bulbasaurDex }
  );
  await waitUntil(page, () => G.CatchUI.isOpen);
}

/** The catch screen's belts, flee ring, keys' cursor and session, as plain values. */
function readCatchScreen(page) {
  return page.evaluate(() => {
    const root = document.getElementById('scr-catch'),
      session = G.Catch.session,
      host = root.querySelector('[data-cursor-shown]'),
      ring = root.querySelector('.catch-ring');
    let cursor = 'none';
    if (host && host.dataset.slot != null) cursor = 'slot ' + host.dataset.belt + '.' + host.dataset.slot;
    else if (host && host.dataset.ownedIndex != null) cursor = 'owned ' + host.dataset.ownedIndex;
    else if (host) cursor = host.classList.contains('catch-let-go') ? 'let go' : 'throw';
    return {
      open: G.UI.isOpen('scr-catch'),
      state: G.Game.state,
      ballsOnBelt: [0, 1, 2].map((belt) => root.querySelectorAll('[data-belt="' + belt + '"].is-full').length),
      lockedBelts: root.querySelectorAll('.catch-belt.is-locked').length,
      keysOnBelt: [0, 1, 2].map((belt) => root.querySelectorAll('[data-belt="' + belt + '"] .catch-slot-key').length),
      ballsLeft: G.Catch.total(),
      selectedSlot: (root.querySelector('.catch-slot.is-selected') || { dataset: {} }).dataset.slot,
      ringShare: ring ? parseFloat(ring.style.getPropertyValue('--exp')) / 360 : null,
      misses: session ? session.misses : null,
      allowed: session ? session.allowed : null,
      cursor,
      held: G.Catch.held.length,
    };
  });
}

/** Makes every Math.random roll return `value` (0: a sure catch, just under 1: a sure miss) until restoreRandom. */
const forceRandom = (page, value) =>
  page.evaluate((rolled) => {
    window.realRandom = window.realRandom || Math.random;
    Math.random = () => rolled;
  }, value);
const restoreRandom = (page) => page.evaluate(() => (Math.random = window.realRandom || Math.random));

/** The newest shown toast's text and its edge colour against the bad (red) and news (teal) tokens, or null when
 *  none shows. */
const readToastTone = (page) =>
  page.evaluate((newest) => {
    const toast = document.querySelector(newest);
    if (!toast) return null;
    const probe = document.createElement('span');
    document.body.appendChild(probe);
    const tokenColour = (name) => {
      probe.style.color = 'var(' + name + ')';
      return getComputedStyle(probe).color;
    };
    const red = tokenColour('--color-red-base'),
      teal = tokenColour('--color-teal-base');
    probe.remove();
    const edge = getComputedStyle(toast).borderTopColor;
    return {
      text: toast.querySelector('.toast-description').textContent.trim(),
      bad: toast.classList.contains('bad'),
      red: edge === red,
      teal: edge === teal,
    };
  }, NEWEST_TOAST);

/** Rescue copies (method r) in the Pokebox. */
const rescuedInBox = (page) => page.evaluate(() => G.DB.save.box.filter((copy) => copy.m === 'r').length);

module.exports = {
  CATCH,
  openEeveeCatch,
  readCatchView,
  waitForCatchView,
  ownedFace,
  moveMouseAway,
  pinFirstFace,
  pokeBelt,
  openBulbasaurCatch,
  readCatchScreen,
  forceRandom,
  restoreRandom,
  readToastTone,
  rescuedInBox,
};
