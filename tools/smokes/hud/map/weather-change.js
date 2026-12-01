// A change of weather (#65): the old card (Rain) slides off first, then the new weather (Fog) slides in, with no Clear
// Sky between.
'use strict';
const { HUD_VIEWPORT, startMapRun, readMapPanel } = require('../../lib/hud.js');
const { pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

const SLIDES_OFF_WITHIN_MS = 800; // the 380 ms slide off plus frame slack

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
    await page.evaluate(() => G.Weather.debugStart('fog', 60));
    const leaving = (
      await pollUntil(
        page,
        () => readMapPanel(page),
        (state) => state.card.phase !== 'is-enter',
        'a change'
      )
    ).card;
    expectState([leaving.phase, leaving.name], ['is-exit', 'Rain'], 'the card after the change');
    const next = (
      await pollUntil(
        page,
        () => readMapPanel(page),
        (state) => !!state.card && state.card.phase === 'is-enter',
        'the next card',
        SLIDES_OFF_WITHIN_MS
      )
    ).card;
    expectState(next.name, 'Fog', 'the card that slides in next');
  },
};
