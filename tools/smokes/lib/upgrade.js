// tools/smokes/lib/upgrade.js: steps the Team menu Upgrade popup tests share (#213, from #97 slice C part C3).
// Expected outcomes are relations from the design and decisions 2026-11-26-97-upgrade-popup-open-questions and
// 2026-11-23-97-139-team-menu-and-upgrade-popup-rulings.
'use strict';
const { waitUntil, pollUntil } = require('./setup.js');
const { openTeamMenu } = require('./team-menu.js');

const UPGRADE = Object.freeze({
  bulbasaurDex: 1,
  dittoDex: 132,
  coins: 100000,
  awayPoint: { x: 5, y: 5 },
});

/** A team of one Bulbasaur copy (slot 1) and a Ditto with no copy (slot 2), 100,000 coins, Team menu open.
 *  Returns the Bulbasaur copy's uid. */
async function setUpBulbasaurTeam(page) {
  const uid = await page.evaluate(
    ({ bulbasaur, ditto, coins }) => {
      const save = G.DB.save;
      save.box = (save.box || []).filter((copy) => copy.d !== bulbasaur && copy.d !== ditto); // only our copies
      const copy = G.Copies.longId(G.Copies.add(save, { dex: bulbasaur, from: 'debug' }).u);
      save.team = [{ dex: bulbasaur, shiny: false, uid: copy }, { dex: ditto, shiny: false }, null, null, null, null];
      save.partner = bulbasaur;
      save.partnerShiny = false;
      save.coins = coins;
      G.DB.commit(true);
      return copy;
    },
    { bulbasaur: UPGRADE.bulbasaurDex, ditto: UPGRADE.dittoDex, coins: UPGRADE.coins }
  );
  await openTeamMenu(page);
  return uid;
}

const popupOpen = (page) => page.evaluate(() => !!document.querySelector('.upg-popup'));

/** Clicks team slot N's Upgrade button (0-based) and waits for the popup. */
async function openUpgradePopup(page, slotIndex) {
  await page.click('[data-action="upgrade-' + slotIndex + '"]');
  await waitUntil(page, () => !!document.querySelector('.upg-popup'));
}

/** A card's state: bought out, its button label and state, the refused look, and its pips. */
function readCard(page, key) {
  return page.evaluate((cardKey) => {
    const box = document.querySelector('.upg-card[data-upgrade="' + cardKey + '"]');
    if (!box) return null;
    const button = box.querySelector('button[data-action]');
    return {
      maxed: box.classList.contains('is-maxed'),
      button: button ? button.dataset.label : null,
      disabled: button ? button.disabled : null,
      refused: !!box.querySelector('.shop-button.refused'),
      pips: [...box.querySelectorAll('.upg-pip')].map((pip) => pip.className.replace('upg-pip is-', '')),
    };
  }, key);
}

/** A summary row: its change, its new value, and whether it shows a hover preview. */
function readRow(page, name) {
  return page.evaluate((label) => {
    const line = document.querySelector('.upg-row[data-row="' + label + '"]');
    return {
      change: line.querySelector('.upg-row-change').textContent,
      value: line.querySelector('.upg-row-new').textContent,
      preview: line.classList.contains('is-preview'),
    };
  }, name);
}

const readLevels = (page, uid) => page.evaluate((id) => ({ ...G.Copies.get(G.DB.save, id).upgrades }), uid);
const readCoins = (page) => page.evaluate(() => G.DB.save.coins);
const moveMouseAway = (page) => page.mouse.move(UPGRADE.awayPoint.x, UPGRADE.awayPoint.y);

/** Sets upgrade levels on a copy directly (id to level) and saves; the popup redraws from the save. */
function setLevels(page, uid, levels) {
  return page.evaluate(
    ({ id, levelsById }) => {
      for (const [upgradeId, level] of Object.entries(levelsById))
        G.Copies.setUpgradeLevel(G.DB.save, id, upgradeId, level);
      G.DB.commit(true);
    },
    { id: uid, levelsById: levels }
  );
}

/** Waits until the copy's upgrade levels differ from `before`, and returns them. */
function waitForLevelChange(page, uid, before) {
  const changed = (now) => JSON.stringify(now) !== JSON.stringify(before);
  return pollUntil(page, () => readLevels(page, uid), changed, 'an upgrade level to change');
}

/** The upgrade ids whose level differs between two level maps. */
function changedUpgrades(before, after) {
  const ids = new Set([...Object.keys(before), ...Object.keys(after)]);
  return [...ids].filter((id) => (before[id] || 0) !== (after[id] || 0));
}

module.exports = {
  setUpBulbasaurTeam,
  popupOpen,
  openUpgradePopup,
  readCard,
  readRow,
  readLevels,
  readCoins,
  moveMouseAway,
  setLevels,
  waitForLevelChange,
  changedUpgrades,
};
