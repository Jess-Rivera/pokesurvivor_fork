// The berry bag and run items in a run (#63, #90, #94): 3 berry slots for 3 bought, and a stored Cheri Berry fills
// one; 2 run item boxes for 2 unlocked, and the Amulet Coin shows its name and icon. Slot 1 is the lowest box, 280 px
// wide, 24 px from the right and 42 px from the bottom, with the name inside its card above the icon.
'use strict';
const { HUD_VIEWPORT, startRosterRun, readRoster } = require('../../lib/hud.js');
const { pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

const RUN_BOX = Object.freeze({ width: 280, rightGap: 24, bottomGap: 42 });

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startRosterRun(page);
    await page.evaluate(() => {
      G.Game.player.berries.push('cheri');
      G.Game.player.runItems.push('amuletcoin');
    });
    const state = await pollUntil(
      page,
      () => readRoster(page),
      (read) => read.berriesFilled > 0 && read.runIcons > 0,
      'the berry and the run item'
    );
    const nameInCard = await page.evaluate(() => {
      const card = document.querySelector('.hud-run-item'),
        box = card.getBoundingClientRect(),
        name = card.querySelector('.hud-run-name span').getBoundingClientRect(),
        icon = card.querySelector('.hud-run-icon').getBoundingClientRect();
      return name.left >= box.left && name.right <= box.right && name.top >= box.top && name.bottom <= icon.top;
    });
    expectState(
      {
        berries: [state.berries, state.berriesFilled],
        runItems: [state.runBoxes.length, state.runNames, state.runIcons],
        lowestBox: state.runBoxes[0],
        nameInCard,
      },
      {
        berries: [3, 1],
        runItems: [2, ['Amulet Coin'], 1],
        lowestBox: {
          right: HUD_VIEWPORT.width - RUN_BOX.rightGap,
          bottom: HUD_VIEWPORT.height - RUN_BOX.bottomGap,
          width: RUN_BOX.width,
        },
        nameInCard: true,
      },
      'the berry bag and run items'
    );
  },
};
