// Main Menu Shop, Pokeballs refusals (#151): Enter with no coins on a ball's Buy and on the belt Buy toasts "Unable to
// Afford"; on a ball with no use yet (Master) "Coming soon."; with the belts full a ball's Buy "Your belts are full.";
// none asks and none changes the coins or the belt.
'use strict';
const { openBalls, setBallSave } = require('../lib/shop-balls.js');
const { pokeBelt } = require('../lib/catch.js');
const { cursorTo, enterForRefusal } = require('../lib/shop.js');
const { expectState } = require('../lib/expect.js');

const COINS_FOR_A_BALL = 100000;

const readSave = (page) => page.evaluate(() => JSON.stringify([G.DB.save.coins, G.DB.save.belt]));

async function refusalOn(page, cursorId) {
  const reached = await cursorTo(page, cursorId);
  const before = await readSave(page);
  const press = await enterForRefusal(page);
  return { reached, ...press, unchanged: before === (await readSave(page)) };
}

module.exports = {
  async run(page) {
    await openBalls(page, 0);
    const result = {
      poor: await refusalOn(page, 'ball-poke'),
      poorBelt: await refusalOn(page, 'belt-2'),
      noUseYet: await refusalOn(page, 'ball-master'),
    };
    await setBallSave(page, COINS_FOR_A_BALL, pokeBelt(6, 6));
    result.beltsFull = await refusalOn(page, 'ball-poke');
    const refused = (toast) => ({ reached: true, toast, asked: false, unchanged: true });
    expectState(
      result,
      {
        poor: refused('Unable to Afford'),
        poorBelt: refused('Unable to Afford'),
        noUseYet: refused('Coming soon.'),
        beltsFull: refused('Your belts are full.'),
      },
      'the refusing buttons'
    );
  },
};
