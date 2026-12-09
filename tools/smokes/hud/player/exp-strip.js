// The EXP strip on the HP and EXP bar (#218, decision 2026-11-19-155-hud-bar-one-bar-for-hp-and-exp): it fills the
// active Pokemon's share of its level in whole art pixels of the strip (bar.hpExp's own strip width), a quarter then
// three quarters; the portrait has no EXP ring.
'use strict';
const { HUD_VIEWPORT, readPlayerPanel, readPanelLayout } = require('../../lib/hud.js');
const { startTestRun, pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

const SHARES = [0.25, 0.75];

/** Sets the active Pokemon's EXP to a share of its level and returns the strip's width once it shows it. */
async function stripAt(page, share, wanted) {
  await page.evaluate((fraction) => (G.Game.player.xp = G.Game.player.xpNext * fraction), share);
  const panel = await pollUntil(
    page,
    () => readPlayerPanel(page),
    (state) => !!state && !!state.expStrip && state.expStrip.width === wanted,
    'the strip at ' + share
  );
  return { width: panel.expStrip.width, ringed: panel.ringed };
}

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startTestRun(page);
    const { bar } = await readPanelLayout(page);
    const wanted = SHARES.map((share) => Math.round(share * bar.strip.width) * 2);
    const read = [];
    for (let index = 0; index < SHARES.length; index++) read.push(await stripAt(page, SHARES[index], wanted[index]));
    expectState(
      read.map((state) => [state.width, state.ringed]),
      wanted.map((width) => [width, false]),
      'the EXP strip at a quarter and three quarters'
    );
  },
};
