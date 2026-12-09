// The wayfinders read the library tokens (#244; decision 2026-12-08-244-camera-test-layer-line): the gym arrow is the
// Special ramp, the shop arrow the Physical ramp, the rescue arrow the Grass ramp, the label is grey.white over
// grey.ink in font.hudText at 20 px. G.HUD.WAYFINDER_STYLE holds the values the canvas draws with, and the wayfinder
// section of js/ui/hud.js (from the "floating arrows" header to draw()) holds no hex colour and no font family name.
'use strict';
const fs = require('fs');
const path = require('path');
const { expectState } = require('../../lib/expect.js');

const HUD_FILE = path.join(__dirname, '..', '..', '..', '..', 'js', 'ui', 'hud.js');
const SECTION_START = '// ---------- floating arrows',
  SECTION_END = 'function draw(';
const LABEL_SIZE_PX = 20;

/** Each line of the wayfinder section that still holds its own look, as "hud.js:line what". */
function ownLooksInSection() {
  const lines = fs.readFileSync(HUD_FILE, 'utf8').split('\n');
  const start = lines.findIndex((line) => line.includes(SECTION_START)),
    end = lines.findIndex((line, index) => index > start && line.includes(SECTION_END));
  if (start < 0 || end < 0) return ['hud.js: the wayfinder section markers are missing'];
  const found = [];
  for (let index = start; index < end; index++) {
    if (/#[0-9a-f]{6}\b/i.test(lines[index])) found.push('hud.js:' + (index + 1) + ' a hex colour');
    if (/HudText/.test(lines[index])) found.push('hud.js:' + (index + 1) + ' a font family name');
  }
  return found;
}

module.exports = {
  async run(page) {
    const { actual, expected } = await page.evaluate((labelSize) => {
      const tokens = G.Tokens,
        hudText = tokens.fonts.find((font) => font.name === 'font.hudText');
      return {
        actual: G.HUD.WAYFINDER_STYLE || null,
        expected: {
          gym: tokens.ramp('color.attack.special'),
          shop: tokens.ramp('color.attack.physical'),
          rescue: tokens.ramp('color.type.grass'),
          labelOutline: tokens.color('color.grey.ink'),
          labelFill: tokens.color('color.grey.white'),
          labelFont: labelSize + 'px ' + hudText.family + ', monospace',
        },
      };
    }, LABEL_SIZE_PX);
    expectState(actual, expected, 'the wayfinder style against the tokens');
    expectState(ownLooksInSection(), [], 'own looks in the wayfinder section of hud.js');
  },
};
