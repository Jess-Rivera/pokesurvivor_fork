// tools/smoke-run-trace.js: headless browser check for the run telemetry trace (#124, #166; js/core/debug-run-trace.js)
// and the dashboard built from it (tools/telemetry-dashboard.js). A check, not a harness: tools/check.js only
// syntax-checks it, since it needs a browser. Playwright is NOT a repo dependency (PLAYWRIGHT_DIR, as in
// tools/smoke-gym.js). Usage from the repo root:  node tools/smoke-run-trace.js
// Runs dev.html over file:// (how Jess plays). #166 end-goal test (issue body): with ?dev, run 1 forces every event kind
// (an evolution-ready flag, a faint with a revive, a level and its cards, coin and item pickups, a held catch, a gym win
// with a swap and a dodge from each side, the candy it pays, a shop pair, visit and buy, a horde, an elite) and quits;
// run 2 loses a gym fight; run 3 ends through the crash path. Every row kind is checked, the PokeCoin parts against the
// paid total, per-move damage plus "other" against the damage record, then the dashboard is built from the three traces.
// #125: the XP boost switch. Without ?dev: nothing subscribes and G.Debug.runTrace refuses.
const fs = require('fs'),
  os = require('os'),
  path = require('path'),
  url = require('url');
const { execFileSync } = require('child_process');
const root = path.resolve(__dirname, '..');
const PW_DIRS = [
  process.env.PLAYWRIGHT_DIR,
  path.join(os.homedir(), 'tools', 'playwright'),
  'C:\\Users\\boric\\tools\\playwright',
]
  .filter(Boolean)
  .map((d) => path.join(d, 'node_modules', 'playwright'));
const PW = PW_DIRS.find((d) => fs.existsSync(d)) || PW_DIRS[0];
const { chromium } = require(PW);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let fail = 0;
const ok = (c, m) => {
  console.log((c ? 'ok    ' : 'FAIL  ') + m);
  if (!c) fail++;
};
// The crash path logs these on purpose (run 3); they are not failures.
const EXPECTED_ERRORS = /frame failure|smoke crash/;

async function open(browser, query) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errs = [],
    notes = [];
  const FONT = /assets\/fonts\/[^ ]*\.(ttf|otf|woff2?)/i;
  page.on('pageerror', (e) => EXPECTED_ERRORS.test(e.message) || errs.push('pageerror: ' + e.message));
  page.on('requestfailed', (r) => {
    if (r.url().startsWith('file:')) (FONT.test(r.url()) ? notes : errs).push('requestfailed: ' + r.url());
  });
  page.on('console', (m) => {
    if (m.type() !== 'error' || /net::ERR_/.test(m.text()) || EXPECTED_ERRORS.test(m.text())) return;
    (FONT.test(m.text()) ? notes : errs).push('console: ' + m.text().slice(0, 140));
  });
  await page.goto(url.pathToFileURL(path.join(root, 'dev.html')).href + query, { waitUntil: 'load' });
  await page.waitForFunction(() => window.G && G.Game && G.DB && G.Debug, null, { timeout: 30000 });
  await page.evaluate(async () => {
    await G.DB.ready();
    if (!G.DB.save) G.DB.playAsGuest();
    const t = document.getElementById('tap-start');
    if (t && !t.classList.contains('hidden')) t.click(); // headless cannot play sound: pass "press to start" first
    // Mantyke with Remoraid on the team meets its evolution flag on the first frame (a partner route); both need copies
    const s = G.DB.save,
      mantyke = G.DB.obtain(458, false, 'debug', s),
      remoraid = G.DB.obtain(223, false, 'debug', s);
    s.team = [
      { dex: 458, shiny: false, uid: mantyke.uid },
      { dex: 223, shiny: false, uid: remoraid.uid },
      null,
      null,
      null,
      null,
    ];
    s.partner = 458;
    s.partnerShiny = false;
  });
  return { page, errs, notes };
}

/** Starts a run and keeps the field member alive (unless window.__noHeal) and takes any level card on offer. */
async function startRun(page) {
  await page.evaluate(() => G.Game.startRun());
  await page.waitForFunction(() => G.Game.player && G.Game.state === 'playing', null, { timeout: 15000 });
  await page.evaluate(() => {
    clearInterval(window.__keep);
    window.__noHeal = false;
    window.__keep = setInterval(() => {
      const pl = G.Game.player;
      if (pl && !pl.dead && !window.__noHeal) pl.hp = pl.maxHp;
      const cardsOpen = G.UI.isOpen('scr-levelup');
      // one reroll first when the step asks for it (its new hand must be an offer row too)
      if (cardsOpen && window.__rerollOnce) {
        window.__rerollOnce = false;
        document.getElementById('lvl-reroll').click();
        return;
      }
      const card = cardsOpen && document.querySelector('#cards .card');
      if (card) card.click();
    }, 30);
  });
}

