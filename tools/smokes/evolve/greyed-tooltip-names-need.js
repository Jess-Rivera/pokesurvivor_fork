// Evolve greyed (#139 8b, E12): a copy that cannot evolve yet shows Evolve greyed, and its tooltip names the next
// species and what is missing (Bulbasaur at OOR 15: Ivysaur at OOR level 16; Kadabra: Alakazam and the Pokemon Box
// Link). The tooltip passes the shared checks.
'use strict';
const { DEX, selectSlot, readEvolveButton } = require('../lib/evolve.js');
const { setTeam, openTeamMenu } = require('../lib/team-menu.js');
const { hoverTooltip, tooltipProblems } = require('../../smoke-tooltip-checks.js');
const { expectState } = require('../lib/expect.js');

const readGreyedEvolve = async (page) => {
  const tip = await hoverTooltip(page, '[data-action="evolve"]');
  return { button: await readEvolveButton(page), text: tip ? tip.text : '', problems: tooltipProblems(tip) };
};

module.exports = {
  async run(page) {
    const [bulbasaur, kadabra] = await setTeam(page, [
      { dex: DEX.bulbasaur, level: 15 },
      { dex: DEX.kadabra, level: 30 },
    ]);
    await openTeamMenu(page);
    await selectSlot(page, 0, bulbasaur);
    const bulbasaurEvolve = await readGreyedEvolve(page);
    expectState(
      { ...bulbasaurEvolve, namesNeed: /Ivysaur/.test(bulbasaurEvolve.text) && /16/.test(bulbasaurEvolve.text) },
      { ...bulbasaurEvolve, button: { greyed: true }, problems: [], namesNeed: true },
      'Bulbasaur at OOR 15'
    );
    await selectSlot(page, 1, kadabra);
    const kadabraEvolve = await readGreyedEvolve(page);
    expectState(
      {
        ...kadabraEvolve,
        namesNeed: /Alakazam/.test(kadabraEvolve.text) && /Pokemon Box Link/.test(kadabraEvolve.text),
      },
      { ...kadabraEvolve, button: { greyed: true }, problems: [], namesNeed: true },
      'Kadabra with no Box Link'
    );
  },
};
