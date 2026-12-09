// Gym win, Misty (gym 2), a G.GymLeader (Player entity) that authors no enrage: your moves take its last HP, the win pays one badge, link, level, kill, boss,
// Exp Candy and exactly its EV yield, and you return to the map with the gym counted beaten.
'use strict';
const { openGym, enterArena, expectWinPays } = require('../lib/gym.js');

module.exports = {
  async run(page) {
    await openGym(page, 2, { leader: 'Misty', badge: 'Cascade Badge' });
    await enterArena(page, 26);
    await expectWinPays(page, 2, 'Cascade Badge');
  },
};
