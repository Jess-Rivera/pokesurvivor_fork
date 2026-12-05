// A hit on the enemy name bar (#64, #218; decision 2026-11-19-155-bars-unified-and-the-hit-flash): it cuts one grey
// piece off the bar that flashes white at once, hops and falls with no hold, and is removed: gone by the motion's own
// flash and fall (G.Lib.Bar.BAR_MOTION) and a little slack. Timed, so it runs alone.
'use strict';
const { HUD_VIEWPORT, enterGymFar, readBossBar } = require('../../lib/hud.js');
const { pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

const SLACK_MS = 300; // frames and the test's own reads

/** The cut piece's look: its background (the grey stripes) and its flash's animation. */
const readPiece = (page) =>
  page.evaluate(() => {
    const piece = document.querySelector('.hud-boss .hud-lifebar-piece');
    if (!piece) return null;
    const toRgb = (hex) => {
      const value = parseInt(hex.slice(1, 7), 16);
      return 'rgb(' + [(value >> 16) & 255, (value >> 8) & 255, value & 255].join(', ') + ')';
    };
    return {
      grey: getComputedStyle(piece).backgroundImage.includes(toRgb(G.Tokens.color('color.grey.paper'))),
      flash: getComputedStyle(piece, '::after').animationName,
    };
  });

module.exports = {
  viewport: HUD_VIEWPORT,
  serial: true,
  async run(page) {
    await enterGymFar(page, 1, 2);
    const motion = await page.evaluate(() => G.Lib.Bar.BAR_MOTION);
    await page.evaluate(() => {
      const active = G.GymArena.leaderTeam.active;
      active.hp = Math.max(1, active.hp - active.maxHp * 0.3);
    });
    const readPieces = async () => (await readBossBar(page)).bigPieces;
    await pollUntil(page, readPieces, (count) => count > 0, 'the hit to cut a piece');
    const cutAt = Date.now();
    const cut = { pieces: await readPieces(), look: await readPiece(page) };
    await page.waitForTimeout(motion.flashMs + motion.fallMs + SLACK_MS - (Date.now() - cutAt));
    expectState(
      { pieces: cut.pieces, look: cut.look, gone: await readPieces() },
      { pieces: 1, look: { grey: true, flash: 'hud-piece-flash' }, gone: 0 },
      'one hit, its piece, and the piece gone ' + (motion.flashMs + motion.fallMs + SLACK_MS) + ' ms after the cut'
    );
  },
};
