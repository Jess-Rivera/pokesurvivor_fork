// tools/smokes/lib/pause-inventory.js: steps the pause menu Run Inventory tests share (#213, from #90; spec
// docs/PAUSE-MENU.md sections 3 and 4). The run: Squirtle leads holding a Choice Band, Bulbasaur (slot 2) holds a Quick
// Claw, one Cheri Berry in the bag, an Amulet Coin carried and on for every member, two berry and two run slots bought.
'use strict';
const { startTestRun, waitUntil } = require('./setup.js');
const { TOOLTIP_CHECK, tooltipDelayMs, readTooltip } = require('../../smoke-tooltip-checks.js');

const INVENTORY = Object.freeze({
  team: [7, 1, 4], // Squirtle, Bulbasaur, Charmander
  boughtSlots: 2, // berry slots and run item slots
  dragSteps: 8,
  awayPoint: { x: 2, y: 2 }, // a window corner with no slot and no tooltip
});

const SLOT = Object.freeze({
  berry: (number) => '.pm-inv-berries .hud-grid-slot:nth-child(' + number + ')',
  runItem: (number) => '.pm-inv-run-items .hud-grid-slot:nth-child(' + number + ')',
  pocket: (number) => '.pm-inv-pocket .hud-grid-slot:nth-child(' + number + ')',
  held: '.pm-detail-held .hud-grid-slot',
  secondCard: '.pm-team-card[data-drop="team:1"]',
});

/** Starts the inventory run (menu shut). Returns the members' plain multipliers, read before any item went on. */
async function startInventoryRun(page) {
  await page.evaluate(
    (slots) => Object.assign(G.DB.save, { berrySlots: slots, runSlots: slots }),
    INVENTORY.boughtSlots
  );
  await startTestRun(page, { team: [...INVENTORY.team] });
  return page.evaluate(() => {
    const lead = G.Game.player,
      second = G.Game.roster.find((member) => member.teamSlot === 1);
    const plain = { leadPhys: lead.physMul, secondCd: second.cdMul, secondPhys: second.physMul, coinMul: lead.coinMul };
    lead.equip('choiceband');
    second.equip('quickclaw');
    lead.berries.push('cheri');
    for (const member of G.Game.roster) G.Items.BY.amuletcoin.on(member); // equipped as a pickup would
    lead.runItems.push('amuletcoin');
    return plain;
  });
}

/** Waits two browser frames, so the panel has drawn what the last input changed. */
const nextFrames = (page) =>
  page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));

/** Escape opens the pause menu; resolves once its opening has finished. */
async function openPauseMenu(page) {
  await page.keyboard.press('Escape');
  await waitUntil(page, () => G.PauseMenu.isFullyOpen());
}

/** The inventory run with the pause menu open. Returns the plain multipliers (startInventoryRun). */
async function openInventory(page) {
  const plain = await startInventoryRun(page);
  await openPauseMenu(page);
  return plain;
}

const centreOf = (page, selector) =>
  page.$eval(selector, (element) => {
    const box = element.getBoundingClientRect();
    return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
  });

/** Drags with the real mouse from one element's centre to another's (or to a point). */
async function dragTo(page, fromSelector, to) {
  const from = await centreOf(page, fromSelector),
    target = typeof to === 'string' ? await centreOf(page, to) : to;
  await page.mouse.move(from.x, from.y);
  await page.mouse.down();
  await page.mouse.move(target.x, target.y, { steps: INVENTORY.dragSteps });
  await page.mouse.up();
  await nextFrames(page);
}

async function clickOn(page, selector) {
  const at = await centreOf(page, selector);
  await page.mouse.click(at.x, at.y);
  await nextFrames(page);
}

async function moveMouseAway(page) {
  await page.mouse.move(INVENTORY.awayPoint.x, INVENTORY.awayPoint.y);
  await nextFrames(page);
}

/** Rests the mouse on a slot past the Tooltip Delay and reads the tooltip (tools/smoke-tooltip-checks.js). */
async function hoverForTooltip(page, selector) {
  await page.hover(selector);
  await page.waitForTimeout((await tooltipDelayMs(page)) + TOOLTIP_CHECK.settleMs);
  return readTooltip(page, selector);
}

/** The items and menu as the tests see them: who holds what, the pocket, the stores, the prompt, the effects. */
function readInventory(page) {
  return page.evaluate(() => {
    const lead = G.Game.roster[0],
      second = G.Game.roster.find((member) => member.teamSlot === 1),
      team = lead.team;
    return {
      game: G.Game.state,
      open: G.PauseMenu.isOpen(),
      leadItem: lead.item,
      secondItem: second.item,
      leadPhys: lead.physMul,
      secondPhys: second.physMul,
      secondCd: second.cdMul,
      pocket: team.pocket.map((entry) => (entry ? entry.id : null)),
      asking: document.querySelector('.pm-buttons').classList.contains('pm-asking-pocket'),
      pulsing: document.querySelector('.pause-menu').classList.contains('pm-pocket-asking'),
      carrying: G.PauseInventory.isCarrying(),
      berries: team.berries.join(),
      runItems: team.runItems.join(),
      coinMuls: G.Game.roster.map((member) => member.coinMul),
    };
  });
}

/** Page-side conditions for waitUntil: the pocket prompt is up, or gone. */
const isPocketAsking = () => document.querySelector('.pm-buttons').classList.contains('pm-asking-pocket');
const isPocketAnswered = () => !document.querySelector('.pm-buttons').classList.contains('pm-asking-pocket');

/** Whether every member's PokeCoin multiplier is the plain one times `multiplier` (1.5 with the Amulet Coin on). */
const coinsAre = (coinMuls, plainCoinMul, multiplier) =>
  coinMuls.every((value) => Math.abs(value - plainCoinMul * multiplier) < 1e-9);

module.exports = {
  SLOT,
  AWAY_POINT: INVENTORY.awayPoint,
  startInventoryRun,
  openPauseMenu,
  openInventory,
  dragTo,
  clickOn,
  moveMouseAway,
  hoverForTooltip,
  readInventory,
  coinsAre,
  nextFrames,
  isPocketAsking,
  isPocketAnswered,
};
