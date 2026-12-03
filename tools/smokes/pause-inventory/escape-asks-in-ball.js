// Escape with an item in the pocket (#90, PAUSE-MENU section 4) asks inside the ball instead of resuming: the menu
// stays, the "Destroy Items in Pocket?" header and the Destroy and No buttons slide into the ball, the three main
// buttons slide out, No has the focus, and only the filled pocket slots pulse (the glow is on the square, not the
// slot, since a filter on the slot traps its tooltip under the next slot).
'use strict';
const { SLOT, openInventory, dragTo, readInventory } = require('../lib/pause-inventory.js');
const { pollUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

// centre distances from the ball's middle, as fractions of its width: in the ball's middle half, or outside the ball
// (measured 2026-12-01 at 1280 x 720: ball 340 px, the prompt 0 to 60 px off, the main buttons 280 px off)
const PROMPT = Object.freeze({ inBallFraction: 0.25, outOfBallFraction: 0.5 });

const IN_BALL = {
  header: 'Destroy Items in Pocket?',
  headerIn: true,
  destroyIn: true,
  noIn: true,
  mainOut: true,
  focus: 'No',
  filledPulse: 'pm-pocket-pulse',
  emptyPulse: 'none',
};

function readPrompt(page) {
  return page.evaluate((limits) => {
    const ball = document.querySelector('.pm-centre').getBoundingClientRect(),
      middle = ball.left + ball.width / 2;
    const offset = (element) => {
      const box = element.getBoundingClientRect();
      return Math.abs(box.left + box.width / 2 - middle);
    };
    const near = (selector) => offset(document.querySelector(selector)) < ball.width * limits.inBallFraction;
    const focused = document.querySelector('.pm-pocket-ask .pm-button.focused');
    const squareAnimation = (slotFilter) =>
      getComputedStyle(document.querySelector('.pm-inv-pocket .hud-grid-slot' + slotFilter + ' .hud-item-square'))
        .animationName;
    return {
      header: document.querySelector('.pm-pocket-header').textContent.trim(),
      headerIn: near('.pm-pocket-header'),
      destroyIn: near('[data-action="pocket-destroy"]'),
      noIn: near('[data-action="pocket-no"]'),
      mainOut: [...document.querySelectorAll('.pm-buttons > .pm-button')].every(
        (button) => offset(button) > ball.width * limits.outOfBallFraction
      ),
      focus: focused ? focused.textContent.trim() : null,
      filledPulse: squareAnimation('.is-filled'),
      emptyPulse: squareAnimation(':not(.is-filled)'),
    };
  }, PROMPT);
}

module.exports = {
  async run(page) {
    await openInventory(page);
    await dragTo(page, SLOT.held, SLOT.pocket(1));
    await page.keyboard.press('Escape');
    // the slides are CSS transitions: read until they land, or fail with the last read
    const prompt = await pollUntil(
      page,
      () => readPrompt(page),
      (read) => read.headerIn && read.destroyIn && read.noIn && read.mainOut,
      'the prompt slides'
    );
    const now = await readInventory(page);
    expectState(
      { open: now.open, game: now.game, asking: now.asking, ...prompt },
      { open: true, game: 'paused', asking: true, ...IN_BALL },
      'after Escape with the pocket filled'
    );
  },
};
