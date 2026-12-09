// Catch screen keys (#136b, #128 catch.window): the arrow keys walk the cursor down belt 1, right into the owned grid
// (its copy's side panel showing right of the window), down the grid to Throw and Let It Go, and back up. On a well or
// a face the cursor is cursor.ring (one ring, on the cursor's item); a button shows its own focus with no ring; the
// old corners never show.
'use strict';
const { openBulbasaurCatch, readCatchScreen } = require('../lib/catch.js');
const { tapKey, waitFrames } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const OWNED_COPIES = 5;
const RING_CRT_FRAMES = 10; // past cursor.ring's opening flicker

/** Where the cursor is and how it looks there. */
async function readCursorLook(page) {
  const screen = await readCatchScreen(page);
  const look = await page.evaluate(() => {
    const root = document.getElementById('scr-catch'),
      host = root.querySelector('[data-cursor-shown]'),
      frame = root.querySelector('.catch-window');
    return {
      corners: root.querySelectorAll('.hud-cursor').length,
      rings: root.querySelectorAll('.cursor-ring').length,
      ringOnCursor: !!host && !!host.querySelector('.cursor-ring'),
      panelRight: [...root.querySelectorAll('.catch-side')].some(
        (panel) => panel.getBoundingClientRect().left >= frame.getBoundingClientRect().right
      ),
    };
  });
  const round = screen.cursor.startsWith('slot') || screen.cursor.startsWith('owned');
  const rightLook = !look.corners && (round ? look.ringOnCursor && look.rings === 1 : look.rings === 0);
  return { at: screen.cursor + (screen.cursor.startsWith('owned') && look.panelRight ? ' panel' : ''), rightLook };
}

module.exports = {
  async run(page) {
    await openBulbasaurCatch(page, { ownCopies: OWNED_COPIES });
    const steps = [];
    for (const key of ['ArrowDown', 'ArrowRight', 'ArrowDown', 'ArrowDown', 'ArrowDown', 'ArrowUp']) {
      await tapKey(page, key);
      await waitFrames(page, RING_CRT_FRAMES);
      steps.push(await readCursorLook(page));
    }
    expectState(
      steps,
      ['slot 0.1', 'owned 0 panel', 'owned 4 panel', 'throw', 'let go', 'throw'].map((at) => ({ at, rightLook: true })),
      'the cursor walk'
    );
  },
};
