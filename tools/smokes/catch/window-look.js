// Catch screen look (#128 catch.window): the window is panel.clean, as tall (its outer edge, the 1 px border inside;
// Jess 2026-12-01) as a belt plus the belt's distance from its top at both ends; a two-type Pokemon panel's rim holds
// both types' base colours (the dither) with no gradient; three ball belts of six wells; the selected ball's well is
// in the selected state.
'use strict';
const { openBulbasaurCatch } = require('../lib/catch.js');
const { expectState } = require('../lib/expect.js');

const HEIGHT_SLACK_PX = 1;

module.exports = {
  async run(page) {
    await openBulbasaurCatch(page);
    const look = await page.evaluate((slack) => {
      const root = document.getElementById('scr-catch'),
        frame = root.querySelector('.catch-window'),
        belts = [...root.querySelectorAll('.catch-belt.ball-belt')],
        panel = root.querySelector('.catch-mon'),
        types = G.DEX_BY[G.Catch.session.dex].types,
        fills = new Set(
          [...panel.querySelectorAll(':scope > svg rect')].map((rect) => rect.getAttribute('fill').toLowerCase())
        );
      return {
        clean: frame.classList.contains('panel-clean'),
        beltTall: Math.abs(frame.offsetHeight - (2 * belts[0].offsetTop + belts[0].offsetHeight)) < slack,
        types: types.length,
        bothTypes: types.every((type) => fills.has(G.U.TYPE_COLOR[type].toLowerCase())),
        gradient: !!panel.querySelector('linearGradient'),
        wells: belts.map((belt) => belt.querySelectorAll('.catch-slot > .well').length),
        selectedWell: !!root.querySelector('.catch-slot.is-selected > .well.is-selected'),
      };
    }, HEIGHT_SLACK_PX);
    expectState(
      look,
      {
        clean: true,
        beltTall: true,
        types: 2,
        bothTypes: true,
        gradient: false,
        wells: [6, 6, 6],
        selectedWell: true,
      },
      'the catch window'
    );
  },
};
