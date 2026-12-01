// Self-test fixture (#213): a look test with no approved image must fail, never approve itself.
'use strict';
const { compareLook } = require('../../lib/looks.js');

module.exports = {
  async run(page) {
    await compareLook(page, __filename);
  },
};
