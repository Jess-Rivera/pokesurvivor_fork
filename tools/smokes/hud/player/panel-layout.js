// The character info panel's layout (#62, HUD-STYLE "Panel sizes at 1080p"): the life meter, its "140 / 300" text,
// the portrait ring with half its EXP filled, the held item square and name, the 32 px Silver coin with whole coins,
// the Lv number left of the portrait, and the run timer centred under the slots; with no effects, no chips and no
// Shake Off prompt.
'use strict';
const { HUD_VIEWPORT, PANEL, startPanelRun, readPlayerPanel } = require('../../lib/hud.js');
const { pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startPanelRun(page);
    const panel = await pollUntil(
      page,
      () => readPlayerPanel(page),
      (state) => !!state && state.hpText === '140 / 300' && state.exp === '180deg',
      'the panel at 140 / 300 HP and half its EXP'
    );
    expectState(
      {
        life: [panel.life.left, panel.life.top, panel.life.width],
        hpTextLeft: panel.hpTextBox.left,
        portrait: [panel.portrait.left, panel.portrait.top, panel.portrait.width],
        faceIsPortrait: /\/Portrait\.png$/.test(panel.face || ''),
        item: [panel.item.left, panel.item.top, panel.item.width],
        itemName: panel.itemName,
        coin: [panel.coin.right, panel.coin.top, panel.coin.width],
        silverWhole: /^\d[\d,]*$/.test(panel.silver || ''),
        levelRight: panel.levelBox.right,
        levelIsNumber: /^\d+$/.test(panel.level),
        timerReads: /^\d+:\d\d$/.test(panel.timerText),
        timerCentred: Math.abs(panel.timer.left + panel.timer.width / 2 - PANEL.timerCentre) <= 1,
        chips: panel.chips.length,
        prompt: panel.prompt,
      },
      {
        life: [PANEL.life.left, PANEL.life.top, PANEL.life.width],
        hpTextLeft: PANEL.hpTextLeft,
        portrait: [PANEL.portrait.left, PANEL.portrait.top, PANEL.portrait.size],
        faceIsPortrait: true,
        item: [PANEL.item.left, PANEL.item.top, PANEL.item.size],
        itemName: 'Leftovers',
        coin: [PANEL.coin.right, PANEL.coin.top, PANEL.coin.size],
        silverWhole: true,
        levelRight: PANEL.levelRight,
        levelIsNumber: true,
        timerReads: true,
        timerCentred: true,
        chips: 0,
        prompt: null,
      },
      'the character info panel'
    );
  },
};
