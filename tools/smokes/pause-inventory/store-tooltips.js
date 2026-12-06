// Inventory tooltips (#90, #102, #227): hovering the berry and the run item shows each one's name in a tooltip that
// passes the shared checks (the page's one layer, inside the window, on top across its box, no Spanish); leaving the
// square hides it. Each team item with a live tracker (Snowball Badge, Brass Knuckles, Sharp Scissors, Pikachu's
// Tear) shows its name, its description, then the G.Items.runHud tracker text, in that order. No tracker text holds an
// em-dash, the inactive one (a team under G.Items.HP_TEAM_MIN) included. The #227 half is part of the end-goal test of
// #233, written before the build.
'use strict';
const { SLOT, openInventory, hoverForTooltip, moveMouseAway } = require('../lib/pause-inventory.js');
const { reopenPauseMenu } = require('../lib/pause-menu.js');
const { readTooltip, tooltipProblems } = require('../lib/tooltip-checks.js');
const { expectState } = require('../lib/expect.js');

const TRACKED_ITEMS = ['snowballbadge', 'brassknuckles', 'sharpscissors', 'pikachustear'];
const INACTIVE_ITEMS = ['brassknuckles', 'sharpscissors']; // the two with a text for a team under HP_TEAM_MIN
const EM_DASH = String.fromCharCode(8212);

const readName = (tip) => ({ hasTip: !!tip, problems: tooltipProblems(tip), text: tip && tip.text });

/** Whether the parts show in the text in their order, each after the one before. */
function inOrder(text, parts) {
  let from = 0;
  for (const part of parts) {
    const at = text.indexOf(part, from);
    if (at < 0) return false;
    from = at + part.length;
  }
  return true;
}

/** Gives the lead the four tracked team items in the four run slots, then reads the menu again. */
async function carryTrackedItems(page) {
  await page.evaluate((items) => {
    G.DB.save.runSlots = G.Items.RUN_SLOTS_MAX;
    G.Game.player.team.runItems.splice(0, Infinity, ...items);
  }, TRACKED_ITEMS);
  await reopenPauseMenu(page);
}

module.exports = {
  async run(page) {
    await openInventory(page);
    const berry = readName(await hoverForTooltip(page, SLOT.berry(1)));
    expectState(
      { ...berry, namesIt: !!berry.text && berry.text.includes('Cheri Berry') },
      { ...berry, hasTip: true, problems: [], namesIt: true },
      'the berry tooltip'
    );
    const runItem = readName(await hoverForTooltip(page, SLOT.runItem(1)));
    expectState(
      { ...runItem, namesIt: !!runItem.text && runItem.text.includes('Amulet Coin') },
      { ...runItem, hasTip: true, problems: [], namesIt: true },
      'the run item tooltip'
    );
    await moveMouseAway(page);
    expectState(await readTooltip(page), null, 'the tooltip after leaving the square');

    // #227: the live trackers
    await carryTrackedItems(page);
    for (const [index, id] of TRACKED_ITEMS.entries()) {
      const tip = readName(await hoverForTooltip(page, SLOT.runItem(index + 1)));
      const hud = await page.evaluate((itemId) => G.Items.runHud(itemId, G.Game.player), id);
      expectState(
        {
          hasTip: tip.hasTip,
          problems: tip.problems,
          nameDescriptionTracker: !!tip.text && inOrder(tip.text, [hud.name, hud.desc, hud.live]),
          emDash: !!tip.text && tip.text.includes(EM_DASH),
        },
        { hasTip: true, problems: [], nameDescriptionTracker: true, emDash: false },
        'the ' + id + ' tooltip (' + (tip.text || 'none') + ')'
      );
      await moveMouseAway(page);
    }
    const inactiveTexts = await page.evaluate(
      (items) => items.map((id) => G.Items.runHud(id, { team: { members: [{}] } }).live),
      INACTIVE_ITEMS
    );
    expectState(
      inactiveTexts.filter((text) => text.includes(EM_DASH)),
      [],
      'the inactive tracker texts (' + inactiveTexts.join(' | ') + ')'
    );
  },
};
