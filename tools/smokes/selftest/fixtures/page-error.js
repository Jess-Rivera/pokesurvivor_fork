// Self-test fixture (#213): raises an uncaught error inside the page, so the runner must fail it.
'use strict';
module.exports = {
  async run(page) {
    await page.evaluate(() =>
      setTimeout(() => {
        throw new Error('fixture page error');
      }, 0)
    );
    await page.waitForTimeout(200);
  },
};
