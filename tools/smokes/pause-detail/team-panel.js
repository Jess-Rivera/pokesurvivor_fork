// The roster column (#233, was the team panel of #89): a portrait.round face per member and an empty face per empty
// slot; the shown Pokemon's face alone is selected; the Pokemon on the field shows the field ball (the open ball it was
// caught in) whether it is shown or not, and never the cursor state (Jess 2026-12-06). #233 feel test: the shown face
// keeps its type rim and wears the yellow ring outside it, at the rim's width and no gap; the type chips end under the
// top bar's corner (123 px from the panel's right edge); the HP bar ends 12 px before two chips' room.
'use strict';
const { tapKey } = require('../lib/setup.js');
const { MENU, openMenuRun, readDetail } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');

const fieldFace = (page) =>
  page.evaluate(() => {
    const face = document.querySelector('.pm-roster-face[data-slot="' + G.Game.player.teamSlot + '"]'),
      balls = [...document.querySelectorAll('.pm-roster-unit')].filter((unit) => unit.querySelector('.kit-field-ball'));
    return {
      field: face.classList.contains('is-field'),
      cursor: face.classList.contains('is-cursor'),
      ballOnFieldFace: balls.length === 1 && balls[0].contains(face),
    };
  });

const CHIPS = { cornerFromRight: 123, width: 60, gap: 4, count: 2 },
  HP_BAR_GAP = 12;
const HP_BAR_END_FROM_RIGHT =
  CHIPS.cornerFromRight + CHIPS.count * CHIPS.width + (CHIPS.count - 1) * CHIPS.gap + HP_BAR_GAP;

const shownFaceAndPanel = (page) =>
  page.evaluate(() => {
    const face = document.querySelector('.pm-roster-face.is-selected'),
      look = getComputedStyle(face),
      probe = document.createElement('div');
    probe.style.color = 'var(--color-yellow-base)';
    document.body.appendChild(probe);
    const yellow = getComputedStyle(probe).color;
    probe.remove();
    const panel = document.querySelector('.pm-detail .tm-pause').getBoundingClientRect(),
      chips = document.querySelector('.pm-detail .tm-detail-types').getBoundingClientRect(),
      bar = document.querySelector('.pm-detail .pm-detail-life').getBoundingClientRect();
    return {
      ring: {
        outside: face.classList.contains('is-state-outside'),
        rimIsYellow: look.borderTopColor === yellow,
        shadow: look.boxShadow.replace(/\s+/g, ' '),
        shadowExpected: yellow + ' 0px 0px 0px ' + look.borderTopWidth,
      },
      chipsFromRight: Math.round(panel.right - chips.right),
      barFromRight: Math.round(panel.right - bar.right),
    };
  });

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    const detail = await readDetail(page);
    const look = await shownFaceAndPanel(page),
      fieldWhenShown = await fieldFace(page);
    await tapKey(page, 'e');
    const afterStep = { ...(await readDetail(page)), fieldFace: await fieldFace(page) };
    expectState(
      {
        faces: detail.faces,
        emptyFaces: detail.emptyFaces,
        selectedFaces: detail.selectedFaces,
        rosterShown: detail.rosterShown,
        fieldWhenShown,
        afterStep: { selectedFaces: afterStep.selectedFaces, fieldFace: afterStep.fieldFace },
        ring: {
          outside: look.ring.outside,
          rimIsYellow: look.ring.rimIsYellow,
          shadowIsYellowAtRimWidth: look.ring.shadow === look.ring.shadowExpected,
        },
        chipsFromRight: look.chipsFromRight,
        barFromRight: look.barFromRight,
      },
      {
        faces: 3,
        emptyFaces: 3,
        selectedFaces: 1,
        rosterShown: detail.slot,
        fieldWhenShown: { field: true, cursor: false, ballOnFieldFace: true },
        afterStep: { selectedFaces: 1, fieldFace: { field: true, cursor: false, ballOnFieldFace: true } },
        ring: { outside: true, rimIsYellow: false, shadowIsYellowAtRimWidth: true },
        chipsFromRight: CHIPS.cornerFromRight,
        barFromRight: HP_BAR_END_FROM_RIGHT,
      },
      'the roster column'
    );
  },
};
