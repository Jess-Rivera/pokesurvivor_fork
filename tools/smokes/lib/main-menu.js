// tools/smokes/lib/main-menu.js: steps the Main Menu and region picker tests share (#213).
'use strict';
const { waitUntil, tapKey } = require('./setup.js');
const { setTeam } = require('./team-menu.js');

const MAIN_MENU = Object.freeze({
  testPokemonDex: 7, // Squirtle
  firstRow: 'play',
  lastRow: 'settings',
  rowLimit: 12, // more key presses than the menu has rows
});

/** Opens the Main Menu by the game's own flow. */
async function openMainMenu(page) {
  await page.evaluate(() => G.Flow.goMenu());
  await waitUntil(page, () => G.UI.isOpen('scr-menu'));
}

/** The row the Main Menu cursor lights (its data-go), or null when none is lit. */
const readMenuRow = (page) =>
  page.evaluate(() => {
    const lit = document.querySelector('#scr-menu [data-go].sel');
    return lit ? lit.dataset.go : null;
  });

/** Presses a key as a player does and returns the lit row after it. */
async function pressMenuKey(page, key) {
  await tapKey(page, key);
  return readMenuRow(page);
}

/** The letter keys bound to a list of movement actions ('move_up' -> 'w'), from the player's bindings. */
const movementLetters = (page, actions) =>
  page.evaluate(
    (names) =>
      names.map((name) =>
        G.Input.bindingsOf(name)
          .find((code) => code.startsWith('key'))
          .slice(3)
      ),
    actions
  );

/** Presses ArrowUp until the cursor is on Play. */
async function cursorToPlay(page) {
  for (let step = 0; step < MAIN_MENU.rowLimit && (await readMenuRow(page)) !== MAIN_MENU.firstRow; step++)
    await tapKey(page, 'ArrowUp');
}

const isPickerOpen = (page) => page.evaluate(() => document.getElementById('rg').classList.contains('open'));

/** Gives the guest save a one-Squirtle team, so Play can start a run. */
const giveTestTeam = (page) => setTeam(page, [MAIN_MENU.testPokemonDex]);

/** From the Main Menu, Play opens the region picker; a click on the first open region card starts a run (the save
 *  needs a team, giveTestTeam). */
async function startRunFromPicker(page) {
  await page.evaluate(() => {
    G.Flow.goMenu();
    document.querySelector('#scr-menu [data-go="play"]').click();
  });
  await waitUntil(page, () => document.getElementById('rg').classList.contains('open'));
  await page.click('#rg-cards .rg-card:not(.locked)');
  await waitUntil(page, () => G.Game.player && G.Game.state === 'playing');
}

module.exports = {
  MAIN_MENU,
  openMainMenu,
  readMenuRow,
  pressMenuKey,
  movementLetters,
  cursorToPlay,
  isPickerOpen,
  giveTestTeam,
  startRunFromPicker,
};
