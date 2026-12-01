// tools/smokes/lib/catch.js: steps the catch screen (#scr-catch, #173 side panels) tests share (#213). Relations only
// (docs/TEST-FIRST.md): names and natures are read from the game's own copies, never typed here.
'use strict';
const { startTestRun, waitUntil, pollUntil } = require('./setup.js');

const CATCH = Object.freeze({
  eeveeDex: 133,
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

module.exports = { openEeveeCatch, readCatchView, waitForCatchView, ownedFace, moveMouseAway, pinFirstFace };
