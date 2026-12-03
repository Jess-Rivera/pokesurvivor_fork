// The map panel and kills line outside an arena (#65, HUD-STYLE): the panel is 24 px in from the top right corner; the
// World Level number sits over its label; the Map line names the biome in English; "123 Kills" is centred at the top;
// with no weather there is no weather card.
'use strict';
const { HUD_VIEWPORT, startMapRun, readMapPanel } = require('../../lib/hud.js');
const { pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

const CORNER_GAP = 24;

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startMapRun(page);
    const map = await pollUntil(
      page,
      () => readMapPanel(page),
      (state) => state.kills === '123 Kills',
      'the kills'
    );
    expectState(
      {
        corner: [map.panelRight, map.panelTop],
        worldLevel: map.lines.slice(0, 2),
        namesBiome: map.lines.includes(map.expectedMap),
        killsCentred: Math.abs(map.killsCentre - HUD_VIEWPORT.width / 2) <= 1,
        card: map.card,
      },
      {
        corner: [HUD_VIEWPORT.width - CORNER_GAP, CORNER_GAP],
        worldLevel: [map.expectedLevel, 'World Level'],
        namesBiome: true,
        killsCentred: true,
        card: null,
      },
      'the map panel (biome ' + map.expectedMap + ')'
    );
  },
};
