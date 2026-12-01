// tools/smokes/lib/team-menu.js: steps the Team menu (#scr-roster) tests share (#213).
'use strict';
const { waitUntil, pollUntil } = require('./setup.js');

/** Gives the guest save a team of real copies (one per dex number, first one leads) and saves it. */
function setTeam(page, dexNumbers) {
  return page.evaluate((dexList) => {
    const save = G.DB.save;
    const slots = dexList.map((dex) => ({
      dex,
      shiny: false,
      uid: G.Copies.longId(G.Copies.add(save, { dex, from: 'debug' }).u),
    }));
    save.team = [...slots, ...Array(6 - slots.length).fill(null)];
    save.partner = dexList[0];
    save.partnerShiny = false;
    G.DB.commit(true);
  }, dexNumbers);
}

/** Opens the Team menu and waits until it shows with its keys' cursor placed. */
async function openTeamMenu(page) {
  await page.evaluate(() => G.MenuTeam.open());
  await waitUntil(page, () => !document.getElementById('scr-roster').classList.contains('hidden'));
}

/** The data-cursor-id where the keys' cursor is: a glitch button marks itself data-cursor-shown; a slot, cell or tab
 *  draws the cursor bar inside itself; a grid cell carries is-cursor. Null when no cursor shows. */
function cursorAt(page) {
  return page.evaluate(() => {
    const shown = document.querySelector('#scr-roster [data-cursor-shown]');
    if (shown) return shown.dataset.cursorId;
    const mark = document.querySelector('#scr-roster .cursor-bar, #scr-roster .is-cursor');
    const owner = mark && mark.closest('[data-cursor-id]');
    return owner ? owner.dataset.cursorId : null;
  });
}

/** Presses a key and returns where the cursor moved to (it must move: an arrow that leaves it in place fails). */
async function pressAndFollow(page, key) {
  const before = await cursorAt(page);
  await page.keyboard.press(key);
  const moved = (now) => !!now && now !== before;
  return pollUntil(page, () => cursorAt(page), moved, key + ' to move the cursor off ' + before);
}

module.exports = { setTeam, openTeamMenu, cursorAt, pressAndFollow };
