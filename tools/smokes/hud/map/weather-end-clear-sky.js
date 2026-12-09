// The weather ends (#65): the card slides off, Clear Sky slides in after it with its white icon and no timer, holds
// (the 0.6 s slide in and a 2 s hold), then fades (its only exit that is not a slide) and is gone. Timed, so it runs
// alone.
'use strict';
const { HUD_VIEWPORT, startMapRun, readMapPanel } = require('../../lib/hud.js');
const { pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

const SLIDES_OFF_WITHIN_MS = 800, // the 380 ms slide off plus frame slack
  STILL_HOLDING_AT_MS = 2400, // inside the 2.6 s slide in and hold
  FADES_BY_MS = 3000, // the hold has ended
  GONE_WITHIN_MS = 1000; // the 0.7 s fade plus frame slack

const readCard = async (page) => (await readMapPanel(page)).card;

module.exports = {
  viewport: HUD_VIEWPORT,
  serial: true,
  async run(page) {
    await startMapRun(page);
    await page.evaluate(() => G.Weather.debugStart('fog', 60));
    await pollUntil(
      page,
      () => readCard(page),
      (card) => !!card,
      'the fog card'
    );
    await page.evaluate(() => G.Weather.clear());
    const leaving = await pollUntil(
      page,
      () => readCard(page),
      (card) => card.phase !== 'is-enter',
      'the end'
    );
    expectState([leaving.phase, leaving.name], ['is-exit', 'Fog'], 'the card as the weather ends');
    const clear = await pollUntil(
      page,
      () => readCard(page),
      (card) => !!card && card.phase === 'is-enter',
      'Clear Sky',
      SLIDES_OFF_WITHIN_MS
    );
    const arrivedAt = Date.now();
    expectState(
      { name: clear.name, timer: clear.timer, whiteIcon: /clear-white\.png$/.test(clear.icon) },
      { name: 'Clear Sky', timer: false, whiteIcon: true },
      'the card after the weather'
    );
    await page.waitForTimeout(STILL_HOLDING_AT_MS - (Date.now() - arrivedAt));
    expectState((await readCard(page)).phase, 'is-enter', 'Clear Sky ' + STILL_HOLDING_AT_MS + ' ms after it arrived');
    await pollUntil(
      page,
      () => readCard(page),
      (card) => !!card && card.phase === 'is-fade',
      'Clear Sky to fade',
      FADES_BY_MS - (Date.now() - arrivedAt)
    );
    await pollUntil(
      page,
      () => readCard(page),
      (card) => card === null,
      'the card to go',
      GONE_WITHIN_MS
    );
  },
};
