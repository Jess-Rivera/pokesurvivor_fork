// Each stat hex corner shows the final stat (#89, #97): HP the game's number, the others the stat formula on the
// copy's raised base with the run's bonus.
'use strict';
const { MENU, openMenuRun, showStatHex, readHex } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page, { upgradedLead: true });
    await showStatHex(page);
    const { corners } = await readHex(page);
    expectState(
      corners.map((corner) => corner.stat + ' ' + corner.shown),
      corners.map((corner) => corner.stat + ' ' + corner.expected),
      'the corner numbers'
    );
  },
};
