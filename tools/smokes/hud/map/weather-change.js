// A change of weather (#65): the old card (Rain) slides off first, then the new weather (Fog) slides in, with no Clear
// Sky between. The page records every card state, every frame, from before the change, so a slow machine cannot miss
// the slide off between two reads (#213); nothing times the slide (the retune test).
'use strict';
const { HUD_VIEWPORT, startMapRun, readMapPanel } = require('../../lib/hud.js');
const { pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

const FOG_IN = 'is-enter Fog';

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startMapRun(page);
    await page.evaluate(() => G.Weather.debugStart('rain', 60));
    await pollUntil(
      page,
      () => readMapPanel(page),
      (state) => !!state.card,
      'the rain card'
    );
    await page.evaluate((lastState) => {
      const states = (window.__cardStates = []);
      const record = () => {
        const card = document.querySelector('.hud-weather');
        const state = card
          ? ['is-enter', 'is-exit', 'is-fade'].find((name) => card.classList.contains(name)) +
            ' ' +
            card.querySelector('.hud-weather-name').textContent.trim()
          : 'no card';
        if (states[states.length - 1] !== state) states.push(state);
        if (state !== lastState) requestAnimationFrame(record);
      };
      record();
      G.Weather.debugStart('fog', 60);
    }, FOG_IN);
    const states = await pollUntil(
      page,
      () => page.evaluate(() => window.__cardStates),
      (seen) => seen[seen.length - 1] === FOG_IN,
      'Fog to slide in'
    );
    expectState(states, ['is-enter Rain', 'is-exit Rain', FOG_IN], 'the card states through the change');
  },
};
