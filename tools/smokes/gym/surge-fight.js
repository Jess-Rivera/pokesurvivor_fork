// Gym fight, Lt. Surge (gym 3), still the old wild body (until host-model slice 12), which always enrages: the gate opens this gym, the leader casts at you,
// your own moves hurt it, and the first hit engages it.
'use strict';
const { openGym, enterArena, expectFightEngages } = require('../lib/gym.js');

module.exports = {
  async run(page) {
    await openGym(page, 3, { leader: 'Lt. Surge', badge: 'Thunder Badge' });
    await enterArena(page, 26);
    await expectFightEngages(page, { isPlayerEntity: false, enrages: true });
  },
};
