// tools/smokes/lib/team.js: steps the in-run team tests share (#213, from entity model slice 2,
// docs/proposals/host-model-plan.md): a team of three (Squirtle, Charmander, Pikachu in slots 1 to 3), nothing that
// keeps the player alive, a read of the team on the field (now, or in the first frame something happens), and the
// relations that judge the swap lock and i-frames against the game's own constants.
'use strict';
const { startTestRun } = require('./setup.js');

const TEAM_OF_THREE = Object.freeze([7, 4, 25]);
const TEAM = Object.freeze({ waitLimitMs: 5000, floatSlack: 1e-6 });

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
        swapLockRule: G.Team.SWAP_LOCK, // the game's own constants: checks read these, never a copy (the retune test)
        swapIFrameRule: G.Team.SWAP_IFRAME,
      };
    };
  });
}

/** The team on the field: active index and slot, whether G.Game.player is roster[activeIndex], the swap lock and its
 *  maximum, the player's i-frames, the game state, which members are alive, and the swap constants. */
function readTeam(page) {
  return page.evaluate(() => window.__readTeamNow());
}

/** Reads the team in the first frame `condition` (a page-side function) holds, watching every frame from before `act`
 *  runs, plus gameSecondsSince: the game time from the last frame before it held. Short windows (the swap lock, the
 *  i-frames) are judged against the game time that really passed, however slow the machine (#213). */
async function readTeamWhen(page, condition, act) {
  const conditionSource = condition.toString();
  await page.evaluate(
    ({ source, limitMs }) => {
      const holds = new Function('return (' + source + ')')();
      window.__teamWatch = new Promise((resolve, reject) => {
        let timeBefore = G.Game.st.time;
        const giveUpAt = performance.now() + limitMs;
        const watch = () => {
          if (holds()) return resolve({ ...window.__readTeamNow(), gameSecondsSince: G.Game.st.time - timeBefore });
          if (performance.now() > giveUpAt) return reject(new Error('waited ' + limitMs / 1000 + ' s for: ' + source));
          timeBefore = G.Game.st.time;
          requestAnimationFrame(watch);
        };
        requestAnimationFrame(watch);
      });
      window.__teamWatch.catch(() => {}); // a failed act is the reason, not the wait it leaves behind
    },
    { source: conditionSource.replace(/\s+/g, ' '), limitMs: TEAM.waitLimitMs }
  );
  await act();
  return page.evaluate(() => window.__teamWatch);
}

/** The swap lock started at G.Team.SWAP_LOCK and has drained by no more than the game time since the swap. */
function lockFreshFromRule(team) {
  const drained = team.swapLockRule - team.lock;
  return drained >= -TEAM.floatSlack && drained <= team.gameSecondsSince + TEAM.floatSlack;
}

/** The member coming in holds at least G.Team.SWAP_IFRAME of i-frames, less only the game time since it came in. */
function iFramesFromRule(team) {
  return team.iFrames > 0 && team.iFrames + team.gameSecondsSince >= team.swapIFrameRule - TEAM.floatSlack;
}

/** Faints the member on the field at once. */
function faintPlayer(page) {
  return page.evaluate(() => {
    const player = G.Game.player;
    player.invuln = 0;
    player.hurt(1e9, null, true);
  });
}

module.exports = { startTeamRun, readTeam, readTeamWhen, lockFreshFromRule, iFramesFromRule, faintPlayer };
