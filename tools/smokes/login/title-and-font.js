// Login (onboarding 2026-11-05, #37): a first launch shows the login screen; its title reads PokeSwarm in the menu
// title font, Michroma (loaded), and fits inside the login box; no stylesheet names Korataki (a personal-use licence);
// no PokeSurvivor name, subtitle or official-site line is left.
'use strict';
const { firstLaunch } = require('../lib/first-launch.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await firstLaunch(page);
    const screen = await page.evaluate(() => {
      const login = document.getElementById('scr-login'),
        title = login.querySelector('.logo .t1');
      return {
        title: title.textContent.trim(),
        michromaFont: /michroma/i.test(getComputedStyle(title).fontFamily),
        michromaLoaded: document.fonts.check('16px Michroma'),
        titleFits: title.scrollWidth <= title.clientWidth,
        korataki: [...document.styleSheets].some((sheet) => {
          try {
            return [...sheet.cssRules].some((rule) => /korataki/i.test(rule.cssText));
          } catch (error) {
            return false; // a sheet the page may not read
          }
        }),
        oldName: /pok[eé]\s?survivor/i.test(login.textContent),
        subtitle: !!login.querySelector('.logo .t2'),
        officialLine: !!login.querySelector('.login-official'),
      };
    });
    expectState(
      screen,
      {
        title: 'PokeSwarm',
        michromaFont: true,
        michromaLoaded: true,
        titleFits: true,
        korataki: false,
        oldName: false,
        subtitle: false,
        officialLine: false,
      },
      'the login screen'
    );
  },
};
