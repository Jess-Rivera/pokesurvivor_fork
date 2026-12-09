// The shared toast (G.UI.toast, G.Lib.Toast): the plain tone has the grey.panel body and the teal.base edge, and the
// bad tone keeps that shape with the red.base edge. The colours are read off the Unified tokens, not copied.
'use strict';
const { MENU } = require('../lib/pause-menu.js');
const { expectState } = require('../lib/expect.js');

/** Shows a toast in `tone` and reads its body and edge, with the token colours they should be. */
const readToast = (page, tone) =>
  page.evaluate(async (toastTone) => {
    const id = G.UI.toast('Smoke check', 0, toastTone);
    await new Promise((resolve) => requestAnimationFrame(resolve));
    const probe = document.createElement('div');
    probe.style.cssText =
      'position: absolute; background: var(--color-grey-panel); border: 1px solid var(--color-teal-base);' +
      ' color: var(--color-red-base)';
    document.body.appendChild(probe);
    const tokens = getComputedStyle(probe),
      style = getComputedStyle(document.querySelector('.toast[data-toast-id="' + CSS.escape(id) + '"]'));
    const reading = {
      body: style.backgroundColor === tokens.backgroundColor,
      edge: style.borderTopColor,
      teal: tokens.borderTopColor,
      red: tokens.color,
    };
    probe.remove();
    return reading;
  }, tone);

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    const plain = await readToast(page, undefined);
    const bad = await readToast(page, 'bad');
    expectState(
      { plain: { body: plain.body, tealEdge: plain.edge === plain.teal }, bad: { redEdge: bad.edge === bad.red } },
      { plain: { body: true, tealEdge: true }, bad: { redEdge: true } },
      'the toast tones'
    );
  },
};
