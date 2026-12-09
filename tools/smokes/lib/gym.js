// tools/smokes/lib/gym.js: steps the gym fight tests share (#213). A test opens gym N of the region through the
// ?dev shortcut, enters the arena, and fights with a player who cannot faint and stays next to the leader.
'use strict';
const { startTestRun, waitUntil } = require('./setup.js');
const { expectState } = require('./expect.js');

const GYM = Object.freeze({
  unfaintableHp: 1e6,
  keepEveryMs: 20,
  returnToMapLimitMs: 7000, // the won arena hands you back to the map after about 5 s
});

/** Starts a run, opens gym N's gate, and fails unless it is the expected leader and badge. */
async function openGym(page, gymNumber, expected) {
  await startTestRun(page);
  await page.evaluate((number) => G.Debug.gym(number), gymNumber);
  await waitUntil(page, () => !!G.GymArena.gate);
  const gate = await page.evaluate(() => ({ leader: G.GymArena.gate.gym.leader, badge: G.GymArena.gate.gym.badge }));
  expectState(gate, expected, 'G.Debug.gym(' + gymNumber + ') opens');
}

/** Enters the arena and keeps the player alive, `distance` px east of the leader, taking any level card that would
 *  hold the game. Resolves once the leader is in the arena. */
async function enterArena(page, distance) {
  await page.evaluate(() => G.GymArena.enterRequest());
  await waitUntil(page, () => G.GymArena.inArena && G.EnemyMgr.all().some((enemy) => enemy.boss && !enemy.dead));
  await page.evaluate(
    ({ eastPx, hp, everyMs }) => {
      setInterval(() => {
        const player = G.Game.player;
        const leader = G.EnemyMgr.all().find((enemy) => enemy.boss && !enemy.dead);
        if (!player || player.dead) return;
        player.maxHp = hp;
        player.hp = hp;
        const card = G.UI.isOpen('scr-levelup') && document.querySelector('#scr-levelup [data-cursor-id="card-0"]');
        if (card) card.click();
        if (leader) {
          player.x = leader.x + eastPx;
          player.y = leader.y;
        }
      }, everyMs);
    },
    { eastPx: distance, hp: GYM.unfaintableHp, everyMs: GYM.keepEveryMs }
  );
}

/** The leader's body is the expected kind, it casts at you, your own moves hurt it, and the first hit engages it:
 *  its enrage clock runs when the gym authors one, and there is none otherwise. */
async function expectFightEngages(page, expected) {
  const start = await page.evaluate(() => {
    const leader = G.EnemyMgr.all().find((enemy) => enemy.boss && !enemy.dead);
    return {
      hp: leader.hp,
      view: { hasGym: !!leader.gym, bossBar: !!G.EnemyMgr.bossAlive(), isPlayer: !!leader.isPlayer },
    };
  });
  expectState(
    start.view,
    { hasGym: true, bossBar: true, isPlayer: expected.isPlayerEntity },
    'the leader in the arena'
  );
  await waitUntil(
    page,
    (startHp) => {
      const leader = G.EnemyMgr.all().find((enemy) => enemy.boss && !enemy.dead);
      return leader && leader.hp < startHp && leader.slots.some((slot) => slot.some((cast) => cast.last != null));
    },
    start.hp
  );
  const engaged = await page.evaluate(() => {
    const leader = G.EnemyMgr.all().find((enemy) => enemy.boss && !enemy.dead);
    const left = G.Gym.enrageIn(leader);
    const clock = left === null ? 'none' : left > 0 ? 'running' : 'expired';
    return { engaged: leader.gym.engagedAt != null, enrages: G.Gym.enrages(leader), enrageClock: clock };
  });
  const enrageClock = expected.enrages ? 'running' : 'none';
  expectState(engaged, { engaged: true, enrages: expected.enrages, enrageClock }, 'after the first hits');
}

/** Holds the leader at 1 HP until your moves win, then checks the pay (one badge, link, level, kill, boss, Exp
 *  Candy, and exactly the leader's EV yield) and the return to the map with the gym counted beaten. */
async function expectWinPays(page, gymNumber, badge) {
  const before = await page.evaluate(() => {
    const player = G.Game.player;
    const leader = G.EnemyMgr.all().find((enemy) => enemy.boss && !enemy.dead);
    const candyCount = () => Object.values(G.Candy.bagOf(G.DB.save)).reduce((total, count) => total + count, 0);
    return {
      kills: player.kills,
      bosses: player.bosses,
      bonds: player.bonds,
      level: player.level,
      evBank: G.Game.evBank,
      leaderEvs: G.Copies.killEvs(leader),
      candy: candyCount(),
    };
  });
  await page.evaluate((everyMs) => {
    // at 1 HP its self heal cannot outlast a level 1 attacker
    setInterval(() => {
      const leader = G.EnemyMgr.all().find((enemy) => enemy.boss && !enemy.dead);
      if (leader) leader.hp = 1;
    }, everyMs);
  }, GYM.keepEveryMs);
  await waitUntil(page, () => G.Gym.badges.length > 0);
  await waitUntil(page, (kills) => G.Game.player.kills === kills + 1, before.kills);
  const won = await page.evaluate((start) => {
    const player = G.Game.player;
    const candyCount = Object.values(G.Candy.bagOf(G.DB.save)).reduce((total, count) => total + count, 0);
    return {
      phase: G.GymArena.arena && G.GymArena.arena.phase,
      leadersLeft: G.EnemyMgr.all().filter((enemy) => enemy.boss && !enemy.dead).length,
      badges: G.Gym.badges.slice(),
      bondsGained: player.bonds - start.bonds,
      levelsGained: player.level - start.level,
      killsGained: player.kills - start.kills,
      bossesGained: player.bosses - start.bosses,
      evGained: G.Game.evBank.map((value, stat) => value - start.evBank[stat]),
      candyGained: candyCount - start.candy,
    };
  }, before);
  const expectedPay = { bondsGained: 1, levelsGained: 1, killsGained: 1, bossesGained: 1, candyGained: 1 };
  const expectedWin = { phase: 'won', leadersLeft: 0, badges: [badge], ...expectedPay, evGained: before.leaderEvs };
  expectState(won, expectedWin, 'the win');
  await waitUntil(page, () => !G.GymArena.inArena, null, GYM.returnToMapLimitMs);
  const back = await page.evaluate(() => ({ inArena: G.GymArena.inArena, beaten: G.Gym.beaten }));
  expectState(back, { inArena: false, beaten: gymNumber }, 'back on the map');
}

module.exports = { openGym, enterArena, expectFightEngages, expectWinPays };
