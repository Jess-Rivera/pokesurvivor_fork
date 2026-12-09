// Self-test fixture (#213): fails on purpose by throwing, so the runner must report its reason.
'use strict';
module.exports = {
  async run() {
    throw new Error('fixture failure on purpose');
  },
};
