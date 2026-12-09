// Ask dialog: a second ask while one is open cancels the first (it answers false) and shows itself; Enter then
// answers the second (a positive ask, so true).
'use strict';
const { tapKey, waitUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await tapKey(page, 'Shift');
    await page.evaluate(() => {
      window.firstAnswer = 'open';
      window.secondAnswer = 'open';
      G.UI.ask('First?').then((answer) => (window.firstAnswer = answer));
      G.UI.ask('Second?', { intent: 'positive' }).then((answer) => (window.secondAnswer = answer));
    });
    await waitUntil(page, () => G.UI.isOpen('scr-ask'));
    const shown = await page.evaluate(() => document.getElementById('ask-msg').textContent);
    await tapKey(page, 'Enter');
    const answers = await page.evaluate(() => ({ first: window.firstAnswer, second: window.secondAnswer }));
    expectState({ shown, answers }, { shown: 'Second?', answers: { first: false, second: true } }, 'two asks');
  },
};
