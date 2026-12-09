// tools/smokes/lib/ask.js: steps the shared ask dialog (G.UI.ask, #scr-ask) tests share (#213).
'use strict';
const { waitUntil, tapKey } = require('./setup.js');

const ASK = Object.freeze({
  question: { title: 'Test', ok: 'Yes', cancel: 'No', note: 'A note.' },
});

/** Opens an ask; its answer lands in window.askAnswer ('open' until answered). */
async function openAsk(page, options) {
  await page.evaluate((askOptions) => {
    window.askAnswer = 'open';
    G.UI.ask('Is this a test?', askOptions).then((answer) => (window.askAnswer = answer));
  }, options);
  await waitUntil(page, () => G.UI.isOpen('scr-ask'));
}

/** The answer so far, whether the dialog is open, which button shows its focus, each button's intent, the look. */
function readAsk(page) {
  return page.evaluate(() => {
    const buttonOf = (id) => document.querySelector('#' + id + ' .glitch-button');
    return {
      answer: window.askAnswer,
      open: G.UI.isOpen('scr-ask'),
      focused: ['ask-ok', 'ask-no'].filter((id) => buttonOf(id) && buttonOf(id).classList.contains('focused')),
      intents: ['ask-ok', 'ask-no'].map((id) =>
        buttonOf(id)
          ? [...buttonOf(id).classList].find((name) => /^glitch-(neutral|negative|positive)$/.test(name))
          : null
      ),
      clean: !!document.querySelector('#scr-ask .modal-dialog.panel-clean'),
    };
  });
}

/** Opens an ask with the keys in use, presses the keys, and returns how it opened and how it ended. */
async function answerByKeys(page, keys, options) {
  await tapKey(page, 'Shift');
  await openAsk(page, options);
  const opened = await readAsk(page);
  for (const key of keys) await tapKey(page, key);
  return { opened, ended: await readAsk(page) };
}

module.exports = { ASK, openAsk, readAsk, answerByKeys };
