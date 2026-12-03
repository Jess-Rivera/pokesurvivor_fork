// The weather card (#65, HUD-STYLE): rain slides in with its white icon and a timer; once it lands (the 0.6 s slide)
// the card runs to the screen edge, its name in Water's Light colour, the timer Light over Base, and the icon under the
// stripe layer.
'use strict';
const { HUD_VIEWPORT, startMapRun, readMapPanel } = require('../../lib/hud.js');
const { pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

const WATER_LIGHT = 'rgb(116, 172, 245)', // #74ACF5
  WATER_BASE = 'rgb(41, 128, 239)', // #2980EF
  LANDS_WITHIN_MS = 1000; // the 0.6 s slide in plus frame slack

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startMapRun(page);
    await page.evaluate(() => G.Weather.debugStart('rain', 60));
    const entering = (
      await pollUntil(
        page,
        () => readMapPanel(page),
        (state) => !!state.card,
        'the card'
      )
    ).card;
    expectState(
      {
        phase: entering.phase,
        name: entering.name,
        whiteIcon: /rain-white\.png$/.test(entering.icon),
        timer: entering.timer,
      },
      { phase: 'is-enter', name: 'Rain', whiteIcon: true, timer: true },
      'rain arriving'
    );
    const landed = (
      await pollUntil(
        page,
        () => readMapPanel(page),
        (state) => state.card.right === HUD_VIEWPORT.width,
        'the card to reach the screen edge',
        LANDS_WITHIN_MS
      )
    ).card;
    expectState(
      {
        nameColour: landed.nameColour,
        timerLightOverBase: landed.timerFill.includes(WATER_LIGHT) && landed.timerFill.includes(WATER_BASE),
        iconBetweenLayers: landed.iconBetweenLayers,
      },
      { nameColour: WATER_LIGHT, timerLightOverBase: true, iconBetweenLayers: true },
      'the landed rain card'
    );
  },
};
