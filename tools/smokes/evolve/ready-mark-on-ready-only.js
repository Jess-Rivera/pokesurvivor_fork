// The ready mark (#139 8b, E10): an up arrow at the portrait's top right, exactly on copies that can evolve now. With
// Bulbasaur one level short, Kadabra missing its Box Link and Applin holding both apples, only Applin's slot has it.
'use strict';
const { DEX, readReadyMarks } = require('../lib/evolve.js');
const { setTeam, openTeamMenu } = require('../lib/team-menu.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await setTeam(page, [
      { dex: DEX.bulbasaur, level: 15 },
      { dex: DEX.kadabra, level: 30 },
      { dex: DEX.applin, level: 1 },
    ]);
    await page.evaluate(() => (G.DB.save.evoItems = { tartapple: 1, sweetapple: 1 }));
    await openTeamMenu(page);
    expectState(await readReadyMarks(page), [false, false, true, false, false, false], 'ready marks by slot');
    const placed = await page.evaluate(() => {
      const slot = document.querySelector('.tm-slot[data-cursor-id="slot-2"]');
      const mark = slot.querySelector('.tm-ready-mark'),
        portrait = slot.querySelector('.tm-portrait, canvas, img');
      const markBox = mark.getBoundingClientRect(),
        portraitBox = portrait.getBoundingClientRect();
      return {
        right: markBox.left + markBox.width / 2 > portraitBox.left + portraitBox.width / 2,
        top: markBox.top + markBox.height / 2 < portraitBox.top + portraitBox.height / 2,
      };
    });
    expectState(placed, { right: true, top: true }, 'the mark against the portrait');
  },
};
