// Without ?dev the run trace (#124, #166) stays out of the shipped game: while a run plays nothing is traced, and
// G.Debug.runTrace refuses.
'use strict';
const { startTestRun, runClockMoves } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  devTools: false,
  async run(page) {
    await startTestRun(page);
    const clockMoves = await runClockMoves(page);
    const trace = await page.evaluate(() => ({
      refuses: G.Debug.runTrace() === false,
      runsTraced: G.Debug.runTrace.runs.length,
    }));
    expectState({ clockMoves, ...trace }, { clockMoves: true, refuses: true, runsTraced: 0 }, 'a run without ?dev');
  },
};
