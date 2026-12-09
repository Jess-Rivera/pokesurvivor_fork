// The map panel in a gym arena (#65): the kills line is hidden during an arena fight; the map panel stays, 24 px in
// from the right.
'use strict';
const { HUD_VIEWPORT, enterGymFar, readMapPanel } = require('../../lib/hud.js');
const { expectState } = require('../../lib/expect.js');

const CORNER_GAP = 24;

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await enterGymFar(page, 1, 2);
    const map = await readMapPanel(page);
    expectState(
      { kills: map.kills, panelRight: map.panelRight },
      { kills: null, panelRight: HUD_VIEWPORT.width - CORNER_GAP },
      'in the arena'
    );
  },
};
