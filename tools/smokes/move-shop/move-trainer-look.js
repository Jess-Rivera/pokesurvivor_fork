// The Move Trainer looks as approved (#228, run.hud.moveMart): the sample team, Pikachu chosen, its four offers at its
// price. The map behind it is hidden and the run clock masked. Each card's type glyph sits inside its well's ring in the
// HUD slot's share (#258: css/hud-overlay.css .hud-well img, 28 of 32 px), centred.
'use strict';
const { openShopForLook, shopLookOptions } = require('../lib/move-shop.js');
const { HUD_VIEWPORT } = require('../lib/hud.js');
const { waitFrames } = require('../lib/setup.js');
const { compareLook } = require('../lib/looks.js');
const { expectState } = require('../lib/expect.js');

const SETTLE_FRAMES = 5;
const GLYPH_SHARE = 28 / 32, // the HUD slot's glyph in its well
  PIXEL_SLACK = 0.5;

/** Each card glyph that leaves the HUD share of its well or sits off its centre, as "card N: what". */
function glyphsOutsideTheirShare(page) {
  return page.evaluate(
    ({ share, slack }) => {
      const found = [];
      document.querySelectorAll('.run-shop-card-picture .well').forEach((well, index) => {
        const glyph = well.querySelector('img');
        if (!glyph) return;
        const wellBox = well.getBoundingClientRect(),
          glyphBox = glyph.getBoundingClientRect();
        if (glyphBox.width > wellBox.width * share + slack) found.push('card ' + index + ': too wide');
        if (glyphBox.height > wellBox.height * share + slack) found.push('card ' + index + ': too tall');
        const offX = Math.abs(glyphBox.left + glyphBox.width / 2 - (wellBox.left + wellBox.width / 2)),
          offY = Math.abs(glyphBox.top + glyphBox.height / 2 - (wellBox.top + wellBox.height / 2));
        if (offX > slack || offY > slack) found.push('card ' + index + ': off centre');
      });
      return found;
    },
    { share: GLYPH_SHARE, slack: PIXEL_SLACK }
  );
}

module.exports = {
  look: true, // compared on the home machine only (decision 2026-12-02-213-looks-on-the-home-machine-only)
  viewport: HUD_VIEWPORT,
  async run(page) {
    await openShopForLook(page, 'trainer');
    await page.evaluate(() => G.ShopUI.pickMember(0));
    await page.mouse.move(0, 0);
    await waitFrames(page, SETTLE_FRAMES);
    expectState(await glyphsOutsideTheirShare(page), [], 'type glyphs outside the HUD share of their wells');
    await compareLook(page, __filename, shopLookOptions(page));
  },
};
