// The level-up screen from the UI library (#238, with #232). With a fixed hand (a field card, Pick a Vitamin, a Type
// card): the cards are library pieces with loaded icons; a reroll works by a click and by the rebound key (R no longer
// does, #228 R8) and hands the cards on screen to the deal, which repeats them less often than a plain deal (Jess
// 2026-12-08: weighted down, not left out); at 0 rerolls Reroll stays, and a click and a key press each show "No rerolls left" by it; the
// Vitamins step opens, Back returns by Backspace and by a click; a team card and a stat each pick by a click and by
// their key.
'use strict';
const { startTestRun, waitUntil, tapKey } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');
const { readToastByAnchor, closeShownToasts, waitForToastSettled } = require('../lib/toast.js');

const SCREEN = '#scr-levelup';
const piece = (cursorId) => `${SCREEN} [data-cursor-id="${cursorId}"]`;
const HAND = { field: 0, vitamins: 1, type: 2 };
const NEW_REROLL_KEY = { code: 'keyt', press: 'KeyT' }; // free in both layouts
const EXTRA_REROLLS = 1; // two rerolls in all: one by a click, one by the key
const DEALS_FOR_RATE = 400; // deals per side when comparing how often a deal repeats the cards on screen
// a reroll deal repeats the cards on screen at most half as often as a plain deal (at 6x the gap is about 5x on a
// small pool, so random noise never fails it; with no weighting the two rates match and it fails)
const REPEAT_CUT_AT_LEAST = 2;

/** G.LevelUp.offer always deals the same three kinds of card, fresh each time, and counts its deals. */
const fixTheHand = (page) =>
  page.evaluate((hand) => {
    window.smokeDeals = 0;
    window.smokeRealOffer = G.LevelUp.offer;
    G.LevelUp.offer = (player, count, roster, shownKeys) => {
      window.smokeShownKeys = shownKeys || null;
      window.smokeLastKeys = window.smokeHand && window.smokeHandKeys;
      const families = G.LevelUp.teamFamilies(player, G.Game.roster),
        general = families.General || [],
        cards = [];
      cards[hand.field] = ['Space', 'Delivery', 'Payload'].flatMap((family) => families[family] || [])[0];
      cards[hand.vitamins] = general.find((card) => card.type === 'vitamins');
      cards[hand.type] = general.find((card) => String(card.team).startsWith('type:'));
      window.smokeDeals++;
      window.smokeHand = cards.map((card) => card.team);
      window.smokeHandKeys = cards.map((card) => card.key);
      return cards;
    };
  }, HAND);

/** The share of dealt cards that repeat a first hand: dealt with that hand on screen, and dealt plainly. */
const readRepeatRates = (page) =>
  page.evaluate((deals) => {
    const offer = window.smokeRealOffer,
      player = G.Game.player,
      shown = offer(player, 3, G.Game.roster).map((card) => card.key),
      rate = (shownKeys) => {
        let repeats = 0;
        for (let deal = 0; deal < deals; deal++)
          repeats += offer(player, 3, G.Game.roster, shownKeys).filter((card) => shown.includes(card.key)).length;
        return repeats / (deals * 3);
      };
    return { weighted: rate(shown), plain: rate([]) };
  }, DEALS_FOR_RATE);

/** Presses the first key bound to an action, as the player would. */
async function pressAction(page, action) {
  const code = await page.evaluate((name) => G.Input.bindingsOf(name)[0], action);
  const press = code.replace(/^(key|digit|numpad)(.*)$/, (whole, kind, rest) =>
    kind === 'key' ? 'Key' + rest.toUpperCase() : kind.charAt(0).toUpperCase() + kind.slice(1) + rest
  );
  await tapKey(page, press);
}

const levelUpOpen = () => G.UI.isOpen('scr-levelup') && !!document.querySelector('#scr-levelup [data-cursor-id]');
async function gainLevel(page) {
  await page.evaluate(() => G.Game.grantLevels(1));
  await waitUntil(page, levelUpOpen);
}
const isClosed = (page) => page.evaluate(() => !G.UI.isOpen('scr-levelup'));
const readRerollsUsed = (page) => page.evaluate(() => G.Game.player.rerolls || 0);
const readStacks = (page, id) => page.evaluate((cardId) => G.TeamCards.stacks(G.Game.player.teamCards, cardId), id);
const readVitaminStacks = (page) =>
  page.evaluate(() =>
    G.TeamCards.STATS.reduce((sum, stat) => sum + G.TeamCards.stacks(G.Game.player.teamCards, 'vitamins:' + stat.id), 0)
  );
const readFieldCard = (page) => page.evaluate((index) => window.smokeHand[index], HAND.field);

/** The cards: library pieces (card.vertical on panel.shopCard), none of the old CSS, every image loaded. */
const readCards = (page) =>
  page.evaluate((screen) => {
    const root = document.querySelector(screen),
      cards = [...root.querySelectorAll('[data-cursor-id^="card-"]')],
      images = [...root.querySelectorAll('img')];
    return {
      count: cards.length,
      library: cards.every((card) => !!card.querySelector('.shop-card.panel-shop-card')),
      oldCss: root.querySelectorAll('.card, .cards, .box').length,
      iconInEveryWell: cards.every((card) => !!card.querySelector('.shop-card-icon img')),
      imagesLoaded: images.length > 0 && images.every((image) => image.complete && image.naturalWidth > 0),
    };
  }, SCREEN);

