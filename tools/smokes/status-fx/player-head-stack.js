// Your own statuses (#78): confusion floats above your head, the head stack reads bottom to top drowsy, daze,
// confusion, and no 3-letter status pill is drawn on the canvas any more (the chips carry the labels).
'use strict';
const { setUpStatusScene, recordFrames, entityOf, placedAt } = require('../lib/status-fx.js');
const { expectState } = require('../lib/expect.js');

const HEAD_SHEET = /status\/(drowsy|daze|confusion)\.png/;
const PILL_TEXT = /^(PAR|CNF|DZE|TRP|SLW|BRN|PSN|TOX|FRZ|SLP)$/;
const CENTRED_PX = 2;

module.exports = {
  async run(page) {
    await setUpStatusScene(page);
    const calls = await recordFrames(page, 24);
    const player = await entityOf(page, 'player');
    const headOrder = [];
    for (const call of calls) {
      const match = call.source && HEAD_SHEET.exec(call.source);
      const centred = match && Math.abs(call.dest[0] + call.dest[2] / 2 - player.x) < CENTRED_PX;
      if (centred && !headOrder.includes(match[1])) headOrder.push(match[1]);
    }
    expectState(
      {
        confusionAboveHead: placedAt(calls, 'confusion', player),
        headOrder,
        pillsDrawn: calls.some((call) => call.text && PILL_TEXT.test(call.text)),
      },
      { confusionAboveHead: true, headOrder: ['drowsy', 'daze', 'confusion'], pillsDrawn: false },
      'your head stack'
    );
  },
};
