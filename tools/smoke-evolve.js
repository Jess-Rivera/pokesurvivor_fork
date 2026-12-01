// Headless smoke for Evolve in the Team menu (#139 8b), the UI half of the end-goal test (the rules half is
// docs/proposals/evolve-harness.js). Written first, before the build: red until the Evolve button exists. Playwright from
// PLAYWRIGHT_DIR (default C:\Users\boric\tools\playwright), as in tools/smoke-team.js. Usage from the repo root:
//   node tools/smoke-evolve.js [folder for screenshots]
// Runs dev.html?dev over file:// (how Jess plays). Expected outcomes are relations from decision
// 2026-11-29-139-8b-evolve-rulings and spec section 6 "THE EVOLVE BUTTON", never values copied from the code.
// Checks:
//   E12 a copy that cannot evolve shows a greyed Evolve; its tooltip names the next species and what is missing
//   E10 the ready mark (an up arrow at the portrait's top right) shows exactly on ready copies; Level Up that makes a
//       copy ready toasts once, a second Level Up does not toast again
//   D4  Evolve asks first and the ask names the items it spends; Cancel changes nothing
//   E11 after Confirm the evolved copy is in the save and the save was committed while the sequence still plays;
//       when the sequence ends the panel shows the new species and the mark is gone
//   D5  with two ready branches Evolve opens a popup with one portrait per ready branch; the one clicked is the species
//   F7  (8c part 2) Bag opens EXP Bag and Items Bag; the Items Bag lists what was bought; a fatigue item dragged on a
//       tired copy cuts its share and spends one, on a rested copy it is refused and kept
//   Q5  (8c part 2) an evolution item dropped on a Pokemon opens its Evolve ask, or is refused naming the item; the item
//       dropped decides between two routes to one species (either Pot)
//   F9  (8c part 3) the 8 hearts are friendship's binary digits and their tooltip the value; the fatigue bar fills to
//       fatigue with the tick at 80% and its tooltip rounds down; the down arrow (.portrait-exhausted) shows on the slot,
//       grid and lifted portraits exactly from 80%; the Bag button reads "Bags"
//   F12, F13 (8c part 4) Tangela's greyed tooltip names Ancient Power; a quit run holding it saves the flag, and back at
//       the menu the toast reads "Tangela is ready to evolve!"
// The DOM it reads (named in the 8b build plan): [data-action="evolve"] in the detail panel, .tm-ready-mark on a slot
// or grid portrait, .evo-sequence while the sequence plays, .evo-branch-popup with [data-branch="<dex>"] portraits.
// Fails on any page error or console error; the known file:// font noise is a note.
const path = require('path'),
  url = require('url'),
  fs = require('fs');
const root = path.resolve(__dirname, '..');
const shotDir = process.argv[2] || null;
const PW_DIRS = [
  process.env.PLAYWRIGHT_DIR,
  path.join(require('os').homedir(), 'tools', 'playwright'),
  'C:\\Users\\boric\\tools\\playwright',
]
  .filter(Boolean)
  .map((d) => path.join(d, 'node_modules', 'playwright'));
const PW = PW_DIRS.find((d) => fs.existsSync(d)) || PW_DIRS[0];
const { chromium } = require(PW);

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const { hoverTooltip, tooltipProblems } = require('./smoke-tooltip-checks');
let fail = 0;
const ok = (c, m) => {
  console.log((c ? 'ok    ' : 'FAIL  ') + m);
  if (!c) fail++;
};
const DEX = {
  bulbasaur: 1,
  ivysaur: 2,
  kadabra: 64,
  alakazam: 65,
  onix: 95,
  steelix: 208,
  applin: 840,
  flapple: 841,
  appletun: 842,
  sinistea: 854,
  polteageist: 855,
};
const SEQUENCE_WAIT_MS = 6000; // longer than any evolve sequence the rulings allow (about 2 to 3 s)

