// The DPS-Upgrades panel at a run's start (#66, HUD-STYLE "DPS-Upgrades panel"): 16 px in from the top left, 320 px
// wide; the header names the active Pokemon (Squirtle) at 0 DPS; no divider and no card list before a card is picked;
// the name, number and unit use HudModule, the Michroma file (a "module", Jess 2026-11-10).
'use strict';
const fs = require('fs'),
  path = require('path');
const { HUD_VIEWPORT, startDpsRun, readDpsPanel } = require('../../lib/hud.js');
const { expectState } = require('../../lib/expect.js');

const CORNER_GAP = 16,
  PANEL_WIDTH = 320;
const hudCss = path.join(__dirname, '..', '..', '..', '..', 'css', 'hud-overlay.css');

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startDpsRun(page);
    const panel = await readDpsPanel(page);
    expectState(
      {
        box: [panel.left, panel.top, panel.width],
        name: panel.name,
        number: panel.number,
        divider: panel.divider,
        cards: panel.cards,
        fonts: panel.fonts,
        hudModuleIsMichroma: /font-family: 'HudModule';[^}]*Michroma-Regular.ttf/.test(fs.readFileSync(hudCss, 'utf8')),
      },
      {
        box: [CORNER_GAP, CORNER_GAP, PANEL_WIDTH],
        name: 'Squirtle',
        number: '0',
        divider: false,
        cards: [],
        fonts: ['HudModule', 'HudModule', 'HudModule'],
        hudModuleIsMichroma: true,
      },
      'the DPS panel at the start'
    );
  },
};