/** The refusal toast by Reroll, after a press. */
async function readRerollRefusal(page, press) {
  await closeShownToasts(page);
  await press();
  await waitForToastSettled(page);
  return readToastByAnchor(page, piece('reroll'));
}

/** Opens the Vitamins step by a click on Pick a Vitamin. */
async function openVitamins(page) {
  await page.click(piece('card-' + HAND.vitamins));
  await waitUntil(page, () => !!document.querySelector('#scr-levelup [data-cursor-id="back"]'));
}
const readStep = (page) =>
  page.evaluate(
    (screen) => ({
      back: !!document.querySelector(screen + ' [data-cursor-id="back"]'),
      reroll: !!document.querySelector(screen + ' [data-cursor-id="reroll"]'),
      cards: document.querySelectorAll(screen + ' [data-cursor-id^="card-"]').length,
    }),
    SCREEN
  );
const CARDS_STEP = { back: false, reroll: true, cards: 3 };
const VITAMINS_STEP = { back: true, reroll: false, cards: 3 };

module.exports = {
  async run(page) {
    await startTestRun(page);
    await fixTheHand(page);
    await page.evaluate(
      ({ code, extra }) => {
        G.Input.rebind('reroll', code);
        G.Game.player.rerollBonus = extra;
      },
      { code: NEW_REROLL_KEY.code, extra: EXTRA_REROLLS }
    );

    // ---- level 1: the look, the rerolls and the refusals, the Vitamins step, a stat by a click ----
    await gainLevel(page);
    expectState(
      await readCards(page),
      { count: 3, library: true, oldCss: 0, iconInEveryWell: true, imagesLoaded: true },
      'the cards'
    );
    const deals = () => page.evaluate(() => window.smokeDeals);
    const dealsAtStart = await deals();
    await page.click(piece('reroll'));
    const afterClick = { used: await readRerollsUsed(page), deals: await deals() };
    const handedOver = await page.evaluate(
      () => JSON.stringify(window.smokeShownKeys) === JSON.stringify(window.smokeLastKeys)
    );
    const rates = await readRepeatRates(page);
    expectState(
      { handedOver, fewerRepeats: rates.weighted * REPEAT_CUT_AT_LEAST < rates.plain },
      { handedOver: true, fewerRepeats: true },
      'the reroll deal (repeats: ' + JSON.stringify(rates) + ')'
    );
    await tapKey(page, 'KeyR');
    const afterR = await readRerollsUsed(page);
    await tapKey(page, NEW_REROLL_KEY.press);
    const afterNewKey = { used: await readRerollsUsed(page), deals: await deals() };
    expectState(
      { afterClick, afterR, afterNewKey },
      {
        afterClick: { used: 1, deals: dealsAtStart + 1 },
        afterR: 1,
        afterNewKey: { used: 2, deals: dealsAtStart + 2 },
      },
      'rerolls by a click, by R and by the rebound key'
    );
    const refusal = { text: 'No rerolls left', anchored: true, byAnchor: true };
    expectState(
      {
        click: await readRerollRefusal(page, () => page.click(piece('reroll'))),
        key: await readRerollRefusal(page, () => tapKey(page, NEW_REROLL_KEY.press)),
        used: await readRerollsUsed(page),
      },
      { click: refusal, key: refusal, used: 2 },
      'Reroll at 0 rerolls'
    );
    await closeShownToasts(page);

    await openVitamins(page);
    const vitaminsStep = await readStep(page);
    await tapKey(page, 'Backspace');
    const afterBackspace = await readStep(page);
    await openVitamins(page);
    await page.click(piece('back'));
    const afterBackClick = await readStep(page);
    expectState(
      { vitaminsStep, afterBackspace, afterBackClick },
      { vitaminsStep: VITAMINS_STEP, afterBackspace: CARDS_STEP, afterBackClick: CARDS_STEP },
      'the Vitamins step and Back'
    );
    const vitaminsBefore = await readVitaminStacks(page);
    await openVitamins(page);
    await page.click(piece('card-0'));
    expectState(
      { closed: await isClosed(page), picked: (await readVitaminStacks(page)) - vitaminsBefore },
      { closed: true, picked: 1 },
      'a stat picked by a click'
    );

    // ---- level 2: Pick a Vitamin by its key, a stat by its key ----
    await gainLevel(page);
    await pressAction(page, 'attack_' + (HAND.vitamins + 1));
    const keyStep = await readStep(page);
    const vitaminsBeforeKey = await readVitaminStacks(page);
    await pressAction(page, 'attack_1');
    expectState(
      { keyStep, closed: await isClosed(page), picked: (await readVitaminStacks(page)) - vitaminsBeforeKey },
      { keyStep: VITAMINS_STEP, closed: true, picked: 1 },
      'Pick a Vitamin and a stat by their keys'
    );

    // ---- level 3: a team card by a click; level 4: a team card by its key ----
    for (const how of ['click', 'key']) {
      await gainLevel(page);
      const fieldCard = await readFieldCard(page),
        before = await readStacks(page, fieldCard);
      if (how === 'click') await page.click(piece('card-' + HAND.field));
      else await pressAction(page, 'attack_' + (HAND.field + 1));
      expectState(
        { closed: await isClosed(page), picked: (await readStacks(page, fieldCard)) - before },
        { closed: true, picked: 1 },
        'a team card picked by a ' + how
      );
    }
  },
};
