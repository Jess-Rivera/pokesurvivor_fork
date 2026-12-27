/* ============ stats.js — shared base-stats model (G.Stats) ============
 * Single source of truth for the mainline-style stat formulas used by BOTH the
 * player (js/entities/player.js) and enemies (js/data/enemies.js, enemy.js).
 * Must load AFTER core/util.js (which creates G) and BEFORE player/enemy/enemies.
 *
 * Mainline stat core:  S = floor((2*base + IV + floor(EV/4)) * L / 100) + 5
 *   HP variant:        HP = floor((2*base + IV + floor(EV/4)) * L / 100) + L + 10, then * HP_SCALAR
 *
 * SPEED is a FIXED species identity (constant within a run): r = Speed/SPEED_MEDIAN
 * (level cancels), soft-saturated by g(r) toward asymmetric bounds. Movement is BASE_PX px/s x g(r) inside a narrow
 * band (#123); the same g(r) with wider bounds is the dodge recharge rate, where Speed's identity now shows.
 * See docs/specs/moves/combat-rules.md, docs/specs/moves/balance.md, DECISIONS.md.
 *
 * IVs, EVs and the nature come from the copy of a Pokemon on the team (pokebox steps 4 and 5): G.Copies.profileOf builds a
 * profile(), G.Player carries it as statProf. Enemies pass none and play neutral (0 IV, 0 EV, no nature).
 * Nature: x1.1 raised, x0.9 lowered, on the final stat, rounded down in whole numbers like the games. HP never.
 * The copy's upgrades (#97, G.Upgrades.summary) travel in the same profile: baseMul raises a species base stat inside the
 * formula (raisedBase; the fraction is kept and only the final stat rounds), and critChance, cooldownMul and regenPerSecond
 * are read by G.Player. Neutral by default, so enemies and leaders without authored upgrades do not move.
 */
