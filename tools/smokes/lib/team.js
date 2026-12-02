// tools/smokes/lib/team.js: steps the in-run team tests share (#213, from entity model slice 2,
// docs/proposals/host-model-plan.md): a team of three (Squirtle, Charmander, Pikachu in slots 1 to 3), nothing that
// keeps the player alive, and a read of the team on the field, now or in the first frame something happens.
'use strict';
const { startTestRun } = require('./setup.js');

const TEAM_OF_THREE = Object.freeze([7, 4, 25]);
const TEAM = Object.freeze({ waitLimitMs: 5000 });

/** Starts a run with the team of three; members can faint. Installs the page-side team read (window.__readTeamNow). */
async function startTeamRun(page) {
  await startTestRun(page, { team: [...TEAM_OF_THREE], keepAlive: false });
  await page.evaluate(() => {
    window.__readTeamNow = () => {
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
    };
  });
}

/** The team on the field: active index and slot, whether G.Game.player is roster[activeIndex], the swap lock and its
 *  maximum, the player's i-frames, the game state, and which members are alive. */
function readTeam(page) {
  return page.evaluate(() => window.__readTeamNow());
}

/** Reads the team in the first frame `condition` (a page-side function) holds, watching every frame from before `act`
 *  runs. Short windows (the 5 s swap lock, the 0.5 s i-frames) are read before they drain, however slow the machine
 *  (#213: a read a few frames late on the work laptop found them already drained). */
async function readTeamWhen(page, condition, act) {
  const conditionSource = condition.toString();
  const seen = page
    .waitForFunction('(' + conditionSource + ')() && window.__readTeamNow()', null, {
      polling: 'raf',
      timeout: TEAM.waitLimitMs,
    })
    .then(
      (handle) => handle.jsonValue(),
      () => {
        throw new Error('waited ' + TEAM.waitLimitMs / 1000 + ' s for: ' + conditionSource.replace(/\s+/g, ' '));
      }
    );
  try {
    await act();
  } catch (error) {
    seen.catch(() => {}); // the act's error is the reason, not the wait it left behind
    throw error;
  }
  return seen;
}

/** Faints the member on the field at once. */
function faintPlayer(page) {
  return page.evaluate(() => {
    const player = G.Game.player;
    player.invuln = 0;
    player.hurt(1e9, null, true);
  });
}

module.exports = { startTeamRun, readTeam, readTeamWhen, faintPlayer };
