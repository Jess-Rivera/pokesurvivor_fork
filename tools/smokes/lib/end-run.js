// tools/smokes/lib/end-run.js: steps the End Run tests share (#213, from #88, #103, #92, #104; spec docs/PAUSE-MENU.md
// sections 1 and 7): End Run's ask (G.UI.ask since #233; the tools/smokes/ask/ tests cover the dialog), the End Run
// screen after a quit or a fall, and Run Review.
'use strict';
const { waitUntil, isPauseMenuSettled } = require('./setup.js');
const { openMenuRun, menuButton } = require('./pause-menu.js');

const END_RUN = Object.freeze({
  heldEvs: 5, // whole HP EVs the quit run holds, which a quit must not offer
  fallLimitMs: 8000,
});

/** Clicks End Run and waits until its ask is open. */
async function askEndRun(page) {
  await page.click(menuButton('endRun'));
  await waitUntil(page, () => G.PauseMenu.isAsking());
}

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

/** Starts the menu run holding EVs, ends it by End Run and the ask's End Run, and waits for the End Run screen.
 *  Returns the EVs held. */
async function quitToEndRun(page) {
  await openMenuRun(page);
  const heldEvs = await holdEvs(page);
  await askEndRun(page);
  await page.click('#ask-ok .glitch-button');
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
  holdEvs,
  quitToEndRun,
  readEndRun,
  openRunReview,
  faintTeamToEndRun,
};