G.Stats = (() => {
  // ---- tunables (see docs/specs/moves/balance.md) ----
  const HP_SCALAR = 2.0; // mainline HP * this
  const SPEED_MEDIAN = 65; // roster median base Speed (verified)
  const BASE_PX = 107; // px/s at movement r = 1.0 (median mon)
  const MOVE_K = 1.0,
    MOVE_MAX = 1.05,
    MOVE_MIN = 0.95; // movement transfer: slope + asymptotes (#123, was 0.7 to 1.3)
  const DODGE_RATE_MAX = 1.2,
    DODGE_RATE_MIN = 0.8; // dodge recharge rate: same transfer, its own asymptotes (#123)
  const XP_SCALAR = 0.035; // turn-based -> survivor XP scalar (the one XP knob; tune by feel)

  // ---- per-copy stat profile (pokebox step 4) ----
  // iv: six IVs, nat: six nature multipliers, ev: six EVs (pokebox step 5), all in stat order (HP, Atk, Def, SpA, SpD, Spe).
  // HP's nature is always 1. baseMul, critChance, cooldownMul, regenPerSecond: the copy's upgrades (#97).
  const NEUTRAL_PROFILE = Object.freeze({
    iv: Object.freeze([0, 0, 0, 0, 0, 0]),
    nat: Object.freeze([1, 1, 1, 1, 1, 1]),
    ev: Object.freeze([0, 0, 0, 0, 0, 0]),
    baseMul: Object.freeze([1, 1, 1, 1, 1, 1]),
    critChance: 0,
    cooldownMul: 1,
    regenPerSecond: 0,
  });
  const clampInt = (v, max) => Math.min(max, Math.max(0, Math.floor(+v) || 0));
  /** The profile of a read copy (G.Copies.read): its IVs, EVs, nature and upgrades. No copy, or one without six IVs, is
   *  neutral. */
  function profile(copy) {
    if (!copy || !Array.isArray(copy.iv) || copy.iv.length !== 6) return NEUTRAL_PROFILE;
    const iv = copy.iv.map((v) => Math.min(31, Math.max(0, Math.floor(+v) || 0))),
      ev = [0, 1, 2, 3, 4, 5].map((k) => (Array.isArray(copy.ev) ? clampInt(copy.ev[k], 252) : 0)),
      nat = [1, 1, 1, 1, 1, 1],
      up = copy.natureUp,
      down = copy.natureDown;
    if (up >= 1 && up <= 5 && down >= 1 && down <= 5 && up !== down) {
      nat[up] = 1.1;
      nat[down] = 0.9;
    }
    const upgrades = (G.Upgrades && G.Upgrades.summary && G.Upgrades.summary(copy.upgrades)) || NEUTRAL_PROFILE;
    return {
      iv,
      nat,
      ev,
      baseMul: upgrades.baseStatMul || NEUTRAL_PROFILE.baseMul,
      critChance: upgrades.critChance,
      cooldownMul: upgrades.cooldownMul,
      regenPerSecond: upgrades.regenPerSecond,
    };
  }

  /** Species base stat `base` (stat index `statIndex`) raised by the profile's base stat upgrade (#97). The fraction is
   *  kept; only the final stat rounds. No profile, or one without upgrades, leaves it as it is. */
  function raisedBase(base, prof, statIndex) {
    return prof && prof.baseMul ? base * prof.baseMul[statIndex] : base;
  }

  // ---- mainline stat core ----
  /** Mainline non-HP stat value. IV/EV additive, default 0. nature: 1.1 raised, 0.9 lowered, 1 otherwise. It applies to the
   *  final stat, rounded down, in whole numbers (stat x 110 / 100) like the games, so a float can never cost a point. */
  function statValue(base, level, iv = 0, ev = 0, nature = 1) {
    const s = Math.floor(((2 * base + iv + Math.floor(ev / 4)) * level) / 100) + 5;
    return nature == null || nature === 1 ? s : Math.floor((s * Math.round(nature * 100)) / 100);
  }

  // ---- HP (player + enemy, scales with level) ----
  /** Mainline HP * HP_SCALAR. IV/EV default 0. */
  function hpForLevel(baseHp, level, iv = 0, ev = 0) {
    return Math.round((Math.floor(((2 * baseHp + iv + Math.floor(ev / 4)) * level) / 100) + level + 10) * HP_SCALAR);
  }

  // ---- Speed -> movement px/s (fixed species identity, level cancels) ----
  /** The identity transfer g(r): 1 at the median, soft-saturating toward `max` above it and `min` below. Movement's bounds by
   *  default; the dodge recharge rate passes its own. */
  function moveTransfer(r, min = MOVE_MIN, max = MOVE_MAX) {
    if (r <= 0) return min;
    const lr = Math.log(r);
    const w = lr >= 0 ? Math.log(max) : Math.log(1 / min);
    return Math.exp(w * Math.tanh((MOVE_K * lr) / w));
  }
  /** A copy's Speed against the median's, both at L50 (level cancels). */
  function speedRatio(baseSpe, iv, nature, ev) {
    return statValue(baseSpe, 50, iv, ev, nature) / statValue(SPEED_MEDIAN, 50);
  }
  /** Base Speed stat -> movement px/s. Same for player and enemy. iv / nature / ev: a copy's Speed IV, nature and EVs, default
   *  neutral. */
  function speedToPx(baseSpe, iv = 0, nature = 1, ev = 0) {
    return BASE_PX * moveTransfer(speedRatio(baseSpe, iv, nature, ev));
  }
  /** #123: how fast spent dodge charges tick back for this Speed (1 at the median: the charge takes the dodge cooldown;
   *  above 1 sooner). Same inputs as speedToPx. */
  function dodgeRechargeRate(baseSpe, iv = 0, nature = 1, ev = 0) {
    return moveTransfer(speedRatio(baseSpe, iv, nature, ev), DODGE_RATE_MIN, DODGE_RATE_MAX);
  }

  // ---- enemy level from run time (Phase 1: linear L1 at 0:00 -> L50 at 30:00) ----
  // Enemy level for run time. Three states (feature/boss-rework): under 30:00 a linear ramp L1 to L50; past 30:00 it
  // stays clamped at L50 until every gym is beaten (gymsDone false); the slow post-gym ramp is TBD, so for now
  // gymsDone also clamps. Callers that know the gym state pass it as the second argument.
  function levelForTime(t, gymsDone) {
    return 1 + 49 * G.U.clamp(t / 1800, 0, 1);
  }
  // Wild XP boost / opening HP discount window end (seconds). Shared so the spawner banner, xpBoost and openingHpK agree.
  const XP_BOOST_END = 180;

  // ---- XP (feature/xp-curve) ----
  // Cost: mainline Medium Fast. Total XP to reach level n is n^3, so L -> L+1 costs (L+1)^3 - L^3.
  function xpToNext(level) {
    return 3 * level * level + 3 * level + 1;
  }
  // Yield: Gen 5 scaled formula. bx = species base_experience (PokeAPI), enemyLevel = the level
  // the enemy spawned at, playerLevel = the player's level at the kill. The ((2Le+10)/(Le+Lp+10))^2.5
  // term shrinks the reward as you outlevel the cast. Multipliers (tank, elite, shiny, golden) are
  // applied by the caller. Returns a float (do not round, early levels would quantize).
  function xpYield(bx, enemyLevel, playerLevel) {
    const a = 2 * enemyLevel + 10,
      b = enemyLevel + playerLevel + 10;
    return XP_SCALAR * (((bx * enemyLevel) / 5) * Math.pow(a / b, 2.5) + 1);
  }

  // ---- Atk/Def/SpA/SpD: scale with level via the mainline statValue ----
  function attack(base, level, iv = 0, ev = 0, nature = 1) {
    return statValue(base, level, iv, ev, nature);
  }
  function defense(base, level, iv = 0, ev = 0, nature = 1) {
    return statValue(base, level, iv, ev, nature);
  }
  function spAtk(base, level, iv = 0, ev = 0, nature = 1) {
    return statValue(base, level, iv, ev, nature);
  }
  function spDef(base, level, iv = 0, ev = 0, nature = 1) {
    return statValue(base, level, iv, ev, nature);
  }

  // ---- damage model (mainline A/D ratio, split into cast + impact halves) ----
  // Single survivor-feel scalar (locked). STAB = same-type attack bonus. PROP_DEF is the
  // neutral denominator for things without a Def stat: destructible props AND status-cat
  // damaging moves (toxic/spikes/etc. have no phys/spec class, so they do not swing on an
  // enemy's Def/SpD split). See DECISIONS.md / docs/specs/moves/balance.md.
  const DMG_SCALAR = 1.0; // re-centered 2026-10-17 for canonical move power (median fork dmg 14 -> canon 60); tune by feel
  const STAB = 1.5;
  const PROP_DEF = 50;

  // Attacker half, computed at cast. `power` is the move's tuned base dmg (m.dmg).
  // atkBase/spaBase = attacker real base Atk/SpA (stats[1]/stats[3]). extraMul folds in the
  // upgrade/buff layer that used to live in pl.atk (atkMul * atk buffs). A status-cat move
  // uses Atk as its attacker stat (arbitrary but stable; its denominator is neutral anyway).
  // prof: the attacker copy's IVs, EVs and nature (profile()); none is neutral. A status-cat move takes none, like the stat cards.
  function attackFactor(atkBase, spaBase, level, move, extraMul = 1, prof = null) {
    const cat = moveCat(move),
      p = cat === 'status' || !prof ? NEUTRAL_PROFILE : prof;
    const aStat =
      cat === 'special'
        ? spAtk(raisedBase(spaBase, p, 3), level, p.iv[3], p.ev[3], p.nat[3])
        : attack(raisedBase(atkBase, p, 1), level, p.iv[1], p.ev[1], p.nat[1]);
    return ((((2 * level) / 5 + 2) * (move.dmg || 0) * aStat) / 50) * extraMul;
  }

  // Defender half, computed at impact against a specific enemy's real base Def/SpD
  // (stats[2]/stats[4]). Returns damage INCLUDING STAB and the scalar but BEFORE type/crit
  // (those stay at the call site). A status-cat move divides by the neutral PROP_DEF and
  // never gets STAB. The +2 is mainline: after the division, before the multipliers.
  function applyDamage(factor, defBase, spdBase, move, level, stab, defMul = 1, scale = DMG_SCALAR) {
    // defMul: the defender's Def / SpD STAGE multiplier (G.Stages.mul), applied to the final stat. A status-cat move ignores it.
    const cat = moveCat(move);
    const dStat =
      cat === 'status'
        ? PROP_DEF
        : cat === 'special'
          ? spDef(spdBase, level) * defMul
          : defense(defBase, level) * defMul;
    // stab: true or false (sheet.js and older callers), or the multiplier the attacker sends with its hit (slice 4a; 1 is none)
    const stabMul = cat === 'status' ? 1 : stab === true ? STAB : stab > 0 ? stab : 1;
    // Slice 7b-2b: the legacy per-cast norm factor is gone (COMBAT-RULES "Damage"); every hit is a full mainline event.
    return (factor / Math.max(1, dStat) + 2) * stabMul * scale; // scale: DMG_SCALAR on every target but the human (slice 4 H2)
  }

  // Prop damage: same attacker factor, neutral denominator, no STAB (props are typeless).
  function applyDamageProp(factor) {
    return (factor / PROP_DEF + 2) * DMG_SCALAR;
  }

  // Held-item damage multiplier, applied at the hit site on top of the type/crit multipliers.
  // Pure function of the holder's item fields + the move's type + the already-computed type
  // effectiveness (k / tk). Keeps the per-item damage layer in ONE place so the two hit sites
  // (combat.js hit() and the projectile resolve) cannot drift and new items slot in here.
  //   expertBelt  +20% when the hit is super effective (typeMult > 1)
  //   typeBoost   +20% when the move's type matches the held type-damage item
  function itemDmgMul(pl, moveType, typeMult) {
    let m = 1;
    if (pl.expertBelt && typeMult > 1) m *= 1.2;
    if (pl.typeBoost && pl.typeBoost === moveType) m *= 1.2;
    return m;
  }

  // Held-item multiplier for one damage category, part of the attacker factor (Player.moveFactor). Status-category moves get neither,
  // like the Attack and Sp. Atk stages. Choice Band and Muscle Band set physMul, Choice Specs and Wise Glasses specMul.
  function itemCatMul(pl, cat) {
    return cat === 'special' ? pl.specMul || 1 : cat === 'status' ? 1 : pl.physMul || 1;
  }

  // ---- enemy -> player damage (sub-slice C), mirror of the player A/D ratio ----
  // Enemy "Power" is a flat placeholder for now (no per-enemy move yet). TEMPORARY:
  // swap to canonical move power when enemies draw real moves (see DECISIONS). Gentle
  // opening (~6% of L1 HP), natural ramp; late threat comes from density, not per-hit %.
  const ENEMY_DMG_SCALAR = 0.5;
  const ENEMY_POWER = 27; // slice 4b (S1, Jess 2026-11-06): 40 -> 27 with wild STAB on, so a wild hit lands about where it did

  // Enemy attack category from the higher offensive stat: SpA > Atk => 'special'.
  function enemyCat(atkBase, spaBase) {
    return spaBase > atkBase ? 'special' : 'physical';
  }

  // Attacker half for an enemy at its level, using its winning offensive stat and the
  // flat placeholder Power. Mirrors attackFactor (no extraMul; enemies have no upgrades).
  // power / cat are optional: a gym leader's authored move passes its catalog Power and its physical/special category.
  function enemyAttackFactor(atkBase, spaBase, level, power = ENEMY_POWER, cat = null) {
    const special = (cat || enemyCat(atkBase, spaBase)) === 'special';
    const aStat = special ? spAtk(spaBase, level) : attack(atkBase, level);
    return (((2 * level) / 5 + 2) * power * aStat) / 50;
  }

  // Defender half at impact: complete the ratio against the PLAYER's real base Def/SpD
  // (stats[2]/stats[4]) matching the attack category. Returns damage BEFORE type/weather/
  // reduction/melee-cushion (those stay in player.hurt). +2 mainline, then the scalar.
  // stab: the attacker's STAB multiplier, after the +2 (slice 4a; 1 is none). scale: the target's damage-taken scale (slice 4 H2).
  function applyPlayerDefense(
    factor,
    playerDefBase,
    playerSpdBase,
    cat,
    playerLevel,
    defMul = 1,
    prof = null,
    stab = 1,
    scale = ENEMY_DMG_SCALAR
  ) {
    // defMul: Iron / Zinc stat cards. Applied to the final stat (not the base) so +5% is not lost to the level-1 floor.
    // prof: the player copy's IVs, EVs, nature and base stat upgrades (profile()); none is neutral.
    const p = prof || NEUTRAL_PROFILE;
    const stat =
      cat === 'special'
        ? spDef(raisedBase(playerSpdBase, p, 4), playerLevel, p.iv[4], p.ev[4], p.nat[4])
        : defense(raisedBase(playerDefBase, p, 2), playerLevel, p.iv[2], p.ev[2], p.nat[2]);
    return (factor / Math.max(1, stat * defMul) + 2) * stab * scale;
  }

  // #50 (LEADER-AI BELIEF): a hit's size as an onlooker sees it, a fraction of the defender's max HP. Species base stats
  // ([hp, atk, def, spa, spd, spe]) and levels only: no IVs, EVs, nature, items or stages, since none of them shows on screen.
  // The leader's Belief reads it for danger and opportunity.
  function visibleHitFrac(atkStats, atkLevel, defStats, defLevel, power, cat, stabMul, typeMult, scale) {
    if (!(power > 0) || !atkStats) return 0;
    const move = { dmg: power, cat };
    const factor = attackFactor(atkStats[1], atkStats[3], atkLevel, move);
    return visibleDefenseFrac(factor, defStats, defLevel, move, stabMul, typeMult, scale);
  }
  // #109: visibleHitFrac's defense half on its own, for an attacker factor already known (a leader sizing its own hit
  // on you from its whole build). `move` is { dmg, cat }; the defender is read as seen: species base stats and level.
  function visibleDefenseFrac(factor, defStats, defLevel, move, stabMul, typeMult, scale) {
    if (!(move.dmg > 0) || !(typeMult > 0) || !defStats) return 0;
    const dmg = applyDamage(factor, defStats[2], defStats[4], move, defLevel, stabMul, 1, scale) * typeMult;
    return dmg / Math.max(1, hpForLevel(defStats[0], defLevel));
  }

  // A move's damage category: 'physical' | 'special' | 'status'. Prefer the move's
  // own cat; a move missing it takes its resolved def's category (slice 7a), else physical.
  function moveCat(m) {
    if (m && m.cat) return m.cat;
    const d = m && G.MoveDefs && G.MoveDefs[m.id];
    return d ? d.category : 'physical';
  }

  return {
    NEUTRAL_PROFILE,
    profile,
    raisedBase,
    HP_SCALAR,
    SPEED_MEDIAN,
    BASE_PX,
    MOVE_K,
    MOVE_MAX,
    MOVE_MIN,
    DODGE_RATE_MAX,
    DODGE_RATE_MIN,
    statValue,
    hpForLevel,
    moveTransfer,
    speedToPx,
    dodgeRechargeRate,
    levelForTime,
    XP_BOOST_END,
    XP_SCALAR,
    xpToNext,
    xpYield,
    attack,
    defense,
    spAtk,
    spDef,
    moveCat,
    DMG_SCALAR,
    STAB,
    PROP_DEF,
    attackFactor,
    applyDamage,
    applyDamageProp,
    itemDmgMul,
    itemCatMul,
    ENEMY_DMG_SCALAR,
    ENEMY_POWER,
    enemyCat,
    enemyAttackFactor,
    applyPlayerDefense,
    visibleHitFrac,
    visibleDefenseFrac,
  };
})();
