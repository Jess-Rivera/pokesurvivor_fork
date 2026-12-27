/* ============ progress.js — missions, achievements and account stats ============
 * The game reports what happens with G.Progress.event(type, data):
 *
 *   kill      { types, boss }  (also in the co-op copies)
 *   chest     a locked chest opened
 *   item      { id }        a held item found
 *   runEnd    { time, level, coins, types, group }
 *   missionDone { daily }   (claim sends it)
 *
 * and this updates in the saved game:
 *   stats.bossesTotal · evolutions · missionsDone · groupRuns
 *   itemsFound{id} · evoMoves{id} · ach{id}
 *   (Old saves also hold counters from the boss modes removed by the gyms-only change, 2026-10-31: they stay in
 *   the save, see core/db.js, and are never written or read here.)
 *   missions { day, daily[], rerolled, week, weekly[] }
 *
 * Missions: 3 daily + 2 weekly, drawn with a seed from the date and
 * the account (the same ones come up on any computer). The prize is claimed
 * by hand; the achievements are given on their own when earned.
 */
G.Progress = (() => {
  const TYPES = Object.keys(G.U.TYPE_NAME);
  let achT = 0,
    toastQ = [],
    toastT = 0;

  // ---------------- missions ----------------

  function rng(seedStr) {
    let h = 2166136261;
    for (let i = 0; i < seedStr.length; i++) {
      h ^= seedStr.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return () => {
      h += 0x6d2b79f5;
      let t = h;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function make(def, r) {
    const goal = def.goals[Math.floor(r() * def.goals.length)];
    const param = def.param === 'type' ? TYPES[Math.floor(r() * TYPES.length)] : null;
    return { id: def.id, goal, param, prog: 0, claimed: false, told: false };
  }

  function pickSet(defs, n, r, avoid = []) {
    const pool = defs.filter((d) => !avoid.includes(d.id));
    const out = [];
    while (out.length < n && pool.length) out.push(make(pool.splice(Math.floor(r() * pool.length), 1)[0], r));
    return out;
  }

  // The missions turn over at midnight in Madrid for everyone. Never change the zone or the id text: a save keeps its
  // missions only while the stored ids match, so a change would reset every player's missions.
  const MISSION_TIME_ZONE = 'Europe/Madrid';

  function madridDate(date) {
    const p = {};
    for (const x of new Intl.DateTimeFormat('en-CA', {
      timeZone: MISSION_TIME_ZONE,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(date))
      p[x.type] = x.value;
    return { y: +p.year, m: +p.month, d: +p.day };
  }

  /** ISO week (Monday to Sunday) of a y-m-d date. */
  function isoWeek(y, m, d) {
    const t = new Date(Date.UTC(y, m - 1, d));
    const day = t.getUTCDay() || 7;
    t.setUTCDate(t.getUTCDate() + 4 - day);
    const y0 = new Date(Date.UTC(t.getUTCFullYear(), 0, 1));
    return { year: t.getUTCFullYear(), week: Math.ceil(((t - y0) / 86400000 + 1) / 7) };
  }

  /** The mission day (d) and ISO week (w) a moment falls in, as the ids saves store. */
  function periodIds(date = new Date()) {
    const { y, m, d } = madridDate(date),
      week = isoWeek(y, m, d),
      twoDigits = (number) => String(number).padStart(2, '0');
    return { d: 'd' + y + twoDigits(m) + twoDigits(d), w: 'w' + week.year + '-' + twoDigits(week.week) };
  }

  /** Creates the daily / weekly missions if they have changed. */
  function ensure(s) {
    if (!s) return;
    const ids = periodIds();
    const key = String(s.created || 0);
    s.missions = s.missions || {};
    const M = s.missions;
    if (M.day !== ids.d) {
      M.day = ids.d;
      M.rerolled = false;
      M.daily = pickSet(G.MissionDefs.daily, 3, rng(ids.d + key));
    }
    if (M.week !== ids.w) {
      M.week = ids.w;
      M.weekly = pickSet(G.MissionDefs.weekly, 2, rng(ids.w + key));
    }
    // Saves from before 2026-10-18 can hold missions that no longer exist (evolve, wevolve):
    // drop them and top the list back up so nothing reads a missing definition.
    const known = (m) => !!G.MissionDefs.BY[m.id];
    const topUp = (list, defs, n, seed) => {
      const keep = (list || []).filter(known);
      return keep.length >= n
        ? keep
        : keep.concat(
            pickSet(
              defs,
              n - keep.length,
              rng(seed),
              keep.map((x) => x.id)
            )
          );
    };
    M.daily = topUp(M.daily, G.MissionDefs.daily, 3, ids.d + key + 'x');
    M.weekly = topUp(M.weekly, G.MissionDefs.weekly, 2, ids.w + key + 'x');
  }

  function text(m) {
    return G.MissionDefs.BY[m.id].text(m.goal, m.param);
  }
  function done(m) {
    return m.prog >= m.goal;
  }

  function advance(list, kind, data) {
    for (const mission of list || []) {
      if (mission.claimed || done(mission)) continue;
      const def = G.MissionDefs.BY[mission.id];
      if (!def || def.ev !== kind) continue;
      if (def.match && !def.match(data, mission.param)) continue;
      const value = def.value ? def.value(data) : 1;
      mission.prog = def.mode === 'max' ? Math.max(mission.prog, value) : mission.prog + value;
      if (done(mission) && !mission.told) {
        mission.told = true;
        notify('Mission complete: ' + text(mission), 'Claim your reward in Missions');
      }
    }
  }

  /** Claims the prize of a finished mission. */
  function claim(m, weekly = false) {
    const s = G.DB.save;
    if (!s || m.claimed || !done(m)) return false;
    m.claimed = true;
    grant(G.MissionDefs.BY[m.id].reward);
    s.stats.missionsDone = (s.stats.missionsDone || 0) + 1;
    event('missionDone', { daily: !weekly });
    G.DB.commit(true);
    return true;
  }

  /** Swaps an unfinished daily for another (once a day). */
  function reroll(i) {
    const s = G.DB.save;
    ensure(s);
    const M = s.missions;
    const m = M.daily[i];
    if (!m || M.rerolled || m.claimed) return false;
    const r = rng(M.day + 'cambio' + Date.now());
    const [n] = pickSet(
      G.MissionDefs.daily,
      1,
      r,
      M.daily.map((x) => x.id)
    );
    if (!n) return false;
    M.daily[i] = n;
    M.rerolled = true;
    G.DB.commit();
    return true;
  }

  function grant(r) {
    const s = G.DB.save;
    if (!r) return;
    if (r.coins) s.coins += r.coins;
    if (G.UI && G.UI.refreshCoins && !document.getElementById('topbar').classList.contains('hidden'))
      G.UI.refreshCoins();
  }

  function rewardText(r) {
    const p = [];
    if (r.coins) p.push('<span class="coin"></span> ' + r.coins);
    return p.join(' &nbsp;');
  }

  // ---------------- events ----------------

  function event(kind, d = {}) {
    const s = G.DB.save;
    if (!s) return;
    ensure(s);
    const S = s.stats;
    switch (kind) {
      case 'kill':
        if (d.boss) S.bossesTotal = (S.bossesTotal || 0) + 1;
        break;
      case 'item':
        s.itemsFound = s.itemsFound || {};
        s.itemsFound[d.id] = s.itemsFound[d.id] || Date.now();
        break;
      case 'runEnd':
        if (d.group) S.groupRuns = (S.groupRuns || 0) + 1;
        break;
    }
    advance(s.missions.daily, kind, d);
    advance(s.missions.weekly, kind, d);
    // The achievements are checked at most once per second (there are hundreds of kills).
    if (kind !== 'kill' || d.boss) checkAch();
    else if (performance.now() - achT > 1000) checkAch();
  }

  /** An enemy has fallen (host, solo or copy on the guest). */
  function kill(e) {
    event('kill', { types: e.types || [], boss: !!(e.boss || e.elite) }); // gym leaders and overworld elites count as bosses
  }

  // ---------------- achievements ----------------

  function checkAch() {
    const s = G.DB.save;
    if (!s) return;
    achT = performance.now();
    s.ach = s.ach || {};
    for (const achievement of G.AchDefs.LIST) {
      if (s.ach[achievement.id]) continue;
      if (achievement.value(s) < achievement.goal) continue;
      s.ach[achievement.id] = Date.now();
      grant(achievement.reward);
      const titleLine = achievement.title ? 'New title: ' + achievement.title : '';
      notify('Achievement: ' + achievement.name + '!', titleLine, achievement);
    }
  }

  /** Titles you have (from the achievements earned). */
  function titles() {
    const s = G.DB.save;
    return G.AchDefs.LIST.filter((a) => a.title && s && s.ach && s.ach[a.id]).map((a) => a.title);
  }

  /** Mission prizes to claim (for the menu notice). */
  function pending() {
    const s = G.DB.save;
    if (!s) return 0;
    ensure(s);
    return [...s.missions.daily, ...s.missions.weekly].filter((m) => done(m) && !m.claimed).length;
  }

  // ---------------- notices ----------------

  function notify(title, sub, ach) {
    toastQ.push({ title, sub, ach });
    if (toastQ.length === 1) showNext();
  }

  function showNext() {
    const n = toastQ[0];
    if (!n) return;
    let el = document.getElementById('ach-pop');
    if (!el) {
      el = document.createElement('div');
      el.id = 'ach-pop';
      el.className = 'box ach-pop';
      document.body.appendChild(el);
    }
    const icon = n.ach ? G.Icons.html('medal' + n.ach.tier, 24) : G.Icons.html('medal2', 24);
    el.innerHTML = `${icon}<div><b>${n.title}</b>${n.sub ? `<small>${n.sub}</small>` : ''}</div>`;
    el.classList.remove('hidden');
    G.Audio.sfx(n.ach ? 'legend' : 'confirm');
    clearTimeout(toastT);
    toastT = setTimeout(() => {
      el.classList.add('hidden');
      toastQ.shift();
      setTimeout(showNext, 250);
    }, 2800);
  }

  return { ensure, periodIds, event, kill, claim, reroll, checkAch, titles, pending, text, done, rewardText, grant };
})();
