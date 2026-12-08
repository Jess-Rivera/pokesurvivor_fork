// The bond pink is one token (#243): the files that draw the bond hold no copy of its hex, and the pause detail's
// bonded move frame and its "Cast together" caption show color.pink.base (js/ui/lib/tokens/tokens.js).
'use strict';
const fs = require('fs');
const path = require('path');
const { MENU, openMenuRun, reopenPauseMenu } = require('../lib/pause-menu.js');
const { pollUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const REPO_ROOT = path.join(__dirname, '..', '..', '..');
// Every place that draws the bond (#243 slice opening); other uses of the same hex mean something else and stay.
const BOND_FILES = [
  'js/ui/pause-pokemon.js',
  'css/pause-menu.css',
  'css/style.css',
  'js/game.js',
  'js/systems/gym-arena.js',
  'js/ui/hud.js',
];
const BOND_PINK_COPIES = [
  [/#ff8ad8/i, 'the pink base hex'],
  [/#ffb3e6/i, 'the pink light hex'],
  [/rgba\(\s*255\s*,\s*138\s*,\s*216/, 'the pink base as rgba'],
];
const EXTRA_MOVE_COUNT = 3;

/** Each bond file and line that still holds a copy of the bond pink, as "file:line what". */
function bondPinkCopies() {
  const found = [];
  for (const file of BOND_FILES) {
    const lines = fs.readFileSync(path.join(REPO_ROOT, file), 'utf8').split('\n');
    lines.forEach((line, index) => {
      for (const [pattern, what] of BOND_PINK_COPIES)
        if (pattern.test(line)) found.push(file + ':' + (index + 1) + ' ' + what);
    });
  }
  return found;
}

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    await page.evaluate((extraCount) => {
      const player = G.Game.player;
      const extra = Object.keys(G.MoveDefs).filter((id) => !player.hasMove(id) && !G.MoveDefs[id].persistent);
      for (const id of extra.slice(0, extraCount)) player.addMove(id, true);
      player.bonds = 1;
      const option = player.bondOptions();
      if (option) player.fuse(option.loose.slice(0, 2));
      player.bonds = 0;
    }, EXTRA_MOVE_COUNT);
    await reopenPauseMenu(page);
    const shown = await pollUntil(
      page,
      () =>
        page.evaluate(() => {
          const group = document.querySelector('.pm-detail .pm-move-group.is-bonded'),
            caption = group && group.querySelector('.pm-bond-caption');
          if (!group || !caption) return null;
          return { frame: getComputedStyle(group).borderTopColor, caption: getComputedStyle(caption).color };
        }),
      (state) => !!state,
      'the bonded move group in the detail panel'
    );
    const tokenRgb = await page.evaluate(() => {
      const value = parseInt(G.Tokens.color('color.pink.base').slice(1), 16);
      return 'rgb(' + [(value >> 16) & 255, (value >> 8) & 255, value & 255].join(', ') + ')';
    });
    expectState(shown, { frame: tokenRgb, caption: tokenRgb }, 'the bonded frame and caption colours');
    expectState(bondPinkCopies(), [], 'copies of the bond pink outside the tokens');
  },
};
