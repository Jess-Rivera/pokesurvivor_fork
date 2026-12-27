/* ============ friendship.js, friendship and fatigue at the end of a run (G.Friendship; #139 8c) ============
 * Rules: decision 2026-11-29-139-8c-friendship-fatigue-model (canonical: spec section 6,
 * docs/issue-files/issue-128/acquisition-v2-spec.txt). Plan: docs/issue-files/issue-139/139-8c-build-plan-part-1.md.
 * Tuning: docs/specs/progression/balance.md "Friendship and fatigue" (TUNE; the model's charts come from
 * tools/friendship-sim.js).
 *
 * Once per run end (a fall, a win or a quit; game.js endRun, solo runs only):
 *   each team copy   friendship + round(gain - loss), clamped 0 to 255, read against its run-start fatigue;
 *                    then fatigue + 0.4% a field minute + 0.2% a bench minute (none while fainted), up to 100%
 *   every other copy fatigue - 0.4% a minute of the run it sat out, down to 0
 * Gain = 0.75 x (field minutes + 0.5 x bench minutes) x the gain multiplier; loss = (0.375 x fainted minutes + 10 a
 * faint) x the loss multiplier. Bench minutes are the run's minutes left after field and fainted time.
 * The G.Copies setters own rounding and clamping (friendship whole, 0 to 255; fatigue 0 to 100%), so the sums
 * here are raw.
 * Nothing changes fatigue during a run (fatigue items are used outside runs), so the fatigue saved on the copy when
 * settleRun starts is its run-start fatigue. Pure: everything comes in as arguments; the save is written through
 * G.Copies and the caller commits it.
 */
G.Friendship = (() => {
  const TUNE = Object.freeze({
    gainPerFieldMinute: 0.75, // 120 field minutes for the common 90 points
    benchShare: 0.5, // a bench minute counts half a field minute (gain and fatigue)
    lossPerFaintedMinute: 0.375,
    lossPerFaint: 10,
    gainCut: 0.5, // below exhaustedFrom, gains x (1 - gainCut x fatigue)
    exhaustedFrom: 0.8, // from here the exhausted line replaces the cut
    exhaustedAtStart: 0.5, // gains x 0.5 at 80% fatigue ...
    exhaustedAtFull: 0.1, // ... down to x 0.1 at 100%
    lossBoost: 0.5, // losses x (1 + lossBoost x fatigue)
    fatiguePerFieldMinute: 0.004,
    recoveryPerMinute: 0.004, // a copy that sits the run out
  });
  const SECONDS_PER_MINUTE = 60;

  /** Gains are multiplied by this at run-start fatigue `fatigue` (0 to 1). */
  function gainMultiplier(fatigue) {
    if (fatigue < TUNE.exhaustedFrom) return 1 - TUNE.gainCut * fatigue;
    const intoExhausted = (fatigue - TUNE.exhaustedFrom) / (1 - TUNE.exhaustedFrom);
    return TUNE.exhaustedAtStart - (TUNE.exhaustedAtStart - TUNE.exhaustedAtFull) * intoExhausted;
  }

  /** Losses are multiplied by this at run-start fatigue `fatigue` (0 to 1). */
  const lossMultiplier = (fatigue) => 1 + TUNE.lossBoost * fatigue;

  /** One copy's friendship after a run, before rounding and clamping: minutes { field, bench, fainted } and its faints,
   *  at run-start fatigue. */
  function friendshipAfter(friendship, fatigue, minutes, faints) {
    const gain = TUNE.gainPerFieldMinute * (minutes.field + TUNE.benchShare * minutes.bench) * gainMultiplier(fatigue);
    const loss = (TUNE.lossPerFaintedMinute * minutes.fainted + TUNE.lossPerFaint * faints) * lossMultiplier(fatigue);
    return friendship + gain - loss;
  }

  /** One team copy's fatigue after a run, before the 100% cap; fainted time builds none. */
  function fatigueAfter(fatigue, minutes) {
    const built = TUNE.fatiguePerFieldMinute * (minutes.field + TUNE.benchShare * minutes.bench);
    return fatigue + built;
  }

  /** A team entry's seconds as minutes; bench is what is left of the run, never below 0 (the field and down records
   *  can overlap by a second at a swap). */
  function minutesOf(runSeconds, member) {
    const field = Math.max(0, +member.fieldSeconds || 0),
      fainted = Math.max(0, +member.faintedSeconds || 0),
      bench = Math.max(0, runSeconds - field - fainted);
    return {
      field: field / SECONDS_PER_MINUTE,
      bench: bench / SECONDS_PER_MINUTE,
      fainted: fainted / SECONDS_PER_MINUTE,
    };
  }

  /** Copies that sat the run out recover: every owned copy not in `teamUids`. */
  function recover(save, teamUids, runMinutes) {
    const drop = TUNE.recoveryPerMinute * runMinutes;
    for (const copy of G.Copies.all(save))
      if (copy.fatigue > 0 && !teamUids.has(copy.pokemonUUID))
        G.Copies.setFatigue(save, copy.pokemonUUID, copy.fatigue - drop);
  }

  /**
   * The run end's friendship and fatigue change, written to the save (the caller commits).
   * @param run { runSeconds, team: [{ uid, fieldSeconds, faintedSeconds, faints }] } one entry per team copy
   * @returns [{ uid, friendshipBefore, friendshipAfter, fatigueBefore, fatigueAfter }], one per team copy found
   */
  function settleRun(save, run) {
    const runSeconds = Math.max(0, +run.runSeconds || 0),
      changes = [];
    for (const member of run.team || []) {
      const copy = G.Copies.get(save, member.uid);
      if (!copy) continue;
      const minutes = minutesOf(runSeconds, member);
      const friendship = friendshipAfter(copy.friendship, copy.fatigue, minutes, Math.max(0, +member.faints || 0));
      changes.push({
        uid: member.uid,
        friendshipBefore: copy.friendship,
        friendshipAfter: G.Copies.setFriendship(save, member.uid, friendship),
        fatigueBefore: copy.fatigue,
        fatigueAfter: G.Copies.setFatigue(save, member.uid, fatigueAfter(copy.fatigue, minutes)),
      });
    }
    recover(save, new Set((run.team || []).map((member) => member.uid)), runSeconds / SECONDS_PER_MINUTE);
    return changes;
  }

  /** Whether a read copy (G.Copies.get) is exhausted: fatigue at TUNE.exhaustedFrom or more (every portrait's down
   *  arrow, part 3). No copy is not. */
  function copyIsExhausted(copy) {
    return !!copy && copy.fatigue >= TUNE.exhaustedFrom;
  }

  /** Whether copy `uid` is exhausted; a missing copy or no uid is not. */
  const isExhausted = (save, uid) => copyIsExhausted(uid ? G.Copies.get(save, uid) : null);

  return { TUNE, settleRun, isExhausted, copyIsExhausted };
})();
