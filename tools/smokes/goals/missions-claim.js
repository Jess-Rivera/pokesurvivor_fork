// The Missions tab from library pieces (#240, done-conditions 4 and 5): 3 daily and 2 weekly rows under English
// headings; one finished daily mission is claimed by Enter, its coins are paid once and its row shows Claimed.
'use strict';
const { waitUntil, tapKey } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');
const { cursorTo } = require('../lib/settings-screen.js');

const FIRST_DAILY = '#scr-goals [data-mission="daily-0"]';

const readMissions = (page) =>
  page.evaluate((firstDaily) => {
    const screen = document.getElementById('scr-goals'),
      button = document.querySelector(firstDaily + ' button');
    return {
      daily: screen.querySelectorAll('[data-mission^="daily-"]').length,
      weekly: screen.querySelectorAll('[data-mission^="weekly-"]').length,
      english: /Daily/.test(screen.textContent) && /Weekly/.test(screen.textContent),
      spanish: /Diarias|Semanales|Se renuevan|Recoger|Recogido|En curso|Cambiar/.test(screen.textContent),
      button: button ? button.textContent.trim() : null,
      coins: G.DB.save.coins,
      claimed: G.DB.save.missions.daily[0].claimed,
    };
  }, FIRST_DAILY);

module.exports = {
  origin: 'file',
  async run(page) {
    const prize = await page.evaluate(() => {
      G.Progress.ensure(G.DB.save);
      const mission = G.DB.save.missions.daily[0];
      mission.prog = mission.goal;
      mission.claimed = false;
      return G.MissionDefs.BY[mission.id].reward.coins;
    });
    await page.evaluate(() => G.GoalsUI.open('missions'));
    await waitUntil(page, (selector) => !!document.querySelector(selector), FIRST_DAILY);
    const before = await readMissions(page);
    await cursorTo(page, FIRST_DAILY);
    await tapKey(page, 'Enter');
    const after = await readMissions(page);
    expectState(
      {
        rows: { daily: before.daily, weekly: before.weekly },
        language: { english: before.english, spanish: before.spanish },
        before: before.button,
        after: { button: after.button, claimed: after.claimed, paid: after.coins - before.coins },
      },
      {
        rows: { daily: 3, weekly: 2 },
        language: { english: true, spanish: false },
        before: 'Claim',
        after: { button: 'Claimed', claimed: true, paid: prize },
      },
      'claim one finished daily mission'
    );
  },
};
