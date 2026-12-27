// tools/smokes/lib/run-info.js: steps the pause menu's Run Info tests share (#213, from #91-2, map 91c; spec
// docs/specs/ui/pause-menu.md). The panel reads the run when the menu opens, so each seed is followed by a reopen.
'use strict';
const { MENU, openMenuRun, reopenPauseMenu } = require('./pause-menu.js');
const { waitFrames } = require('./setup.js');

/** The Run Info panel: its title, section titles, rows (label to value) and the value classes, its scroll position,
 *  whether the body overflows, the header's top and the scroll bar thumb's centre. */
function readRunInfo(page) {
  return page.evaluate(() => {
    const panel = document.querySelector('.pm-info'),
      body = panel.querySelector('.hud-scroll-box'),
      rows = {},
      tones = {};
    for (const row of panel.querySelectorAll('.pm-info-row')) {
      const label = row.querySelector('.pm-info-label').textContent.trim(),
        value = row.querySelector('.pm-info-value');
      rows[label] = value.textContent.trim();
      tones[label] = value.className;
    }
    const thumb = panel.querySelector('.hud-scroll-thumb'),
      thumbBox = thumb ? thumb.getBoundingClientRect() : null;
    return {
      title: panel.querySelector('.pm-info-run').textContent.trim(),
      sections: [...panel.querySelectorAll('.pm-info-title')].map((title) => title.textContent.trim()),
      rows,
      tones,
      scrollTop: body.scrollTop,
      overflows: body.scrollHeight > body.clientHeight + 1,
      headerTop: Math.round(panel.querySelector('.pm-info-header').getBoundingClientRect().top),
      thumb: thumbBox ? { x: thumbBox.left + thumbBox.width / 2, y: thumbBox.top + thumbBox.height / 2 } : null,
    };
  });
}

/** Starts the menu run, seeds Run Info with a G.Debug.runinfo preset ('full', 'empty' or 'tie') and a Region Best
 *  argument (G.Debug.regionbest), opens the menu and reads the panel. */
async function openSeededRunInfo(page, preset, regionBest = 'clear') {
  await openMenuRun(page);
  await page.evaluate(
    ({ runInfoPreset, regionBestArgument }) => {
      G.Debug.runinfo(runInfoPreset);
      G.Debug.regionbest(regionBestArgument);
    },
    { runInfoPreset: preset, regionBestArgument: regionBest }
  );
  await reopenPauseMenu(page);
  await waitFrames(page, MENU.settledFrames); // the scroll bar is placed a frame after the panel is drawn
  return readRunInfo(page);
}

/** The lowest-slot member's name and first move (the 'full' preset's Biggest hit and Most faints name it). */
const readLead = (page) =>
  page.evaluate(() => {
    const lead = G.Game.roster.slice().sort((first, second) => first.teamSlot - second.teamSlot)[0];
    return { name: lead.mon.name, move: lead.moves[0].name };
  });

module.exports = { readRunInfo, openSeededRunInfo, readLead };
