// tools/smokes/lib/keep-sell.js: steps the keep-or-sell list tests share (#213, from #146 and #173). Relations, not
// numbers (docs/TEST-FIRST.md): prices are read from G.Copies, never typed here.
'use strict';
const { startTestRun, waitUntil, pollUntil } = require('./setup.js');
const { expectState } = require('./expect.js');
const { NEWEST_TOAST_TEXT } = require('./toast.js');

const CATCHES = Object.freeze([
  { dex: 147, name: 'Dratini', nature: 3, natureName: 'Adamant' },
  { dex: 133, name: 'Eevee', nature: 11, natureName: 'Timid' },
  { dex: 58, name: 'Growlithe', nature: 14, natureName: 'Jolly' },
  { dex: 43, name: 'Oddish', nature: 16, natureName: 'Modest' },
  { dex: 16, name: 'Pidgey', nature: 12, natureName: 'Hasty' },
]);
const KEEP_SELL = Object.freeze({ coins: 5000, awayPoint: { x: 640, y: 30 } });

/** A run that falls holding the five CATCHES with `freePlaces` free in the boxes, then Return Home on the results:
 *  the list opens. Returns the box size before. */
async function openListAfterFall(page, freePlaces) {
  await page.evaluate((free) => G.Debug.fillBoxes(free), freePlaces);
  await startTestRun(page, { keepAlive: false });
  const before = await page.evaluate(
    ({ catches, coins }) => {
      const save = G.DB.save;
      save.coins = coins;
      catches.forEach((mon) => G.Catch.hold(mon));
      return { box: save.box.length, free: G.Copies.freePlaces(save) };
    },
    { catches: CATCHES, coins: KEEP_SELL.coins }
  );
  expectState(before.free, freePlaces, 'free places before the fall');
  await page.evaluate(() => {
    for (const member of G.Game.roster) {
      member.hp = 0;
      member.dead = true;
    }
  });
  await waitUntil(page, () => G.EndRun.isOpen() && !!document.querySelector('.end-run .pm-button[data-action="home"]'));
  await page.click('.end-run .pm-button[data-action="home"]');
  await waitUntil(page, () => G.KeepSellUI.isOpen() && document.querySelectorAll('#ks-window .ks-row').length > 0);
  return before;
}

/** The list as the tests see it: rows and their Keep marks, the free-places counter, the save, the last toast. */
function readList(page) {
  return page.evaluate((newestText) => {
    const rows = [...document.querySelectorAll('#ks-window .ks-row')];
    return {
      open: G.KeepSellUI.isOpen(),
      rows: rows.length,
      keeps: rows.map((row) => row.querySelector('.toggle-power').classList.contains('on')),
      counter: [...document.querySelectorAll('#ks-window .ks-text')]
        .map((text) => text.textContent.trim())
        .find((text) => /free place/.test(text)),
      held: G.Catch.heldCatches(G.DB.save).length,
      box: G.DB.save.box.length,
      coins: G.DB.save.coins,
      teamMenuOpen: G.UI.isOpen('scr-roster'),
      toast: (document.querySelector(newestText) || {}).textContent || '',
    };
  }, NEWEST_TOAST_TEXT);
}

/** Waits until the list view meets isDone, and returns it. */
function waitForList(page, isDone, what) {
  return pollUntil(page, () => readList(page), isDone, what);
}

/** The #173 compare scene: three Eevee owned (one locked, one on the team, one free to sell), an Eevee and a
 *  Growlithe held and settled, Detail and Hex off, the list open. Returns the copies' uids and counts. */
