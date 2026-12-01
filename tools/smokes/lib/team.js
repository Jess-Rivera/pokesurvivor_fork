// tools/smokes/lib/team.js: steps the in-run team tests share (#213, from entity model slice 2,
// docs/proposals/host-model-plan.md): a team of three (Squirtle, Charmander, Pikachu in slots 1 to 3), nothing that
// keeps the player alive, and a read of the team on the field.
'use strict';
const { startTestRun } = require('./setup.js');

const TEAM_OF_THREE = Object.freeze([7, 4, 25]);

/** Starts a run with the team of three; members can faint. */
function startTeamRun(page) {
  return startTestRun(page, { team: [...TEAM_OF_THREE], keepAlive: false });
}

/** The team on the field: active index and slot, whether G.Game.player is roster[activeIndex], the swap lock and its
 *  maximum, the player's i-frames, the game state, and which members are alive. */
function readTeam(page) {
  return page.evaluate(() => {
    const roster = G.Game.roster,
      index = G.Game.activeIndex;
    return {
      index,
      slot: roster[index] && roster[index].teamSlot,
      playerIsActive: G.Game.player === roster[index],
      lock: G.Game.swapCooldown,
      lockMax: G.Game.swapMax,
      iFrames: G.Game.player.invuln,
      state: G.Game.state,
      alive: roster.map((member) => !member.dead),
    };
  });
}

/** Faints the member on the field at once. */
function faintPlayer(page) {
  return page.evaluate(() => {
    const player = G.Game.player;
    player.invuln = 0;
    player.hurt(1e9, null, true);
  });
}

module.exports = { startTeamRun, readTeam, faintPlayer };
