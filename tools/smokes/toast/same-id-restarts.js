// The same id again updates the toast in place and restarts its timer: one toast, not two, showing the new words, and
// still showing past the first raise's time (#209, Base UI's upsert). Tests the mechanism the updater's countdown and
// the sell prompt use, not those callers.
'use strict';
const { MENU } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');
const { TOAST_TEST, readToasts, letPageTimePass } = require('../lib/toast.js');

const raiseWithId = (page, text) =>
  page.evaluate(({ words, ms }) => G.UI.toast(words, ms, '', { id: 'smoke-same' }), {
    words: text,
    ms: TOAST_TEST.madeUpMs,
  });

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    await raiseWithId(page, 'Smoke first');
    await letPageTimePass(page, TOAST_TEST.madeUpMs / 2);
    await raiseWithId(page, 'Smoke second');
    await letPageTimePass(page, (TOAST_TEST.madeUpMs * 3) / 4); // past the first raise's time, inside the second's
    expectState(
      (await readToasts(page)).map((toast) => toast.text),
      ['Smoke second'],
      'the toasts shown past the first raise'
    );
  },
};
