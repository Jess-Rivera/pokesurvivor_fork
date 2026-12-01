/* ============ debug-run-trace.js: the run telemetry trace (dev only, with ?dev) ============
 * #166 (plan docs/AI Outputs/Issue-166/166 - Run Telemetry Plan.md, decision 2026-11-30-166-telemetry-rulings), built on
 * #124: under ?dev every run keeps a start row, a light row each 10 s of run clock, a heavy row each 60 s, one event row
 * per fact the sim reports, a gym row per fight, and the end and payout rows. The last TRACE.runsKept runs are kept.
 * It only LISTENS: the sim emits plain-data events on G.SimBus (always loaded, so nothing depends on this file), and this
 * file subscribes to them once, only with ?dev. Without ?dev nothing is subscribed and nothing is counted or kept. The
 * run clock is read each browser frame (a dev-only animation frame loop), so the game loop carries no hook. Not in the
 * NEED array, like the other split debug files (decision 2026-11-14-debug-split-files-stay-out-of-need).
 *
 *   G.Debug.runTrace()        print the current or last run, one row per entry in time order
 *   G.Debug.runTrace('save')  download the run as compact JSON; put it in out/telemetry/ (committed), then
 *                             node tools/telemetry-dashboard.js rebuilds out/telemetry/dashboard.html
 */
