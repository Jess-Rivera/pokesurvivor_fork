// tools/smokes/lib/end-run.js: steps the End Run tests share (#213, from #88, #103, #92, #104, #236; spec
// docs/specs/ui/pause-menu.md sections 1 and 7): End Run's ask (G.UI.ask since #233; the tools/smokes/ask/ tests cover the
// dialog), the End Run screen after a quit, a fall or a crash, its intro (#236), and Run Review with its Morale panel.
'use strict';
const { tapKey, waitUntil, isPauseMenuSettled } = require('./setup.js');
const { openMenuRun, menuButton } = require('./pause-menu.js');

const END_RUN = Object.freeze({
  heldEvs: 5, // whole HP EVs the quit run holds, which a quit must not offer
  fallLimitMs: 8000,
  crashLimitMs: 8000, // the game ends a run after 180 failed frames in a row (about 3 s at 60 fps)
  introLimitMs: 8000, // the dim, the title slam and the buttons' CRT (#236), with room for a slow machine
});

// #236 Morale panel: made-up friendship and fatigue for the copies the tests give the menu run's members by team
// slot; slot 3 (Charmander) gets no copy, so its panel shows the dash
const MORALE = Object.freeze({
  bySlot: { 0: { friendship: 70, fatigue: 0.25 }, 1: { friendship: 140, fatigue: 0.5 } },
  noCopySlot: 3,
  noCopy: '-',
});

/** A button on the End Run screen by its action (review, learn, home). */
const endRunButton = (id) => '.end-run [data-action="' + id + '"]';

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

/** With the pause menu open: End Run, the ask's End Run, then waits for the End Run screen (its intro may still play). */
async function endRunByQuit(page) {
  await askEndRun(page);
  await page.click('#ask-ok .glitch-button');
  await waitUntil(page, () => G.EndRun.isOpen());
}

/** Starts the menu run holding EVs, ends it by End Run and the ask's End Run, and waits for the End Run screen.
 *  Returns the EVs held. */
async function quitToEndRun(page) {
  await openMenuRun(page);
  const heldEvs = await holdEvs(page);
  await endRunByQuit(page);
  return heldEvs;
}

/** Waits until the End Run intro has ended: the buttons are in and take input (#236). */
const waitEndRunSettled = (page) => waitUntil(page, () => G.EndRun.isFullyOpen(), undefined, END_RUN.introLimitMs);

/** Skips the End Run intro as a player does, with a key (quit-screen checks that the key does nothing else), and waits
 *  until the buttons take input. For tests that end several runs, so the intros fit the test time limit. */
async function skipEndRunIntro(page) {
  await tapKey(page, 'ArrowRight');
  await waitEndRunSettled(page);
}

/** Waits for the intro's end, then clicks an End Run button (a click during the intro only skips it, #236). */
async function pressEndRunButton(page, id) {
  await waitEndRunSettled(page);
  await page.click(endRunButton(id));
}

/** The End Run screen: its title and title font, the library buttons with their intents and the focus, whether the
 *  intro has ended, whether the old results card shows, the HUD. */
function readEndRun(page) {
  return page.evaluate(() => {
    const layer = document.querySelector('.end-run'),
      focused = layer.querySelector('.glitch-button.focused'),
      title = layer.querySelector('.er-title'),
      buttons = [...layer.querySelectorAll('.glitch-button')];
    return {
      open: G.EndRun.isOpen(),
      fullyOpen: G.EndRun.isFullyOpen(),
      title: title ? title.textContent : null,
      titleFont: title ? getComputedStyle(title).fontFamily : null,
      buttons: buttons.map((button) => button.textContent.trim()),
      intents: buttons.map((button) =>
        [...button.classList].find((name) => /^glitch-(neutral|negative|positive)$/.test(name))
      ),
      focus: focused ? focused.textContent.trim() : null,
      reviewing: G.PauseMenu.isReviewing(),
      oldResultsCard: G.UI.isOpen('scr-over'),
      hudHidden: getComputedStyle(document.querySelector('.hud-overlay')).visibility === 'hidden',
      state: G.Game.state,
    };
  });
}

