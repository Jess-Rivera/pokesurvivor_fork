// Upgrade popup (#97 C3) on a level 1 copy: HP++ offers a positive button at the 3-star price (50) with two levels
// open at band 1 and eight locked; Critical Hit++ opens one level of five; Second Starting Move is locked until the
// first is bought.
'use strict';
const { setUpBulbasaurTeam, openUpgradePopup, readCard } = require('../lib/upgrade.js');
const { expectState } = require('../lib/expect.js');

const locked = (count) => Array(count).fill('locked');

module.exports = {
  async run(page) {
    await setUpBulbasaurTeam(page);
    await openUpgradePopup(page, 0);
    const hp = await readCard(page, 'baseHp');
    const crit = await readCard(page, 'crit');
    const secondMove = await readCard(page, 'startingMoves:2');
    expectState(
      {
        hp: { button: hp.button, disabled: hp.disabled, refused: hp.refused, pips: hp.pips },
        critPips: crit.pips,
        secondMove: { button: secondMove.button, disabled: secondMove.disabled },
      },
      {
        hp: { button: '50', disabled: false, refused: false, pips: ['open', 'open', ...locked(8)] },
        critPips: ['open', ...locked(4)],
        secondMove: { button: 'Locked', disabled: true },
      },
      'the cards at level 1'
    );
  },
};
