// Tooltip Delay setting (#102): a slider from 0 to 2 s in 0.05 s steps (stored in hundredths), at 0.4 s by default,
// its value shown beside it; moving it to 1.5 s shows "1.50 s" and sets the setting.
'use strict';
const { waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const readSlider = (page) =>
  page.evaluate(() => {
    const input = document.querySelector('input[data-setting-slider="cursorTooltipDelay"]'),
      readout = document.querySelector('[data-setting-readout="cursorTooltipDelay"]');
    return {
      min: input.min,
      max: input.max,
      step: input.step,
      value: input.value,
      shown: readout.textContent.trim(),
      setting: G.Settings.get('cursorTooltipDelay'),
    };
  });

module.exports = {
  async run(page) {
    await page.evaluate(() => G.SettingsUI.open('ctl'));
    await waitUntil(page, () => !!document.querySelector('input[data-setting-slider="cursorTooltipDelay"]'));
    const before = await readSlider(page);
    await page.evaluate(() => {
      const input = document.querySelector('input[data-setting-slider="cursorTooltipDelay"]');
      input.value = '150';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    const moved = await readSlider(page);
    expectState(
      { before, moved },
      {
        before: { min: '0', max: '200', step: '5', value: '40', shown: '0.40 s', setting: 0.4 },
        moved: { min: '0', max: '200', step: '5', value: '150', shown: '1.50 s', setting: 1.5 },
      },
      'the Tooltip Delay slider'
    );
  },
};
