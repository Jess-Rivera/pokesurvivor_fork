// The Achievements tab from library pieces (#240, done-conditions 4, 5 and 6; decision 2026-12-08-240-goals-design):
// the rail holds Missions and Achievements only, E opens Achievements, the grid shows one card for each achievement
// of the category, Right on the category cycler changes the category and its cards, and the category names are English.
'use strict';
const { waitUntil, tapKey } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');
const { readOpenTab, readTabs, cursorTo } = require('../lib/settings-screen.js');

const CYCLER = '#scr-goals [data-category]';

const readGrid = (page) =>
  page.evaluate((cycler) => {
    const category = document.querySelector(cycler).dataset.category;
    return {
      category,
      cards: [...document.querySelectorAll('#scr-goals [data-achievement]')].map((card) => card.dataset.achievement),
      expected: G.AchDefs.LIST.filter((achievement) => achievement.cat === category).map(
        (achievement) => achievement.id
      ),
      label: document.querySelector(cycler).textContent.trim(),
    };
  }, CYCLER);

module.exports = {
  origin: 'file',
  async run(page) {
    await page.evaluate(() => G.GoalsUI.open('missions'));
    await waitUntil(page, () => !!document.querySelector('#scr-goals [data-rail-tab]'));
    const tabs = await readTabs(page, 'scr-goals');
    await tapKey(page, 'e');
    await waitUntil(page, (selector) => !!document.querySelector(selector), CYCLER);
    const openTab = await readOpenTab(page, 'scr-goals');
    const first = await readGrid(page);
    await cursorTo(page, CYCLER);
    await tapKey(page, 'ArrowRight');
    const second = await readGrid(page);
    expectState(
      {
        tabs,
        openTab,
        firstLabelEnglish: /^Collection \d+\/\d+$/.test(first.label),
        firstMatches: first.cards.join() === first.expected.join(),
        changed: second.category !== first.category,
        secondMatches: second.cards.join() === second.expected.join(),
      },
      {
        tabs: ['Missions', 'Achievements'],
        openTab: 'Achievements',
        firstLabelEnglish: true,
        firstMatches: true,
        changed: true,
        secondMatches: true,
      },
      'the Achievements grid and its category cycler'
    );
  },
};
