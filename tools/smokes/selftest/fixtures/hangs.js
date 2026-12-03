// Self-test fixture (#213): never finishes, so the runner's time limit must fail it.
'use strict';
module.exports = {
  run: () => new Promise(() => {}),
};
