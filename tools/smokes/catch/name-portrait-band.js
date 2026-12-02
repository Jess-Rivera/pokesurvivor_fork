// Catch screen (#136b): it shows "Nature Name", the species portrait and a catch band "low-high%" that is
// 2 x bandAccuracy wide and holds the true chance.
'use strict';
const { openBulbasaurCatch } = require('../lib/catch.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openBulbasaurCatch(page);
    const shown = await page.evaluate(() => {
      const root = document.getElementById('scr-catch'),
        face = root.querySelector('.catch-face img');
      return {
        name: root.querySelector('.catch-name').textContent.trim(),
        portrait: face ? face.getAttribute('src') : '',
        band: root.querySelector('.catch-band').textContent.trim(),
        truth: Math.round(G.Catch.odds(G.Catch.session, 'poke') * 100),
        reach: G.Catch.K.bandAccuracy,
        species: G.DEX_BY[G.Catch.session.dex].name,
      };
    });
    const [low, high] = (shown.band.match(/\d+/g) || []).map(Number);
    expectState(
      {
        name: shown.name,
        portrait: /Portrait\.png$/.test(shown.portrait),
        bandShape: /^\d+-\d+%$/.test(shown.band),
        bandWidth: high - low,
        holdsTruth: low <= shown.truth && shown.truth <= high,
      },
      { name: 'Bold ' + shown.species, portrait: true, bandShape: true, bandWidth: 2 * shown.reach, holdsTruth: true },
      'the catch panel (' + shown.truth + '% in ' + shown.band + ')'
    );
  },
};
