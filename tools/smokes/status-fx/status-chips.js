// Status chips in the character panel (#78): the major first, then the minors (PAR, CNF, DZE, TRP, DRW); a minor
// chip is hollow, its text in its own rim colour (each status animation's colour, assets/status/), and the major
// keeps white text.
'use strict';
const { setUpStatusScene } = require('../lib/status-fx.js');
const { expectState } = require('../lib/expect.js');

const WHITE = 'rgb(255, 255, 255)';
const CONFUSION_YELLOW = 'rgb(216, 176, 0)'; // #d8b000
const DAZE_BLUE = 'rgb(31, 159, 231)'; // #1f9fe7
const TRAP_GREY = 'rgb(173, 181, 189)'; // #adb5bd
const DROWSY_PINK = 'rgb(231, 57, 99)'; // #e73963

module.exports = {
  async run(page) {
    await setUpStatusScene(page);
    const chips = await page.evaluate(() =>
      [...document.querySelectorAll('.hud-chips .hud-chip')].map((chip) => {
        const label = chip.querySelector('.hud-text');
        return { label: label.textContent, colour: getComputedStyle(label).color };
      })
    );
    expectState(
      chips,
      [
        { label: 'PAR', colour: WHITE },
        { label: 'CNF', colour: CONFUSION_YELLOW },
        { label: 'DZE', colour: DAZE_BLUE },
        { label: 'TRP', colour: TRAP_GREY },
        { label: 'DRW', colour: DROWSY_PINK },
      ],
      'the status chips'
    );
  },
};