async function main() {
  const browser = await chromium.launch();
  const page = await (await browser.newContext({ viewport: { width: 1920, height: 1080 } })).newPage();
  const errs = [],
    notes = [];
  const FONT = /assets\/fonts\/[^ ]*\.(ttf|otf|woff2?)/i;
  page.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
  page.on('console', (m) => {
    if (m.type() !== 'error' || /net::ERR_/.test(m.text())) return;
    (FONT.test(m.text()) ? notes : errs).push('console: ' + m.text().slice(0, 140));
  });
  await page.goto(url.pathToFileURL(path.join(root, 'dev.html')).href + '?dev', { waitUntil: 'load' });
  await page.waitForFunction(() => window.G && G.MenuTeam && G.DB && G.Candy && G.EvoItems, null, { timeout: 30000 });
  if (!(await page.evaluate(() => !!(G.Evolution && G.Evolution.branches)))) {
    ok(false, 'G.Evolution is loaded (written first: red until 8b is built)');
    await browser.close();
    console.log('smoke-evolve: ' + fail + ' FAIL');
    process.exit(1);
  }
  // A team of Bulbasaur at OOR 15 (one level short), Kadabra (needs a Box Link), Applin (two apples): fresh copies only.
  const uids = await page.evaluate((dex) => {
    return (async () => {
      await G.DB.ready();
      if (!G.DB.save) G.DB.playAsGuest();
      const t = document.getElementById('tap-start');
      if (t && !t.classList.contains('hidden')) t.click();
      const s = G.DB.save;
      const ours = [dex.bulbasaur, dex.kadabra, dex.applin, dex.onix, dex.sinistea];
      s.box = (s.box || []).filter((c) => !ours.includes(c.d));
      const make = (d, level) => {
        const rec = G.Copies.add(s, { dex: d, from: 'debug' });
        const xp = G.Candy.xpForLevel(d, level);
        if (xp) rec.c = xp;
        return G.Copies.longId(rec.u);
      };
      const ids = {
        bulbasaur: make(dex.bulbasaur, 15),
        kadabra: make(dex.kadabra, 30),
        applin: make(dex.applin, 1),
        onix: make(dex.onix, 10),
        sinistea: make(dex.sinistea, 10),
      };
      G.Copies.setFatigue(s, ids.kadabra, 0.5); // part 2: a tired copy for the Items Bag
      s.team = [
        { dex: dex.bulbasaur, shiny: false, uid: ids.bulbasaur },
        { dex: dex.kadabra, shiny: false, uid: ids.kadabra },
        { dex: dex.applin, shiny: false, uid: ids.applin },
        { dex: dex.onix, shiny: false, uid: ids.onix },
        { dex: dex.sinistea, shiny: false, uid: ids.sinistea },
        null,
      ];
      s.evoItems = { tartapple: 1, sweetapple: 1 };
      s.candy = { s: 3 }; // small candy: two Level Ups stay well under Ivysaur's OOR 32 (an XL is about 15 levels)
      window.__toasts = [];
      const toast = G.UI.toast;
      G.UI.toast = (msg, ...rest) => {
        window.__toasts.push(String(msg));
        return toast(msg, ...rest);
      };
      window.__commits = 0;
      const commit = G.DB.commit;
      G.DB.commit = (...args) => {
        window.__commits++;
        return commit.apply(G.DB, args);
      };
      G.DB.commit(true);
      G.MenuTeam.open();
      return ids;
    })();
  }, DEX);
  await sleep(400);

  const select = async (slot) => {
    await page.click(`[data-cursor-id="slot-${slot}"]`);
    await sleep(250);
  };
  const evolveButton = () =>
    page.evaluate(() => {
      const b = document.querySelector('[data-action="evolve"]');
      return b ? { disabled: b.disabled || b.classList.contains('is-disabled'), text: b.textContent } : null;
    });
  // #102: rests the mouse on an anchor past the Tooltip Delay (tools/smoke-tooltip-checks.js) and returns the tooltip's
  // text; tipProblems holds what the shared checks found wrong with each one read, by selector
  const tipProblems = {};
  const hoverTip = async (selector) => {
    const tip = await hoverTooltip(page, selector);
    tipProblems[selector] = tooltipProblems(tip);
    return tip ? tip.text : '';
  };
  const marks = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('[data-cursor-id^="slot-"]')].map((slot) => !!slot.querySelector('.tm-ready-mark'))
    );
  const speciesOf = (uid) => page.evaluate((id) => G.Copies.get(G.DB.save, id).speciesID, uid);
  const askText = () => page.evaluate(() => (document.getElementById('ask-stage') || {}).textContent || '');
  const askOpen = () => page.evaluate(() => !!document.getElementById('ask-ok'));

  // ---- E12: greyed with a tooltip that names the next species and what is missing ----
  await select(0);
  let button = await evolveButton();
  ok(button && button.disabled, 'Bulbasaur at OOR 15: Evolve is shown greyed');
  let tip = await hoverTip('[data-action="evolve"]');
  ok(/Ivysaur/.test(tip) && /16/.test(tip), 'its tooltip names Ivysaur and OOR level 16 (' + tip.slice(0, 80) + ')');
  await select(1);
  tip = await hoverTip('[data-action="evolve"]');
  ok(/Alakazam/.test(tip) && /Pokemon Box Link/.test(tip), 'Kadabra: the tooltip names Alakazam and the Box Link');
  ok(
    !tipProblems['[data-action="evolve"]'].length,
    'the greyed Evolve tooltip passes the shared checks (' + tipProblems['[data-action="evolve"]'].join(', ') + ')'
  );

  // ---- E10: the mark on ready copies only, at the portrait's top right; Level Up toasts once ----
  let shown = await marks();
  ok(!shown[0] && !shown[1] && shown[2], 'the ready mark is on Applin only (' + shown.join(',') + ')');
  const placed = await page.evaluate(() => {
    const slot = document.querySelector('[data-cursor-id="slot-2"]');
    const mark = slot && slot.querySelector('.tm-ready-mark');
    const portrait = slot && slot.querySelector('.tm-portrait, canvas, img');
    if (!mark || !portrait) return null;
    const m = mark.getBoundingClientRect(),
      p = portrait.getBoundingClientRect();
    return { right: m.left + m.width / 2 > p.left + p.width / 2, top: m.top + m.height / 2 < p.top + p.height / 2 };
  });
  ok(placed && placed.right && placed.top, 'the mark sits at the top right of the portrait');
  await page.evaluate(() => (window.__toasts.length = 0));
  await page.click('[data-cursor-id="levelup-0"]');
  await sleep(500);
  const readyToasts = () => page.evaluate(() => window.__toasts.filter((t) => /evolve/i.test(t)).length);
  ok((await readyToasts()) === 1, 'Level Up that makes Bulbasaur ready toasts once');
  shown = await marks();
  ok(shown[0], 'Bulbasaur now has the ready mark');
  await page.click('[data-cursor-id="levelup-0"]');
  await sleep(500);
  ok((await readyToasts()) === 1, 'a second Level Up on a copy already ready does not toast again');

  // ---- D4: the ask; Cancel changes nothing ----
  await select(0);
  button = await evolveButton();
  ok(button && !button.disabled, 'Bulbasaur ready: Evolve is live');
  await page.click('[data-action="evolve"]');
  await sleep(300);
  ok(await askOpen(), 'Evolve asks first');
  ok(/Ivysaur/.test(await askText()), 'the ask names Ivysaur');
  await page.click('#ask-no');
  await sleep(300);
  ok((await speciesOf(uids.bulbasaur)) === DEX.bulbasaur, 'Cancel leaves Bulbasaur as it was');

  // ---- E11: Confirm, the save is written while the sequence plays ----
  const commitsBefore = await page.evaluate(() => window.__commits);
  await page.click('[data-action="evolve"]');
  await sleep(300);
  await page.click('#ask-ok');
  await sleep(200);
  const during = await page.evaluate(() => ({
    playing: !!document.querySelector('.evo-sequence'),
    commits: window.__commits,
  }));
  ok(during.playing, 'the evolve sequence plays after Confirm');
  ok(
    (await speciesOf(uids.bulbasaur)) === DEX.ivysaur && during.commits > commitsBefore,
    'the evolved copy is saved before the sequence ends'
  );
  if (shotDir) await page.screenshot({ path: path.join(shotDir, 'evolve-sequence.png') });
  await sleep(SEQUENCE_WAIT_MS);
  ok(!(await page.evaluate(() => !!document.querySelector('.evo-sequence'))), 'the sequence ends on its own');
  shown = await marks();
  ok(!shown[0], 'Ivysaur at OOR 16+ carries no ready mark (its next evolution is at 32)');

  // ---- D5: two ready branches open the popup; the click decides ----
  await select(2);
  await page.click('[data-action="evolve"]');
  await sleep(300);
  const branches = await page.evaluate(() =>
    [...document.querySelectorAll('.evo-branch-popup [data-branch]')]
      .map((b) => +b.dataset.branch)
      .sort((a, b) => a - b)
  );
  ok(
    JSON.stringify(branches) === JSON.stringify([DEX.flapple, DEX.appletun]),
    'Applin with two apples: the popup shows Flapple and Appletun (' + branches.join(',') + ')'
  );
  if (shotDir) await page.screenshot({ path: path.join(shotDir, 'evolve-branch-popup.png') });
  await page.click(`.evo-branch-popup [data-branch="${DEX.appletun}"]`);
  await sleep(300);
  if (await askOpen()) await page.click('#ask-ok');
  await sleep(SEQUENCE_WAIT_MS);
  ok((await speciesOf(uids.applin)) === DEX.appletun, 'the portrait clicked is the species');
  const apples = await page.evaluate(() => G.DB.save.evoItems);
  ok(!apples.sweetapple && apples.tartapple === 1, 'only the Sweet Apple was spent');

  // ---- part 2 (F7, Q5): the bag menu and the Items Bag, an inventory of what was bought ----
  await page.evaluate(() => {
    const s = G.DB.save;
    s.fatigueItems = { moomoomilk: 2 };
    s.evoItems = { metalcoat: 1, pokemonboxlink: 1, chippedpot: 1, crackedpot: 1, lovesweet: 1 };
    window.__toasts.length = 0;
  });
  await page.click('[data-cursor-id="bag"]');
  await sleep(250);
  const bagRows = await page.evaluate(() =>
    [...document.querySelectorAll('[data-cursor-id^="bag-"]')].map((row) => row.dataset.cursorId)
  );
  ok(
    bagRows.includes('bag-exp') && bagRows.includes('bag-items'),
    'Bag opens a list with EXP Bag and Items Bag (' + bagRows.join(',') + ')'
  );
  await page.click('[data-cursor-id="bag-items"]');
  await sleep(250);
  const itemRows = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('[data-cursor-id^="bagitem-"]')].map((row) => ({
        id: row.dataset.cursorId.slice('bagitem-'.length),
        count: +(row.querySelector('.tm-candy-count') || {}).textContent,
      }))
    );
  const rows = await itemRows();
  const countOf = (list, id) => (list.find((row) => row.id === id) || { count: null }).count;
  ok(
    rows.map((row) => row.id).join(',') === 'moomoomilk,pokemonboxlink,metalcoat,lovesweet,chippedpot,crackedpot',
    'the Items Bag lists what was bought, fatigue items first, then the Shop order (' +
      rows.map((row) => row.id).join(',') +
      ')'
  );
  ok(countOf(rows, 'moomoomilk') === 2 && countOf(rows, 'metalcoat') === 1, 'each row shows its count');
  if (shotDir) await page.screenshot({ path: path.join(shotDir, 'items-bag.png') });
  const fatigueOf = (uid) => page.evaluate((id) => G.Copies.get(G.DB.save, id).fatigue, uid);
  // a drag from the row onto Kadabra's slot
  const from = await page.locator('[data-cursor-id="bagitem-moomoomilk"]').boundingBox(),
    to = await page.locator('.tm-slot[data-cursor-id="slot-1"]').boundingBox();
  await page.mouse.move(from.x + from.width / 2, from.y + from.height / 2);
  await page.mouse.down();
  await page.mouse.move(from.x + from.width / 2 + 20, from.y + from.height / 2, { steps: 4 });
  await page.mouse.move(to.x + to.width / 2, to.y + to.height / 2, { steps: 8 });
  await page.mouse.up();
  await sleep(300);
  ok(Math.abs((await fatigueOf(uids.kadabra)) - 0.4) < 0.0001, 'Moomoo Milk dragged onto Kadabra at 50%: fatigue 40%');
  ok((await page.evaluate(() => G.DB.save.fatigueItems.moomoomilk)) === 1, 'one Moomoo Milk was spent');
  const give = async (item, slot) => {
    await page.click(`[data-cursor-id="bagitem-${item}"]`, { modifiers: ['Control'] });
    await sleep(150);
    await page.click(`.tm-slot[data-cursor-id="slot-${slot}"]`);
    await sleep(300);
  };
  await page.evaluate(() => (window.__toasts.length = 0));
  await give('moomoomilk', 0);
  ok(
    (await page.evaluate(() => window.__toasts.some((t) => /not tired/.test(t)))) &&
      (await page.evaluate(() => G.DB.save.fatigueItems.moomoomilk)) === 1,
    'a Moomoo Milk on Ivysaur at 0% is refused and kept'
  );
  // Q5: an evolution item dropped on a Pokemon
  await give('metalcoat', 3);
  ok(await askOpen(), 'the Metal Coat on Onix opens the Evolve ask');
  const onixAsk = await askText();
  ok(
    /Steelix/.test(onixAsk) && /Metal Coat/.test(onixAsk) && /Box Link/.test(onixAsk),
    'the ask names Steelix and both items'
  );
  await page.click('#ask-no');
  await sleep(300);
  ok(
    (await speciesOf(uids.onix)) === DEX.onix &&
      (await page.evaluate(() => G.DB.save.evoItems.metalcoat === 1 && G.DB.save.evoItems.pokemonboxlink === 1)),
    'Cancel spends nothing'
  );
  await page.evaluate(() => (window.__toasts.length = 0));
  await give('lovesweet', 3);
  ok(
    await page.evaluate(() => window.__toasts.some((t) => /does not evolve with a Love Sweet/.test(t))),
    'a Love Sweet on Onix is refused, naming the item'
  );
  ok(!(await page.evaluate(() => G.UI.isOpen('scr-ask'))), 'and asks nothing');
  await give('chippedpot', 4);
  ok(await askOpen(), 'the Chipped Pot on Sinistea opens the Evolve ask');
  await page.click('#ask-ok');
  await sleep(SEQUENCE_WAIT_MS);
  const pots = await page.evaluate(() => G.DB.save.evoItems);
  ok((await speciesOf(uids.sinistea)) === DEX.polteageist, 'Sinistea evolved into Polteageist');
  ok(!pots.chippedpot && pots.crackedpot === 1, 'the Chipped Pot was spent, the Cracked Pot kept');

  // ---- part 3 (F9): the hearts, the fatigue bar and the exhausted arrow ----
  ok(
    (await page.evaluate(() => (document.querySelector('[data-cursor-id="bag"]') || {}).textContent || '')).trim() ===
      'Bags',
    'the Bag button reads "Bags"'
  );
  /** Sets Kadabra's friendship and fatigue, then shows it again in the detail panel (another slot, then slot 1). */
  const setKadabra = async (friendship, fatigue) => {
    await page.evaluate(
      ([id, f, w]) => {
        G.Copies.setFriendship(G.DB.save, id, f);
        G.Copies.setFatigue(G.DB.save, id, w);
        G.DB.commit(true); // the menu follows a committed save (its grid entries are made once per change)
      },
      [uids.kadabra, friendship, fatigue]
    );
    await select(0);
    await select(1);
  };
  const hearts = () =>
    page.evaluate(() =>
      [...document.querySelectorAll('.tm-hearts .tm-heart')]
        .map((heart) => (heart.classList.contains('is-full') ? 1 : 0))
        .join('')
    );
  for (const friendship of [0, 1, 127, 128, 160, 244, 255]) {
    await setKadabra(friendship, 0.5);
    const want = friendship.toString(2).padStart(8, '0');
    ok(
      (await hearts()) === want,
      'friendship ' + friendship + ' shows the hearts ' + want + ' (' + (await hearts()) + ')'
    );
  }
  await setKadabra(127, 0.5);
  const friendTip = await hoverTip('.tm-hearts');
  ok(
    /Friendship/.test(friendTip) && /127/.test(friendTip),
    'the hearts tooltip reads Friendship 127 (' + friendTip + ')'
  );
  const fatigueBar = () =>
    page.evaluate(() => {
      const bar = document.querySelector('.tm-fatigue'),
        fill = bar && bar.querySelector('.bar-timer'),
        tick = bar && bar.querySelector('.tm-fatigue-tick');
      if (!bar || !fill || !tick) return null;
      const box = bar.getBoundingClientRect(),
        tickBox = tick.getBoundingClientRect(),
        fillBox = fill.getBoundingClientRect();
      return {
        fill: (fillBox.right - box.left) / box.width,
        tick: (tickBox.left + tickBox.width / 2 - box.left) / box.width,
      };
    });
  let bar = await fatigueBar();
  ok(!!bar && Math.abs(bar.fill - 0.5) < 0.02, 'fatigue 50% fills half the bar (' + (bar && bar.fill.toFixed(3)) + ')');
  ok(
    !!bar && Math.abs(bar.tick - 0.8) < 0.02,
    'the exhausted tick sits at 80% of the bar (' + (bar && bar.tick.toFixed(3)) + ')'
  );
  let fatigueTip = await hoverTip('.tm-fatigue');
  ok(
    /Fatigue/.test(fatigueTip) && /50%\/100%/.test(fatigueTip),
    'its tooltip reads Fatigue 50%/100% (' + fatigueTip + ')'
  );
  ok(
    !tipProblems['.tm-hearts'].length && !tipProblems['.tm-fatigue'].length,
    'the Friendship and Fatigue tooltips pass the shared checks (' +
      tipProblems['.tm-hearts'].concat(tipProblems['.tm-fatigue']).join(', ') +
      ')'
  );
  const arrows = () =>
    page.evaluate((id) => {
      const slot = document.querySelector('.tm-slot[data-cursor-id="slot-1"]'),
        cell = document.querySelector(`[data-cursor-id="copy-${id}"]`);
      return {
        slot: !!(slot && slot.querySelector('.portrait-exhausted')),
        grid: cell ? !!cell.querySelector('.portrait-exhausted') : null,
        others: document.querySelectorAll('.portrait-exhausted').length,
      };
    }, uids.kadabra);
  await setKadabra(127, 0.7999);
  fatigueTip = await hoverTip('.tm-fatigue');
  ok(/79%\/100%/.test(fatigueTip), 'fatigue 79.99% reads 79%/100%, rounded down (' + fatigueTip + ')');
  let marked = await arrows();
  ok(!marked.slot && !marked.grid && marked.others === 0, 'at 79.99% no portrait shows the down arrow');
  await setKadabra(127, 0.8);
  marked = await arrows();
  ok(marked.slot, 'at 80% the slot portrait shows the down arrow');
  ok(marked.grid === true, 'and so does its grid portrait');
  bar = await fatigueBar();
  ok(!!bar && Math.abs(bar.fill - 0.8) < 0.02, 'fatigue 80% fills to the tick');
  await page.mouse.move(5, 5);
  await page.hover('.tm-slot[data-cursor-id="slot-1"]');
  await page.keyboard.press('Enter');
  await sleep(250);
  ok(
    await page.evaluate(() => !!document.querySelector('.tm-ghost:not(.is-hidden) .portrait-exhausted')),
    'the lifted portrait shows the down arrow'
  );
  await page.keyboard.press('Escape');
  await sleep(200);
  if (shotDir) await page.screenshot({ path: path.join(shotDir, 'friendship-fatigue.png') });

  // ---- part 4 (F12, F13): a move flag set in a run, the greyed tooltip names it, the ready toast after a quit ----
  // The Team menu edits a draft of the team, so the slot is set with the menu left (Main Menu) and the menu reopened.
  const tangela = await page.evaluate(() => {
    G.MenuUI.open();
    const uid = G.Copies.longId(G.Copies.add(G.DB.save, { dex: 114, from: 'debug' }).u);
    G.DB.save.team[0] = { dex: 114, shiny: false, uid };
    G.DB.save.partner = 114; // slot 1 is the lead: normalizeTeam puts the partner there
    G.DB.save.partnerShiny = false;
    G.DB.commit(true);
    G.MenuTeam.open();
    return uid;
  });
  await sleep(400);
  await select(0);
  tip = await hoverTip('[data-action="evolve"]');
  ok(
    /Tangrowth/.test(tip) && /Ancient Power in its moveset/.test(tip),
    'Tangela: the greyed tooltip names Ancient Power (' + tip.slice(0, 90) + ')'
  );
  await page.mouse.move(5, 5);
  await page.evaluate(() => {
    G.MenuUI.open();
    G.Game.startRun();
  });
  await page.waitForFunction(() => G.Game.player && G.Game.state === 'playing', null, { timeout: 15000 });
  await page.evaluate(() => G.Game.player.addMove('ancient-power', true));
  await sleep(500);
  await page.evaluate(() => {
    window.__toasts.length = 0;
    G.Game.quit();
  });
  await page.waitForFunction(() => G.EndRun.isOpen(), null, { timeout: 10000 });
  await page.click('.end-run .pm-button[data-action="home"]'); // a quit has no EVs: Return Home (#103)
  await sleep(600);
  ok(
    await page.evaluate((uid) => (G.Copies.get(G.DB.save, uid).evoFlags || []).includes(465), tangela),
    'a quit run with Ancient Power saved the Tangrowth flag'
  );
  ok(
    await page.evaluate(() => window.__toasts.includes('Tangela is ready to evolve!')),
    'back at the menu the toast reads "Tangela is ready to evolve!"'
  );

  ok(!errs.length, 'no console or page errors' + (errs.length ? ': ' + errs.slice(0, 3).join(' | ') : ''));
  if (notes.length) console.log('note  known file:// font noise (not a failure): ' + notes.length + ' line(s)');
  await browser.close();
  console.log(fail ? 'smoke-evolve: ' + fail + ' FAIL' : 'smoke-evolve: all checks passed');
  process.exit(fail ? 1 : 0);
}
main().catch((e) => {
  console.log(e);
  process.exit(1);
});
