// Main Menu (Jess, 2026-12-01): Left and Right leave the row cursor where it is, on the first row and on another.
'use strict';
const { openMainMenu, pressMenuKey, cursorToPlay } = require('../lib/main-menu.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openMainMenu(page);
    await cursorToPlay(page);
    const onPlay = [await pressMenuKey(page, 'ArrowLeft'), await pressMenuKey(page, 'ArrowRight')];
    const second = await pressMenuKey(page, 'ArrowDown');
    const onSecond = [await pressMenuKey(page, 'ArrowRight'), await pressMenuKey(page, 'ArrowLeft')];
    expectState({ onPlay, onSecond }, { onPlay: ['play', 'play'], onSecond: [second, second] }, 'the lit row');
  },
};
