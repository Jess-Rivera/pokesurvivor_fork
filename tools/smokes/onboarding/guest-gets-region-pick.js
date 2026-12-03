// Onboarding F3 (2026-11-05): a new guest goes straight to the starter region pick, not the quiz: 9 region cards in
// order, each showing its 3 starters, and Choose disabled until a region is picked.
'use strict';
const { firstLaunch } = require('../lib/first-launch.js');
const { waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const REGIONS = ['Kanto', 'Johto', 'Hoenn', 'Sinnoh', 'Unova', 'Kalos', 'Alola', 'Galar', 'Paldea'];
const STARTERS_PER_REGION = 3;

module.exports = {
  async run(page) {
    await firstLaunch(page);
    await page.click('#btn-guest');
    await waitUntil(page, () => !document.getElementById('scr-starters').classList.contains('hidden'));
    const screen = await page.evaluate(() => {
      const cards = [...document.querySelectorAll('#scr-starters .region-card')];
      return {
        quiz: !document.getElementById('scr-test').classList.contains('hidden'),
        regions: cards.map((card) => card.querySelector('h3').textContent),
        sprites: cards.map((card) => card.querySelectorAll('canvas').length),
        chooseDisabled: document.getElementById('starter-ok').disabled,
      };
    });
    expectState(
      screen,
      {
        quiz: false,
        regions: REGIONS,
        sprites: REGIONS.map(() => STARTERS_PER_REGION),
        chooseDisabled: true,
      },
      'the starter pick'
    );
  },
};
