// Ask dialog (decision 2026-11-20-155-dialog-answers-never-share-an-intent): a positive ask opens focused on its
// confirm (green), so Enter confirms; Right then Enter backs out.
'use strict';
const { ASK, answerByKeys } = require('../lib/ask.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const positive = { ...ASK.question, intent: 'positive' };
    const enter = await answerByKeys(page, ['Enter'], positive);
    const rightEnter = await answerByKeys(page, ['ArrowRight', 'Enter'], positive);
    expectState(
      {
        focused: enter.opened.focused,
        intents: enter.opened.intents,
        enter: enter.ended.answer,
        rightEnter: rightEnter.ended.answer,
      },
      { focused: ['ask-ok'], intents: ['glitch-positive', 'glitch-neutral'], enter: true, rightEnter: false },
      'the positive ask'
    );
  },
};
