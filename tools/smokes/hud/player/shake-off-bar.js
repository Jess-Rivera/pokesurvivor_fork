// The Shake Off bar (Jess, 2026-11-11): white and full when paralysis lands, it drains with the status over a second,
// and four Shake Off taps drop it further. Every step waits on the game (the bar's first frame, the paralysis timer,
// the next frames), never on wall time, so a slow machine makes the test slower, never red (#213).
'use strict';
const { HUD_VIEWPORT, startPanelRun } = require('../../lib/hud.js');
const { expectState } = require('../../lib/expect.js');

const BAR = Object.freeze({
  paralysisSeconds: 6,
  drainSeconds: 1, // of game time: about a sixth of the bar
  clearDrop: 0.1, // of the bar: well past rounding
  shakeTaps: 4,
  frameLimit: 600, // frames to wait for one step before giving up (the test's own time limit is the backstop)
});

/** Lands paralysis, then reads the bar in its first frame, after a second of game time, and after the taps. */
function readBarSteps(page) {
  return page.evaluate(async (bar) => {
    const nextFrame = () => new Promise((resolve) => requestAnimationFrame(resolve));
    const read = () => {
      const element = document.querySelector('.hud-prompt-timer');
      if (!element) return null;
      const match = /scaleX\(([\d.]+)\)/.exec(element.style.transform);
      return { fraction: match ? +match[1] : null, colour: getComputedStyle(element).backgroundColor };
    };
    const waitFor = async (isDone) => {
      for (let frame = 0; frame < bar.frameLimit && !isDone(); frame++) await nextFrame();
    };
    const player = G.Game.player;
    player.stMajor = { k: 'paralysis', t: bar.paralysisSeconds };
    await waitFor(() => !!read());
    const landed = read();
    await waitFor(() => !player.stMajor || player.stMajor.t <= bar.paralysisSeconds - bar.drainSeconds);
    await nextFrame(); // the HUD shows the drained timer
    const drained = read();
    for (let tap = 0; tap < bar.shakeTaps; tap++) {
      player.shakeCd = 0;
      G.Status.shake(player);
    }
    await nextFrame();
    await nextFrame();
    return { landed, drained, shaken: read() };
  }, BAR);
}

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startPanelRun(page);
    const { landed, drained, shaken } = await readBarSteps(page);
    const fraction = (bar) => (bar ? bar.fraction : null);
    expectState(
      {
        white: landed ? landed.colour : 'no bar',
        fullOnLanding: fraction(landed) > 0.9,
        drains: fraction(drained) < fraction(landed) - BAR.clearDrop,
        tapsDrop: fraction(shaken) < fraction(drained) - BAR.clearDrop,
      },
      { white: 'rgb(255, 255, 255)', fullOnLanding: true, drains: true, tapsDrop: true },
      'the Shake Off bar (' + [landed, drained, shaken].map(fraction).join(' then ') + ')'
    );
  },
};
