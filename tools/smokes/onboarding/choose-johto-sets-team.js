// Onboarding F3: picking Johto enables "Choose Johto" and the info line names its three starters; Choose gives the
// save Chikorita, Cyndaquil and Totodile in slots 1 to 3, each linked to its own copy, Chikorita leading (partner and
// starter), and the Main Menu opens.
'use strict';
const { firstLaunch } = require('../lib/first-launch.js');
const { waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const JOHTO = Object.freeze({ chikorita: 152, cyndaquil: 155, totodile: 158 });

module.exports = {
  async run(page) {
    await firstLaunch(page);
    await page.click('#btn-guest');
    await waitUntil(page, () => !document.getElementById('scr-starters').classList.contains('hidden'));
    await page.click('.region-card[data-region="Johto"]');
    const picked = await page.evaluate(() => ({
      chooseDisabled: document.getElementById('starter-ok').disabled,
      label: document.getElementById('starter-ok').textContent,
      info: document.getElementById('starter-info').textContent,
    }));
    expectState(
      {
        chooseDisabled: picked.chooseDisabled,
        label: picked.label,
        namesAll: ['Chikorita', 'Cyndaquil', 'Totodile'].every((name) => picked.info.includes(name)),
      },
      { chooseDisabled: false, label: 'Choose Johto', namesAll: true },
      'Johto picked'
    );
    await page.click('#starter-ok');
    await waitUntil(page, () => G.UI.isOpen('scr-menu'));
    const save = await page.evaluate(() => {
      const current = G.DB.save,
        uids = current.team.slice(0, 3).map((slot) => slot && slot.uid);
      return {
        team: current.team.map((slot) => slot && slot.dex),
        ownCopies: uids.every(Boolean) && new Set(uids).size === 3,
        partner: current.partner,
        starter: current.starter,
      };
    });
    expectState(
      save,
      {
        team: [JOHTO.chikorita, JOHTO.cyndaquil, JOHTO.totodile, null, null, null],
        ownCopies: true,
        partner: JOHTO.chikorita,
        starter: JOHTO.chikorita,
      },
      'the save after Choose'
    );
  },
};
