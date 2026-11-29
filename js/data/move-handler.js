/* ============ move-handler.js, special handler registry (slice 2 of the move-schema rewrite, #2) ============
 * Declarations only, nothing executes. One entry per handler named by a `special` effect in moves-generated.js:
 * the grammar parameters it takes, WHEN it fires (one of `triggers`), an optional condition (one of `conditions`)
 * and, for a handler with no executor, why it is a stub. Slice 4b: the executors live in js/systems/move-effects.js
 * (fixedDamage, levelDamage, ohkoWild, statusBonus, chainDamageFalloff, setWeather); berrySteal stays a stub. The resolver attaches these to each move and rejects a handler name that is not here.
 * `triggers` is the grammar's emit trigger list plus the two movement-skill triggers (Jess 2026-11-02): `passive` (always on while
 * the move is in a slot: surfer) and `press` (fired by the slot key, never autocast: flight); `conditions` is the grammar's berrySteal condition list.
 * Load order: move-attributes.js, moves-generated.js, move-overrides.js, move-handler.js, move-resolver.js.
 * GROUNDWORK: not listed in dev.html and read by nothing in the game yet. */
(() => {
  G.MoveHandlers = {
    triggers: ['cast', 'casterMove', 'termination', 'enemyHit', 'interval', 'passive', 'press'],
    conditions: ['targetHasBerry'],
    byName: {
      berrySteal: {
        params: ['damageMult', 'consumesBerry'],
        trigger: 'enemyHit',
        condition: 'targetHasBerry',
        stub: 'no holdable/berry system in the local build',
      },
      fixedDamage: { params: ['amount', 'ignoresType', 'ignoresDefense'], trigger: 'enemyHit' },
      chainDamageFalloff: { params: ['hopReduction'], trigger: 'enemyHit' },
      levelDamage: { params: [], trigger: 'enemyHit' },
      ohkoWild: { params: ['koChance'], trigger: 'enemyHit' }, // Fissure: koChance % one-hit KO on a WILD foe only (MOVE-INTENT fissure)
      setWeather: { params: ['weather', 'duration'], trigger: 'cast' },
      statusBonus: { params: ['multiplier', 'statuses'], trigger: 'enemyHit' },
      breaksGuard: { params: [], trigger: 'enemyHit' },
      mimic: { params: ['duration'], trigger: 'passive' }, // Mimic (#141 D6): waits for a real move to hit its owner, becomes it for duration s // Hyper Drill (#141 D2): its hits go through shields and ignore damage reduction
      surfer: { params: ['speedMul'], trigger: 'passive' }, // Surf: no water or swamp slowdown, x speedMul in them (player.js)
      flight: { params: ['duration', 'cooldown'], trigger: 'press' }, // Fly: duration s over the terrain, then cooldown s from landing (player.js)
    },
  };
})();
