/* ============ evo-flags.js, in-run evolution flags (G.EvoFlags; #139 8c part 4) ============
 * Some evolutions need something to happen in a run: a move in the copy's run moveset, a teammate, or a feat. The
 * generated table names it as a route's `needs` (tools/evolutions_data.js); this module watches a run for it and, at
 * the run end, saves each met flag on its copy as the species it unlocks (G.Copies `z`, kept for life). G.Evolution
 * reads the flags and names a missing one with needText.
 * Rules: the slice opening's R2 (a move held at any moment), R3 (both on the team at any moment; the bench counts,
 * decision 2026-11-30-139-8c-part-4-rulings), decision 2026-11-29-139-8c-feat-lines (the feats). A quit keeps the
 * run's flags, as friendship does. Plan: docs/AI Outputs/Issue-139/139 - 8c Build Plan Part 4.md.
 * Pure: game.js hands each frame in as plain data (the step's `frame`); nothing here reads the run or the UI.
 */
G.EvoFlags = (() => {
  const TUNE = Object.freeze({
    movingSeconds: 180, // Pawmot: 3 minutes moving on the field in one run (TUNE, decision feat-lines)
    runLevel: 25, // Maushold: on the team when the run level reaches 25
  });

  const titled = (id) => id.replace(/(^|-)(\w)/g, (match, dash, letter) => (dash ? ' ' : '') + letter.toUpperCase());
  const article = (name) => (/^[AEIOU]/i.test(name) ? 'an ' : 'a ') + name;
  const speciesName = (dex) => (G.DEX_BY && G.DEX_BY[dex] ? G.DEX_BY[dex].name : '#' + dex);
  const typesOf = (dex) => (G.DEX_BY && G.DEX_BY[dex] && G.DEX_BY[dex].types) || [];

  // The greyed Evolve tooltip's line for each feat (approved by Jess 2026-11-30).
  const FEAT_TEXT = Object.freeze({
    rain: 'Needs to be on the field in the rain during a run',
    moving: 'Needs 3 minutes of moving on the field in one run',
    runLevel: 'Needs to be on the team when the run reaches level ' + TUNE.runLevel,
    swapBack: 'Needs to be swapped out and back in during a run',
  });

  /** The greyed Evolve tooltip's line for a route's `needs`. */
  function needText(needs) {
    if (needs.move) return 'Needs ' + titled(needs.move) + ' in its moveset during a run';
    if (needs.moveType) return 'Needs ' + article(titled(needs.moveType)) + '-type move in its moveset during a run';
    if (needs.partner) return 'Needs ' + article(speciesName(needs.partner)) + ' on the team during a run';
    if (needs.partnerType) return 'Needs ' + article(titled(needs.partnerType)) + '-type teammate during a run';
    return FEAT_TEXT[needs.feat];
  }

  /** A new run's tracker: per copy, the flags met (species ids) and the feat clocks. */
  const create = () => ({ met: new Map(), moving: new Map(), wasOn: new Map(), leftField: new Set() });

  /** Whether `member` meets `needs` in this frame. `frame.members` is the whole team, bench included. */
  function meets(tracker, needs, member, frame) {
    const teammates = frame.members.filter((other) => other !== member);
    if (needs.move) return member.moves.some((move) => move.id === needs.move);
    if (needs.moveType) return member.moves.some((move) => move.type === needs.moveType);
    if (needs.partner) return teammates.some((other) => other.dex === needs.partner);
    if (needs.partnerType) return teammates.some((other) => typesOf(other.dex).includes(needs.partnerType));
    if (needs.feat === 'rain') return member.onField && frame.raining;
    if (needs.feat === 'moving') return (tracker.moving.get(member.uid) || 0) >= TUNE.movingSeconds;
    if (needs.feat === 'runLevel') return frame.runLevel >= TUNE.runLevel;
    if (needs.feat === 'swapBack') return member.onField && tracker.leftField.has(member.uid);
    return false;
  }

  /** The feat clocks for one member: moving seconds on the field, and leaving the field after being on it. */
  function tickFeats(tracker, member, dt) {
    if (member.onField && member.walking) tracker.moving.set(member.uid, (tracker.moving.get(member.uid) || 0) + dt);
    if (tracker.wasOn.get(member.uid) && !member.onField) tracker.leftField.add(member.uid);
    tracker.wasOn.set(member.uid, member.onField);
  }

  /**
   * One frame of the run: notes every flag a team member meets now.
   * @param frame { raining, runLevel, members: [{ uid, dex, moves: [{ id, type }], onField, walking }] }
   */
  function step(tracker, frame, dt) {
    for (const member of frame.members) {
      if (!member.uid) continue;
      tickFeats(tracker, member, dt);
      for (const route of (G.EvolutionData && G.EvolutionData.FROM[member.dex]) || []) {
        if (!route.needs || !meets(tracker, route.needs, member, frame)) continue;
        if (!tracker.met.has(member.uid)) tracker.met.set(member.uid, new Set());
        tracker.met.get(member.uid).add(route.to);
      }
    }
  }

  /** The run end (every end, a quit too): writes each met flag to its copy. The caller commits the save. */
  function settle(save, tracker) {
    for (const [uid, species] of tracker.met) for (const dex of species) G.Copies.addEvoFlag(save, uid, dex);
  }

  return { TUNE, needText, create, step, settle };
})();
