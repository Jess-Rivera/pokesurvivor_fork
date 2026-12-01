// On a shared spot the major status draws on top of the minor (#78): on the body, trap then freeze, every frame.
'use strict';
const { setUpStatusScene, recordFrames, entityOf } = require('../lib/status-fx.js');
const { expectState } = require('../lib/expect.js');

const BODY_SHEET = /status\/(trap|freeze)\.png/;
const NEAR_BODY_PX = 60;

module.exports = {
  async run(page) {
    await setUpStatusScene(page);
    const calls = await recordFrames(page, 18);
    const body = await entityOf(page, 'body');
    const order = calls
      .filter((call) => BODY_SHEET.test(call.source || '') && Math.abs(call.dest[0] - body.x) < NEAR_BODY_PX)
      .map((call) => BODY_SHEET.exec(call.source)[1]);
    const framePairs = Math.floor(order.length / 2);
    const trapThenFreeze = Array.from({ length: framePairs * 2 }, (_, index) => (index % 2 ? 'freeze' : 'trap'));
    expectState(
      { drewEveryFrame: framePairs > 0, order },
      { drewEveryFrame: true, order: trapThenFreeze },
      'draw order on the body'
    );
  },
};
