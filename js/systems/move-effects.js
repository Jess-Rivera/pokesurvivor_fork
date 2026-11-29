/* ============ move-effects.js: payload appliers for the new move system (G.MoveEffects) ============
 *
 * Slice 3c: damage. Slice 4a: the riders on a hit (ailment, flinch, knockback, crit, heal from dealt, stat). Slice 4b: the
 * cast-time effects (recoil, shield, heal over time, self stats, setWeather), the special handlers and chain hops. Emit is
 * skipped until 4d. Loaded by the game since slice 3d; only reached through G.MoveSim with ?dev&newcombat.
 *
 *   applyHit(inst, e, hop, rng)  runs the instance's payload list in data order for one eligible hit (the sim decided
 *                                eligibility first, invariant I4). Always returns { dmg, crit, typeMult, dealt } for the
 *                                'move:hit' event: a hit with no damage entry (String Shot) still lands its riders, dmg 0.
 *   applyProp(inst, p)           a rock, chest or grass the sim found eligible: legacy prop damage, no event.
 *   statKey(stat)                schema stat -> stages.js key (D31), the only translation point.
 *   canCast(def, o)              false while the cast must wait (P3): recoil would leave 0 HP or less, or a shield is live.
 *   applyCast(def, cast, rng)    the cast-time effects: recoil and setWeather on any move, and the whole payload of a shapeless
 *                                self-cast (recoil, shield, self stat, heal over time). Returns { paid, shield }.
 *   upkeep(dt, o), endSelf(o)    heal over time ticks for the owner; endSelf drops its heal over time and its shield (swap, faint).
 *   hopReduction(def), srcOf(def, o), evalFormula(expr, ctx)
 *   isPureBuff(def), statReady(def, o)   slice 5a (SS8): a shapeless move whose payload is only self stat changes casts on its Gate,
 *                                with no cooldown; statReady is true when one of its trackers is missing or has an open Gate.
 *
 * Slice 4b: a stat change is tagged with the move id plus the casting Pokemon (S4; foe drops too since slice 5a), so each Pokemon
 * has its own tracker (COMBAT-RULES "Stat stages" SS1): three roster members that know Swords Dance climb separately and add up,
 * while one Pokemon's recast inside its Gate only refreshes its own. Flat damage (fixedDamage,
 * levelDamage) skips every multiplier (S5) but still goes through Enemy.hurt. statusBonus multiplies POWER before the attacker
 * half when the target has a major ailment (D13). A chain hop k multiplies its full damage LAST by (1 - hopReduction)^k (D15).
 *
 * Damage (architecture D5 to D11): the attacker half is computed AT HIT TIME from the owner (owner.moveFactor, the existing
 * player.js D6 composition: stat cards, stages, run items), so a stage change mid-flight reaches later hits. The defender half is
 * G.Stats.applyDamage against the enemy's own Def/SpD (STAB and the scalar inside). Then type x weather (Power Stone floor),
 * held items, crit, and a 1 HP floor. Enemy.hurt is called as-is (it still draws its own number, the documented I8 exception).
 *
 * Riders (slice 4a): every eligible hit rolls its own riders (Q14, no roll gap). A chance is percent / 100 in pct() only (I9),
 * halved per chain hop (D15; hop is 0 until 4b); no chance means guaranteed, with no roll. Crit and knockback are read by the
 * damage applier, so there is one Enemy.hurt call: the crit percent adds to the D10 chance, the knockback distance is hurt's
 * impulse from the instance centre to the enemy (D33). Foe riders skip a dead or remote enemy; self riders (heal, self stat)
 * still apply after a kill. A Fire hit thaws ice once per landed hit (G.Status.onHit, legacy behavior).
 */
