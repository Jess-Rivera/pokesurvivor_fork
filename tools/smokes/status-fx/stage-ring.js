// A newly gained stat stage (#78) plays the blue ring at the feet once, under the sprite (drawn before the Pokemon),
// and it is gone after its 1.5 s.
'use strict';
const { setUpStatusScene, recordFrames, entityOf, placedAt } = require('../lib/status-fx.js');
const { expectState } = require('../lib/expect.js');

const RING = /stat-up-ring/;
const PAST_THE_RING_MS = 1300; // after the 24 frames recorded first: past the ring's 1.5 s

module.exports = {
  async run(page) {
    await setUpStatusScene(page);
    await page.evaluate(() => G.Stages.add(window.__test.stats, 'spa', 1, 999, 6, null, 0, true));
    const calls = await recordFrames(page, 24);
    const stats = await entityOf(page, 'stats');
    const ringIndex = calls.findIndex((call) => call.source && RING.test(call.source));
    const spriteIndex = calls.findIndex(
      (call, index) => index > ringIndex && call.source && call.source.startsWith('pokemon/' + stats.dex + '/')
    );
    await page.waitForTimeout(PAST_THE_RING_MS);
    const later = await recordFrames(page, 24);
    expectState(
      {
        ringAtFeet: ringIndex >= 0 && placedAt(calls, 'stat-up-ring', 'stats'),
        ringUnderSprite: ringIndex >= 0 && spriteIndex > ringIndex,
        ringGoneAfter: !later.some((call) => call.source && RING.test(call.source)),
      },
      { ringAtFeet: true, ringUnderSprite: true, ringGoneAfter: true },
      'the stage ring'
    );
  },
};
