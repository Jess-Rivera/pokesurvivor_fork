// tools/smokes/lib/pause-detail.js: reads the Pokemon panels for the tests that share them (#213): the run stats panel
// (#91-3, pause.pokemonRunStats in the middle column since #233) and Cards Taken (#83), whose rows G.TeamCards.takenBy
// gives the shown Pokemon.
'use strict';

const AUTHORED_PANEL_HEIGHT_PX = 975; // the detail panel's height on the 1920 x 1080 stage

/** The run stats panel: its row labels in order, rows (label to value), the shown slot and that member's kills, whether
 *  a row overflows or the rows pass the panel's foot, and the panel height in stage pixels. */
function readRunStats(page) {
  return page.evaluate((authoredPanelHeight) => {
    const box = document.querySelector('.pm-run-stats'),
      rowElements = [...box.querySelectorAll('.pm-stats-row')],
      slot = +document.querySelector('.pm-detail').dataset.slot,
      scale = document.querySelector('[data-crt="detail"]').getBoundingClientRect().height / authoredPanelHeight,
      rows = {};
    for (const row of rowElements)
      rows[row.querySelector('.pm-stats-label').textContent.trim()] = row
        .querySelector('.pm-stats-value')
        .textContent.trim();
    return {
      order: rowElements.map((row) => row.querySelector('.pm-stats-label').textContent.trim()),
      rows,
      slot,
      kills: G.RunStats.member(G.Game.runStats, slot).kills,
      overflow: rowElements.some((row) => row.scrollWidth > row.clientWidth + 1),
      scrolls: rowElements.some((row) => row.getBoundingClientRect().bottom > box.getBoundingClientRect().bottom + 1),
      height: Math.round(box.getBoundingClientRect().height / scale),
    };
  }, AUTHORED_PANEL_HEIGHT_PX);
}

/** Cards Taken: the rows shown and the rows takenBy expects (with each row's tooltip), the empty note, the box height in
 *  stage pixels, whether a row overflows, and the shown Pokemon's moves its cards change (with the change texts). */
function readCardsTaken(page) {
  return page.evaluate((authoredPanelHeight) => {
    const box = document.querySelector('.pm-box-cards'),
      rowElements = [...box.querySelectorAll('.pm-card-row')],
      slot = +document.querySelector('.pm-detail').dataset.slot,
      member = G.Game.roster.find((each) => each.teamSlot === slot),
      moveIds = member.moves.map((move) => move.id),
      expectedRows = G.TeamCards.takenBy(member.teamCards, moveIds, G.Game.roster.length),
      scale = document.querySelector('[data-crt="detail"]').getBoundingClientRect().height / authoredPanelHeight;
    return {
      shown: rowElements.map(
        (row) =>
          row.dataset.card +
          ' ' +
          row.querySelector('.pm-card-label').textContent.trim() +
          ' ' +
          row.querySelector('.pm-card-picks').textContent.trim()
      ),
      expected: expectedRows.map((row) => row.id + ' ' + row.label + ' x' + row.picks),
      tips: Object.fromEntries(expectedRows.map((row) => [row.id, row.tip])),
      emptyNote: box.querySelector('.pm-empty-note') ? box.querySelector('.pm-empty-note').textContent.trim() : null,
      height: Math.round(box.getBoundingClientRect().height / scale),
      overflow: rowElements.some((row) => row.scrollWidth > row.clientWidth + 1),
      changedMoves: moveIds
        .map((id) => ({ id, texts: G.TeamCards.changes(member, id).map((change) => change.text) }))
        .filter((move) => move.texts.length),
    };
  }, AUTHORED_PANEL_HEIGHT_PX);
}

module.exports = { readRunStats, readCardsTaken };