const rowsOf = (page) => page.evaluate(() => JSON.parse(JSON.stringify(G.Debug.runTrace.runs.slice(-1)[0].rows)));
const lastRun = (page) =>
  page.evaluate(() => {
    const run = G.Debug.runTrace.runs.slice(-1)[0];
    return JSON.parse(JSON.stringify({ format: 2, startedAt: run.startedAt, over: run.over, rows: run.rows }));
  });
const events = (rows, kind) => rows.filter((row) => row.row === 'event' && row.kind === kind);

/** Enters gym 1 (Brock, a Player-entity leader) with spawns off; resolves once the leader is in the arena. */
async function enterGym(page, loop) {
  await page.evaluate((gymLoop) => {
    G.Spawner.update = () => {}; // test page only: no wild spawns
    G.EnemyMgr.clear();
    G.Gym.debugLoop(gymLoop);
    G.Debug.gym(1);
  }, loop);
  await page.waitForFunction(() => !!G.GymArena.gate, null, { timeout: 15000 });
  await page.evaluate(() => G.GymArena.enterRequest());
  await page.waitForFunction(() => G.GymArena.inArena && G.EnemyMgr.all().some((e) => e.boss && !e.dead), null, {
    timeout: 15000,
  });
}

async function runOne(page) {
  await startRun(page);
  await sleep(1500);
  let rows = await rowsOf(page);
  const start = rows[0];
  ok(start && start.row === 'start' && start.format === 2, 'run 1 opens with a format 2 start row');
  ok(
    start.members.length === 2 && start.members.every((m) => m.dex && m.moves.length && m.upgrades) && !!start.region,
    'the start row lists the team (species, moves, upgrades) and the region'
  );
  ok(events(rows, 'evo:ready').length >= 1, 'Mantyke beside Remoraid meets an evolution flag: an evo:ready row');

  // a member faints (with the field member's heal off), the next one comes in, then the fainted one is revived
  await page.evaluate(() => {
    window.__noHeal = true;
    const f = G.Game.player;
    window.__fainted = f;
    f.invuln = 0;
    f.flyT = 0;
    // the attacker is an elite (its real class getter, no body needed) so the faint row names its class
    const elite = Object.create(G.Elite.prototype, { name: { value: 'Onix' } });
    f.hurt(1e9, null, true, null, G.Log.who(elite, 'contact'));
  });
  await page.waitForFunction(() => G.Game.player && G.Game.player !== window.__fainted, null, { timeout: 5000 });
  await page.evaluate(() => {
    window.__fainted.revive(0.5);
    window.__noHeal = false;
  });

  // a level and its cards: one reroll, then the keep loop takes the first card
  await page.evaluate(() => {
    window.__rerollOnce = true;
    G.Game.grantLevels(1);
  });
  await page.waitForFunction(() => G.Debug.runTrace.runs.slice(-1)[0].rows.some((r) => r.kind === 'card:pick'), null, {
    timeout: 8000,
  });

  // a coin and a run item (one with no group, so a free slot takes it without a screen); a held catch
  await page.evaluate(() => {
    const p = G.Game.player,
      item = Object.values(G.Items.BY).find((def) => def.tier === 'run' && !def.group);
    G.Pickups.drop('coin', p.x, p.y, 5);
    G.Pickups.drop('item', p.x, p.y, item.id);
    G.Catch.hold({ dex: 16, name: 'Pidgey', nature: 1, natureName: 'Hardy' });
    G.Events.debugStart('horde'); // early, while no other event is up
  });
  await sleep(1000);

  // gym 1 at loop 2 (two leader mons, so the leader can swap): a swap and a dodge from each side, then the win
  await enterGym(page, 2);
  await page.evaluate(() => {
    window.__fight = setInterval(() => {
      const pl = G.Game.player,
        boss = G.EnemyMgr.all().find((e) => e.boss && !e.dead);
      if (pl && boss && !pl.dead) {
        pl.x = boss.x + 26;
        pl.y = boss.y;
      }
    }, 20);
    const pass = G.PlayerEntity.SimPass,
      you = G.Game.player,
      leader = G.GymArena.leaderTeam.active;
    pass.startDodge(you, you.acceptDodge(null));
    pass.startDodge(leader, leader.acceptDodge(null));
    G.Game.swap(G.Game.activeIndex === 0 ? 1 : 0); // to the member not on the field
    G.Debug.leaderSwap(2);
  });
  await sleep(1500);
  await page.evaluate(() => {
    window.__low = setInterval(() => {
      const boss = G.EnemyMgr.all().find((e) => e.boss && !e.dead);
      if (boss) boss.hp = 1;
    }, 20);
  });
  await page.waitForFunction(() => G.Gym.badges.length > 0, null, { timeout: 30000 });
  await page.evaluate(() => {
    clearInterval(window.__low);
    clearInterval(window.__fight);
  });
  await page.waitForFunction(() => !G.GymArena.inArena, null, { timeout: 15000 });

  // past 2:00: the first shop pair, the light and heavy rows; a horde and an elite
  await page.evaluate(() => {
    G.Game.debugTime(125);
    G.Debug.elite();
  });
  await page.waitForFunction(() => G.Shops.list.length === 2, null, { timeout: 10000 });
  await sleep(500);

  // walk onto the Move Trainer, then buy one of its moves
  await page.evaluate(() => {
    const door = G.Shops.list.find((s) => s.kind === 'trainer'),
      pl = G.Game.player;
    pl.x = door.x;
    pl.y = door.y - 4;
  });
  await page.waitForFunction(() => G.Game.state === 'choice', null, { timeout: 5000 }).catch(() => {});
  const bought = await page.evaluate(() => {
    G.Silver.set(1e6);
    const shop = { kind: 'trainer', stock: new Map() },
      f = G.Game.player,
      id = G.Shops.offers(shop, f)[0];
    return id ? G.Shops.buy(shop, f, id) : false;
  });
  await page.evaluate(() => {
    G.UI.closeAll && G.UI.closeAll();
    G.Game.quit();
  });
  await sleep(500);

  rows = await rowsOf(page);
  const light = rows.filter((r) => r.row === 'light'),
    heavy = rows.filter((r) => r.row === 'heavy');
  ok(
    light.length >= 12 && light.every((r, i) => r.at === (i + 1) * 10),
    'light rows every 10 s of run clock (' + light.length + ')'
  );
  ok(heavy.length >= 2 && heavy.every((r, i) => r.at === (i + 1) * 60), 'heavy rows every 60 s (' + heavy.length + ')');
  ok(
    light.every((r) => r.members.length === 2 && typeof r.enemies === 'number' && typeof r.coinsPicked === 'number'),
    'light rows carry each member, enemies alive and PokeCoins picked up'
  );
  for (const kind of [
    'member:faint',
    'member:revive',
    'run:level',
    'card:offer',
    'card:pick',
    'pickup',
    'catch',
    'catch:settle',
    'gym:start',
    'candy',
    'team:swap',
    'horde:start',
    'elite:spawn',
    'shop:buy',
  ])
    ok(events(rows, kind).length >= 1, 'an event row: ' + kind);
  const faint = events(rows, 'member:faint')[0];
  ok(
    faint && faint.byName === 'Onix' && faint.byClass === 'elite',
    'the faint row names the attacker and its class (' + JSON.stringify(faint && [faint.byName, faint.byClass]) + ')'
  );
  ok(
    events(rows, 'card:offer').some((r) => r.reroll),
    'a reroll records its new hand as an offer'
  );
  const offered = new Map();
  for (const r of events(rows, 'card:offer'))
    for (const key of r.options) offered.set(key, (offered.get(key) || 0) + 1);
  ok(
    events(rows, 'card:pick').every((r) => (offered.get(r.key) || 0) >= 1),
    'every picked card was in an offer row'
  );
  const offer = events(rows, 'card:offer')[0];
  ok(offer && offer.options.length >= 1, 'the card offer lists its options (' + (offer && offer.options.length) + ')');
  ok(
    events(rows, 'pickup').some((r) => r.pickup === 'item' && r.value) && light.some((r) => r.coinsPicked >= 5),
    'the item pickup is a row; the coin shows in coinsPicked'
  );
  const gym = rows.find((r) => r.row === 'gym');
  ok(gym && gym.result === 'won' && gym.leader === 'Brock', 'a gym row: won against Brock');
  ok(
    gym && gym.swaps.you >= 1 && gym.swaps.leader >= 1 && gym.dodges.you >= 1 && gym.dodges.leader >= 1,
    'the gym row counts a swap and a dodge for each side (' + JSON.stringify(gym && [gym.swaps, gym.dodges]) + ')'
  );
  ok(gym && gym.seconds > 0 && typeof gym.hpTaken === 'number', 'the gym row carries the fight readout');
  ok(rows.some((r) => r.row === 'shops') && rows.some((r) => r.row === 'visit'), 'a shop pair row and a visit row');
  const visit = rows.find((r) => r.row === 'visit');
  ok(bought && visit.bought === 1 && visit.items.length === 1, 'the purchase counts on the visit with its item id');

  const end = rows.find((r) => r.row === 'end'),
    payout = rows.find((r) => r.row === 'payout');
  ok(end && end.reason === 'quit', 'run 1 ends with reason quit');
  ok(payout && rows[rows.length - 1] === payout, 'the payout row closes the run');
  const parts = payout.parts,
    sum = parts.time + parts.kills + parts.bosses + parts.pickups;
  ok(
    Math.round(sum * payout.multiplier) === payout.total,
    'the PokeCoin parts times the multiplier equal the total (' + payout.total + ')'
  );
  ok(payout.catches.lost === 1, 'the held catch is lost on the quit');
  ok(Array.isArray(payout.friendship) && payout.friendship.length === 2, 'friendship and fatigue for both members');
  ok(Object.values(payout.candy).reduce((a, v) => a + v, 0) >= 1, 'the run candy total (the gym win pays one)');

  // per member: per-move damage plus "other" equals the damage record; most of it is named
  const members = end.heavy.members;
  ok(
    members.every((m) => {
      const named = Object.values(m.moves).reduce((a, t) => a + t.damage, 0);
      return Math.abs(named + m.otherDamage - m.damage) < 0.05;
    }),
    'per member, per-move damage plus "other" equals the damage record'
  );
  const named = members.reduce((a, m) => a + Object.values(m.moves).reduce((b, t) => b + t.damage, 0), 0),
    total = members.reduce((a, m) => a + m.damage, 0);
  ok(
    total > 0 && named / total > 0.5,
    'most damage is credited to a move (' + Math.round((100 * named) / total) + '%)'
  );
  ok(
    members.some((m) => Object.values(m.moves).some((t) => t.casts > 0 && t.hits > 0)),
    'casts and hits are counted per move'
  );
  return lastRun(page);
}

