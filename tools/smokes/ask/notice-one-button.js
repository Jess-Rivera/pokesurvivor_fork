// Ask dialog: a notice (noCancel) has one neutral button and no cancel; the ids other code and tests click
// (ask-title, ask-msg, ask-note, ask-ok) sit on the dialog; Enter closes it.
'use strict';
const { openAsk } = require('../lib/ask.js');
const { tapKey, waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await tapKey(page, 'Shift');
    await openAsk(page, { title: 'Notice', ok: 'OK', note: 'A note.', noCancel: true });
    const parts = await page.evaluate(() => ({
      buttons: document.querySelectorAll('#scr-ask .modal-dialog .modal-button').length,
      neutral: !!document.querySelector('#ask-ok .glitch-neutral'),
      noCancel: !document.getElementById('ask-no'),
      idsOnDialog: ['ask-title', 'ask-msg', 'ask-note', 'ask-ok'].every((id) => {
        const element = document.getElementById(id);
        return !!element && !!element.closest('.modal-dialog');
      }),
    }));
    expectState(parts, { buttons: 1, neutral: true, noCancel: true, idsOnDialog: true }, 'the notice');
    await tapKey(page, 'Enter');
    await waitUntil(page, () => !G.UI.isOpen('scr-ask'));
  },
};
