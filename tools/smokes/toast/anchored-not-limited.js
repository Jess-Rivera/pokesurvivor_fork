// The stack's limit counts stacked toasts only (#209, Base UI's two managers): as many stacked toasts as the limit and
// one anchored toast all show, and none is limited. The limit is the store's.
'use strict';
const { MENU } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');
const { readToasts, readToastRules } = require('../lib/toast.js');

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    const { limit } = await readToastRules(page);
    await page.evaluate((stackedCount) => {
      for (let index = 0; index < stackedCount; index++) G.UI.toast('Smoke stacked ' + (index + 1), 0);
      const anchor = document.createElement('button');
      anchor.textContent = 'Smoke anchor';
      anchor.style.cssText = 'position: fixed; left: 50%; top: 50%';
      document.body.appendChild(anchor);
      G.UI.toast('Smoke anchored', 0, '', { anchor });
    }, limit);
    const shown = await readToasts(page);
    expectState(
      {
        stacked: shown.filter((toast) => !toast.anchored).length,
        anchored: shown.filter((toast) => toast.anchored).length,
        limited: shown.filter((toast) => toast.limited).length,
      },
      { stacked: limit, anchored: 1, limited: 0 },
      'the toasts shown'
    );
  },
};