async function runTwo(page) {
  await startRun(page);
  await enterGym(page, 1);
  await sleep(500); // the fight readout starts on the arena's first frames
  await page.evaluate(() => {
    clearInterval(window.__keep);
    for (const f of G.Game.roster) {
      f.invuln = 0;
      f.flyT = 0;
      f.hurt(1e9, null, true);
    }
  });
  // a fainted field member is replaced on the next frame: keep knocking out whoever comes in
  await page.evaluate(() => {
    window.__wipe = setInterval(() => {
      const pl = G.Game.player;
      if (pl && !pl.dead) {
        pl.invuln = 0;
        pl.hurt(1e9, null, true);
      }
    }, 30);
  });
  await page.waitForFunction(() => G.Game.state === 'over', null, { timeout: 15000 });
  await page.evaluate(() => clearInterval(window.__wipe));
  const rows = await rowsOf(page),
    gym = rows.find((r) => r.row === 'gym'),
    end = rows.find((r) => r.row === 'end');
  ok(gym && gym.result === 'lost', 'run 2: the lost gym fight has its row (result lost)');
  ok(end && end.reason === 'fall', 'run 2 ends with reason fall');
  return lastRun(page);
}

async function runThree(page) {
  await page.evaluate(() => G.UI.closeAll && G.UI.closeAll());
  await startRun(page);
  await sleep(500);
  await page.evaluate(() => {
    window.__weather = G.Weather.update;
    G.Weather.update = () => {
      throw new Error('smoke crash');
    };
  });
  await page.waitForFunction(() => G.Game.state === 'over', null, { timeout: 20000 });
  await page.evaluate(() => {
    G.Weather.update = window.__weather;
    clearInterval(window.__keep);
  });
  const rows = await rowsOf(page),
    end = rows.find((r) => r.row === 'end');
  ok(end && end.reason === 'crash', 'run 3 ends through the crash path with reason crash');
  return lastRun(page);
}

