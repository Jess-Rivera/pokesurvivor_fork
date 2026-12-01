// On-sprite statuses on enemies (#78): burn sits on the feet (the flame's bottom centre on the ground point),
// confusion floats above the head, freeze and trap are centred on the body (halfway between feet and head).
'use strict';
const { setUpStatusScene, recordFrames, entityOf, placedAt } = require('../lib/status-fx.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await setUpStatusScene(page);
    const calls = await recordFrames(page, 18);
    const feetAndHead = await entityOf(page, 'feetAndHead');
    const body = await entityOf(page, 'body');
    const placed = {
      burnOnFeet: placedAt(calls, 'burn', feetAndHead),
      confusionAboveHead: placedAt(calls, 'confusion', feetAndHead),
      freezeOnBody: placedAt(calls, 'freeze', body),
      trapOnBody: placedAt(calls, 'trap', body),
    };
    expectState(
      placed,
      { burnOnFeet: true, confusionAboveHead: true, freezeOnBody: true, trapOnBody: true },
      'where each status draws'
    );
  },
};