/** Clicks End Run's Run Review (after the intro) and waits until the read-only pause menu is fully open. */
async function openRunReview(page) {
  await pressEndRunButton(page, 'review');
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

/** Crashes the run as a real crash does: every run frame throws (G.DpsHistory.advance runs only in a run frame)
 *  until the game's crash save ends the run, then the frame comes back. The game logs each failed frame, so the
 *  page's console.error is quiet meanwhile (the runner counts any console error as a failure). */
async function crashToEndRun(page) {
  await page.evaluate(() => {
    window.smokeCrash = { advance: G.DpsHistory.advance, consoleError: console.error };
    console.error = () => {};
    G.DpsHistory.advance = () => {
      throw new Error('smoke crash');
    };
  });
  await waitUntil(page, () => G.EndRun.isOpen(), undefined, END_RUN.crashLimitMs);
  await page.evaluate(() => {
    G.DpsHistory.advance = window.smokeCrash.advance;
    console.error = window.smokeCrash.consoleError;
    delete window.smokeCrash;
  });
}

/** Gives each run member in `bySlot` a fresh Pokebox copy at that friendship and fatigue, and empties the EV bank
 *  (so End Run offers Return Home); returns the copies' uids by team slot. */
function giveMoraleCopies(page, bySlot = MORALE.bySlot) {
  return page.evaluate((moraleBySlot) => {
    const save = G.DB.save,
      uids = {};
    for (const member of G.Game.roster) {
      const morale = moraleBySlot[member.teamSlot];
      if (!morale) {
        member.copyUid = null;
        continue;
      }
      member.copyUid = G.Copies.longId(G.Copies.add(save, { dex: member.dex }).u);
      G.Copies.setFriendship(save, member.copyUid, morale.friendship);
      G.Copies.setFatigue(save, member.copyUid, morale.fatigue);
      uids[member.teamSlot] = member.copyUid;
    }
    G.Game.evBank = [0, 0, 0, 0, 0, 0];
    return uids;
  }, bySlot);
}

/** The copies' saved friendship and fatigue by team slot. */
const readSavedMorale = (page, uids) =>
  page.evaluate((uidsBySlot) => {
    const saved = {};
    for (const slot of Object.keys(uidsBySlot)) {
      const copy = G.Copies.get(G.DB.save, uidsBySlot[slot]);
      saved[slot] = copy ? { friendship: copy.friendship, fatigue: copy.fatigue } : null;
    }
    return saved;
  }, uids);

/** The Run Review Morale panel (#236) for the shown Pokemon, or null when the menu has none: its title, whether it
 *  sits below the run stats, and each row's Before and After text. */
function readMorale(page) {
  return page.evaluate(() => {
    const panel = document.querySelector('.pause-menu [data-crt="morale"]');
    if (!panel) return null;
    const runStats = document.querySelector('.pause-menu [data-crt="runStats"]'),
      title = panel.querySelector('.pm-morale-title'),
      row = (name) => {
        const line = panel.querySelector('[data-morale="' + name + '"]');
        if (!line) return null;
        return [line.querySelector('.pm-morale-before'), line.querySelector('.pm-morale-after')].map((value) =>
          value ? value.textContent.trim() : null
        );
      };
    return {
      shownSlot: G.PausePokemon.shownSlot(),
      title: title ? title.textContent.trim() : null,
      belowRunStats: !!runStats && panel.getBoundingClientRect().top >= runStats.getBoundingClientRect().bottom,
      friendship: row('friendship'),
      fatigue: row('fatigue'),
    };
  });
}

/** Whether a Morale fatigue text is the whole percent of a saved fatigue (0 to 1): "N%", N the percent rounded down
 *  (PAUSE-MENU, #236 Q2), with room for the save's fatigue units. */
function isWholePercentOf(text, fatigue) {
  const match = /^(\d+)%$/.exec(text || '');
  if (!match) return false;
  const percent = fatigue * 100;
  return +match[1] <= percent + 0.01 && +match[1] > percent - 1;
}

/**
 * What the Morale panel must show for one slot, built from the save: the Before and After friendship as numbers, the
 * fatigue as whole percents (the panel's own text where it is the right percent, so a failure shows both), and the
 * dash for a slot with no copy. `shown` is readMorale's result for that slot.
 */
function moraleFromSave(shown, before, after) {
  if (!before || !after) return { friendship: [MORALE.noCopy, MORALE.noCopy], fatigue: [MORALE.noCopy, MORALE.noCopy] };
  const fatigueText = (index, fatigue) => {
    const text = shown && shown.fatigue ? shown.fatigue[index] : null;
    return isWholePercentOf(text, fatigue) ? text : 'the whole percent of ' + fatigue;
  };
  return {
    friendship: [String(before.friendship), String(after.friendship)],
    fatigue: [fatigueText(0, before.fatigue), fatigueText(1, after.fatigue)],
  };
}

/** The Morale panel as seen for the shown Pokemon, and what the save says it must be (a failure shows both). */
async function checkShownMorale(page, savedBefore, savedAfter) {
  const shown = await readMorale(page);
  if (!shown) return { seen: null, expected: 'a Morale panel' };
  const slot = shown.shownSlot;
  return {
    seen: { slot, friendship: shown.friendship, fatigue: shown.fatigue },
    expected: { slot, ...moraleFromSave(shown, savedBefore[slot], savedAfter[slot]) },
  };
}

module.exports = {
  END_RUN,
  MORALE,
  endRunButton,
  askEndRun,
  holdEvs,
  endRunByQuit,
  quitToEndRun,
  waitEndRunSettled,
  skipEndRunIntro,
  pressEndRunButton,
  readEndRun,
  openRunReview,
  faintTeamToEndRun,
  crashToEndRun,
  giveMoraleCopies,
  readSavedMorale,
  readMorale,
  checkShownMorale,
};
