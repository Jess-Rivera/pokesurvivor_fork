// Self-test fixture (#213): the file:// origin boots the game too (how Jess plays).
'use strict';
module.exports = {
  origin: 'file',
  async run(page) {
    const address = page.url();
    if (!address.startsWith('file:')) throw new Error('expected a file:// page, got ' + address);
  },
};