async function openCompareList(page) {
  const setup = await page.evaluate(() => {
    const save = G.DB.save;
    G.Debug.fillBoxes(4);
    const caterpies = G.Copies.all(save).filter((copy) => copy.speciesID === 10);
    while (G.Copies.freePlaces(save) < 4) G.Copies.sell(save, caterpies.pop().pokemonUUID); // fillBoxes only tops up
    const eevees = [0, 1, 2].map(() => G.Copies.longId(G.Copies.add(save, { dex: 133, from: 'other' }).u));
    G.Copies.setLocked(save, eevees[0], true);
    save.team[0] = { dex: 133, shiny: false, uid: eevees[1] };
    G.Settings.set('keepSellDetail', false);
    G.Settings.set('keepSellHex', false);
    G.Settings.set('catchHex', false);
    G.Catch.startRun(); // nothing held yet; no run is needed to hold and settle
    G.Catch.hold({ dex: 133, name: 'Eevee', nature: 5, natureName: 'Timid' });
    G.Catch.hold({ dex: 58, name: 'Growlithe', nature: 14, natureName: 'Jolly' });
    G.Catch.settle(true, save);
    G.KeepSellUI.open(() => {});
    const held = G.Catch.heldCatches(save);
    return {
      eevees,
      heldUids: held.map((catchHeld) => (catchHeld.copy ? G.Copies.longId(catchHeld.copy.u) : null)),
      growlithesOwned: G.Copies.all(save).filter((copy) => copy.speciesID === 58).length,
      eeveesOwned: G.Copies.all(save).filter((copy) => copy.speciesID === 133).length,
    };
  });
  await waitUntil(page, () => G.KeepSellUI.isOpen() && document.querySelectorAll('#ks-window .ks-row').length === 2);
  return setup;
}

/** The compare scene as seen: owned faces, the side panels' copies, the counter, the toast, the dialog, Detail. */
function readPanels(page) {
  return page.evaluate((newestText) => {
    const windowBox = document.getElementById('ks-window').getBoundingClientRect();
    const side = (left) =>
      [...document.querySelectorAll('#scr-keepsell .ks-side .tm-short')].find((element) => {
        const box = element.getBoundingClientRect();
        return left ? box.right <= windowBox.left : box.left >= windowBox.right;
      });
    const read = (element) => (element ? { uid: element.dataset.uid, text: element.textContent } : null);
    return {
      open: G.KeepSellUI.isOpen(),
      faces: document.querySelectorAll('#ks-window .ks-owned-cell').length,
      noneOwned: /None owned yet/.test(document.querySelector('#ks-window .ks-owned').textContent),
      left: read(side(true)),
      right: read(side(false)),
      counter: [...document.querySelectorAll('#ks-window .ks-text')]
        .map((text) => text.textContent.trim())
        .find((text) => /free place/.test(text)),
      toast: (document.querySelector(newestText) || {}).textContent || '',
      asking: G.UI.isOpen('scr-ask'),
      detail: G.Settings.get('keepSellDetail'),
    };
  }, NEWEST_TOAST_TEXT);
}

/** Waits until the compare view meets isDone, and returns it. */
function waitForPanels(page, isDone, what) {
  return pollUntil(page, () => readPanels(page), isDone, what);
}

/** The owned-box face index of a copy: faces sort by IV plus EV total, highest first. */
function faceIndexOf(page, uid) {
  return page.evaluate((wanted) => {
    const dex = G.Copies.get(G.DB.save, wanted).speciesID;
    const ivEv = (copy) => copy.iv.reduce((sum, value) => sum + value, 0) + copy.evTotal;
    const list = G.Copies.all(G.DB.save).filter((copy) => copy.speciesID === dex);
    list.sort((first, second) => ivEv(second) - ivEv(first));
    return list.findIndex((copy) => copy.pokemonUUID === wanted);
  }, uid);
}

/** Back to the mouse past its jitter guard, so the keys' cursor stops previewing. */
const moveMouseAway = (page) => page.mouse.move(KEEP_SELL.awayPoint.x, KEEP_SELL.awayPoint.y, { steps: 4 });

/** Pins an owned face (a click), then presses its panel's Sell; returns the view after. */
async function pressSellOnFace(page, face) {
  await page.click('#ks-window [data-cursor-id="own-' + face + '"]');
  await moveMouseAway(page);
  await waitForPanels(page, (view) => !!view.right, 'the pinned owned panel');
  const toastBefore = (await readPanels(page)).toast;
  await page.click('#scr-keepsell .ks-side [data-cursor-id="ks-owned-sell"]');
  const answered = (view) => view.asking || (!!view.toast && view.toast !== toastBefore);
  return waitForPanels(page, answered, 'Sell to ask, or a new refusal toast');
}

module.exports = {
  CATCHES,
  openListAfterFall,
  readList,
  waitForList,
  openCompareList,
  readPanels,
  waitForPanels,
  faceIndexOf,
  moveMouseAway,
  pressSellOnFace,
};
