// tools/smokes/lib/expect.js: how a smoke test states what right looks like (#213, rule 2). A test reads the state it
// cares about as plain values and compares it with the exact expected values; any difference fails the test with
// both sides in the reason.
'use strict';
const { isDeepStrictEqual } = require('util');

/** Fails the test unless actual equals expected exactly (deep, strict). `what` names the step in the reason. */
function expectState(actual, expected, what) {
  if (isDeepStrictEqual(actual, expected)) return;
  throw new Error(what + ': expected ' + JSON.stringify(expected) + ', got ' + JSON.stringify(actual));
}

module.exports = { expectState };
