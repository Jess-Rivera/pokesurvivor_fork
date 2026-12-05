/* ============ hud-kit-chips.js: the HUD kit's status and effect chip reads (G.HudKitChips) ============
 * Part of the HUD kit (js/ui/hud-kit.js has the overview). Panels and screens take these from G.HudOverlay.kit. Split
 * out of js/ui/hud-overlay.js on 2026-11-14 (structural review F1). Since #218 every HUD chip is the UI library's
 * chip.status (G.Lib.Chip StatusChip, 40 x 17): this file reads what a Pokemon has into chip data ({ key, label, fill,
 * shade, text, timer }) in the Unified colours from the tokens (decisions 2026-11-18-155-status-chip-colours and
 * 2026-11-19-155-chips-one-capsule-status-1px-type-two-scales), and the screens draw it.
 */
G.HudKitChips = (() => {
  const coreKit = G.HudKit,
    chips = G.Lib && G.Lib.Chip; // the chip a read is drawn with, and its width for the timer's steps
  if (!coreKit.ready || !chips || !chips.ready) return { ready: false };
  const { typeColours } = coreKit;
  const TIMER_STEPS = chips.STATUS_CHIP.width; // a timer moves in whole pixels of chip.status (1 px per art pixel)
  const stepped = (fraction) => Math.round(Math.max(0, Math.min(1, fraction)) * TIMER_STEPS) / TIMER_STEPS;
  const tone = (token) => ({ fill: G.Tokens.color(token + '.fill'), shade: G.Tokens.color(token + '.shade') });
  /** A hollow minor chip: a grey.ink body inside a rim of the colour, the text in the colour. */
  const hollow = (label, colour) => ({ label, fill: G.Tokens.color('color.grey.ink'), shade: colour, text: colour });
  const minor = (key) => G.Tokens.color('color.statusMinor.' + key);

  // ---------- status chips (HUD-STYLE "Status chips"): the majors solid, the minors hollow (#78) ----------
  const CHIP_STYLES = {
    sleep: { label: 'SLP', ...tone('color.statusSleep') },
    poison: { label: 'PSN', ...tone('color.statusPoison') },
    toxic: { label: 'PSN', ...tone('color.statusToxic') },
    burn: { label: 'BRN', ...tone('color.statusBurn') },
    freeze: { label: 'FRZ', ...tone('color.statusFreeze') },
    paralysis: { label: 'PAR', ...tone('color.statusParalysis') },
    // minors: the character panel only
    confusion: { ...hollow('CNF', minor('confusion')), minor: true },
    daze: { ...hollow('DZE', minor('daze')), minor: true },
    drowsy: { ...hollow('DRW', minor('drowsy')), minor: true },
    trap: { ...hollow('TRP', minor('trap')), minor: true },
  };
  /** Does this status get a chip? Minor ones only where the caller shows them (the character panel). */
  const hasChip = (statusKey, includeMinors = false) =>
    !!CHIP_STYLES[statusKey] && (includeMinors || !CHIP_STYLES[statusKey].minor);

  /**
   * Reads one Pokemon's chips each frame. Each reader remembers the time each status started with (the highest seen since
   * it appeared), so the timer bar runs from full to empty. read(entity) returns { chips, key }; key changes only when
   * what the chips show changes (timers rounded to the bar's 35 art pixels).
   */
  function createChipReader(includeMinors = false) {
    const statusPeak = {};
    return function read(entity) {
      // G.Status.list puts the major first and the minors after it, so majors sit at the left
      const list = G.Status.list(entity).filter((status) => hasChip(status.k, includeMinors));
      for (const key in statusPeak) if (!list.some((status) => status.k === key)) delete statusPeak[key];
      const chips = list.map((status) => {
        if (status.t != null) statusPeak[status.k] = Math.max(statusPeak[status.k] || 0, status.t);
        const style = CHIP_STYLES[status.k];
        const timer =
          status.t != null && statusPeak[status.k] > 0
            ? Math.max(0, Math.min(1, status.t / statusPeak[status.k]))
            : null;
        return {
          key: status.k,
          label: style.label,
          fill: style.fill,
          shade: style.shade,
          text: style.text || null,
          timer: timer == null ? null : stepped(timer),
        };
      });
      return { chips, key: chips.map((chip) => chip.key + ':' + chip.timer).join('|') };
    };
  }

  // ---------- effect chips (#76, HUD-STYLE "Effect chips: good and bad bands"): statuses and stat drops in the bad ----------
  // band, stat raises, the team's timed effects and the altar power in the good band. All solid; tags are 3 letters.
  // Stat chips: the canon stat ramps' Base and Dark (the tokens' color.stat), the colours of the #78 stat effects.
  const statTone = (stat) => ({
    fill: G.Tokens.color('color.stat.' + stat + '.base'),
    shade: G.Tokens.color('color.stat.' + stat + '.dark'),
  });
  const STAT_CHIP_STYLES = {
    atk: { label: 'ATK', ...statTone('attack') },
    def: { label: 'DEF', ...statTone('defense') },
    spa: { label: 'SPA', ...statTone('specialAttack') },
    spd: { label: 'SPD', ...statTone('specialDefense') },
    spe: { label: 'SPE', ...statTone('speed') },
  };
  /** A bright colour's shade at about 55% of it (HUD-STYLE "Ramps for new colours"): the altar power's chip. */
  function rampedShade(brightHex) {
    const value = parseInt(brightHex.slice(1), 16);
    const channel = (shift) =>
      Math.round(((value >> shift) & 255) * 0.55)
        .toString(16)
        .padStart(2, '0');
    return '#' + channel(16) + channel(8) + channel(0);
  }
  const rampedStyle = (label, fill) => ({ label, fill, shade: rampedShade(fill) });
  // The team store's timed keys that are not stat stages, in the good band's order (the berries by their names)
  const TEAM_EFFECT_STYLES = {
    regen: { label: 'REG', ...tone('color.effect.regen') },
    pct_def: { ...STAT_CHIP_STYLES.def, label: 'KEE' },
    pct_spd: { ...STAT_CHIP_STYLES.spd, label: 'MAR' },
    crit: { label: 'LAN', ...tone('color.effect.crit') },
    drop: { label: 'PIN', ...tone('color.effect.drop') },
  };
  const ALTAR_POWER_TAGS = { dmg: 'FRY', spd: 'THN', mag: 'MAG', cd: 'HST' };
  const GUARD_KEY_PREFIX = 'guard_';
  let guardTagOfType = null; // type -> its guard berry's tag, built from G.Grounds.GUARD on first use
  function guardTag(type) {
    if (!guardTagOfType) {
      guardTagOfType = {};
      for (const berry in G.Grounds.GUARD) guardTagOfType[G.Grounds.GUARD[berry]] = berry.slice(0, 3).toUpperCase();
    }
    return guardTagOfType[type] || type.slice(0, 3).toUpperCase();
  }
  const EFFECT_BAND_CAPACITY = 12; // two lines of 6; past it the last slot reads "+N"
  const OVERFLOW_STYLE = { fill: G.Tokens.color('color.grey.slate'), shade: G.Tokens.color('color.grey.panel') };

  /** A band of chips that fits its 12 slots: when more are live, the last slot counts the ones left out. */
  function fitBand(chips) {
    if (chips.length <= EFFECT_BAND_CAPACITY) return chips;
    const shown = chips.slice(0, EFFECT_BAND_CAPACITY - 1);
    const hiddenCount = chips.length - shown.length;
    shown.push({ key: 'overflow', label: '+' + hiddenCount, ...OVERFLOW_STYLE, text: null, timer: null });
    return shown;
  }

  /**
   * Reads the active Pokemon's effect chips each frame: read(entity) returns { bad, good, key }. bad holds the status
   * chips (majors, then minors) and then the stats below 0; good holds the stats above 0, REG, the berries (Kee, Maranga,
   * Lansat, Pinap, then each type guard in the order picked up) and the altar power. A stat's chip is its net stage (own
   * plus team); its timer is the longest time left among the changes pushing it that way. Timers run against the most
   * time seen since the chip appeared, as the status chips do.
   */
  function createEffectChipReader() {
    const readStatusChips = createChipReader(true);
    const timePeak = {};
    return function read(entity) {
      const seenKeys = new Set();
      const timerFraction = (key, timeLeft) => {
        seenKeys.add(key);
        if (!(timeLeft > 0)) return null;
        timePeak[key] = Math.max(timePeak[key] || 0, timeLeft);
        return stepped(timeLeft / timePeak[key]);
      };
      const bad = readStatusChips(entity).chips.slice(),
        good = [],
        teamStore = entity.stgTeam;
      for (const stat of G.Stages.STATS) {
        const stage = G.Stages.stage(entity, stat);
        if (!stage) continue;
        const direction = Math.sign(stage);
        let timeLeft = G.Stages.remaining(entity, stat, direction);
        const teamTimer = direction > 0 && teamStore ? G.Stages.teamTimer(teamStore, stat) : null;
        if (teamTimer) timeLeft = Math.max(timeLeft, teamTimer.t);
        const key = 'stat_' + stat + (direction > 0 ? '_up' : '_down');
        (direction > 0 ? good : bad).push({
          key,
          ...STAT_CHIP_STYLES[stat],
          text: null,
          timer: timerFraction(key, timeLeft),
        });
      }
      if (teamStore) {
        for (const effectKey in TEAM_EFFECT_STYLES) {
          if (!G.Stages.teamLive(teamStore, effectKey)) continue;
          const teamTimer = G.Stages.teamTimer(teamStore, effectKey);
          good.push({
            key: effectKey,
            ...TEAM_EFFECT_STYLES[effectKey],
            text: null,
            timer: timerFraction(effectKey, teamTimer && teamTimer.t),
          });
        }
        for (const storeKey of G.Stages.teamKeys(teamStore)) {
          if (!storeKey.startsWith(GUARD_KEY_PREFIX) || !G.Stages.teamLive(teamStore, storeKey)) continue;
          const type = storeKey.slice(GUARD_KEY_PREFIX.length),
            colours = typeColours(type),
            teamTimer = G.Stages.teamTimer(teamStore, storeKey);
          good.push({
            key: storeKey,
            label: guardTag(type),
            fill: colours.base,
            shade: colours.dark,
            text: null,
            timer: timerFraction(storeKey, teamTimer && teamTimer.t),
          });
        }
      }
      const power = entity.power;
      if (power && power.def) {
        const key = 'altar_' + power.def.id;
        seenKeys.add(key);
        good.push({
          key,
          ...rampedStyle(ALTAR_POWER_TAGS[power.def.id] || power.def.id.slice(0, 3).toUpperCase(), power.def.color),
          text: null,
          timer: power.dur > 0 ? stepped(power.t / power.dur) : null,
        });
      }
      for (const key in timePeak) if (!seenKeys.has(key)) delete timePeak[key];
      const badBand = fitBand(bad),
        goodBand = fitBand(good);
      const keyOf = (band) => band.map((chip) => chip.key + ':' + chip.label + ':' + chip.timer).join('|');
      return { bad: badBand, good: goodBand, key: keyOf(badBand) + '#' + keyOf(goodBand) };
    };
  }

  return {
    ready: true,
    hasChip,
    createChipReader,
    createEffectChipReader,
  };
})();
