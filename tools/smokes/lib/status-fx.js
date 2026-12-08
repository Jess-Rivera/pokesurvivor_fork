// tools/smokes/lib/status-fx.js: the scene and the draw recorder the on-sprite status tests share (#213, from #78;
// docs/HUD-STYLE.md "On-sprite status icons (#71)" and "Status chips"). Expected places are hand-derived from the spec
// and each sheet's size (pivot: bottom centre at the feet and above the head, the frame centre on the body), never read
// back from js/ui/status-fx.js. Each recorded draw carries where every scene entity stood at that moment, so a draw is
// checked against the frame it was drawn in, never against a position read later (#213: a later read flaked).
'use strict';
const { startTestRun } = require('./setup.js');

// From the spec and the sheets (art pixels): frame size and the pivot that lands on the spot.
const SHEETS = Object.freeze({
  burn: { size: [16, 16], pivot: [8, 16], spot: 'feet' },
  freeze: { size: [32, 31], pivot: [16, 15.5], spot: 'body' },
  confusion: { size: [32, 16], pivot: [16, 16], spot: 'head' },
  trap: { size: [27, 33], pivot: [13.5, 16.5], spot: 'body' },
  'stat-up-ring': { size: [35, 48], pivot: [18, 40], spot: 'feet' },
  'stat-up': { size: [35, 48], pivot: [17.5, 24], spot: 'body' },
});
const STATUS_FX = Object.freeze({
  artPx: 2, // world units per art pixel (G.Sprites.PX)
  placeSlack: 1, // world units allowed between the wanted and the drawn corner
  sheetsCheckFrames: 5,
  sheetsLoadLimitMs: 4000,
});
const SCENE_SHEETS = ['status/burn.png', 'status/confusion.png', 'status/freeze.png', 'status/trap.png'];

/** Three still enemies beside you, each with a known set of statuses, and you with paralysis and every minor.
 *  window.__test holds the three enemies: feetAndHead (burn, confusion), body (freeze, trap), stats (+atk +def +spe). */
