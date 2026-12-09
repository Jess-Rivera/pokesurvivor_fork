// The DPS-Upgrades panel at a run's start (#66, #218, HUD-STYLE "DPS-Upgrades panel"): a fresh settings store puts it
// Next to Roster (the panel's gap right of the circles, level with key 1) at its own width and scale
// (G.HudDpsPanel.LAYOUT); the header names the active Pokemon (Squirtle) at 0 DPS; no divider and no card list before
// a card is picked; the name, number and unit use HudModule, the Michroma file (a "module", Jess 2026-11-10).
'use strict';
const fs = require('fs'),
  path = require('path');
const { HUD_VIEWPORT, startDpsRun, readDpsPanel, readRoster } = require('../../lib/hud.js');
const { expectState } = require('../../lib/expect.js');

const hudCss = path.join(__dirname, '..', '..', '..', '..', 'css', 'hud-overlay.css');

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startDpsRun(page);
    const panel = await readDpsPanel(page);
    const [keyOne] = (await readRoster(page)).circles;
    const layout = await page.evaluate(() => G.HudDpsPanel.LAYOUT);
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
        box: [keyOne.left + keyOne.size + layout.gap, keyOne.top, Math.round(layout.width * layout.scale)],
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
