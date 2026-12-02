// tools/smoke-tooltip-checks.js: the tooltip checks the headless smokes share (#102, decision
// 2026-12-01-102-tooltips-modelled-on-base-ui). Not a smoke itself: smoke-ui and the
// runner's catch and pause-inventory tests require it and pass their own Playwright page.
//   hoverTooltip(page, selector, { index, lapse }): rests the mouse on an anchor past the Tooltip Delay and reads it.
//   readTooltip(page, anchor): the open tooltip (null when none), measured against its anchor when one is given.
//   tooltipProblems(tip): what is wrong with a read tooltip, as short phrases (empty when it is right): it must be in
//     the page's one layer, fully inside the window, on top across its box, on top of its anchor unless top had no
//     room, and show no lang-en.js key (no Spanish).
//   lapseWarmWindow(page): the mouse off every anchor long enough that the next tooltip waits the delay again.
'use strict';

const TOOLTIP_CHECK = Object.freeze({
  gap: 8, // anchor to tooltip at the screen's own scale (G.Lib.TooltipLayer's TOOLTIP.gap)
  edgePadding: 5, // window pixels kept clear (TOOLTIP.edgePadding)
  warmLapseMs: 700, // past the 600 ms warm window
  settleMs: 250, // past the 150 ms open animation
  restPoint: { x: 2, y: 2 }, // a window corner with no anchor
  slackPx: 1, // rounding allowed on the window edges and the side test
});
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

/** The Tooltip Delay setting in milliseconds. */
const tooltipDelayMs = (page) => page.evaluate(() => Math.round(+G.Settings.get('cursorTooltipDelay') * 1000));

async function lapseWarmWindow(page) {
  await page.mouse.move(TOOLTIP_CHECK.restPoint.x, TOOLTIP_CHECK.restPoint.y);
  await sleep(TOOLTIP_CHECK.warmLapseMs);
}

/**
 * The open tooltip, or null. anchor: a selector (its first match) or { selector, index }; with one, the reading says
 * which side of it the tooltip opened on and whether its top side had room.
 */
function readTooltip(page, anchor) {
  const anchorArgs = typeof anchor === 'string' ? { selector: anchor, index: 0 } : anchor || null;
  return page.evaluate(
    ({ anchorArgs, check }) => {
      const tip = document.querySelector('.hud-tip-layer .hud-tip:not(.is-closing)');
      if (!tip) return null;
      const box = tip.getBoundingClientRect();
      tip.style.pointerEvents = 'auto'; // elementFromPoint skips pointer-events: none
      let covered = 0,
        sampled = 0;
      for (let across = 0.02; across < 1; across += 0.08)
        for (let down = 0.1; down < 1; down += 0.2) {
          const x = box.left + box.width * across,
            y = box.top + box.height * down;
          if (x < 0 || y < 0 || x >= innerWidth || y >= innerHeight) continue;
          sampled++;
          if (!tip.contains(document.elementFromPoint(x, y))) covered++;
        }
      tip.style.pointerEvents = '';
      const name = tip.querySelector('.hud-tip-name'),
        nameIcon = tip.querySelector('.hud-tip-name-icon'),
        lines = [...tip.querySelectorAll('.hud-tip-line')].map((line) => line.textContent.trim()),
        texts = [name ? name.textContent.trim() : ''].concat(lines).filter(Boolean);
      const reading = {
        name: name ? name.textContent.trim() : '',
        // #145: the icon beside the name (a move's damage class), its file and whether it loaded
        nameIcon: nameIcon ? { src: nameIcon.getAttribute('src'), loaded: nameIcon.naturalWidth > 0 } : null,
        lines,
        text: tip.textContent,
        font: getComputedStyle(tip).fontFamily,
        // the page's one tooltip layer (decision 2026-11-16-one-universal-tooltip-layer): the body's last child, z 1000
        last:
          document.body.lastElementChild === tip.closest('.hud-tip-layer') &&
          getComputedStyle(tip.closest('.hud-tip-layer')).zIndex === '1000',
        covered,
        sampled,
        left: box.left,
        right: box.right,
        top: box.top,
        bottom: box.bottom,
        inside:
          box.left >= -check.slackPx &&
          box.top >= -check.slackPx &&
          box.right <= innerWidth + check.slackPx &&
          box.bottom <= innerHeight + check.slackPx,
        // a text the dictionary still translates is a lang-en.js key: Spanish on screen for an English reader
        langKeys: texts.filter((text) => G.T(text) !== text),
        side: null,
        topHadRoom: null,
      };
      if (!anchorArgs) return reading;
      const anchorElement = document.querySelectorAll(anchorArgs.selector)[anchorArgs.index || 0];
      if (!anchorElement) return reading;
      const anchorBox = anchorElement.getBoundingClientRect(),
        stage = anchorElement.closest('.pm-stage'),
        scale = stage && stage.offsetWidth ? stage.getBoundingClientRect().width / stage.offsetWidth : 1,
        slack = check.slackPx;
      const clearOf = {
        top: box.bottom <= anchorBox.top + slack,
        bottom: box.top >= anchorBox.bottom - slack,
        right: box.left >= anchorBox.right - slack,
        left: box.right <= anchorBox.left + slack,
      };
      reading.side = Object.keys(clearOf).find((side) => clearOf[side]) || 'over';
      reading.topHadRoom = anchorBox.top - check.gap * scale - box.height >= check.edgePadding - slack;
      return reading;
    },
    { anchorArgs, check: TOOLTIP_CHECK }
  );
}

/** Rests the mouse on an anchor (lapsing the warm window first unless lapse is false), waits the delay, reads it. */
async function hoverTooltip(page, selector, { index = 0, lapse = true } = {}) {
  if (lapse) await lapseWarmWindow(page);
  // the scroll event of scrollIntoView arrives a frame later and hides any tooltip (the panels' onScroll): let it
  // land before the mouse arrives
  const box = await page.evaluate(
    async ({ selector, index }) => {
      const element = document.querySelectorAll(selector)[index];
      if (!element) return null;
      element.scrollIntoView({ block: 'nearest' });
      for (let frame = 0; frame < 2; frame++) await new Promise((resolve) => requestAnimationFrame(resolve));
      const rect = element.getBoundingClientRect();
      return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    },
    { selector, index }
  );
  if (!box) return null;
  await page.mouse.move(box.x, box.y);
  await sleep((await tooltipDelayMs(page)) + TOOLTIP_CHECK.settleMs);
  return readTooltip(page, { selector, index });
}

/** What is wrong with a read tooltip, as short phrases; an empty list means it passes every shared check. */
function tooltipProblems(tip) {
  if (!tip) return ['no tooltip'];
  const problems = [];
  if (!tip.last) problems.push('not in the page layer');
  if (!tip.inside) problems.push('crosses the window edge');
  if (!tip.sampled || tip.covered) problems.push(tip.covered + ' points covered');
  if (tip.side && tip.side !== 'top' && tip.topHadRoom) problems.push('opened ' + tip.side + ' with room on top');
  if (tip.langKeys.length) problems.push('Spanish: ' + tip.langKeys.join(' | '));
  return problems;
}

module.exports = { TOOLTIP_CHECK, tooltipDelayMs, lapseWarmWindow, readTooltip, hoverTooltip, tooltipProblems };
