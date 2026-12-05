// The DPS Panel Position setting (#218, decision 2026-12-05-218-run-hud-slice-start): each position puts the panel
// where its rule says and applies at once mid-run. Below Roster: the roster's left edge, the panel's gap under the
// last circle's HP bar (a team of three, so the third). Next to Roster: the gap right of the circles, level with key
// 1. Below Weather Notice: right-aligned, the gap under the weather card's full height. Centered Right: right-aligned,
// its top the panel's rise above the screen's middle line. An unknown value reads as Next to Roster. The rules' numbers
// come from the game (the circles on the page, G.HudDpsPanel.LAYOUT, G.HudMapPanel.WEATHER_CARD_BOTTOM).
'use strict';
const { HUD_VIEWPORT, readRoster } = require('../../lib/hud.js');
const { startTestRun, waitUntil, pollUntil } = require('../../lib/setup.js');
const { expectState } = require('../../lib/expect.js');

const readBox = (page) =>
  page.evaluate(() => {
    const box = document.querySelector('.hud-dps').getBoundingClientRect();
    return { left: Math.round(box.left), top: Math.round(box.top), right: Math.round(box.right) };
  });

/** Sets the position and returns the panel's box once it has moved from where it was. */
async function moveTo(page, id) {
  const before = await readBox(page);
  await page.evaluate((value) => G.Settings.set('dpsPanelPosition', value), id);
  return pollUntil(
    page,
    () => readBox(page),
    (box) => box.left !== before.left || box.top !== before.top,
    'the panel to move to ' + id
  );
}

module.exports = {
  viewport: HUD_VIEWPORT,
  async run(page) {
    await startTestRun(page, { team: [7, 4, 1] });
    await waitUntil(
      page,
      () => document.querySelectorAll('.hud-roster-circle').length === 3 && !!document.querySelector('.hud-dps')
    );
    const { circles } = await readRoster(page);
    const game = await page.evaluate(() => ({
      layout: G.HudDpsPanel.LAYOUT,
      weatherBottom: G.HudMapPanel.WEATHER_CARD_BOTTOM,
      screen: { width: innerWidth, height: innerHeight },
    }));
    const { layout, weatherBottom, screen } = game,
      keyOne = circles[0],
      lastCircle = circles[circles.length - 1],
      rightEdge = screen.width - layout.right;
    const nextToRoster = { left: keyOne.left + keyOne.size + layout.gap, top: keyOne.top };
    const placed = (box) => ({ left: box.left, top: box.top }),
      rightPlaced = (box) => ({ right: box.right, top: box.top });
    const fresh = placed(await readBox(page));
    const belowRoster = placed(await moveTo(page, 'BelowRoster'));
    const belowWeather = rightPlaced(await moveTo(page, 'BelowWeatherNotice'));
    const centredRight = rightPlaced(await moveTo(page, 'CenteredRight'));
    const unknown = placed(await moveTo(page, 'NoSuchPosition'));
    expectState(
      { fresh, belowRoster, belowWeather, centredRight, unknown },
      {
        fresh: nextToRoster,
        belowRoster: { left: keyOne.left, top: Math.round(lastCircle.bottom) + layout.gap },
        belowWeather: { right: rightEdge, top: weatherBottom + layout.gap },
        centredRight: { right: rightEdge, top: Math.round(screen.height / 2 - layout.centredRise) },
        unknown: nextToRoster,
      },
      'the four positions'
    );
  },
};
