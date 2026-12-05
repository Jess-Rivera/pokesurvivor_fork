// Status chips in the character panel (#78, #218): the major first, then the minors (PAR, CNF, DZE, TRP, DRW); a minor
// chip is hollow, its text in its own Unified colour (the tokens' color.statusMinor), and the major keeps white text.
'use strict';
const { setUpStatusScene } = require('../lib/status-fx.js');
const { expectState } = require('../lib/expect.js');

const TEXT_TOKENS = [
  'color.grey.white',
  'color.statusMinor.confusion',
  'color.statusMinor.daze',
  'color.statusMinor.trap',
  'color.statusMinor.drowsy',
];

module.exports = {
  async run(page) {
    await setUpStatusScene(page);
    const read = await page.evaluate((tokens) => {
      const toRgb = (hex) => {
        const value = parseInt(hex.slice(1, 7), 16);
        return 'rgb(' + [(value >> 16) & 255, (value >> 8) & 255, value & 255].join(', ') + ')';
      };
      return {
        chips: [...document.querySelectorAll('.hud-chips .chip-status')].map((chip) => ({
          label: chip.querySelector('.chip-status-text').textContent,
          colour: getComputedStyle(chip.querySelector('.chip-status-text')).color,
        })),
        wanted: tokens.map((name) => toRgb(G.Tokens.color(name))),
      };
    }, TEXT_TOKENS);
    expectState(
      read.chips,
      ['PAR', 'CNF', 'DZE', 'TRP', 'DRW'].map((label, index) => ({ label, colour: read.wanted[index] })),
      'the status chips'
    );
  },
};
