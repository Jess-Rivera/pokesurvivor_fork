// Ask dialog (decisions 2026-11-19-155-dialog-clean-cancel-state-and-input-modes, 2026-11-20-155-dialog-answers-never-
// share-an-intent): a negative ask (the default) is modal.dialog on panel.clean and opens focused on its neutral
// back-out, its confirm red; Enter and Space press the focus (No), Left then Enter confirms, Esc cancels; each closes it.
'use strict';
const { ASK, answerByKeys } = require('../lib/ask.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    const enter = await answerByKeys(page, ['Enter'], ASK.question);
    expectState(
      enter.opened,
      { answer: 'open', open: true, focused: ['ask-no'], intents: ['glitch-negative', 'glitch-neutral'], clean: true },
      'the negative ask as it opens'
    );
    const answers = {
      enter: enter.ended.answer,
      space: (await answerByKeys(page, ['Space'], ASK.question)).ended.answer,
      leftEnter: (await answerByKeys(page, ['ArrowLeft', 'Enter'], ASK.question)).ended.answer,
      escape: (await answerByKeys(page, ['Escape'], ASK.question)).ended.answer,
      open: await page.evaluate(() => G.UI.isOpen('scr-ask')),
    };
    expectState(answers, { enter: false, space: false, leftEnter: true, escape: false, open: false }, 'the answers');
  },
};
