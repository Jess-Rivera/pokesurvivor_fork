// Tooltip Delay setting (#102, drawn as slider.track since #239): a slider from 0 to 2 s in 0.05 s steps (stored in
// hundredths), at 0.4 s by default, its value shown beside it; one Right press moves it to 0.45 s, shows "0.45 s" and
// sets the setting. The slider's seam: role="slider" with aria-valuemin, aria-valuemax and aria-valuenow, and its
// readout [data-slider-readout] (build plan docs/issue-files/issue-239-240/239-240-build-plan.md, section 2).
'use strict';
const { tapKey } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');
const { openSettings, cursorTo } = require('../lib/settings-screen.js');

const ROW = '#scr-settings [data-setting="cursorTooltipDelay"]';

const readSlider = (page) =>
  page.evaluate((row) => {
    const slider = document.querySelector(row + ' [role="slider"]'),
      readout = document.querySelector(row + ' [data-slider-readout]');
    return {
      min: slider.getAttribute('aria-valuemin'),
      max: slider.getAttribute('aria-valuemax'),
      value: slider.getAttribute('aria-valuenow'),
      shown: readout.textContent.trim(),
      setting: G.Settings.get('cursorTooltipDelay'),
    };
  }, ROW);

module.exports = {
  async run(page) {
    await openSettings(page, 'ctl');
    await cursorTo(page, ROW);
    const before = await readSlider(page);
    await tapKey(page, 'ArrowRight');
    const moved = await readSlider(page);
    expectState(
      { before, moved },
      {
        before: { min: '0', max: '200', value: '40', shown: '0.40 s', setting: 0.4 },
        moved: { min: '0', max: '200', value: '45', shown: '0.45 s', setting: 0.45 },
      },
      'the Tooltip Delay slider'
    );
  },
};
