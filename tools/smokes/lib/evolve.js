// tools/smokes/lib/evolve.js: steps the Evolve and Bags tests in the Team menu share (#213, from smoke-evolve.js;
// rulings in decision 2026-11-29-139-8b-evolve-rulings). Selectors named in the 8b build plan: [data-action="evolve"]
// in the detail panel, .tm-ready-mark on a portrait, .evo-sequence while the sequence plays, .evo-branch-popup with
// [data-branch="<dex>"] portraits, and the shared ask (#ask-ok, #ask-no, #ask-stage).
'use strict';
const { waitUntil } = require('./setup.js');

const DEX = Object.freeze({
  bulbasaur: 1,
  ivysaur: 2,
  kadabra: 64,
  onix: 95,
  tangela: 114,
  applin: 840,
  flapple: 841,
  appletun: 842,
  sinistea: 854,
  polteageist: 855,
});
const EVOLVE = Object.freeze({
  sequenceLimitMs: 6000, // longer than any evolve sequence the rulings allow (about 2 to 3 s)
});

/** Records every toast's text in window.__toasts from now on. */
function recordToasts(page) {
  return page.evaluate(() => {
    window.__toasts = [];
    const toast = G.UI.toast;
    G.UI.toast = (message, ...rest) => {
      window.__toasts.push(String(message));
      return toast(message, ...rest);
    };
  });
}

const readToasts = (page) => page.evaluate(() => window.__toasts.slice());

/** Clicks a team slot and waits until the detail panel shows that copy. */
async function selectSlot(page, slot, uid) {
  await page.click(`[data-cursor-id="slot-${slot}"]`);
  await waitUntil(page, (id) => !!document.querySelector(`.tm-detail[data-uid="${id}"]`), uid);
}

/** The detail panel's Evolve button: { greyed } or null when there is none. */
function readEvolveButton(page) {
  return page.evaluate(() => {
    const button = document.querySelector('[data-action="evolve"]');
    return button ? { greyed: button.disabled || button.classList.contains('is-disabled') } : null;
  });
}

/** Which team slots carry the ready mark, slot 1 first. */
function readReadyMarks(page) {
  return page.evaluate(() =>
    [...document.querySelectorAll('.tm-slot[data-cursor-id^="slot-"]')].map(
      (slot) => !!slot.querySelector('.tm-ready-mark')
    )
  );
}

const speciesOf = (page, uid) => page.evaluate((id) => G.Copies.get(G.DB.save, id).speciesID, uid);

/** Waits for the shared ask to open and returns its text. */
async function waitForAsk(page) {
  await waitUntil(page, () => !!document.getElementById('ask-ok'));
  return page.evaluate(() => document.getElementById('ask-stage').textContent);
}

/** Answers the open ask (Confirm or Cancel) and waits until it has closed. */
async function answerAsk(page, confirm) {
  await page.click(confirm ? '#ask-ok' : '#ask-no');
  await waitUntil(page, () => !G.UI.isOpen('scr-ask'));
}

/** Waits until an evolve sequence that started has ended. */
async function waitForSequenceEnd(page) {
  await waitUntil(page, () => !!document.querySelector('.evo-sequence'));
  await waitUntil(page, () => !document.querySelector('.evo-sequence'), undefined, EVOLVE.sequenceLimitMs);
}

/** Opens Bags, then the Items Bag, and waits for its rows. */
async function openItemsBag(page) {
  await page.click('[data-cursor-id="bag"]');
  await waitUntil(page, () => !!document.querySelector('[data-cursor-id="bag-items"]'));
  await page.click('[data-cursor-id="bag-items"]');
  await waitUntil(page, () => !!document.querySelector('[data-cursor-id^="bagitem-"]'));
}

/** Gives an Items Bag item to a team slot by click: Ctrl+click picks it up, a click on the slot gives it. */
async function giveItem(page, item, slot) {
  await page.click(`[data-cursor-id="bagitem-${item}"]`, { modifiers: ['Control'] });
  await page.click(`.tm-slot[data-cursor-id="slot-${slot}"]`);
}

module.exports = {
  DEX,
  recordToasts,
  readToasts,
  selectSlot,
  readEvolveButton,
  readReadyMarks,
  speciesOf,
  waitForAsk,
  answerAsk,
  waitForSequenceEnd,
  openItemsBag,
  giveItem,
};
