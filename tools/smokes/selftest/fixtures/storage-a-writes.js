// Self-test fixture (#213): leaves a value in localStorage; storage-b-expects-clean must not see it.
'use strict';
module.exports = {
  async run(page) {
    await page.evaluate(() => localStorage.setItem('selftestLeak', 'left behind'));
  },
};
