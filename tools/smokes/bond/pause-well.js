// The pause menu's bond well (#222): hidden with no bond and in no way moving the faces; a click opens the bond
// screen, Esc returns to the pause menu; by keys Left goes to it, Right back, Up and Down
// go between it and the team's faces (a face shows its Pokemon), Enter opens it; a bond made there
// returns to the menu, the well gone with the last bond.
'use strict';
const { startBondRun, setBonds, waitForBondScreen, clickItem, answerBond, readBond } = require('../lib/bond.js');
const { tapKey, waitUntil, waitFrames, openPauseMenu, isPauseMenuSettled } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const WELL = '.pause-menu .pm-bond-well';

const readWell = (page) =>
  page.evaluate((selector) => {
    const well = document.querySelector(selector),
      faces = [...document.querySelectorAll('.pm-roster-face')].map((face) => face.getBoundingClientRect()),
      lastFace = faces[faces.length - 1];
    if (!well) return { shown: false, firstFaceTop: faces[0].top };
    const disc = well.querySelector('.well').getBoundingClientRect();
    return {
      shown: true,
      firstFaceTop: faces[0].top,
      size: Math.round(disc.width),
      below: disc.top >= lastFace.bottom,
      centred: Math.abs(disc.left + disc.width / 2 - (lastFace.left + lastFace.width / 2)) <= 1,
      ringed: !!well.querySelector('.cursor-ring'),
      focusedButtons: document.querySelectorAll('.pause-menu .glitch-button.focused').length,
    };
  }, WELL);
/** The team slot whose face the keys' cursor rings (null: none), and the slot the detail panel shows. */
const readFace = (page) =>
  page.evaluate(() => {
    const unit = [...document.querySelectorAll('.pm-roster-unit')].find((each) => each.querySelector('.cursor-ring'));
    return {
      ringed: unit ? +unit.querySelector('.pm-roster-face').dataset.slot : null,
      shown: +document.querySelector('.pm-detail').dataset.slot,
    };
  });
const waitForMenu = (page) => waitUntil(page, () => !G.UI.isOpen('scr-bond') && G.PauseMenu.isFullyOpen());

module.exports = {
  viewport: { width: 1920, height: 1080 },
  async run(page) {
    await startBondRun(page, { bonds: 0 });
    await openPauseMenu(page);
    await tapKey(page, 'ArrowLeft');
    expectState(await readFace(page), { ringed: 0, shown: 0 }, 'after Left with no bond');
    const hidden = await readWell(page);
    expectState(hidden.shown, false, 'the well with no bond');
    await tapKey(page, 'Escape');
    await waitUntil(page, () => G.Game.state === 'playing');
    await setBonds(page, 1);
    await openPauseMenu(page);
    await waitUntil(page, isPauseMenuSettled);
    const resting = { shown: true, firstFaceTop: hidden.firstFaceTop, size: 40, below: true, centred: true };
    expectState(await readWell(page), { ...resting, ringed: false, focusedButtons: 1 }, 'the well with a bond');
    await page.click(WELL);
    await waitForBondScreen(page);
    await tapKey(page, 'Escape');
    await waitForMenu(page);
    await waitFrames(page, 20);
    expectState(await page.evaluate(() => G.PauseMenu.isFullyOpen()), true, 'the pause menu after Esc');
    await tapKey(page, 'ArrowRight');
    await tapKey(page, 'ArrowLeft');
    expectState(await readWell(page), { ...resting, ringed: true, focusedButtons: 0 }, 'after Left');
    await tapKey(page, 'ArrowUp');
    expectState(await readFace(page), { ringed: 1, shown: 1 }, 'after Up from the well');
    await tapKey(page, 'ArrowUp');
    expectState(await readFace(page), { ringed: 0, shown: 0 }, 'after Up again');
    await tapKey(page, 'ArrowUp');
    expectState(await readWell(page), { ...resting, ringed: true, focusedButtons: 0 }, 'after Up past the first face');
    await tapKey(page, 'ArrowRight');
    expectState(await readWell(page), { ...resting, ringed: false, focusedButtons: 1 }, 'after Right');
    await tapKey(page, 'ArrowLeft');
    await tapKey(page, 'Enter');
    await waitForBondScreen(page);
    expectState((await readBond(page)).step, 1, 'the step after Enter on the well');
    await clickItem(page, 'row-0');
    await clickItem(page, 'slot-0');
    await clickItem(page, 'slot-1');
    await answerBond(page, true);
    await waitForMenu(page);
    expectState((await readWell(page)).shown, false, 'the well once the last bond is spent');
    expectState(await page.evaluate(() => [G.Game.state, G.Game.player.bonds]), ['paused', 0], 'after Bond');
  },
};
