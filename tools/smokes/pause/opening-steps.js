// The pause menu's opening and closing (#233, decision 2026-12-06-233-pause-menu-mockup-rulings; the end-goal test of
// #233, written before the build). Escape opens four columns centred on the window, left to right: the roster, the
// detail panel, the middle column (held item, berry pocket, team items pocket, Trash pocket, buttons, Pokemon run
// stats, top to bottom) and the Run Info panel. Each of the 9 panels ([data-crt]) plays the CRT ease-in, 140 ms: the
// button panel first, the rest in a random order, each starting 40 ms after the one before, so the entry ends between
// 400 and 500 ms (Jess 2026-12-06 feel test). No Poke Ball. Escape again plays every panel's CRT in reverse at once,
// and play resumes. A second opening orders the panels anew. Serial: it reads the animations while they run.
'use strict';
const { waitUntil, tapKey, isPauseMenuSettled } = require('../lib/setup.js');
const { MENU, startMenuRun } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');

const CRT = Object.freeze({
  panelMs: 140,
  overlapMs: 40,
  entryMs: { least: 400, most: 500 },
  firstPanel: 'buttons',
});
const MIDDLE_COLUMN = ['heldItem', 'berries', 'teamItems', 'trash', 'buttons', 'runStats'];
const PANELS = ['roster', 'detail', ...MIDDLE_COLUMN, 'runInfo'];
const CENTRED_SLACK_PX = 2; // rounding between the two outer margins

/** Page-side condition: every CRT panel has its animation running in the given direction. */
const isCrtPlaying = (direction) => {
  const panels = [...document.querySelectorAll('.pause-menu [data-crt]')];
  return (
    panels.length > 0 &&
    panels.every((panel) =>
      panel.getAnimations().some((animation) => animation.effect.getTiming().direction === direction)
    )
  );
};

/** Each CRT panel's id with its animation's delay, length and direction, in the order the panels start. */
function readCrt(page) {
  return page.evaluate(() =>
    [...document.querySelectorAll('.pause-menu [data-crt]')]
      .map((panel) => {
        const timing = panel.getAnimations()[0].effect.getTiming();
        return { id: panel.dataset.crt, delay: timing.delay, duration: timing.duration, direction: timing.direction };
      })
      .sort((first, second) => first.delay - second.delay)
  );
}

/** Where each panel sits on the window, the window's width, the button labels and whether any Poke Ball part shows. */
function readLayout(page) {
  return page.evaluate(() => {
    const boxes = {};
    for (const panel of document.querySelectorAll('.pause-menu [data-crt]')) {
      const box = panel.getBoundingClientRect();
      boxes[panel.dataset.crt] = { left: box.left, right: box.right, top: box.top };
    }
    return {
      boxes,
      windowWidth: innerWidth,
      buttons: [...document.querySelectorAll('.pause-menu [data-crt="buttons"] button')].map((button) =>
        button.textContent.trim()
      ),
      ballShown: !!document.querySelector('.pause-menu [class*="pm-ball"], .pause-menu [class*="pm-cap"]'),
    };
  });
}

/** What the entry readings say, for expectState: the panels, the first one, the gaps, the lengths, the end. */
function entryFacts(entry) {
  const ends = entry.map((panel) => panel.delay + panel.duration),
    entryMs = Math.max(...ends);
  return {
    panels: entry.map((panel) => panel.id).sort(),
    first: entry[0].id,
    starts: entry.map((panel) => panel.delay),
    lengths: [...new Set(entry.map((panel) => panel.duration))],
    directions: [...new Set(entry.map((panel) => panel.direction))],
    entryInRange: entryMs >= CRT.entryMs.least && entryMs <= CRT.entryMs.most,
  };
}

/** What the layout says, for expectState: the columns in order, the middle column stacked, the margins equal. */
function layoutFacts({ boxes, windowWidth, buttons, ballShown }) {
  const middle = MIDDLE_COLUMN.map((id) => boxes[id]),
    middleLeft = Math.min(...middle.map((box) => box.left)),
    middleRight = Math.max(...middle.map((box) => box.right)),
    leftMargin = boxes.roster.left,
    rightMargin = windowWidth - boxes.runInfo.right;
  return {
    columnsInOrder:
      boxes.roster.right <= boxes.detail.left && boxes.detail.right <= middleLeft && middleRight <= boxes.runInfo.left,
    middleStacked: middle.every((box, index) => index === 0 || box.top > middle[index - 1].top),
    centred: Math.abs(leftMargin - rightMargin) <= CENTRED_SLACK_PX,
    buttons,
    ballShown,
  };
}

const expectedStarts = PANELS.map((_, index) => index * CRT.overlapMs);

module.exports = {
  serial: true,
  viewport: MENU.viewport,
  async run(page) {
    await startMenuRun(page);
    await tapKey(page, 'Escape');
    await waitUntil(page, isCrtPlaying, 'normal');
    const firstEntry = await readCrt(page);
    expectState(
      entryFacts(firstEntry),
      {
        panels: [...PANELS].sort(),
        first: CRT.firstPanel,
        starts: expectedStarts,
        lengths: [CRT.panelMs],
        directions: ['normal'],
        entryInRange: true,
      },
      'the entry'
    );

    await waitUntil(page, isPauseMenuSettled);
    expectState(
      layoutFacts(await readLayout(page)),
      {
        columnsInOrder: true,
        middleStacked: true,
        centred: true,
        buttons: ['Resume', 'End Run', 'Settings'],
        ballShown: false,
      },
      'the layout'
    );

    await tapKey(page, 'Escape');
    await waitUntil(page, isCrtPlaying, 'reverse');
    const exit = await readCrt(page);
    expectState(
      {
        panels: exit.length,
        starts: [...new Set(exit.map((panel) => panel.delay))],
        lengths: [...new Set(exit.map((panel) => panel.duration))],
      },
      { panels: PANELS.length, starts: [0], lengths: [CRT.panelMs] },
      'the exit'
    );
    await waitUntil(page, () => !G.PauseMenu.isOpen() && G.Game.state === 'playing');

    // the rest follow in a random order: two openings in the same order are 1 in 40,320
    await tapKey(page, 'Escape');
    await waitUntil(page, isCrtPlaying, 'normal');
    const secondEntry = await readCrt(page),
      orderOf = (entry) => entry.map((panel) => panel.id).join(',');
    expectState(
      { orderChanged: orderOf(secondEntry) !== orderOf(firstEntry) },
      { orderChanged: true },
      'the second entry (' + orderOf(secondEntry) + ')'
    );
  },
};