(() => {
  const on = G.Debug.on;
  const TRACE = Object.freeze({ runsKept: 5, digits: 2, lightEvery: 10, heavyEvery: 60, format: 2, revokeMs: 1000 });
  // Events kept as their own row. The rest only feed counters: casts and hits (per move), coin pickups, dodges.
  const EVENT_ROWS = Object.freeze([
    'run:level',
    'card:offer',
    'card:pick',
    'pickup',
    'member:faint',
    'member:revive',
    'team:swap',
    'horde:start',
    'elite:spawn',
    'catch',
    'catch:settle',
    'candy',
    'evo:ready',
    'gym:start',
    'shop:buy',
  ]);
  const runs = []; // oldest first: { startedAt, rows, lightDone, heavyDone, killsAtLight, earnedAtPair, visit, tally... }

  const round = (value) => +value.toFixed(TRACE.digits);
  const devOnly = () => console.warn('[Debug] add ?dev to the URL to enable debug tools.');
  const runTime = () => (G.Game.st ? G.Game.st.time : 0);

  const current = () => {
    const run = runs[runs.length - 1];
    return run && !run.over ? run : null;
  };

  /** The plain fields of an event (its type dropped). */
  function payloadOf(event) {
    const out = Object.assign({}, event);
    delete out.type;
    return out;
  }

  // ---- what the run looks like now ----

  /** The light snapshot: run-shared counters, each member's level and HP, the enemies alive. */
  function lightSnapshot(run, time) {
    const player = G.Game.player,
      roster = G.Game.roster || [];
    return {
      t: round(time),
      kills: player ? player.kills : 0,
      earned: round(G.Silver.earned),
      balance: G.Silver.whole,
      coinsPicked: player ? player.coins : 0, // a swap carries the run's coins to the member coming in
      worldLevel: round(G.Stats.levelForTime(time)),
      yourLevel: player ? player.level : 0,
      team: roster.length,
      teamUp: roster.filter((member) => !member.dead).length,
      members: roster.map((member) => ({
        slot: member.teamSlot,
        level: member.level,
        hp: Math.round(member.hp),
        maxHp: Math.round(member.maxHp),
      })),
      enemies: G.EnemyMgr.count,
      elites: run.elites,
      hordes: run.hordes,
      dodges: run.dodges,
    };
  }

  /** The numeric counters RunStats keeps for one member (kills, faints, damage taken...). */
  function counterFields(counters) {
    const out = {};
    for (const [key, value] of Object.entries(counters || {})) if (typeof value === 'number') out[key] = round(value);
    return out;
  }

  /** The heavy snapshot: per member, the RunStats counters, the damage record and the per-move tallies, with
   *  "other" holding the damage and kills no move:hit named (damage over time, contact). */
  function heavySnapshot(run, time) {
    const record = G.Game.runStats,
      history = G.Game.dpsHistory,
      roster = G.Game.roster || [];
    return {
      t: round(time),
      members: roster.map((member) => {
        const slot = member.teamSlot,
          counters = record ? counterFields(G.RunStats.member(record, slot)) : {},
          damage = history ? round(G.DpsHistory.totalDamage(history, slot)) : 0,
          moves = run.moves[slot] || {};
        let moveDamage = 0,
          moveKills = 0;
        for (const tally of Object.values(moves)) {
          moveDamage += tally.damage;
          moveKills += tally.kills;
        }
        return Object.assign({ slot, dex: member.dex, damage }, counters, {
          moves: JSON.parse(JSON.stringify(moves)),
          otherDamage: round(damage - moveDamage),
          otherKills: (counters.kills || 0) - moveKills,
        });
      }),
    };
  }

  /** The team as it starts: species, level, held item, moves and per-copy upgrades. */
  function teamAtStart() {
    const save = G.DB.save;
    return (G.Game.roster || []).map((member) => {
      const copy = save && member.copyUid != null ? G.Copies.get(save, member.copyUid) : null;
      return {
        slot: member.teamSlot,
        dex: member.dex,
        name: member.mon ? member.mon.name : null,
        level: member.level,
        item: member.item || null,
        moves: (member.moves || []).map((move) => move.id),
        upgrades: copy && copy.upgrades ? copy.upgrades : {},
      };
    });
  }

  // ---- the run's rows ----

  function startRun(time) {
    runs.push({
      startedAt: new Date().toISOString(),
      rows: [],
      lightDone: 0,
      heavyDone: 0,
      earnedAtPair: 0,
      visit: null,
      gym: null,
      moves: {}, // slot -> moveId -> { casts, hits, damage, kills }
      candy: {}, // size -> count
      elites: 0,
      hordes: 0,
      dodges: 0,
      settle: null,
      over: false,
    });
    if (runs.length > TRACE.runsKept) runs.shift();
    const save = G.DB.save,
      player = G.Game.player;
    current().rows.push({
      row: 'start',
      t: round(time),
      format: TRACE.format,
      build: G.CHANGELOG && G.CHANGELOG[0] ? G.CHANGELOG[0].d : null,
      region: G.Game.regionKey(),
      xpBoost: G.Spawner.xpBoostEnabled !== false,
      coins: save ? save.coins : 0,
      silver: G.Silver.whole,
      runItems: player && player.runItems ? player.runItems.slice() : [],
      members: teamAtStart(),
    });
  }

  /** Each browser frame: a light row per 10 s and a heavy row per 60 s of run clock passed since the last one. */
  function tick(run, time) {
    while (time >= (run.lightDone + 1) * TRACE.lightEvery) {
      run.lightDone++;
      run.rows.push(Object.assign({ row: 'light', at: run.lightDone * TRACE.lightEvery }, lightSnapshot(run, time)));
    }
    while (time >= (run.heavyDone + 1) * TRACE.heavyEvery) {
      run.heavyDone++;
      run.rows.push(Object.assign({ row: 'heavy', at: run.heavyDone * TRACE.heavyEvery }, heavySnapshot(run, time)));
    }
  }

  function frameLoop() {
    const run = current();
    if (run) tick(run, runTime());
    requestAnimationFrame(frameLoop);
  }

  function tallyOf(run, slot, moveId) {
    const bySlot = (run.moves[slot] = run.moves[slot] || {});
    return (bySlot[moveId] = bySlot[moveId] || { casts: 0, hits: 0, damage: 0, kills: 0 });
  }

  /** move:cast and move:hit from your team (a leader's and a wild enemy's are not counted). */
  function onMoveCast(event) {
    const run = current();
    if (!run || event.rival || event.enemy || event.ownerSlot == null) return;
    tallyOf(run, event.ownerSlot, event.moveId).casts++;
  }
  function onMoveHit(event) {
    const run = current();
    if (!run || event.enemyId == null || event.rival || event.ownerSlot == null) return;
    const tally = tallyOf(run, event.ownerSlot, event.moveId);
    tally.hits++;
    tally.damage = round(tally.damage + (event.dmg || 0));
    if (event.killed) tally.kills++;
  }

  /** gym:start opens a fight's counters; your and the leader's swaps, dodges and faints count until gym:end. */
  function countInFight(run, field, rival) {
    if (run.gym) run.gym[field][rival ? 'leader' : 'you']++;
  }

  function onEvent(event) {
    const run = current();
    if (!run) return;
    const time = runTime(),
      type = event.type;
    if (type === 'elite:spawn') run.elites++;
    else if (type === 'horde:start') run.hordes++;
    else if (type === 'candy') run.candy[event.size] = (run.candy[event.size] || 0) + 1;
    else if (type === 'catch:settle') run.settle = payloadOf(event);
    else if (type === 'team:swap') countInFight(run, 'swaps', event.rival);
    else if (type === 'member:faint') countInFight(run, 'faints', event.rival);
    else if (type === 'gym:start')
      run.gym = {
        leader: event.leader,
        swaps: { you: 0, leader: 0 },
        dodges: { you: 0, leader: 0 },
        faints: { you: 0, leader: 0 },
      };
    if (type === 'pickup' && event.pickup === 'coin') return; // coins show in the light rows' coinsPicked
    if (type === 'member:faint' && event.rival) return; // a leader's faint counts on its gym row only
    if (type === 'team:swap' && event.rival) return;
    run.rows.push(Object.assign({ row: 'event', kind: type, t: round(time) }, payloadOf(event)));
  }

  function onDodge(event) {
    const run = current();
    if (!run) return;
    if (!event.rival) run.dodges++;
    countInFight(run, 'dodges', event.rival);
  }

  function onGymEnd(event) {
    const run = current();
    if (!run) return;
    const fight = run.gym || { swaps: {}, dodges: {}, faints: {} };
    run.rows.push(
      Object.assign({ row: 'gym', t: round(runTime()) }, fight, payloadOf(event), {
        leader: event.leader || fight.leader || null,
      })
    );
    run.gym = null;
  }

  function onShopPair(event) {
    const run = current();
    if (!run) return;
    const now = lightSnapshot(run, event.t);
    run.rows.push(Object.assign({ row: 'shops', earnedSincePair: round(now.earned - run.earnedAtPair) }, now));
    run.earnedAtPair = now.earned;
  }
  function onShopVisit(event) {
    const run = current();
    if (!run) return;
    run.visit = Object.assign(
      { row: 'visit', shop: event.shop, bought: 0, spent: 0, items: [] },
      lightSnapshot(run, runTime())
    );
    run.rows.push(run.visit);
  }
  function onShopBuy(event) {
    const run = current();
    if (!run || !run.visit) return;
    run.visit.bought++;
    run.visit.spent += event.cost;
    run.visit.items.push(event.id);
  }

  function onRunEnd(event) {
    const run = current();
    if (!run) return;
    const time = event.t,
      pairs = run.rows.filter((row) => row.row === 'shops').length,
      visits = run.rows.filter((row) => row.row === 'visit').length;
    run.rows.push(
      Object.assign({ row: 'end', reason: event.reason, pairs, visits }, lightSnapshot(run, time), {
        heavy: heavySnapshot(run, time),
      })
    );
    // the payout follows at once (run:payout); the run closes there
  }
  function onRunPayout(event) {
    const run = runs[runs.length - 1];
    if (!run || run.over) return;
    run.rows.push(
      Object.assign({ row: 'payout' }, payloadOf(event), {
        candy: Object.assign({}, run.candy),
        catches: run.settle || { placed: 0, pending: 0, lost: 0 },
      })
    );
    run.over = true;
  }

  /** Downloads the run as compact JSON; returns the file name. */
  function download(run) {
    const name = 'run-trace-' + run.startedAt.replace(/[:.]/g, '-') + '.json',
      data = { format: TRACE.format, startedAt: run.startedAt, over: run.over, rows: run.rows },
      link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: 'application/json' }));
    link.download = name;
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), TRACE.revokeMs);
    return name;
  }

  /** Dev only (#124, #166): prints or saves the current or last run. Returns what it shows. */
  function runTrace(what) {
    if (!on) {
      devOnly();
      return false;
    }
    const run = runs[runs.length - 1];
    if (!run) {
      console.warn('[Debug] no run traced yet: start a run in dev.html?dev');
      return false;
    }
    if (what === 'save') {
      console.log(
        '[RunTrace] saved ' + download(run) + ': put it in out/telemetry/, then node tools/telemetry-dashboard.js'
      );
      return run;
    }
    console.log(
      '[RunTrace] run started ' + run.startedAt + ', ' + run.rows.length + ' rows' + (run.over ? '' : ', still running')
    );
    console.table(run.rows);
    return run;
  }
  runTrace.runs = runs;
  runTrace.TRACE = TRACE;

  /** Once, with ?dev only: every subscription and the clock. */
  function attach() {
    const bus = G.SimBus;
    bus.on('run:start', (event) => startRun(event.t));
    bus.on('run:end', onRunEnd);
    bus.on('run:payout', onRunPayout);
    bus.on('move:cast', onMoveCast);
    bus.on('move:hit', onMoveHit);
    bus.on('dodge', onDodge);
    bus.on('gym:end', onGymEnd);
    bus.on('shop:pair', onShopPair);
    bus.on('shop:visit', onShopVisit);
    bus.on('shop:buy', onShopBuy);
    for (const type of EVENT_ROWS) bus.on(type, onEvent);
    requestAnimationFrame(frameLoop);
  }

  if (on) attach();
  Object.assign(G.Debug, { runTrace });
})();
