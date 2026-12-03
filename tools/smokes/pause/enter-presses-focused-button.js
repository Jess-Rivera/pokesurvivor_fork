// Enter, either key, presses the button with the green focus, never a button the mouse clicked before (#89: a page
// button holding the browser's focus used to turn Enter into a click on itself). After a Settings click Settings has
// the focus; main Enter on Resume resumes; number pad Enter on End Run asks once; after another Settings click main
// Enter on End Run asks and Settings stays shut; no menu button keeps the page focus.
'use strict';
const { waitUntil, openPauseMenu, tapKey } = require('../lib/setup.js');
const {
  MENU,
  openMenuRun,
  readMenu,
  moveMouseToRest,
  openSettingsOverMenu,
  waitButtonsSettled,
} = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');

async function clickSettingsAndBack(page) {
  await openSettingsOverMenu(page);
  await tapKey(page, 'Escape');
  await waitUntil(page, () => !G.SettingsUI.isOpen);
  await moveMouseToRest(page); // a menu under the pointer takes the focus by hover
}

/** Moves the focus down `steps` buttons, presses `enterKey` and reads the menu once the press has acted. */
async function pressAfterDown(page, steps, enterKey) {
  for (let step = 0; step < steps; step++) await tapKey(page, 'ArrowDown');
  await tapKey(page, enterKey);
  return readMenu(page);
}

async function answerNo(page) {
  await tapKey(page, 'Escape');
  await waitUntil(page, () => !G.PauseMenu.isAsking());
  await waitButtonsSettled(page); // a click on a button still sliding back can land on End or No
}

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    await clickSettingsAndBack(page);
    const focusAfterClick = (await readMenu(page)).focus;
    const onResume = await pressAfterDown(page, 1, 'Enter'); // Settings, then Resume
    await waitUntil(page, () => !G.PauseMenu.isOpen());

    await openPauseMenu(page);
    await moveMouseToRest(page);
    const numpadOnEndRun = await pressAfterDown(page, 1, 'NumpadEnter'); // Resume, then End Run
    await answerNo(page);

    await clickSettingsAndBack(page);
    const mainOnEndRun = await pressAfterDown(page, 2, 'Enter'); // Settings, Resume, then End Run
    await answerNo(page);
    const menuHoldsPageFocus = await page.evaluate(() =>
      document.querySelector('.pause-menu').contains(document.activeElement)
    );
    expectState(
      {
        focusAfterClick,
        onResume: { settingsOpen: onResume.settingsOpen, leaving: onResume.closing || !onResume.open },
        numpadOnEndRun: { asking: numpadOnEndRun.asking, fullyOpen: numpadOnEndRun.fullyOpen },
        mainOnEndRun: { asking: mainOnEndRun.asking, settingsOpen: mainOnEndRun.settingsOpen },
        menuHoldsPageFocus,
      },
      {
        focusAfterClick: 'Settings',
        onResume: { settingsOpen: false, leaving: true },
        numpadOnEndRun: { asking: true, fullyOpen: true },
        mainOnEndRun: { asking: true, settingsOpen: false },
        menuHoldsPageFocus: false,
      },
      'Enter after clicks'
    );
  },
};
