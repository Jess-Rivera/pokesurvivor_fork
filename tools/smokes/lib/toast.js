// tools/smokes/lib/toast.js: how the toast tests read the toasts (#209). The layer (G.Lib.ToastLayer) draws each
// toast as a .toast in one of two viewports, [data-toast-stack] and [data-toast-anchored]. A toast carries
// data-toast-id (the id G.UI.toast returns), data-tone, data-limited past the stack's limit, data-ending-style while
// its exit plays, and while shown data-toast-order (0 for the newest, across both viewports). Its words are
// .toast-title and .toast-description; [data-toast-action] and [data-toast-close] are its buttons. Every read waits
// one frame first, since the layer draws on the frame after a change. Never write to a toast node: Preact owns them.
'use strict';
const { waitFrames, pollUntil, waitUntil } = require('./setup.js');

const TOAST_TEST = Object.freeze({
  madeUpMs: 2000, // a caller's time no rule sets, past the stack's 500 ms slide in, for toasts that must run out
  timingLimitMs: 8000, // under the runner's 10 s per test, past the longest default toast
  pixelSlack: 1, // a box edge rounds to the pixel
});
// for reads inside a page.evaluate, passed in as its argument: the newest shown toast (only shown toasts carry
// data-toast-order) and its words
const NEWEST_TOAST = '.toast[data-toast-order="0"]';
const NEWEST_TOAST_TEXT = NEWEST_TOAST + ' .toast-description';

/** The toasts shown, newest first: { text, title, tone, anchored, limited }. */
async function readToasts(page) {
  await waitFrames(page, 1);
  return page.evaluate(() =>
    [...document.querySelectorAll('.toast[data-toast-order]:not([data-ending-style])')]
      .sort((first, second) => first.dataset.toastOrder - second.dataset.toastOrder)
      .map((toast) => {
        const title = toast.querySelector('.toast-title');
        return {
          text: toast.querySelector('.toast-description').textContent.trim(),
          title: title ? title.textContent.trim() : '',
          tone: toast.dataset.tone,
          anchored: !!toast.closest('[data-toast-anchored]'),
          limited: toast.hasAttribute('data-limited'),
        };
      })
  );
}

/** The newest shown toast's text, or null with none shown. */
async function newestToastText(page) {
  const shown = await readToasts(page);
  return shown.length ? shown[0].text : null;
}

/** Waits until the newest toast has finished sliding in (its starting style gone, no animation running), so a
 *  pointer step lands where the toast stays. Playwright's own wait for a still element can pass during the two frames
 *  a new toast holds its starting place below the window, and the toast then slides out from under the pointer. */
const waitForToastSettled = (page) =>
  waitUntil(
    page,
    (newest) => {
      const toast = document.querySelector(newest);
      return !!toast && !toast.hasAttribute('data-starting-style') && !toast.getAnimations({ subtree: true }).length;
    },
    NEWEST_TOAST
  );

/**
 * The newest shown toast read against an anchor (a selector): its text, whether it is an anchored toast, and whether
 * it sits by that anchor: lined up with it on one axis, and on the other its nearest edge no further than the
 * tooltip's gap (G.Lib.TooltipLayer TOOLTIP.gap, read off the game; a screen drawn smaller makes it less). Null when
 * none shows. Wait for waitForToastSettled first, since an anchored toast grows in from smaller.
 */
function readToastByAnchor(page, anchorSelector) {
  return page.evaluate(
    ({ newest, anchorAt, slack }) => {
      const toast = document.querySelector(newest),
        anchor = document.querySelector(anchorAt);
      if (!toast || !anchor) return null;
      const toastBox = toast.getBoundingClientRect(),
        anchorBox = anchor.getBoundingClientRect();
      const gapAcross = Math.max(0, anchorBox.left - toastBox.right, toastBox.left - anchorBox.right),
        gapAlong = Math.max(0, anchorBox.top - toastBox.bottom, toastBox.top - anchorBox.bottom);
      return {
        text: toast.querySelector('.toast-description').textContent.trim(),
        anchored: !!toast.closest('[data-toast-anchored]'),
        byAnchor:
          Math.min(gapAcross, gapAlong) === 0 &&
          Math.max(gapAcross, gapAlong) <= G.Lib.TooltipLayer.TOOLTIP.gap + slack,
      };
    },
    { newest: NEWEST_TOAST, anchorAt: anchorSelector, slack: TOAST_TEST.pixelSlack }
  );
}

