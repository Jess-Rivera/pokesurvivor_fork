// The stat hex's layers (#89, #95, #97): the level 1 shape and the white growth band, six labels clockwise from HP; a
// copy holding every upgrade (its raised base) has no yellow band at run start; a card bonus (+25% Attack) adds the
// yellow run layer and Atk shows the yellow +25%. The hex sits in the Team menu's stats box (#233 feel test): the box
// opens on the six rows, its foot holds the Hex toggle, and the toggle's choice holds when the menu opens again.
'use strict';
const { MENU, openMenuRun, reopenPauseMenu, readDetail, showStatHex } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');

const CARD_BONUS = 0.25;

const readLabels = (page) =>
  page.evaluate(() => ({
    stats: [...document.querySelectorAll('.pm-hex-label')].map((label) => label.dataset.stat),
    atkText: document.querySelector('.pm-hex-label[data-stat="Atk"]').textContent,
    raisedBase: G.Game.player.statProf.baseMul.every((multiplier) => multiplier > 1),
  }));

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page, { upgradedLead: true });
    const onOpen = (await readDetail(page)).statsBox;
    await showStatHex(page);
    const atStart = { layers: (await readDetail(page)).layers, ...(await readLabels(page)) };
    await page.evaluate((bonus) => (G.Game.player.inc.atk += bonus), CARD_BONUS);
    await reopenPauseMenu(page);
    const withBonus = { layers: (await readDetail(page)).layers, atkText: (await readLabels(page)).atkText };
    expectState(
      {
        onOpen,
        atStart: { layers: atStart.layers, stats: atStart.stats, raisedBase: atStart.raisedBase },
        withBonus: { layers: withBonus.layers, atkShowsBonus: withBonus.atkText.includes('+25%') },
      },
      {
        onOpen: { rows: 6, hex: false, footToggle: true },
        atStart: { layers: ['start', 'now'], stats: ['HP', 'Atk', 'Def', 'Spe', 'SpD', 'SpA'], raisedBase: true },
        withBonus: { layers: ['start', 'now', 'run'], atkShowsBonus: true },
      },
      'the hex layers'
    );
  },
};
