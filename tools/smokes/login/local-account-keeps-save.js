// Local accounts (#262): an account made on the login screen keeps its save and its missions through a reload and
// through signing out and in; a wrong password is refused; a deleted account takes its save with it; a guest writes no
// save. Everything stays in this browser's storage.
'use strict';
const { firstLaunch, reloadPastStart } = require('../lib/first-launch.js');
const { expectState } = require('../lib/expect.js');

const ACCOUNT = { name: 'AshLocal', password: 'pikachu' };
const COINS = 4321;

/** What the store holds now, and the storage keys that belong to accounts. */
const readStore = (page) =>
  page.evaluate(() => ({
    user: G.DB.user,
    coins: G.DB.save && G.DB.save.coins,
    dailyProgress: G.DB.save && G.DB.save.missions.daily && G.DB.save.missions.daily.map((mission) => mission.prog),
    keys: Object.keys(localStorage)
      .filter((key) => /^ps\.(save|session|accounts)/.test(key))
      .sort(),
  }));

module.exports = {
  async run(page) {
    await firstLaunch(page);
    await page.click('#scr-login .tab[data-tab="register"]');
    await page.fill('#f-user', ACCOUNT.name);
    await page.fill('#f-pass', ACCOUNT.password);
    await page.click('#btn-auth');
    await page.waitForFunction(() => G.DB.loggedIn);
    await page.evaluate((coins) => {
      G.DB.save.coins = coins;
      G.Progress.ensure(G.DB.save);
      G.DB.save.missions.daily.forEach((mission, index) => (mission.prog = index + 1));
      G.DB.commit();
    }, COINS);
    const kept = {
      user: ACCOUNT.name,
      coins: COINS,
      dailyProgress: [1, 2, 3],
      keys: ['ps.accounts', 'ps.save.ashlocal', 'ps.session'],
    };

    await reloadPastStart(page);
    await page.evaluate(() => G.Progress.ensure(G.DB.save));
    expectState(await readStore(page), kept, 'the account after a reload');

    await page.evaluate(() => G.DB.logout());
    expectState(
      await readStore(page),
      { user: null, coins: null, dailyProgress: null, keys: ['ps.accounts', 'ps.save.ashlocal'] },
      'signed out'
    );
    const refused = await page.evaluate(({ name }) => G.DB.login(name, 'wrong').then((result) => result.ok), ACCOUNT);
    expectState(refused, false, 'a wrong password');
    await page.evaluate(({ name, password }) => G.DB.login(name, password), ACCOUNT);
    expectState(await readStore(page), kept, 'the account after signing in again');

    await page.evaluate(({ password }) => G.DB.deleteAccount(password), ACCOUNT);
    expectState(
      await readStore(page),
      { user: null, coins: null, dailyProgress: null, keys: ['ps.accounts'] },
      'the account after its delete'
    );
    const guestSaved = await page.evaluate(() => {
      G.DB.playAsGuest();
      return G.DB.commit();
    });
    expectState(guestSaved, false, 'a guest commit');
    expectState((await readStore(page)).keys, ['ps.accounts'], 'the storage after a guest commit');
  },
};
