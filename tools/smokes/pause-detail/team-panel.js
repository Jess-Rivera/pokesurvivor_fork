// The roster column (#233, was the team panel of #89): a portrait.round face per member and an empty face per empty
// slot; the shown Pokemon's face alone is selected; the Pokemon on the field wears the cursor state once another one is
// shown (Q5).
'use strict';
const { tapKey } = require('../lib/setup.js');
const { MENU, openMenuRun, readDetail } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');

const fieldFace = (page) =>
  page.evaluate(() => {
    const face = document.querySelector('.pm-roster-face[data-slot="' + G.Game.player.teamSlot + '"]');
    return { field: face.classList.contains('is-field'), cursor: face.classList.contains('is-cursor') };
  });

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await openMenuRun(page);
    const detail = await readDetail(page);
    await tapKey(page, 'e');
    const afterStep = { ...(await readDetail(page)), fieldFace: await fieldFace(page) };
    expectState(
      {
        faces: detail.faces,
        emptyFaces: detail.emptyFaces,
        selectedFaces: detail.selectedFaces,
        rosterShown: detail.rosterShown,
        afterStep: { selectedFaces: afterStep.selectedFaces, fieldFace: afterStep.fieldFace },
      },
      {
        faces: 3,
        emptyFaces: 3,
        selectedFaces: 1,
        rosterShown: detail.slot,
        afterStep: { selectedFaces: 1, fieldFace: { field: true, cursor: true } },
      },
      'the roster column'
    );
  },
};