async function setUpStatusScene(page) {
  await startTestRun(page);
  await page.evaluate(() => {
    G.EnemyMgr.clear();
    const player = G.Game.player;
    const def = G.Enemies.bagAt(0).find((candidate) => !candidate.flying) || G.Enemies.bagAt(0)[0];
    const LONG = 999;
    const make = (dx, dy) => {
      const enemy = new G.Enemy(def, player.x + dx, player.y + dy, G.Enemies.scale(0));
      enemy.maxHp = enemy.hp = 1e9;
      enemy.spd = 0;
      enemy.home = [enemy.x, enemy.y];
      G.EnemyMgr.add(enemy);
      return enemy;
    };
    const feetAndHead = make(-140, 0),
      body = make(140, 0),
      stats = make(0, -120);
    feetAndHead.burn = 1; // the enemy's own burn state (WildEntity.applyBurn), lasting the whole test
    feetAndHead.burnLeft = LONG;
    feetAndHead.burnTick = LONG;
    feetAndHead.stCnf = { t: LONG, wa: 0, wt: 1 };
    body.stMajor = { k: 'freeze', t: LONG };
    body.stTrap = { t: LONG };
    for (const stat of ['atk', 'def', 'spe']) G.Stages.add(stats, stat, 1, LONG, 6, null, 0, true);
    window.__test = { feetAndHead, body, stats };
    player.stMajor = { k: 'paralysis', t: LONG };
    player.stCnf = { t: LONG, wa: 0, wt: 1 };
    player.stDaze = { t: LONG, a: 0, ta: 0, wt: 1 };
    player.stTrap = { t: LONG };
    player.stDrow = { t: LONG };
    setInterval(() => {
      player.maxHp = player.hp = 1e9;
      for (const enemy of [feetAndHead, body, stats]) [enemy.x, enemy.y] = enemy.home;
      const card = G.UI.isOpen('scr-levelup') && document.querySelector('#scr-levelup [data-cursor-id="card-0"]');
      if (card) card.click();
    }, 20);
    // Record every status or Pokemon sheet drawn (with where each scene entity stands at that draw) and every canvas
    // text while window.__recording is on.
    const scene = { player, feetAndHead, body, stats };
    const standing = () => {
      const at = {};
      for (const [name, entity] of Object.entries(scene))
        at[name] = { x: entity.x, y: entity.y, bodyH: entity.bodyH, scale: entity.anim.scale };
      return at;
    };
    window.__calls = [];
    const drawImage = CanvasRenderingContext2D.prototype.drawImage,
      fillText = CanvasRenderingContext2D.prototype.fillText;
    CanvasRenderingContext2D.prototype.drawImage = function (image, ...args) {
      const source = (image && image.src) || '';
      if (window.__recording && /assets\/(status|pokemon)\//.test(source) && args.length === 8)
        window.__calls.push({ source: source.replace(/^.*assets\//, ''), dest: args.slice(4), at: standing() });
      return drawImage.call(this, image, ...args);
    };
    CanvasRenderingContext2D.prototype.fillText = function (text, ...args) {
      if (window.__recording) window.__calls.push({ text: String(text) });
      return fillText.call(this, text, ...args);
    };
  });
  await waitForSheetsDrawn(page);
}

/** Waits until every enemy status sheet of the scene draws (they load on first use). */
async function waitForSheetsDrawn(page) {
  const giveUpAt = Date.now() + STATUS_FX.sheetsLoadLimitMs;
  while (Date.now() < giveUpAt) {
    const drawn = new Set((await recordFrames(page, STATUS_FX.sheetsCheckFrames)).map((call) => call.source));
    if (SCENE_SHEETS.every((sheet) => drawn.has(sheet))) return;
  }
  throw new Error('the status sheets never all drew: ' + SCENE_SHEETS.join(', '));
}

/** Records the draw calls of the next `frameCount` frames. */
function recordFrames(page, frameCount) {
  return page.evaluate(async (count) => {
    window.__calls = [];
    window.__recording = true;
    for (let frame = 0; frame < count; frame++) await new Promise((resolve) => requestAnimationFrame(resolve));
    window.__recording = false;
    return window.__calls;
  }, frameCount);
}

/** Where an entity stands: 'player' or a key of window.__test. */
function entityOf(page, name) {
  return page.evaluate((key) => {
    const entity = key === 'player' ? G.Game.player : window.__test[key];
    return { x: entity.x, y: entity.y, bodyH: entity.bodyH, scale: entity.anim.scale, dex: entity.dex };
  }, name);
}

/** Whether a draw of `sheet` has its pivot on the named entity's spot (plus an art-pixel offset), within placeSlack,
 *  measured against where that entity stood in the same draw. Returns true, or the reason it missed (for the test's
 *  failure message): never drawn, or the nearest draw's corner offset and width. */
function placedAt(calls, sheet, entityName, offsetArt = [0, 0]) {
  const spec = SHEETS[sheet.replace(/^stats\//, '').replace(/-(atk|def|spa|spd|spe)$/, '')];
  const draws = calls.filter((call) => call.source && call.source.endsWith('/' + sheet + '.png'));
  if (!draws.length) return sheet + ' never drawn while recording';
  let nearest = null;
  for (const call of draws) {
    const entity = call.at[entityName];
    const scale = STATUS_FX.artPx * entity.scale;
    const spotY = { feet: entity.y, body: entity.y - entity.bodyH / 2, head: entity.y - entity.bodyH }[spec.spot];
    const offX = call.dest[0] - (entity.x + offsetArt[0] * scale - spec.pivot[0] * scale);
    const offY = call.dest[1] - (spotY + offsetArt[1] * scale - spec.pivot[1] * scale);
    const wantWidth = spec.size[0] * scale;
    const widthRight = Math.abs(call.dest[2] - wantWidth) < 0.01;
    if (widthRight && Math.abs(offX) <= STATUS_FX.placeSlack && Math.abs(offY) <= STATUS_FX.placeSlack) return true;
    const distance = Math.hypot(offX, offY);
    if (!nearest || distance < nearest.distance) nearest = { distance, offX, offY, width: call.dest[2], wantWidth };
  }
  return (
    draws.length +
    ' draw(s) of ' +
    sheet +
    ', nearest corner off by (' +
    nearest.offX.toFixed(1) +
    ', ' +
    nearest.offY.toFixed(1) +
    '), width ' +
    nearest.width.toFixed(1) +
    ' (wanted ' +
    nearest.wantWidth.toFixed(1) +
    ')'
  );
}

module.exports = { setUpStatusScene, recordFrames, entityOf, placedAt };
