// tools/smokes/lib/bond.js: steps the bond screen tests share (#222, js/ui/bond-ui.js). The screen (#scr-bond) marks
// each item the cursor can sit on with data-cursor-id ('row-<n>', 'slot-<n>', 'back') and a refused one with
// data-refusal.
'use strict';
const { startTestRun, waitUntil, waitFrames } = require('./setup.js');

const BOND_TEAM = Object.freeze([7, 4]); // Squirtle and Charmander
const cursorItem = (id) => '#scr-bond [data-cursor-id="' + id + '"]';

/** Gives team member `index` move slots of these sizes ([2, 1]: a bond of two, then a loose move). */
function giveSlots(page, index, sizes) {
  return page.evaluate(
    ({ memberIndex, slotSizes }) => {
      const member = G.Game.roster[memberIndex];
      const pool = G.Moves.poolFor(member.mon).filter(
        (id) => !G.MoveInfo.isBuff(id) && !G.MoveEffects.skillOf(G.MoveDefs[id])
      );
      let next = 0;
      member.slots = slotSizes.map((size) => Array.from({ length: size }, () => G.Moves.instance(pool[next++], 1)));
      member.moves = member.slots.flat();
      member.active = 0;
    },
    { memberIndex: index, slotSizes: sizes }
  );
}

/** A run with a team of two holding these move slots, and `bonds` bonds. */
async function startBondRun(
  page,
  {
    slots = [
      [1, 1, 1],
      [1, 1],
    ],
    bonds = 1,
  } = {}
) {
  await startTestRun(page, { team: [...BOND_TEAM] });
  for (let index = 0; index < slots.length; index++) await giveSlots(page, index, slots[index]);
  await setBonds(page, bonds);
}
const setBonds = (page, count) => page.evaluate((bonds) => (G.Game.player.bonds = bonds), count);

const isBondOpen = () => G.UI.isOpen('scr-bond');
const waitForBondScreen = (page) => waitUntil(page, isBondOpen);
/** Waits until the bond screen is shut and the run goes on. */
const waitForRun = (page) => waitUntil(page, () => !G.UI.isOpen('scr-bond') && G.Game.state === 'playing');

/** What a gym win does as you return to the map (js/systems/gym-arena.js finish). */
async function winGym(page) {
  await page.evaluate(() => G.Game.offerBond());
}

async function clickItem(page, id) {
  await page.click(cursorItem(id));
  await waitFrames(page, 2);
}

/** Answers "Bond move?" (Bond or Cancel). */
async function answerBond(page, confirm) {
  await waitUntil(page, () => G.UI.isOpen('scr-ask'));
  await page.click(confirm ? '#ask-ok' : '#ask-no');
  await waitUntil(page, () => !G.UI.isOpen('scr-ask'));
  await waitFrames(page, 2);
}

/** The screen as the tests see it: step, whose moves, which slot is picked, and the team's bonds and slot sizes. */
function readBond(page) {
  return page.evaluate(() => {
    const stage = document.querySelector('#scr-bond [data-bond-step]'),
      picked = document.querySelector('#scr-bond [data-picked]');
    return {
      open: G.UI.isOpen('scr-bond'),
      step: stage ? +stage.dataset.bondStep : null,
      chosen: stage && stage.dataset.chosen ? +stage.dataset.chosen : null,
      picked: picked ? picked.dataset.cursorId : null,
      bonds: G.Game.player.bonds,
      sizes: G.Game.roster.map((member) => member.slots.map((group) => group.length)),
    };
  });
}

module.exports = {
  cursorItem,
  giveSlots,
  startBondRun,
  setBonds,
  isBondOpen,
  waitForBondScreen,
  waitForRun,
  winGym,
  clickItem,
  answerBond,
  readBond,
};
