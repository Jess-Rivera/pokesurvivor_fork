// The full Run Info panel scrolls under a pinned header (#91-2, DD1): it overflows, shows its bar and opens at the top;
// dragging the bar scrolls the body while the header stays put; it reopens at the top; the wheel scrolls it too.
'use strict';
const { MENU, reopenPauseMenu } = require('../lib/pause-menu.js');
const { openSeededRunInfo, readRunInfo } = require('../lib/run-info.js');
const { pollUntil } = require('../lib/setup.js');
const { expectState } = require('../lib/expect.js');

const DRAG = Object.freeze({ distancePx: 120, steps: 4 });
const WHEEL_PX = 400;

const scrolled = (page, how) =>
  pollUntil(
    page,
    () => readRunInfo(page),
    (info) => info.scrollTop > 0,
    'the body to scroll by ' + how
  );

module.exports = {
  viewport: MENU.viewport,
  async run(page) {
    const opened = await openSeededRunInfo(page, 'full');
    const { thumb, headerTop } = opened;
    await page.mouse.move(thumb.x, thumb.y);
    await page.mouse.down();
    await page.mouse.move(thumb.x, thumb.y + DRAG.distancePx, { steps: DRAG.steps });
    await page.mouse.up();
    const dragged = await scrolled(page, 'the bar');
    await reopenPauseMenu(page);
    const reopened = await readRunInfo(page);
    const bodyCentre = await page.evaluate(() => {
      const box = document.querySelector('.pm-info .hud-scroll-box').getBoundingClientRect();
      return { x: box.left + box.width / 2, y: box.top + box.height / 2 };
    });
    await page.mouse.move(bodyCentre.x, bodyCentre.y);
    await page.mouse.wheel(0, WHEEL_PX);
    const wheeled = await scrolled(page, 'the wheel');
    expectState(
      {
        opened: { overflows: opened.overflows, bar: !!thumb, scrollTop: opened.scrollTop },
        dragged: { scrolls: dragged.scrollTop > 0, headerTop: dragged.headerTop },
        reopenedScrollTop: reopened.scrollTop,
        wheeled: { scrolls: wheeled.scrollTop > 0, headerTop: wheeled.headerTop },
      },
      {
        opened: { overflows: true, bar: true, scrollTop: 0 },
        dragged: { scrolls: true, headerTop },
        reopenedScrollTop: 0,
        wheeled: { scrolls: true, headerTop },
      },
      'Run Info scrolling'
    );
  },
};
