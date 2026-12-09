// Main Menu Shop (#153, one key set): the movement keys move the cursor as the arrows do: the same walk from a fresh
// Shop (cursor on Exit) visits the same items both ways.
'use strict';
const { SHOP, openTeamItems, useKeys, shopKey } = require('../lib/shop.js');
const { tapKey, waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const WALK = ['left', 'up', 'left', 'down', 'right'];
const ARROWS = { left: 'ArrowLeft', up: 'ArrowUp', right: 'ArrowRight', down: 'ArrowDown' };

async function walk(page, keys) {
  await openTeamItems(page, SHOP.rich, 2);
  await useKeys(page);
  const visited = [];
  for (const key of keys) visited.push(await shopKey(page, key));
  await tapKey(page, 'Escape');
  await waitUntil(page, () => !G.UI.isOpen('scr-gacha'));
  return visited;
}

module.exports = {
  async run(page) {
    const letters = await page.evaluate((directions) => {
      const letterOf = {};
      for (const direction of directions)
        letterOf[direction] = G.Input.bindingsOf('move_' + direction)
          .find((code) => code.startsWith('key'))
          .slice(3);
      return letterOf;
    }, Object.keys(ARROWS));
    const byArrows = await walk(
      page,
      WALK.map((direction) => ARROWS[direction])
    );
    const byLetters = await walk(
      page,
      WALK.map((direction) => letters[direction])
    );
    expectState(
      { byLetters, moved: new Set(byArrows).size > 1 },
      { byLetters: byArrows, moved: true },
      'the walk by letters against the arrows'
    );
  },
};