/** The dashboard built from the three traces: every section has numbers. */
function checkDashboard(traces) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'telemetry-'));
  traces.forEach((trace, i) =>
    fs.writeFileSync(path.join(dir, 'run-trace-smoke-' + i + '.json'), JSON.stringify(trace))
  );
  execFileSync(process.execPath, [path.join(root, 'tools', 'telemetry-dashboard.js'), dir], { stdio: 'pipe' });
  const html = fs.readFileSync(path.join(dir, 'dashboard.html'), 'utf8'),
    match = html.match(/<script id="summary" type="application\/json">([\s\S]*?)<\/script>/),
    summary = match ? JSON.parse(match[1]) : null;
  ok(!!summary && summary.runs === 3, 'the dashboard reads the three traces');
  ok(summary && summary.coins.length === 3 && summary.coins.every((r) => r.total >= 0), '1 PokeCoins: one row per run');
  ok(summary && summary.shopPairs.length >= 1 && summary.shopPairs[0].arrival > 0, '2 Shop pairs: arrival and Silver');
  ok(summary && summary.moves.length >= 1 && summary.moves[0].damage > 0, '3 Moves: damage by move');
  ok(
    summary && summary.ends.map((r) => r.reason).join() === 'quit,fall,crash',
    '4 Run ends: quit, fall, crash (' + (summary && summary.ends.map((r) => r.reason).join()) + ')'
  );
  ok(summary && summary.cards.length >= 1 && summary.cards[0].offered >= 1, '5 Upgrades: offers and picks');
  fs.rmSync(dir, { recursive: true, force: true });
}