G.MoveEffects = (() => {
  const CRIT_MUL = 1.5,
    BIG_ROOT = 1.3,
    EPS = 1e-9;

  // Defender-side helpers: copies of the private combat.js ones (Jess, S7, 2026-10-26). combat.js is deleted in slice 7.
  function enemyDefStats(e) {
    const s = G.DEX_BY[e.dex] && G.DEX_BY[e.dex].stats;
    return { def: s && s[2] != null ? s[2] : 50, spd: s && s[4] != null ? s[4] : 50 };
  }
  const defLevel = (e, fallback) => (e.atkLvl > 0 ? e.atkLvl : fallback);
  const defStage = (e, cat) =>
    !(e.stg || e.trk) || cat === 'status' ? 1 : G.Stages.mul(e, cat === 'special' ? 'spd' : 'def');
  function typeK(owner, type, e) {
    // D9: chart x weather, floored at 1 for the Power Stone's held type
    const k = G.Types.mult(type, e.types || (e.mon && e.mon.types) || []) * G.Weather.mult(type); // a Player entity's types sit on mon
    return owner.stoneType && owner.stoneType === type ? Math.max(1, k) : k;
  }
  // the crit chance before a move's own percent: cards, the Lansat Berry's timed chance, and the crit stages (#141 D4, 10% a stage)
  const critOf = (o) =>
    (o.critChance || 0) + (o.stgTeam ? G.Stages.teamSum(o.stgTeam, 'crit') : 0) + G.Stages.critStageChance(o);
  const pct = (v) => v / 100; // I9: the one percent conversion
  const fxOf = (def, t) => (def.payload || []).find((fx) => fx.t === t);
  const specialOf = (def, h) => (def.payload || []).find((fx) => fx.t === 'special' && fx.handler === h);
  const foe = (e) => !e.dead && !e.remote;
  /** The movement skill a move is (Jess 2026-11-02): 'surf' (surfer, passive) or 'fly' (flight, pressed), else null. Its fx carries the numbers. */
  const skillOf = (def) => (!def ? null : specialOf(def, 'surfer') ? 'surf' : specialOf(def, 'flight') ? 'fly' : null);
  const skillFx = (def) => def && (specialOf(def, 'surfer') || specialOf(def, 'flight'));

  // S4: a stable tag per Pokemon (the Player object persists across swaps), so a source is move id plus caster
  const tags = new WeakMap();
  let tagN = 0;
  function srcOf(def, o) {
    if (!tags.has(o)) tags.set(o, 'p' + ++tagN);
    return def.id + '@' + tags.get(o);
  }
  /** D15: the per-hop reduction declared by a chainDamageFalloff entry (0 when the move has none). */
  const hopReduction = (def) => {
    const f = specialOf(def, 'chainDamageFalloff');
    return f ? f.hopReduction : 0;
  };
  const hopMul = (def, hop) => (hop > 0 ? Math.pow(1 - hopReduction(def), hop) : 1);

  /** One rider roll (Q14, D15): no chance = guaranteed (no roll); otherwise chance / 100 halved per hop, one roll. */
  function rolls(fx, hop, rng) {
    if (fx.chance == null) return true;
    const p = pct(fx.chance) * Math.pow(0.5, hop || 0);
    return p >= 1 || rng() < p;
  }

  const STAT_KEY = { atk: 'atk', def: 'def', spAtk: 'spa', spDef: 'spd', spd: 'spe', crit: G.Stages.CRIT_STAGE };
  /** D31: schema stat -> stages.js key. An unknown stat fails loudly. */
  function statKey(stat) {
    const k = STAT_KEY[stat];
    if (!k) throw new Error('MoveEffects: unknown stat ' + stat);
    return k;
  }

  // ---- knockback direction and the pull clamp (D33, slice 4c-2) ----
  // Enemy.hurt adds knock x the unit direction to the enemy's slide velocity, which enemy.js decays by G.Enemy.KNOCK_DECAY ^ dt (0.0015),
  // so a knock k slides about k x dt / (1 - KNOCK_DECAY ^ dt) px: 0.16 at dt 1/60, 0.17 at 1/30 (game.js's frame cap), 0.18 at 1/20.
  // SLIDE covers that with room, so a clamped pull never carries an enemy past the caster's edge. move-motion-harness.js section 4
  // recomputes it from KNOCK_DECAY and fails if a retune makes SLIDE too small.
  const SLIDE = 0.18;
  /** [dirX, dirY, knock] for e.hurt. `direction: travel` uses the instance's velocity when it has one (returns, travels), else away
   *  from the instance centre as before. A travel knock toward the owner is cut so the enemy stops at the owner's edge (Bonemerang). */
  function knockOf(inst, e, kfx) {
    let dx = e.x - inst.x,
      dy = e.y - inst.y,
      k = kfx ? kfx.distance || 0 : 0;
    if (!k || kfx.direction !== 'travel' || !(inst.vx || inst.vy)) return [dx, dy, k];
    dx = inst.vx;
    dy = inst.vy;
    const o = inst.cast.owner,
      tx = o.x - e.x,
      ty = o.y - e.y;
    if (dx * tx + dy * ty > 0) k = Math.min(k, Math.max(0, Math.hypot(tx, ty) - (o.r || 0) - (e.r || 0)) / SLIDE); // a pull: clamp; a push: never
    return [dx, dy, k];
  }

  /**
   * The hit an attack hands its target (slice 4a, the one hit contract). The attacker decides its half: the attacker factor A (D6),
   * STAB from the ATTACKER (D8; every attacker declares it with stabFor since slice 4b, a gym leader's mon included), the crit roll (D10) and
   * its multiplier. The target's family runs the defense half: PlayerEntity.takeHit, or the wild defense in damage() below.
   * #109: the terms come from attackTerms, so a leader's Belief sizes its own hit with the same numbers; only the crit
   * is rolled here.
   */
  function blowOf(inst, e, rng) {
    const def = inst.spec,
      o = inst.cast.owner,
      terms = attackTerms(def, o, e),
      c = terms.critChance;
    return {
      A: terms.A,
      m: terms.m,
      cat: def.category,
      type: def.type,
      stab: terms.stab,
      crit: c > 0 && rng() < c, // D10: one roll per damage hit, only when it can crit
      critMul: terms.critMul,
      owner: o,
    };
  }
  /** True when the statusBonus effect `sb` applies to target h: h carries a major status, one of sb.statuses when it names
   *  them (#141 D1: Barb Barrage counts poison and toxic only; Hex, with none named, counts any). */
  function statusBonusHolds(sb, h) {
    const major = sb ? G.Status.majorKind(h) : null;
    return !!major && (!sb.statuses || sb.statuses.includes(major));
  }
  /** #109: the attacker's half of the hit contract that owner o's move `def` hands target e, with nothing rolled. A is
   *  the attacker factor at hit time (owner.moveFactor: folded Power, stat cards, stages, held and run items, enrage;
   *  D6), m its G.Stats adapter (D5, with statusBonus on POWER, D13), stab (D8), critChance and critMul (D10), typeMult (type x weather
   *  with the Power Stone floor, D9) and itemMul (the held type items, D11). blowOf rolls the crit from it; G.LeaderBelief reads
   *  it to size a leader's own hit on you (LEADER-AI BELIEF: its own exact state). */
  function attackTerms(def, o, e) {
    const sb = specialOf(def, 'statusBonus'); // D13: a POWER term, checked per hop target
    const m = {
      cat: def.category,
      dmg: (def.basePower || 0) * (statusBonusHolds(sb, e) ? sb.multiplier : 1),
      type: def.type,
    }; // adapter into G.Stats (D5: P = basePower)
    const cfx = fxOf(def, 'crit'),
      typeMult = typeK(o, def.type, e);
    return {
      A: o.moveFactor(m), // D6, at hit time
      m,
      stab: def.category !== 'status' && o.stabFor && o.stabFor(m) ? G.Stats.STAB : 1,
      critChance: critOf(o) + (cfx ? pct(cfx.critChance || 0) : 0),
      critMul: CRIT_MUL * (o.critDmgMul || 1),
      typeMult,
      itemMul: G.Stats.itemDmgMul(o, def.type, typeMult),
    };
  }

  /** The wild defense half (D7 to D11, D15, D33): a hit on a wild entity or an Elite. */
  function damage(inst, e, rng, fx, hop, hit) {
    const def = inst.spec,
      b = blowOf(inst, e, rng),
      o = b.owner;
    const ds = enemyDefStats(e),
      scale = G.Stats.DMG_SCALAR; // slice 4 H2: every target but the human takes DMG_SCALAR
    const D = G.Stats.applyDamage(b.A, ds.def, ds.spd, b.m, defLevel(e, o.level), b.stab, defStage(e, b.cat), scale); // D7, D8
    const k = typeK(o, def.type, e);
    const kfx = fxOf(def, 'knockback');
    const full = Math.max(1, D * k * G.Stats.itemDmgMul(o, def.type, k) * (b.crit ? b.critMul : 1)); // D11
    const dmg = Math.max(1, full * hopMul(def, hop)); // D15: the chain reduction is applied last
    const col = (G.U && G.U.TYPE_COLOR && G.U.TYPE_COLOR[def.type]) || '#fff';
    const hp0 = e.hp,
      sh0 = e.shield || 0;
    const kn = knockOf(inst, e, kfx);
    const throughShield = !!specialOf(def, 'breaksGuard'); // #141 D2: Hyper Drill leaves the shield as it was
    e.hurt(dmg, col, kn[0], kn[1], kn[2], b.crit ? 'crit' : G.Types.label(hit.typeMult), throughShield); // D33
    o.dmgDealt = (o.dmgDealt || 0) + dmg;
    if (o.onDealt) o.onDealt(dmg, { target: e, typeMult: hit.typeMult, moveId: def.id }); // #91: the run record
    hit.dmg = dmg;
    hit.crit = b.crit;
    hit.dealt = Math.max(0, hp0 - Math.max(0, e.hp)) + Math.max(0, sh0 - (e.shield || 0)); // D34: shield counted, overkill excluded
  }

  /** D32: burn and poison through their Enemy entry points, control statuses through G.Status (immunity, 'blocked' and windows live there).
   *  #91 (PAUSE-MENU 4 and 6): a status that newly lands is the caster's (onInflicted); a burn or poison also remembers its caster,
   *  whose ticks it then is. A refresh, an immune, a blocked major or a window lands nothing. */
  function ailment(inst, e, rng, fx, hop) {
    if (fx.side !== 'foe' || !foe(e) || !rolls(fx, hop, rng)) return;
    const o = inst.cast ? inst.cast.owner : null;
    let landed;
    if (fx.id === 'burn') {
      const B = fx.duration != null && G.Enemies.STATUS.burn; // a stated length becomes the turn multiplier
      const was = e.burn > 0;
      e.applyBurn(1, false, 1, B ? fx.duration / (B.turns * B.turn) : 1, o);
      landed = !was && e.burn > 0;
    } else if (fx.id === 'poison') {
      const was = e.poison > 0;
      e.applyPoison(1, 1, o); // applyPoison takes no length; no move states a poison duration
      landed = !was && e.poison > 0;
    } else landed = G.Status.apply(e, fx.id, 1, 1, fx.duration) === 'ok';
    if (landed && o && o.onInflicted) o.onInflicted(fx.id);
  }

  function flinch(inst, e, rng, fx, hop) {
    if (foe(e) && rolls(fx, hop, rng)) e.applyFlinch();
  }

  // SS2 (slice 5a): the self-side roll memory. A cast is one use, rolled on its first enemy hit (a shapeless self-cast rolls at cast);
  // a persistent or rehit instance makes each of its collision steps a new use (inst.age is the same for every hit of one step).
  function firstUse(inst, fx) {
    const c = inst.cast,
      rehit = inst.spec.persistent || inst.spec.hitPolicy === 'interval';
    const use = rehit ? inst.id + ':' + inst.age : 'cast';
    const u = c.used || (c.used = new Map());
    if (u.get(fx) === use) return false;
    u.set(fx, use);
    return true;
  }
  /** H26 (slice 5a): every success lands on a tracker per (recipient, move@caster, stat). Foe side: one roll per enemy hit, on the
   *  enemy's own tracker. Self side: one roll per use (SS2); team scope on the roster's team tracker, individual on the owner's own.
   *  A drop a Pokemon puts on itself climbs on the Self-drop Gate (SS12). */
  function stat(inst, e, rng, fx, hop) {
    const o = inst.cast.owner,
      k = statKey(fx.stat),
      onFoe = fx.side === 'foe',
      src = srcOf(inst.spec, o); // S4, foe side too (SS1)
    if (onFoe ? !foe(e) : o.dead) return;
    if (!onFoe && !firstUse(inst, fx)) return;
    if (!rolls(fx, hop, rng)) return;
    // slice 5b (COMBAT-RULES:SS10): the CASTER team's Gate and Duration cards, on every change it causes (foe drops, team raises, self drops)
    const gm = gateMulOf(o),
      dur = o.teamCards ? G.TeamCards.durOf(o) : undefined;
    const typeStages = fx.typeStages || null; // #141 D4: Dragon Cheer's extra stages on a Dragon type, read by G.Stages.critStage
    if (onFoe) G.Stages.trackOwn(e, k, fx.stages, src, G.Stages.gateOf(false, gm), dur, typeStages);
    else if (teamOf(fx, o))
      G.Stages.trackTeam(o, k, fx.stages, src, G.Stages.gateOf(fx.stages < 0, gm), dur, typeStages);
    else G.Stages.trackOwn(o, k, fx.stages, src, G.Stages.gateOf(fx.stages < 0, gm), dur, typeStages);
  }
  /** Slice 7a: a team-scope raise lands on the team tracker only when the owner has a team store; a gym leader's mon has none, so its
   *  Harden raises itself (TODO: whether a gym's mons share raises in loop 2+). */
  const teamOf = (fx, o) => fx.scope === 'team' && !!o.stgTeam;
  /** The Gate multiplier on every stat change `o` causes: its team's Gate card (SS10), as yours (SS13; the strong-host Gate is gone, #45). */
  const gateMulOf = (o) => (o.teamCards ? G.TeamCards.gateMul(o) : 1);

  // SS8 (slice 5a): a pure buff move has no damage and no shape: its payload is only self stat changes (Swords Dance, Agility, Harden,
  // Dragon Dance). It casts when its Gate opens instead of on a cooldown.
  const pureMemo = new WeakMap();
  function isPureBuff(def) {
    let v = pureMemo.get(def);
    if (v === undefined) {
      const p = def.payload || [];
      v = !def.space && p.length > 0 && p.every((fx) => fx.t === 'stat' && fx.side !== 'foe');
      pureMemo.set(def, v);
    }
    return v;
  }
  /** True when a pure buff may cast: one of its stat trackers is missing or has an open Gate (SS8). */
  function statReady(def, o) {
    const src = srcOf(def, o);
    for (const fx of def.payload || []) {
      if (fx.t !== 'stat') continue;
      const t = G.Stages.tracker(o, statKey(fx.stat), src, teamOf(fx, o));
      if (!t || t.g <= EPS) return true;
    }
    return false;
  }

  /** D34, from dealt only, no cap (as legacy Giga Drain). The maxHP-over-time form is a cast effect (applyCast). */
  function heal(inst, e, rng, fx, hop, hit) {
    const o = inst.cast.owner,
      a = fx.amount || {};
    if (a.from !== 'dealt' || o.dead || !(hit.dealt > 0)) return;
    o.heal(hit.dealt * a.fraction * (o.bigRoot ? BIG_ROOT : 1));
  }

  /** Kanto batch 1: recoil `trigger: hit` costs a fraction of this hit's dealt damage (mainline Take Down, Double-Edge); payHp keeps
   *  1 HP. An owner without payHp (a gym leader) pays nothing yet. `trigger: cast` is paid in applyCast. */
  function recoil(inst, e, rng, fx, hop, hit) {
    const o = inst.cast.owner;
    if (fx.trigger !== 'hit' || o.dead || !o.payHp || !(hit.dealt > 0)) return;
    o.payHp(hit.dealt * fx.fraction);
  }

  /** S5: flat damage skips STAB, type, crit, stages, weather, items and cards; the chain factor and the 1 HP floor still apply. */
  function flat(inst, e, amount, hop, hit) {
    if (!foe(e)) return;
    const def = inst.spec,
      o = inst.cast.owner,
      kfx = fxOf(def, 'knockback');
    const dmg = Math.max(1, amount * hopMul(def, hop));
    const col = (G.U && G.U.TYPE_COLOR && G.U.TYPE_COLOR[def.type]) || '#fff';
    const hp0 = e.hp,
      sh0 = e.shield || 0;
    const kn = knockOf(inst, e, kfx);
    if (e.takeFlat) e.takeFlat(dmg, col, kn[0], kn[1], kn[2]);
    else e.hurt(dmg, col, kn[0], kn[1], kn[2], null); // hosts without takeFlat (older test hosts)
    o.dmgDealt = (o.dmgDealt || 0) + dmg;
    if (o.onDealt) o.onDealt(dmg, { target: e, moveId: def.id }); // #91: flat damage, never super effective
    hit.dmg = dmg;
    hit.crit = false;
    hit.typeMult = 1;
    hit.dealt = Math.max(0, hp0 - Math.max(0, e.hp)) + Math.max(0, sh0 - (e.shield || 0));
  }
  // special handlers on a hit, by name (declarations in move-handler.js; an unknown name fails at load in the resolver)
  const read = () => {}; // statusBonus and chainDamageFalloff are read by damage(); setWeather runs at cast; berrySteal is a stub
  const SPECIAL = {
    fixedDamage: (inst, e, rng, fx, hop, hit) => flat(inst, e, fx.amount, hop, hit), // D12: ignoresType and ignoresDefense hold by construction
    levelDamage: (inst, e, rng, fx, hop, hit) => flat(inst, e, inst.cast.owner.level || 1, hop, hit), // D14
    ohkoWild, // Fissure: a wild foe that survives the hit rolls koChance % to faint outright (MOVE-INTENT fissure)
    statusBonus: read,
    chainDamageFalloff: read,
    breaksGuard: read,
    mimic: read, // passive: mimicCopy and mimicUpkeep do its work
    setWeather: read,
    berrySteal: read,
  };
  /** Fissure (Jess 2026-11-01): only a wild foe can be KO'd outright; bosses, gym leaders, elites and the player take the hit alone. */
  function ohkoWild(inst, e, rng, fx) {
    if (!foe(e) || e.isPlayer || e.boss || e.koImmune || e.gym || !(rng() < pct(fx.koChance || 0))) return;
    G.FX.dmgText(e.x, e.y - (e.bodyH || 20) - 14, 'One-hit KO!', '#ffd23f');
    e.hurt(e.hp + (e.shield || 0) + 1, '#ffd23f', 0, 0, 0, null);
  }
  function special(inst, e, rng, fx, hop, hit) {
    const f = SPECIAL[fx.handler];
    if (!f) throw new Error('MoveEffects: no executor for handler ' + fx.handler + ' (' + inst.spec.id + ')');
    f(inst, e, rng, fx, hop, hit);
  }

  const inDamage = () => {}; // crit and knockback are read by damage(); their entries exist so an unknown t fails loudly
  /** A move that pushes without damage (Roar, MOVE-INTENT roar): there is no damage call to carry the knockback, so it is applied
   *  here, away from the instance centre. A wild enemy slides as from a hit (bosses and elites never do, as in Enemy.hurt); the player
   *  is pushed (Player.push). A move with a damage effect keeps its knockback inside the damage call. */
  function shove(inst, e, rng, fx) {
    const p = inst.spec.payload || [];
    if (!foe(e) || p.some((x) => x.t === 'damage' || (x.t === 'special' && FLAT[x.handler]))) return;
    const [dx, dy, k] = knockOf(inst, e, fx);
    if (!(k > 0)) return;
    if (e.isPlayer) {
      if (e.push) e.push(dx, dy, k);
      return;
    }
    if (e.boss || e.immovable) return;
    const [nx, ny] = G.U.norm(dx, dy);
    e.kx = (e.kx || 0) + nx * k;
    e.ky = (e.ky || 0) + ny * k;
  }
  const FLAT = { fixedDamage: 1, levelDamage: 1 }; // handlers that deal the hit (and carry its knockback) themselves
  const APPLY = { damage, ailment, flinch, stat, heal, special, recoil, crit: inDamage, knockback: shove }; // one applier per effect t (I3)
  const LATER = new Set(['emit', 'shield']); // emit: slice 4d; shield acts at cast (applyCast)

  /** Slice 7a (D-ENEMY): a gym leader's move on the player. The attacker half is the leader's (owner.moveFactor: the boss ratio path with
   *  the folded Power, power knob, enrage and Attack stage; STAB travels in the hit since slice 4b); Player.hurt does the defender half and the type, as for every enemy hit.
   *  Riders onto the player (gym-roster, Jess 2026-11-01): the payload runs in data order like applyHit. Damage takes statusBonus (Hex)
   *  and a crit (the D10 rule: the owner's crit cards plus the move's percent, x1.5 after your defense). Ailments go through G.Status
   *  (burn, poison and toxic as the player's damage over time), so immunity, one major, the hard-CC grace, berries and Shake off hold.
   *  Foe drops land on your own tracker on the leader's Gate (strong-host Gate) and Duration; its own raises and drain heal land on
   *  it. Flinch: one roll per move per 0.5 s, then Player.applyFlinch. Knockback on a damaging hit is skipped; a push-only move (Roar) pushes you (Player.push); flat damage is
   *  not built for this direction yet, so it is skipped with one console note per move and effect. */
  const noted = new Set();
  const FLINCH_GAP = 0.5; // seconds between two flinch rolls of one move on the player (COMBAT-RULES "Flinch on the player")
  function hurtPlayer(inst, pl, rng, fx, hop, hit) {
    const def = inst.spec,
      b = blowOf(inst, pl, rng),
      hp0 = pl.hp;
    // #41: a status-category hit takes your rule on a leader too, unless its gym authors wildStatusDivisor (the wild neutral 50)
    b.neutral = !!pl.isRival && def.category === 'status' && pl.rule('wildStatusDivisor') === true;
    b.cat = def.category === 'special' ? 'special' : 'physical'; // a Player entity's defense knows physical and special only
    b.who = G.Log.on ? G.Log.who(b.owner, def.id) : null;
    b.itemMul = G.Stats.itemDmgMul(b.owner, def.type, typeK(b.owner, def.type, pl)); // slice 5: the attacker's Expert Belt and type items (a leader has none yet)
    b.stone = b.owner.stoneType === def.type; // slice 5: the attacker's Power Stone
    b.color = (G.U && G.U.TYPE_COLOR && G.U.TYPE_COLOR[def.type]) || '#fff';
    b.breaksGuard = !!specialOf(def, 'breaksGuard'); // #141 D2: through your shield and your damage reduction
    pl.takeHit(b); // slice 4a: the Player entity runs its own defense half
    hit.crit = b.crit;
    hit.dmg = hit.dealt = Math.max(0, hp0 - Math.max(0, pl.hp));
    b.owner.dmgDealt = (b.owner.dmgDealt || 0) + hit.dealt; // slice 5: your damage on a gym leader counts, Shell Bell included
    if (b.owner.onDealt) b.owner.onDealt(hit.dealt, { target: pl, typeMult: hit.typeMult, moveId: def.id }); // #91
  }
  const DOT = new Set(['burn', 'poison', 'toxic']);
  /** #91: as ailment, on a Player entity (a gym leader's mon, or you): G.Status answers 'ok' only for a status that newly lands,
   *  and a burn or poison keeps its caster on the state (stDot.by), so statusDot credits the ticks and the record goes with it. */
  function ailPlayer(inst, pl, rng, fx, hop) {
    if (fx.side !== 'foe' || !foe(pl) || !rolls(fx, hop, rng)) return;
    const o = inst.cast ? inst.cast.owner : null;
    let landed;
    if (DOT.has(fx.id)) {
      const S = fx.duration != null && G.Enemies.STATUS[fx.id]; // a stated length becomes the turn multiplier, as on an enemy
      landed = G.Status.applyDot(pl, fx.id, 1, S ? fx.duration / (S.turns * S.turn) : 1) === 'ok';
      if (landed) pl.stDot.by = o;
    } else landed = G.Status.apply(pl, fx.id, 1, 1, fx.duration) === 'ok';
    if (landed && o && o.onInflicted) o.onInflicted(fx.id);
  }
  function flinchPlayer(inst, pl, rng, fx, hop) {
    if (!foe(pl) || !pl.applyFlinch) return;
    const now = inst.cast.time + (inst.age || 0),
      last = pl.flRoll || (pl.flRoll = {});
    if (last[inst.spec.id] != null && now - last[inst.spec.id] < FLINCH_GAP - EPS) return;
    last[inst.spec.id] = now;
    if (rolls(fx, hop, rng)) pl.applyFlinch();
  }
  const PL = {
    damage: hurtPlayer,
    ailment: ailPlayer,
    flinch: flinchPlayer,
    stat,
    heal,
    recoil,
    special: (inst, pl, rng, fx, hop, hit) => {
      if (SPECIAL[fx.handler] === read || fx.handler === 'ohkoWild') return; // statusBonus is read by hurtPlayer, chainDamageFalloff and the stubs do nothing here; the player is never KO'd outright
      if (pl.isRival && FLAT[fx.handler]) return special(inst, pl, rng, fx, hop, hit); // slice 5: your Seismic Toss on a gym leader; a leader's flat move on you is still not built
      if (!noted.has(inst.spec.id + ':' + fx.handler)) {
        noted.add(inst.spec.id + ':' + fx.handler);
        console.warn(
          '[MoveEffects] ' + inst.spec.id + ': ' + fx.handler + ' is not applied to the player yet (gym leader cast)'
        );
      }
    },
    crit: inDamage,
    knockback: shove, // a push-only move (Roar) pushes you; a damaging hit's knockback is still skipped on the player
  };
  function hitPlayer(inst, pl, hop, rng) {
    if (immuneTo(inst, pl)) return immuneHit(pl); // slice 4b
    const def = inst.spec;
    const hit = { dmg: 0, crit: false, typeMult: G.Types.mult(def.type, (pl.mon && pl.mon.types) || []), dealt: 0 };
    for (const fx of def.payload || []) {
      const f = PL[fx.t];
      if (f) f(inst, pl, rng, fx, hop, hit);
      else if (!LATER.has(fx.t)) throw new Error('MoveEffects: no applier for effect ' + fx.t + ' (' + def.id + ')');
    }
    if (foe(pl)) G.Status.onHit(pl, def.type); // P3: a Fire hit thaws a freeze older than 0.2 s
    if (foe(pl) && inst.cast.owner !== pl) mimicCopy(pl, def.id); // #141 D6: a real move hit, so a waiting Mimic copies it
    return hit;
  }

  /** Slice 4b (I1, I2, I5, Jess 2026-11-06): a move that deals damage (an attack, a fixed or level damage hit, Fissure) does nothing to
   *  a target immune to its type: no damage and no side effect. Pure status moves keep their own lists (G.Status). Power Stone pierces
   *  immunity for its type (typeK floors it at 1). */
  const dealsDamage = (def) =>
    (def.payload || []).some(
      (fx) => fx.t === 'damage' || (fx.t === 'special' && (FLAT[fx.handler] || fx.handler === 'ohkoWild'))
    );
  const immuneTo = (inst, e) => dealsDamage(inst.spec) && typeK(inst.cast.owner, inst.spec.type, e) === 0;
  /** An immune hit (I2, I4): still a hit for the sim (a shot stops on it, a chain hops from it), 0 damage, the grey Immune note. */
  function immuneHit(e) {
    G.Status.immuneNote(e);
    return { dmg: 0, crit: false, typeMult: 0, dealt: 0, immune: true };
  }

  function applyHit(inst, e, hop, rng) {
    if (e.isPlayer) return hitPlayer(inst, e, hop, rng); // slice 4a (H3): a Player entity target takes the Player-entity rules, whoever attacks
    if (immuneTo(inst, e)) return immuneHit(e); // slice 4b
    const hit = { dmg: 0, crit: false, typeMult: G.Types.mult(inst.spec.type, e.types), dealt: 0 };
    for (const fx of inst.spec.payload || []) {
      const f = APPLY[fx.t];
      if (f) f(inst, e, rng, fx, hop, hit);
      else if (!LATER.has(fx.t))
        throw new Error('MoveEffects: no applier for effect ' + fx.t + ' (' + inst.spec.id + ')');
    }
    if (foe(e)) G.Status.onHit(e, inst.spec.type); // P3: a Fire hit thaws a freeze older than 0.2 s
    return hit;
  }

  /** A destructible prop the sim found eligible (slice 3d, D2): the legacy prop formula, only when the payload deals damage. */
  function applyProp(inst, p) {
    const def = inst.spec;
    if (!(def.payload || []).some((fx) => fx.t === 'damage')) return;
    const m = { cat: def.category, dmg: def.basePower || 0, type: def.type };
    const col = (G.U && G.U.TYPE_COLOR && G.U.TYPE_COLOR[def.type]) || '#fff';
    G.World.damageProp(p, G.Stats.applyDamageProp(inst.cast.owner.moveFactor(m)), col);
  }

  // ---- cast-time effects (slice 4b) ----
  /** Typed formula (schema): a number, { op: 'ref', path: 'cast.paid' | 'effect.<field>' } or { op: 'multiply', args }. No eval, no Function. */
  function evalFormula(x, ctx) {
    if (typeof x === 'number') return x;
    if (x && x.op === 'multiply') return x.args.reduce((p, a) => p * evalFormula(a, ctx), 1);
    if (x && x.op === 'ref') {
      if (x.path === 'cast.paid') return ctx.paid;
      if (x.path.startsWith('effect.')) return evalFormula(ctx.effect[x.path.slice(7)], ctx);
    }
    throw new Error('MoveEffects: bad formula ' + JSON.stringify(x));
  }
  const paidOf = (fx, o) => fx.fraction * o.maxHp; // D35
  /** P3: recoil never kills (the cast waits while current HP is at or below the cost), and one shield at a time. */
  function canCast(def, o) {
    for (const fx of def.payload || []) {
      if (fx.t === 'recoil' && fx.trigger === 'cast' && o.hp <= paidOf(fx, o)) return false;
      if (fx.t === 'shield' && o.shield) return false;
    }
    return true;
  }

  // heal over time (D34, P5): one entry per source; a recast refreshes the time left and keeps the tick phase (never stacks)
  let hots = [];
  function healOverTime(o, fx, src) {
    const old = hots.find((h) => h.o === o && h.src === src);
    const left = fx.duration != null ? fx.duration : Infinity; // slice 5a: no duration = a persistent aura's heal, it lasts until its group ends (endHeal)
    if (old) {
      old.left = left;
      old.frac = fx.amount.fraction;
      old.per = fx.per || 1;
      return;
    } // 5b: a card restart keeps the tick clock (acc), the amount updates
    hots.push({ o, src, frac: fx.amount.fraction, per: fx.per || 1, left, acc: 0 });
  }
  /** Slice 5a: a persistent heal aura's group ended (slot swap, stun, faint): its heal over time ends with it. */
  function endHeal(o, src) {
    hots = hots.filter((h) => h.o !== o || h.src !== src);
  }
  function upkeep(dt, o) {
    for (const h of hots) {
      if (h.o !== o) continue;
      h.acc += dt;
      while (h.acc >= h.per - EPS && h.left > EPS) {
        h.acc -= h.per;
        h.left -= h.per;
        o.heal(h.frac * o.maxHp);
      }
    }
    hots = hots.filter((h) => h.left > EPS);
    mimicUpkeep(dt, o);
  }

  // ---- Mimic (#141 D6, MOVE-INTENT mimic, Jess 2026-11-29) ----
  // Only a real move copies: one cast through the move sim (a gym leader's today; wild foes never cast one) that hits a Player entity.
  // The Mimic slot entry is swapped for an instance of that move, which carries the original back (mimicOf) and its time left.
  // The moves list keeps Mimic, so a save or the results card never stores the copy.
  /** Each slot entry of `o` with `test(entry)`, handed to fn(group, index, entry); stops when fn returns true. */
  function eachSlotEntry(o, test, fn) {
    for (const group of o.slots || [])
      for (let k = 0; k < group.length; k++) if (test(group[k]) && fn(group, k, group[k])) return;
  }
  const isCopy = (entry) => !!entry.mimicOf;
  /** The mimic effect of move `id`, or null (also for an id with no move data). */
  const mimicFxOf = (id) => (G.MoveDefs[id] ? specialOf(G.MoveDefs[id], 'mimic') || null : null);
  /** A real move `moveId` landed on Player entity `pl`: its first Mimic slot becomes that move, unless a copy already holds. */
  function mimicCopy(pl, moveId) {
    if (!G.MoveDefs[moveId] || mimicFxOf(moveId)) return;
    let holding = false;
    eachSlotEntry(pl, isCopy, () => (holding = true));
    if (holding) return;
    eachSlotEntry(
      pl,
      (entry) => !!mimicFxOf(entry.id),
      (group, k, entry) => {
        const copy = G.Moves.instance(moveId);
        copy.mimicOf = entry;
        copy.mimicLeft = mimicFxOf(entry.id).duration;
        group[k] = copy;
        return true;
      }
    );
  }
  /** Runs a held copy's time down; at the end its slot entry is Mimic's own instance again. */
  function mimicUpkeep(dt, o) {
    eachSlotEntry(o, isCopy, (group, k, copy) => {
      copy.mimicLeft -= dt;
      if (copy.mimicLeft <= EPS) group[k] = copy.mimicOf;
    });
  }
  /** Swap-out, faint or run end: the owner's heal over time and its shield end (S1, P5). No owner = everything. */
  function endSelf(o) {
    hots = o ? hots.filter((h) => h.o !== o) : [];
    if (o) o.shield = null;
  }

  // the self-side appliers of a shapeless cast; anything else on a shapeless move fails loudly
  const CAST = {
    recoil(def, o, fx, out) {
      if (fx.trigger !== 'cast') return;
      out.paid = paidOf(fx, o);
      o.payHp(out.paid);
    },
    shield(def, o, fx, out) {
      const ctx = { paid: out.paid, effect: fx };
      const max = evalFormula(fx.max != null ? fx.max : fx.amount, ctx);
      out.shield = o.shield = {
        v: Math.min(max, evalFormula(fx.amount, ctx)),
        max,
        regen: fx.regen != null ? evalFormula(fx.regen, ctx) : 0,
        t: fx.duration,
        dur: fx.duration,
        overflow: fx.overflow !== false,
        src: srcOf(def, o),
      };
    },
    heal(def, o, fx) {
      if (!fx.amount || fx.amount.of !== 'maxHP')
        throw new Error('MoveEffects: a self-cast heal needs of maxHP (' + def.id + ')');
      healOverTime(o, fx, srcOf(def, o));
    },
    stat(def, o, fx, out, cast, rng) {
      if (fx.side === 'foe') throw new Error('MoveEffects: a foe stat on a shapeless cast (' + def.id + ')');
      stat({ spec: def, cast }, null, rng, fx, 0);
    },
    emit() {}, // 4d: a shapeless emitter's emissions are scheduled by the sim (move-sim.js runEmits), nothing happens at cast
    special(def, o, fx) {
      if (fx.handler !== 'setWeather')
        throw new Error('MoveEffects: ' + fx.handler + ' on a shapeless cast (' + def.id + ')');
      G.Weather.force(fx.weather, fx.duration);
    },
  };
  function applyCast(def, cast, rng) {
    const o = cast.owner,
      out = { paid: 0, shield: null },
      shapeless = !def.space;
    for (const fx of def.payload || []) {
      if (shapeless) {
        const f = CAST[fx.t];
        if (!f) throw new Error('MoveEffects: no cast applier for effect ' + fx.t + ' (' + def.id + ')');
        f(def, o, fx, out, cast, rng);
      } else if (fx.t === 'recoil' && fx.trigger === 'cast') CAST.recoil(def, o, fx, out);
      else if (fx.t === 'special' && fx.handler === 'setWeather') CAST.special(def, o, fx);
    }
    return out;
  }

  return {
    skillOf,
    skillFx,
    applyHit,
    applyProp,
    statKey,
    rolls,
    canCast,
    applyCast,
    upkeep,
    endSelf,
    hopReduction,
    srcOf,
    evalFormula,
    knockOf,
    SLIDE,
    isPureBuff,
    statReady,
    endHeal,
    gateMulOf,
    attackTerms,
    statusBonusHolds,
  };
})();