/** Waits until no toast shows (each has run out or been closed); `what` names the wait in a timeout's reason. */
const waitForNoToasts = (page, what) =>
  pollUntil(
    page,
    () => readToasts(page),
    (shown) => shown.length === 0,
    what
  );

/** Closes every shown toast through G.UI.closeToast, so the next one a step raises is the only one shown (a smoke
 *  never writes to a toast node: Preact owns them). */
const closeShownToasts = (page) =>
  page.evaluate(() =>
    document.querySelectorAll('.toast[data-toast-order]').forEach((toast) => G.UI.closeToast(toast.dataset.toastId))
  );

/** The store's rules and the layer's edge, read off the game (never copied into a test). */
const readToastRules = (page) =>
  page.evaluate(() => ({ ...G.Lib.ToastStore.RULES, edge: G.Lib.ToastLayer.TOAST.edge }));

/** Lets ms of page time pass, a frame at a time: for showing a toast stays past the time it would have run out. */
const letPageTimePass = (page, ms) =>
  page.evaluate(async (waitMs) => {
    const until = performance.now() + waitMs;
    while (performance.now() < until) await new Promise((resolve) => requestAnimationFrame(resolve));
  }, ms);

/**
 * Whether a toast that took tookMs to stop showing, designed to last designedMs, ended on time: no sooner, and within
 * slackFrames page frames after its time. Frames are counted, not measured, so one long frame under load (a stall in a
 * busy parallel run) counts as one frame, not as its length. frameStamps: timeToasts' frame times, the raise first.
 */
function endedOnTime(tookMs, designedMs, frameStamps, slackFrames) {
  const raisedAt = frameStamps[0],
    framesLate = frameStamps.filter((stamp) => stamp - raisedAt > designedMs && stamp - raisedAt <= tookMs).length;
  return tookMs >= designedMs && framesLate <= slackFrames;
}

/** The longest gap between two frames in frameStamps, ms (for a timing failure's reason). */
const longestFrameMs = (frameStamps) =>
  Math.max(0, ...frameStamps.slice(1).map((stamp, index) => stamp - frameStamps[index]));

/**
 * Raises toasts in one frame and times each until it stops showing. raises: [{ text, ms, anchored }] (ms left out for
 * the default; an anchored one is anchored to a button the page adds for it). Returns { took, frameStamps }: each
 * toast's ms from the raise to the frame it stopped showing (null if it never did), and the frame times, for
 * endedOnTime.
 */
function timeToasts(page, raises) {
  return page.evaluate(
    async ({ raiseList, limitMs }) => {
      const anchor = document.createElement('button');
      anchor.textContent = 'Smoke anchor';
      anchor.style.cssText = 'position: fixed; left: 50%; top: 50%';
      document.body.appendChild(anchor);
      const startedAt = performance.now(),
        frameStamps = [startedAt];
      const ids = raiseList.map((raise) =>
        G.UI.toast(raise.text, raise.ms, '', raise.anchored ? { anchor } : undefined)
      );
      const seen = ids.map(() => false),
        took = ids.map(() => null);
      const isShown = (id) => {
        const toast = document.querySelector('.toast[data-toast-id="' + CSS.escape(id) + '"]');
        return !!toast && !toast.hasAttribute('data-ending-style');
      };
      while (took.includes(null) && performance.now() - startedAt < limitMs) {
        await new Promise((resolve) => requestAnimationFrame(resolve));
        const now = performance.now();
        frameStamps.push(now);
        ids.forEach((id, index) => {
          if (isShown(id)) seen[index] = true;
          else if (seen[index] && took[index] === null) took[index] = now - startedAt;
        });
      }
      anchor.remove();
      return { took, frameStamps };
    },
    { raiseList: raises, limitMs: TOAST_TEST.timingLimitMs }
  );
}

module.exports = {
  TOAST_TEST,
  NEWEST_TOAST,
  NEWEST_TOAST_TEXT,
  readToasts,
  newestToastText,
  waitForToastSettled,
  readToastByAnchor,
  waitForNoToasts,
  closeShownToasts,
  readToastRules,
  letPageTimePass,
  timeToasts,
  endedOnTime,
  longestFrameMs,
};
