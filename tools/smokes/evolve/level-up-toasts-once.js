// Ready by Level Up (#139 8b, E10): the Level Up that makes Bulbasaur ready (OOR 15 to 16+) toasts once and puts the
// ready mark on it; a second Level Up on a copy already ready toasts nothing more. Small candy keeps both under
// Ivysaur's OOR 32.
'use strict';
const { DEX, recordToasts, readToasts, readReadyMarks } = require('../lib/evolve.js');
const { setTeam, openTeamMenu } = require('../lib/team-menu.js');
const { pollUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const readyToastCount = async (page) => (await readToasts(page)).filter((text) => /evolve/i.test(text)).length;
const xpOf = (page, uid) => page.evaluate((id) => G.Copies.get(G.DB.save, id).candyXp, uid);

/** Presses slot 1's Level Up and waits until the copy has the candy's XP. */
async function levelUp(page, uid) {
  const before = await xpOf(page, uid);
  await page.click('[data-cursor-id="levelup-0"]');
  await pollUntil(
    page,
    () => xpOf(page, uid),
    (xp) => xp > before,
    'the Level Up to land'
  );
}

module.exports = {
  async run(page) {
    const [bulbasaur] = await setTeam(page, [{ dex: DEX.bulbasaur, level: 15 }]);
    await page.evaluate(() => (G.DB.save.candy = { s: 3 }));
    await recordToasts(page);
    await openTeamMenu(page);
    await levelUp(page, bulbasaur);
    expectState(
      { readyToasts: await readyToastCount(page), marked: (await readReadyMarks(page))[0] },
      { readyToasts: 1, marked: true },
      'after the Level Up that makes it ready'
    );
    await levelUp(page, bulbasaur);
    expectState(await readyToastCount(page), 1, 'ready toasts after a second Level Up');
  },
};
