// A real level-up (#62, Jess 2026-11-10): the Lv number rattles at once while you keep playing; at 0.5 s no cards yet
// and run time still passes; by 1.5 s the cards are open and pause the game, with a burst of confetti that keeps
// falling while paused; a pick resumes play and the confetti starts fading, gone within 1 s of the pick. Timed, so it
// runs alone.
'use strict';
const { HUD_VIEWPORT, startPanelRun, readPlayerPanel } = require('../../lib/hud.js');
const { pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

const STILL_PLAYING_AT_MS = 500,
  CARDS_OPEN_BY_MS = 1500,
  STILL_FALLING_AFTER_MS = 400,
  CONFETTI_GONE_WITHIN_MS = 1100,
  FADE_STARTS_WITHIN_MS = 300, // a frame or two after the pick
  BURST_AT_LEAST = 20;

const readFlow = (page) =>
  page.evaluate(() => ({
    cards: G.UI.isOpen('scr-levelup'),
    state: G.Game.state,
    ran: G.Game.st.time - window.__runTimeAtLevel,
    confetti: G.Confetti.state(),
  }));

module.exports = {
  viewport: HUD_VIEWPORT,
  serial: true,
  async run(page) {
    await startPanelRun(page);
    await pollUntil(
      page,
      () => readPlayerPanel(page),
      (state) => !!state,
      'the panel'
    );
    await page.evaluate(() => {
      window.__holdCards = true;
      window.__runTimeAtLevel = G.Game.st.time;
      G.Game.grantLevels(1);
    });
    const leveledAt = Date.now();
    await pollUntil(
      page,
      () => readPlayerPanel(page),
      (state) => state.rattling,
      'the rattle'
    );
    await page.waitForTimeout(STILL_PLAYING_AT_MS - (Date.now() - leveledAt));
    const early = await readFlow(page);
    expectState(
      { cards: early.cards, state: early.state, ranOnward: early.ran > 0.3 },
      { cards: false, state: 'playing', ranOnward: true },
      'at 0.5 s'
    );
    await page.waitForTimeout(CARDS_OPEN_BY_MS - (Date.now() - leveledAt));
    const open = await readFlow(page);
    expectState(
      {
        cards: open.cards,
        state: open.state,
        burst: open.confetti.pieces > BURST_AT_LEAST,
        fading: open.confetti.fading,
      },
      { cards: true, state: 'levelup', burst: true, fading: false },
      'at 1.5 s'
    );
    await page.waitForTimeout(STILL_FALLING_AFTER_MS);
    const paused = (await readFlow(page)).confetti;
    expectState(
      { falling: paused.pieces > 0, fading: paused.fading },
      { falling: true, fading: false },
      'confetti while paused'
    );
    // pick the first card; a Vitamins card asks for a stat on the same screen, so pick again until it closes
    while (await page.evaluate(() => G.UI.isOpen('scr-levelup')))
      await page.evaluate(() => document.querySelector('#scr-levelup [data-cursor-id="card-0"]').click());
    const pickedAt = Date.now();
    const resumed = await pollUntil(
      page,
      () => readFlow(page),
      (flow) => flow.confetti.fading,
      'the confetti to start fading',
      FADE_STARTS_WITHIN_MS
    );
    expectState(resumed.state, 'playing', 'the game state after the pick');
    await pollUntil(
      page,
      () => page.evaluate(() => G.Confetti.state().pieces),
      (pieces) => pieces === 0,
      'the confetti to clear',
      CONFETTI_GONE_WITHIN_MS - (Date.now() - pickedAt)
    );
  },
};
