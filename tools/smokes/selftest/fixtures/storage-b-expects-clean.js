// Self-test fixture (#213): runs after storage-a-writes (same lane, name order) and must find clean storage.
'use strict';
module.exports = {
  async run(page) {
    const leaked = await page.evaluate(() => localStorage.getItem('selftestLeak'));
    if (leaked !== null) throw new Error('storage leaked between tests: ' + leaked);
  },
};
