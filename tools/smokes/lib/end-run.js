// tools/smokes/lib/end-run.js: steps the End Run tests share (#213, from #88, #103, #92, #104; spec docs/PAUSE-MENU.md
// sections 1 and 7): End Run's question inside the ball, the End Run screen after a quit or a fall, and Run Review.
'use strict';
const { waitUntil, isPauseMenuSettled } = require('./setup.js');
const { openMenuRun, waitButtonsSettled } = require('./pause-menu.js');

const END_RUN = Object.freeze({
  ballRadiusPx: 214, // the ball's inner radius on the 1920 x 1080 stage: a button is inside it or off it
  heldEvs: 5, // whole HP EVs the quit run holds, which a quit must not offer
  fallLimitMs: 8000,
});

/** Clicks End Run and waits until its question has slid into the ball. */
async function askEndRun(page) {
  await page.click('.pm-button[data-action="endRun"]');
  await waitUntil(page, () => G.PauseMenu.isAsking());
  await waitButtonsSettled(page);
}

/**
 * Where each ball button sits against the ball's centre (x, y, width in px), the side the question came in by, the
 * focused button, each answer's rim fills and body fill (the widest rect that is not the outline).
 */
function readAsk(page) {
  return page.evaluate(() => {
    const ball = document.querySelector('.pm-ball-back').getBoundingClientRect(),
      centreX = ball.left + ball.width / 2,
      centreY = ball.top + ball.height / 2;
    const button = (id) => document.querySelector('.pm-button[data-action="' + id + '"]');
    const place = (id) => {
      const box = button(id).getBoundingClientRect();
      return {
        x: Math.round(box.left + box.width / 2 - centreX),
        y: Math.round(box.top + box.height / 2 - centreY),
        width: box.width,
      };
    };
    const rims = (id) => [...button(id).querySelectorAll('rect')].map((rect) => rect.getAttribute('fill'));
    const body = (id) =>
      [...button(id).querySelectorAll('rect')]
        .filter((rect) => rect.getAttribute('fill') !== '#101010')
        .sort((first, second) => +second.getAttribute('width') - +first.getAttribute('width'))[0]
        .getAttribute('fill');
    const focused = document.querySelector('.pm-button.focused');
    return {
      asking: G.PauseMenu.isAsking(),
      side: G.PauseMenu.askedSide(),
      resume: place('resume'),
      settings: place('settings'),
      end: place('end'),
      no: place('no'),
      focus: focused ? focused.dataset.action : null,
      endRims: rims('end'),
      noRims: rims('no'),
      endBody: body('end'),
      noBody: body('no'),
    };
  });
}

const insideBall = (place) => Math.abs(place.x) + place.width / 2 < END_RUN.ballRadiusPx;
const offBall = (place) => Math.abs(place.x) - place.width / 2 > END_RUN.ballRadiusPx;

/** Gives the field Pokemon a Pokebox copy and the run 5 whole HP EVs, so a fall would offer them; returns the whole
 *  EVs the run holds. */
function holdEvs(page) {
  return page.evaluate((evs) => {
    const copy = G.Copies.add(G.DB.save, { dex: G.Game.player.dex });
    G.Game.player.copyUid = G.Copies.longId(copy.u);
    G.Game.evBank = [evs * G.Copies.EV_UNIT, 0, 0, 0, 0, 0];
    return G.Copies.wholeEvs(G.Game.evBank)[0];
  }, END_RUN.heldEvs);
}

/** Starts the menu run holding EVs, ends it by End Run then End, and waits for the End Run screen. Returns the EVs
 *  held. */
async function quitToEndRun(page) {
  await openMenuRun(page);
  const heldEvs = await holdEvs(page);
  await askEndRun(page);
  await page.click('.pm-button[data-action="end"]');
  await waitUntil(page, () => G.EndRun.isOpen());
  return heldEvs;
}

/** The End Run screen: its title and title font, buttons and focus, whether the old results card shows, the HUD. */
function readEndRun(page) {
  return page.evaluate(() => {
    const layer = document.querySelector('.end-run'),
      focused = layer.querySelector('.pm-button.focused'),
      title = layer.querySelector('.er-title');
    return {
      open: G.EndRun.isOpen(),
      title: title ? title.textContent : null,
      titleFont: title ? getComputedStyle(title).fontFamily : null,
      buttons: [...layer.querySelectorAll('.pm-button')].map((button) => button.textContent.trim()),
      focus: focused ? focused.textContent.trim() : null,
      oldResultsCard: G.UI.isOpen('scr-over'),
      hudHidden: getComputedStyle(document.querySelector('.hud-overlay')).visibility === 'hidden',
      state: G.Game.state,
    };
  });
}

/** Clicks End Run's Run Review and waits until the read-only pause menu is fully open. */
async function openRunReview(page) {
  await page.click('.end-run .pm-button[data-action="review"]');
  await waitUntil(page, isPauseMenuSettled);
}

/** Faints the whole team (the run must have started with keepAlive false) and waits for the End Run screen. */
async function faintTeamToEndRun(page) {
  await page.evaluate(() => {
    for (const member of G.Game.roster) {
      member.hp = 0;
      member.dead = true;
    }
  });
  await waitUntil(page, () => G.EndRun.isOpen(), undefined, END_RUN.fallLimitMs);
}

module.exports = {
  END_RUN,
  askEndRun,
  readAsk,
  insideBall,
  offBall,
  holdEvs,
  quitToEndRun,
  readEndRun,
  openRunReview,
  faintTeamToEndRun,
};
