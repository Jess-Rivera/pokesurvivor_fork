// The stat hex's labels are sized for the widest values (#89, #98): with 9999 HP and +100% on Atk and SpA every label
// stays inside the stats box; on the side corners the +X% is its own line under the number, while HP keeps it on the
// name line (Def, with no bonus, shows none).
'use strict';
const { MENU, openMenuRun, showStatHex, reopenPauseMenu } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');

const WIDEST = Object.freeze({ maxHp: 9999, bonus: 1 }); // a four digit stat, and +100%
const EDGE_INSET_PX = 4;

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    await showStatHex(page);
    await page.evaluate((widest) => {
      const member = G.Game.player;
      member.maxHp = widest.maxHp;
      member.inc.atk += widest.bonus;
      member.inc.spa += widest.bonus;
    }, WIDEST);
    await reopenPauseMenu(page);
    const fit = await page.evaluate((inset) => {
      const box = document.querySelector('.pm-detail .tm-stats').getBoundingClientRect();
      const inside = [...document.querySelectorAll('.pm-hex-label')].every((label) =>
        [...label.querySelectorAll('.pm-hex-name, .pm-hex-value, .pm-hex-bonus')].every((line) => {
          const lineBox = line.getBoundingClientRect();
          return (
            lineBox.left >= box.left + inset &&
            lineBox.right <= box.right - inset &&
            lineBox.top >= box.top &&
            lineBox.bottom <= box.bottom
          );
        })
      );
      const bonusPlace = (stat) => {
        const label = document.querySelector('.pm-hex-label[data-stat="' + stat + '"]'),
          bonus = label.querySelector('.pm-hex-bonus');
        if (!bonus) return 'none';
        if (label.querySelector('.pm-hex-name').contains(bonus)) return 'name';
        const valueBottom = label.querySelector('.pm-hex-value').getBoundingClientRect().bottom;
        return bonus.getBoundingClientRect().top >= valueBottom - 1 ? 'under' : 'elsewhere';
      };
      return { inside, hp: bonusPlace('HP'), atk: bonusPlace('Atk'), spa: bonusPlace('SpA'), def: bonusPlace('Def') };
    }, EDGE_INSET_PX);
    expectState(fit, { inside: true, hp: 'name', atk: 'under', spa: 'under', def: 'none' }, 'the widest labels');
  },
};