async function main() {
  const browser = await chromium.launch();

  // ---- with ?dev: three runs, every event ----
  const dev = await open(browser, '?dev');
  let page = dev.page;
  const traces = [await runOne(page), await runTwo(page), await runThree(page)];
  checkDashboard(traces);

  // ---- #125: the XP boost switch ----
  ok(
    (await page.evaluate(() => G.Spawner.xpBoostEnabled || G.Debug.xpBoost())) === false,
    'the XP boost is off by default'
  );
  ok(traces[0].rows[0].xpBoost === false, 'the start row records the XP boost as off by default');
  ok((await page.evaluate(() => G.Debug.xpBoost(true))) === true, 'G.Debug.xpBoost(true) turns it on');
  await page.evaluate(() => G.UI.closeAll && G.UI.closeAll());
  await startRun(page);
  await sleep(500);
  const on = await page.evaluate(() => ({
    mul: G.Spawner.xpBoost(),
    t: G.Game.st.time,
    start: G.Debug.runTrace().rows[0],
    banner: G.Spawner.banner ? JSON.stringify(G.Spawner.banner()) || '' : '',
  }));
  ok(
    on.t < 180 && on.mul === 2,
    'switched on: a kill before 3:00 gets x2 (x' + on.mul + ' at ' + on.t.toFixed(1) + ' s)'
  );
  ok(on.start.xpBoost === true, 'the next run is traced with the boost on');
  ok(/XP boost/.test(on.banner), 'the "XP boost" banner shows when it is on');
  ok(
    (await page.evaluate(() => G.Debug.xpBoost(false) === false && G.Spawner.xpBoost())) === 1,
    'switched back off: no boost before 3:00 again'
  );
  await page.evaluate(() => {
    G.UI.closeAll && G.UI.closeAll();
    G.Game.quit();
    clearInterval(window.__keep);
  });

  // ---- without ?dev: nothing subscribes ----
  const plain = await open(browser, '');
  page = plain.page;
  await startRun(page);
  await sleep(1000);
  ok((await page.evaluate(() => G.Debug.runTrace())) === false, 'no ?dev: runTrace refuses');
  ok((await page.evaluate(() => G.Debug.runTrace.runs.length)) === 0, 'no ?dev: nothing is traced while a run plays');
  ok(
    (await page.evaluate(() => G.Debug.xpBoost(true) === false && !G.Spawner.xpBoostEnabled)) === true,
    'no ?dev: xpBoost refuses and the boost stays off'
  );
  await page.evaluate(() => clearInterval(window.__keep));

  const errs = dev.errs.concat(plain.errs),
    notes = dev.notes.length + plain.notes.length;
  ok(errs.length === 0, 'no page or console errors' + (errs.length ? ': ' + errs.slice(0, 5).join(' | ') : ''));
  if (notes) console.log('note  known file:// font noise (not a failure): ' + notes + ' line(s)');
  await browser.close();
  console.log(fail ? 'smoke-run-trace: ' + fail + ' FAILED' : 'smoke-run-trace: all passed');
  process.exit(fail ? 1 : 0);
}
main().catch((e) => {
  console.error(e);
  process.exit(1);
});
