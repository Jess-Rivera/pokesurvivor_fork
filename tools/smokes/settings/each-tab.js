// Settings from library pieces (#239, done-conditions 1, 2 and 6): one change in each tab that has a setting, by the
// keys, applies and is stored; the Account and About buttons are button.glitch; every tab draws the rail and the hint
// box, and no old .st- element is left.
'use strict';
const { tapKey } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');
const { openSettings, cursorTo, readStored } = require('../lib/settings-screen.js');

const TABS = ['gfx', 'ctl', 'sound', 'acc', 'about'];

/** The library pieces of the open tab, and any old .st- element. */
const readPieces = (page) =>
  page.evaluate(() => {
    const screen = document.getElementById('scr-settings'),
      actionButtons = [...screen.querySelectorAll('[data-row-kind="action"] button')];
    return {
      rail: !!screen.querySelector('[data-tab-rail]'),
      hintBox: !!screen.querySelector('[data-hint-box]'),
      oldElements: screen.querySelectorAll('[class^="st-"], [class*=" st-"]').length,
      actionButtonsAreGlitch: actionButtons.every((button) => button.classList.contains('glitch-button')),
      hasActionButtons: actionButtons.length > 0,
    };
  });

module.exports = {
  origin: 'file',
  async run(page) {
    const pieces = {};
    for (const tab of TABS) {
      await openSettings(page, tab);
      pieces[tab] = await readPieces(page);
    }

    await openSettings(page, 'gfx');
    const vignetteBefore = await page.evaluate(() => G.Settings.get('vignette'));
    await cursorTo(page, '[data-setting="vignette"]');
    await tapKey(page, 'Enter');
    const vignette = await page.evaluate(() => G.Settings.get('vignette'));

    await openSettings(page, 'ctl');
    await cursorTo(page, '[data-setting="cursorTooltipDelay"]');
    await tapKey(page, 'ArrowRight');
    const tooltipDelay = await page.evaluate(() => G.Settings.get('cursorTooltipDelay'));

    await openSettings(page, 'sound');
    await cursorTo(page, '[data-setting="muted"]');
    await tapKey(page, 'Enter');
    const muted = await page.evaluate(() => G.Audio.settings.muted);

    const stored = await readStored(page);
    const piecesOk = { rail: true, hintBox: true, oldElements: 0, actionButtonsAreGlitch: true };
    expectState(
      {
        graphics: { ...pieces.gfx, hasActionButtons: undefined },
        controls: { ...pieces.ctl, hasActionButtons: undefined },
        sound: { ...pieces.sound, hasActionButtons: undefined },
        account: pieces.acc,
        about: pieces.about,
        vignette: { before: vignetteBefore, after: vignette, stored: stored.settings.vignette },
        tooltipDelay: { after: tooltipDelay, stored: stored.settings.cursorTooltipDelay },
        muted: { after: muted, stored: stored.audio.muted },
      },
      {
        graphics: { ...piecesOk, hasActionButtons: undefined },
        controls: { ...piecesOk, hasActionButtons: undefined },
        sound: { ...piecesOk, hasActionButtons: undefined },
        account: { ...piecesOk, hasActionButtons: true },
        about: { ...piecesOk, hasActionButtons: true },
        vignette: { before: false, after: true, stored: true },
        tooltipDelay: { after: 0.45, stored: 0.45 },
        muted: { after: true, stored: true },
      },
      'one change in each Settings tab'
    );
  },
};
