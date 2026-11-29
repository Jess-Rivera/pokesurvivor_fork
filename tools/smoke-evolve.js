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
let fail = 0;
const ok = (c, m) => {
  console.log((c ? 'ok    ' : 'FAIL  ') + m);
  if (!c) fail++;
};
const DEX = { bulbasaur: 1, ivysaur: 2, kadabra: 64, alakazam: 65, applin: 840, flapple: 841, appletun: 842 };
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
      const ours = [dex.bulbasaur, dex.kadabra, dex.applin];
      s.box = (s.box || []).filter((c) => !ours.includes(c.d));
      const make = (d, level) => {
        const rec = G.Copies.add(s, { dex: d, from: 'debug' });
        const xp = G.Candy.xpForLevel(d, level);
        if (xp) rec.c = xp;
        return G.Copies.longId(rec.u);
      };
      const ids = { bulbasaur: make(dex.bulbasaur, 15), kadabra: make(dex.kadabra, 30), applin: make(dex.applin, 1) };
      s.team = [
        { dex: dex.bulbasaur, shiny: false, uid: ids.bulbasaur },
        { dex: dex.kadabra, shiny: false, uid: ids.kadabra },
        { dex: dex.applin, shiny: false, uid: ids.applin },
        null,
        null,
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
  const tipText = () =>
    page.evaluate(() => {
      const tip = document.querySelector('.hud-tip-layer .hud-tip');
      return tip ? tip.textContent : '';
    });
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
  await page.hover('[data-action="evolve"]');
  await sleep(300);
  let tip = await tipText();
  ok(/Ivysaur/.test(tip) && /16/.test(tip), 'its tooltip names Ivysaur and OOR level 16 (' + tip.slice(0, 80) + ')');
  await select(1);
  await page.hover('[data-action="evolve"]');
  await sleep(300);
  tip = await tipText();
  ok(/Alakazam/.test(tip) && /Pokemon Box Link/.test(tip), 'Kadabra: the tooltip names Alakazam and the Box Link');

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
