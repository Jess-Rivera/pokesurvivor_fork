// Tooltip Delay (#102 plan, decision 3): a store holding the old 1 s default loads as 0.4 s once and marks it moved;
// with the mark already set, 1 s is the player's own choice and stays.
'use strict';
const { reloadPastStart } = require('../lib/first-launch.js');
const { expectState } = require('../lib/expect.js');

const SETTINGS_KEY = 'ps.settings';

async function loadWith(page, stored) {
  await page.evaluate(({ key, value }) => localStorage.setItem(key, value), {
    key: SETTINGS_KEY,
    value: JSON.stringify(stored),
  });
  await reloadPastStart(page);
  return page.evaluate(() => ({
    delay: G.Settings.get('cursorTooltipDelay'),
    moved: G.Settings.get('tooltipDelayMoved'),
  }));
}

module.exports = {
  async run(page) {
    const oldDefault = await loadWith(page, { cursorTooltipDelay: 1 });
    const chosen = await loadWith(page, { cursorTooltipDelay: 1, tooltipDelayMoved: true });
    expectState(
      { oldDefault, chosen },
      { oldDefault: { delay: 0.4, moved: true }, chosen: { delay: 1, moved: true } },
      'the stored delays after a load'
    );
  },
};
