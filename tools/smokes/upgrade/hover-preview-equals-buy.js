// Upgrade popup (#97 C3, the slice's end-goal test): hovering a card's buy button previews its summary row, and after
// the buy that row equals the preview; the buy raises the level by one and takes exactly the price (HP++ 50).
// Checked on HP++ (a base stat) and Critical Hit++ (a power).
'use strict';
const upgrade = require('../lib/upgrade.js');
const { waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

/** Hovers a buy button, reads the previewed row, buys, moves away, and reads the row again. */
async function previewThenBuy(page, uid, cardKey, rowName) {
  await page.hover('[data-action="upgrade-buy-' + cardKey + '"]');
  await waitUntil(page, (row) => document.querySelector('.upg-row[data-row="' + row + '"].is-preview'), rowName);
  const preview = await upgrade.readRow(page, rowName);
  const before = await upgrade.readLevels(page, uid);
  await page.click('[data-action="upgrade-buy-' + cardKey + '"]');
  await upgrade.waitForLevelChange(page, uid, before);
  await upgrade.moveMouseAway(page);
  await waitUntil(page, (row) => !document.querySelector('.upg-row[data-row="' + row + '"].is-preview'), rowName);
  return { preview, after: await upgrade.readRow(page, rowName) };
}

module.exports = {
  async run(page) {
    const uid = await upgrade.setUpBulbasaurTeam(page);
    await upgrade.openUpgradePopup(page, 0);
    const hpBefore = await upgrade.readRow(page, 'HP');
    const coinsBefore = await upgrade.readCoins(page);
    const hp = await previewThenBuy(page, uid, 'baseHp', 'HP');
    const coinsSpent = coinsBefore - (await upgrade.readCoins(page));
    const critBefore = await upgrade.readRow(page, 'Crit');
    const crit = await previewThenBuy(page, uid, 'crit', 'Crit');
    const levels = await upgrade.readLevels(page, uid);
    expectState(
      {
        hpPreviewChanges: hp.preview.value !== hpBefore.value,
        hpAfter: { value: hp.after.value, change: hp.after.change },
        critPreviewChanges: crit.preview.value !== critBefore.value,
        critAfter: crit.after.value,
        levels: { baseHp: levels.baseHp, crit: levels.crit },
        coinsSpent,
      },
      {
        hpPreviewChanges: true,
        hpAfter: { value: hp.preview.value, change: hp.preview.change },
        critPreviewChanges: true,
        critAfter: crit.preview.value,
        levels: { baseHp: 1, crit: 1 },
        coinsSpent: 50,
      },
      'preview against the bought rows'
    );
  },
};
