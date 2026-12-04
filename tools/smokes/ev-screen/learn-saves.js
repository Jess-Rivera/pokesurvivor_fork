// Learn, confirmed, saves exactly the EVs given before anything else (#104, #104c): the shared toast says "Lessons
// Learned, Returning Home" in Michroma while the EV screen stays up but takes no input (a + press and a Go Home click do
// nothing), then the game goes home after about 2 s. Serial: it times the trip home.
'use strict';
const { waitUntil } = require('../lib/setup.js');
const { MENU } = require('../lib/pause-menu.js');
const { openEvScreen, readEvScreen, evStep, readSavedEvs, pressAndWaitForAsk } = require('../lib/ev-screen.js');
const { expectState } = require('../lib/expect.js');
const { NEWEST_TOAST } = require('../lib/toast.js');

const HP = 0;
const HOME_AFTER_MS = 2000;
const HOME_SLACK_MS = Object.freeze({ early: 100, late: 1500 });
const TOAST_SHOWN_LIMIT_MS = 1000;
const UNTOUCHED_SLOT = 3; // the full copy: its + is the one pressed during the toast

module.exports = {
  serial: true,
  viewport: MENU.viewport,
  async run(page) {
    const uids = await openEvScreen(page);
    await page.click(evStep(HP, 0, 1)); // slot 0: +1 HP
    await page.click(evStep(HP, 1, 1)); // slot 1: +1 HP
    await pressAndWaitForAsk(page, 'learn');
    const learnedAt = Date.now();
    await page.click('#ask-ok');
    await waitUntil(page, (newest) => !!document.querySelector(newest), NEWEST_TOAST, TOAST_SHOWN_LIMIT_MS);
    const toast = await page.evaluate((newest) => {
      const element = document.querySelector(newest);
      return {
        text: element.querySelector('.toast-description').textContent,
        font: getComputedStyle(element).fontFamily,
      };
    }, NEWEST_TOAST);
    const during = await readEvScreen(page);
    const saved = await readSavedEvs(page, uids);
    const deaf = await page.evaluate(
      async (plusSelector) => {
        const plus = document.querySelector(plusSelector);
        plus.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0 }));
        document.querySelector('.ev-screen .pm-button[data-action="gohome"]').click();
        await new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve)));
        return { added: plus.parentElement.querySelector('.ev-add').textContent.trim(), ask: G.UI.isOpen('scr-ask') };
      },
      evStep(HP, UNTOUCHED_SLOT, 1)
    );
    await waitUntil(page, () => !G.EvScreen.isOpen(), undefined, HOME_AFTER_MS + HOME_SLACK_MS.late);
    const tookMs = Date.now() - learnedAt;
    expectState(
      {
        toast: { text: toast.text, michroma: /HudModule|Michroma/.test(toast.font) },
        during: { open: during.open, ask: during.ask },
        saved,
        deaf,
        home: {
          state: await page.evaluate(() => G.Game.state),
          onTime: tookMs >= HOME_AFTER_MS - HOME_SLACK_MS.early && tookMs <= HOME_AFTER_MS + HOME_SLACK_MS.late,
        },
      },
      {
        toast: { text: 'Lessons Learned, Returning Home', michroma: true },
        during: { open: true, ask: false },
        saved: { 0: '251 0 0 0 0 0', 1: '1 252 0 0 0 0', 3: '252 252 0 0 0 6' },
        deaf: { added: '', ask: false },
        home: { state: 'ui', onTime: true },
      },
      'Learn (home after ' + tookMs + ' ms)'
    );
  },
};
