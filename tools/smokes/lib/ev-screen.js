// tools/smokes/lib/ev-screen.js: steps the EV screen tests share (#213, from #103 and #104; spec docs/specs/ui/pause-menu.md
// section 7). The run falls with EVs banked and every member holding a Pokebox copy, End Run offers Learn from the
// Loss, and Learn opens the EV screen. Stats are in save order (HP Atk Def SpA SpD Spe); a cell is (stat, team slot).
'use strict';
const { startTestRun, waitUntil } = require('./setup.js');
const { MENU } = require('./pause-menu.js');
const { faintTeamToEndRun, pressEndRunButton } = require('./end-run.js');

const EV_SCREEN = Object.freeze({
  // the usual seed: the bank to give is 5 HP, 3 Attack, 2 Special Attack; slot 0 holds 250 HP, slot 1 252 Attack and
  // slot 3 is full at 510 (252 HP, 252 Attack, 6 Speed)
  bank: [5, 3, 0, 2, 0, 0],
  evsBySlot: { 0: [250, 0, 0, 0, 0, 0], 1: [0, 252, 0, 0, 0, 0], 3: [252, 252, 0, 0, 0, 6] },
});

/** Starts the menu run (it may faint), gives every member a fresh copy with these EVs (a slot not listed gets 0) and
 *  banks `bank` whole EVs; returns the copies' uids by team slot. */
async function startEvRun(page, bank = EV_SCREEN.bank, evsBySlot = EV_SCREEN.evsBySlot) {
  await startTestRun(page, { team: [...MENU.team], keepAlive: false });
  return page.evaluate(
    ({ bankedEvs, slotEvs }) => {
      const save = G.DB.save,
        uids = {};
      for (const member of G.Game.roster) {
        member.copyUid = G.Copies.longId(G.Copies.add(save, { dex: member.dex }).u);
        G.Copies.setEvs(save, member.copyUid, slotEvs[member.teamSlot] || [0, 0, 0, 0, 0, 0]);
        uids[member.teamSlot] = member.copyUid;
      }
      G.Game.evBank = bankedEvs.map((value) => value * G.Copies.EV_UNIT);
      return uids;
    },
    { bankedEvs: bank, slotEvs: evsBySlot }
  );
}

/** The EV run, fainted, through End Run's Learn from the Loss to the EV screen; returns the copies' uids by slot. */
async function openEvScreen(page, bank, evsBySlot) {
  const uids = await startEvRun(page, bank, evsBySlot);
  await faintTeamToEndRun(page);
  await pressEndRunButton(page, 'learn');
  await waitUntil(page, () => G.EvScreen.isOpen());
  return uids;
}

/** The EV screen: circles (and empty ones), the x / 510 totals and their bars (#236), the row names and the bank left
 *  per row (hex order), every cell's white number, yellow add and whether its - and + work, the library buttons with
 *  their intents, the focus, the ask dialog and its message. */
function readEvScreen(page) {
  return page.evaluate(() => {
    const layer = document.querySelector('.ev-screen'),
      focused = layer.querySelector('.glitch-button.focused'),
      buttons = [...layer.querySelectorAll('.glitch-button')],
      cells = {};
    for (const row of layer.querySelectorAll('.ev-row'))
      for (const box of row.querySelectorAll('.ev-cell')) {
        const key = row.dataset.stat + ':' + box.dataset.column;
        if (!box.querySelector('.ev-step')) {
          cells[key] = null;
          continue;
        }
        const [minus, plus] = box.querySelectorAll('.ev-step');
        cells[key] = {
          now: box.querySelector('.ev-now').textContent.trim(),
          add: box.querySelector('.ev-add').textContent.trim(),
          minus: !minus.disabled,
          plus: !plus.disabled,
        };
      }
    return {
      open: G.EvScreen.isOpen(),
      endRun: G.EndRun.isOpen(),
      oldScreen: !!document.getElementById('scr-evs'),
      circles: layer.querySelectorAll('.ev-circle').length,
      emptyCircles: layer.querySelectorAll('.ev-circle.ev-empty').length,
      totals: [...layer.querySelectorAll('.ev-total')].map((total) => total.textContent.trim()),
      totalBars: layer.querySelectorAll('.ev-total-bar').length,
      rows: [...layer.querySelectorAll('.ev-row .ev-stat-name')].map((name) => name.textContent.trim()),
      left: [...layer.querySelectorAll('.ev-row .ev-left')].map((left) => +left.textContent),
      cells,
      buttons: buttons.map((button) => button.textContent.trim()),
      intents: buttons.map((button) =>
        [...button.classList].find((name) => /^glitch-(neutral|negative|positive)$/.test(name))
      ),
      focus: focused ? focused.textContent.trim() : null,
      ask: G.UI.isOpen('scr-ask'),
      askText: document.getElementById('ask-msg')?.textContent || '',
      state: G.Game.state,
    };
  });
}

/** One cell's - (direction -1) or + (direction 1) button. */
const evStep = (stat, slot, direction) =>
  '.ev-screen .ev-row[data-stat="' +
  stat +
  '"] .ev-cell[data-column="' +
  slot +
  '"] .ev-step[data-step="' +
  direction +
  '"]';

/** The copies' saved EVs by slot, each as "hp atk def spa spd spe". */
const readSavedEvs = (page, uids) =>
  page.evaluate((uidsBySlot) => {
    const saved = {};
    for (const slot of Object.keys(uidsBySlot)) {
      const copy = G.Copies.get(G.DB.save, uidsBySlot[slot]);
      saved[slot] = copy ? copy.ev.join(' ') : null;
    }
    return saved;
  }, uids);

/** Clicks an EV screen button (Learn or Go Home) and waits for its ask dialog. */
async function pressAndWaitForAsk(page, action) {
  await page.click('.ev-screen [data-action="' + action + '"]');
  await waitUntil(page, () => G.UI.isOpen('scr-ask'));
}

module.exports = { EV_SCREEN, startEvRun, openEvScreen, readEvScreen, evStep, readSavedEvs, pressAndWaitForAsk };
