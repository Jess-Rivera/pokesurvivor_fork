// dev.html opened from disk (file://, how Jess plays) boots to the game's start with a guest save and no page error,
// console error or failed request. The served origin used by every other test cannot catch file://-only breaks.
// The removed Pokedex, News and Support screens (#241, #242) leave no markup, title button or Settings link behind.
'use strict';
const { expectState } = require('../lib/expect.js');

module.exports = {
  origin: 'file',
  async run(page) {
    const start = await page.evaluate(() => ({
      protocol: location.protocol,
      hasSave: !!G.DB.save,
      pressToStartShowing: !document.getElementById('tap-start').classList.contains('hidden'),
    }));
    expectState(start, { protocol: 'file:', hasSave: true, pressToStartShowing: false }, 'booted from disk');
    const removedLeftovers = await page.evaluate(() => {
      G.SettingsUI.open('about');
      const found = ['scr-dex', 'scr-news', 'scr-support', 'btn-news', 'btn-support', 'set-news'].filter((id) =>
        document.getElementById(id)
      );
      G.SettingsUI.close();
      return found;
    });
    expectState(removedLeftovers, [], 'removed screens, buttons and links still in the page');
  },
};
