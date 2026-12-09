// The character info panel's layout (#62, #218; the board's run.hud.playerActive.area): the HP and EXP bar on the
// slots' left edge with "140 / 300" right of it in Silver, half the EXP strip filled, the 88 px portrait with no ring,
// the held item and its name in Silver, the Silver coin and its whole count in BoldPixels, the Lv number in Silver
// left of the portrait under the Electric "Lv.", and the run timer in BoldPixels centred under the slots; with no
// effects, no chips and no Shake Off prompt. Every place is the panel's own LAYOUT (the retune test).
'use strict';
const { HUD_VIEWPORT, startPanelRun, readPlayerPanel, readPanelLayout } = require('../../lib/hud.js');
const { pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

const LV_COLOUR = 'color.hud.lvFill';

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startPanelRun(page);
    const panel = await pollUntil(
      page,
      () => readPlayerPanel(page),
      (state) => !!state && state.hpText === '140 / 300' && state.expStrip && state.expStrip.width > 0,
      'the panel at 140 / 300 HP and half its EXP'
    );
    const { layout, bar, centre, height, colours } = await readPanelLayout(page, [LV_COLOUR]);
    const fromBottom = (y, size) => height - y - size; // a piece's top from its place's bottom y
    const barHeight = bar.artRows * 2;
    expectState(
      {
        life: [panel.life.left, panel.life.top, panel.life.width],
        expHalf: panel.expStrip.width,
        hpText: [panel.hpTextBox.left, panel.hpTextFont],
        portrait: [panel.portrait.left, panel.portrait.top, panel.portrait.width, panel.ringed],
        faceIsPortrait: /\/Portrait\.png$/.test(panel.face || ''),
        item: [panel.item.left, panel.item.top],
        itemName: [panel.itemName, panel.itemNameFont],
        coin: [panel.coin.left, panel.coin.top, panel.coin.width],
        silver: [/^\d[\d,]*$/.test(panel.silver || ''), panel.silverBox.right, panel.silverFont],
        level: [/^\d+$/.test(panel.level), panel.levelBox.right, panel.levelFont],
        levelLabel: [panel.levelLabel, panel.levelLabelColour],
        timer: [/^\d+:\d\d$/.test(panel.timerText), panel.timerFont],
        timerCentred: Math.abs(panel.timer.left + panel.timer.width / 2 - (centre + layout.timer.centreX)) <= 1,
        chips: panel.chips.length,
        prompt: panel.prompt,
      },
      {
        life: [centre + layout.bar.x, fromBottom(layout.bar.y, barHeight), layout.bar.width],
        expHalf: Math.round(0.5 * bar.strip.width) * 2,
        hpText: [centre + layout.hpText.x, 'Silver 10px'],
        portrait: [
          centre + layout.portrait.x,
          fromBottom(layout.portrait.y, layout.portrait.size),
          layout.portrait.size,
          false,
        ],
        faceIsPortrait: true,
        item: [centre + layout.item.x, fromBottom(layout.item.y, panel.item.height)],
        itemName: ['Leftovers', 'Silver 10px'],
        coin: [
          centre + layout.silver.right - layout.silver.coinSize,
          fromBottom(layout.silver.y, layout.silver.coinSize),
          layout.silver.coinSize,
        ],
        silver: [true, centre + layout.silver.right - layout.silver.coinSize - layout.silver.gap, 'HudDigits'],
        level: [true, centre + layout.level.right, 'Silver 10px'],
        levelLabel: ['Lv.', colours[LV_COLOUR].rgb],
        timer: [true, 'HudDigits'],
        timerCentred: true,
        chips: 0,
        prompt: null,
      },
      'the character info panel'
    );
  },
};
