// Main Menu Shop, Pokeballs cursor (#128 S6, Jess 2026-11-20): by keys, on a well the cursor is cursor.ring (one
// ring, no corners); on a button the button shows its focus, with no ring and no corners, its rest bar in the focus
// bar's colour; with the mouse over a well no ring shows.
'use strict';
const { openBalls } = require('../lib/shop-balls.js');
const { cursorTo } = require('../lib/shop.js');
const { tapKey, waitFrames } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const SETTLE_FRAMES = 20; // past the ring's flicker and the button's swipe

module.exports = {
  async run(page) {
    await openBalls(page, 0);
    await cursorTo(page, 'slot-0');
    await waitFrames(page, SETTLE_FRAMES);
    const onWell = await page.evaluate(() => ({
      ring: !!document.querySelector('#shop-balls [data-cursor-id="slot-0"] .cursor-ring'),
      rings: document.querySelectorAll('#shop-balls .cursor-ring').length,
      corners: !!document.querySelector('#scr-gacha .hud-cursor'),
    }));
    await cursorTo(page, 'ball-poke');
    await waitFrames(page, SETTLE_FRAMES);
    const onButton = await page.evaluate(() => {
      const button = document.querySelector('#shop-balls [data-cursor-id="ball-poke"] button'),
        probe = document.createElement('span');
      probe.style.color = 'var(--glitch-focus-bar)';
      button.appendChild(probe);
      const focusBar = getComputedStyle(probe).color;
      probe.remove();
      return {
        focused: button.classList.contains('focused'),
        rings: document.querySelectorAll('#shop-balls .cursor-ring').length,
        corners: !!document.querySelector('#scr-gacha .hud-cursor'),
        restBarIsFocusBar: getComputedStyle(button).boxShadow.startsWith(focusBar),
      };
    });
    const well = await (await page.$('#shop-balls [data-cursor-id="slot-1"]')).boundingBox();
    await page.mouse.move(well.x + well.width / 2 + 20, well.y + well.height / 2 + 20, { steps: 3 });
    await page.mouse.move(well.x + well.width / 2, well.y + well.height / 2, { steps: 5 });
    await waitFrames(page, SETTLE_FRAMES);
    const ringsByMouse = await page.evaluate(() => document.querySelectorAll('#shop-balls .cursor-ring').length);
    await tapKey(page, 'Shift');
    expectState(
      { onWell, onButton, ringsByMouse },
      {
        onWell: { ring: true, rings: 1, corners: false },
        onButton: { focused: true, rings: 0, corners: false, restBarIsFocusBar: true },
        ringsByMouse: 0,
      },
      'the cursor on a well, on a button, and under the mouse'
    );
  },
};
