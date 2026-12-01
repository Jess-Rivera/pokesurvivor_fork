// Gym win, Lt. Surge (gym 3), still the old wild body (until host-model slice 12), which always enrages: your moves take its last HP, the win pays one badge, link, level, kill, boss,
// Exp Candy and exactly its EV yield, and you return to the map with the gym counted beaten.
'use strict';
const { openGym, enterArena, expectWinPays } = require('../lib/gym.js');

module.exports = {
  async run(page) {
    await openGym(page, 3, { leader: 'Lt. Surge', badge: 'Thunder Badge' });
    await enterArena(page, 26);
    await expectWinPays(page, 3, 'Thunder Badge');
  },
};
