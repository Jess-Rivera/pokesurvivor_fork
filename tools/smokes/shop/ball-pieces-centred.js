// Main Menu Shop, Pokeballs (#128 S6): each card's button.glitch is narrower than its card, centred on it, inside it,
// its label inside the button; every ball, on a card and in a well, has its filled pixels centred on its picture box
// or well (measured from the sprite strip's own pixels, within half an art pixel).
'use strict';
const { openBalls } = require('../lib/shop-balls.js');
const { expectState } = require('../lib/expect.js');

module.exports = {
  async run(page) {
    await openBalls(page, 0);
    const look = await page.evaluate(async () => {
      const pane = document.querySelector('.shop-balls-pane'),
        rect = (element) => element.getBoundingClientRect(),
        screenScale = rect(pane).width / pane.offsetWidth;
      const buttonsFit = [...pane.querySelectorAll('.shop-card')].every((card) => {
        const cardBox = rect(card),
          host = rect(card.querySelector('.shop-button')),
          button = rect(card.querySelector('.shop-button button')),
          label = rect(card.querySelector('.shop-button button span'));
        const centreGap = Math.abs(host.left + host.width / 2 - (cardBox.left + cardBox.width / 2));
        return (
          host.width < cardBox.width && centreGap <= 1 && host.bottom <= cardBox.bottom && label.width <= button.width
        );
      });
      // a strip frame's filled pixels, in art pixels [left, top, right, bottom)
      const strips = {};
      async function filledBox(url, frame, frameSize) {
        if (!strips[url]) {
          const image = new Image();
          image.src = url;
          await image.decode();
          const canvas = document.createElement('canvas');
          canvas.width = image.width;
          canvas.height = image.height;
          const context = canvas.getContext('2d');
          context.drawImage(image, 0, 0);
          strips[url] = context;
        }
        const data = strips[url].getImageData(frame * frameSize, 0, frameSize, frameSize).data;
        let left = frameSize,
          top = frameSize,
          right = 0,
          bottom = 0;
        for (let y = 0; y < frameSize; y++)
          for (let x = 0; x < frameSize; x++)
            if (data[(y * frameSize + x) * 4 + 3]) {
              left = Math.min(left, x);
              top = Math.min(top, y);
              right = Math.max(right, x + 1);
              bottom = Math.max(bottom, y + 1);
            }
        return { left, top, right, bottom };
      }
      const frameSize = G.BALL_SPRITES.size,
        misses = [];
      const sprites = pane.querySelectorAll('.shop-card-icon .catch-ball, .shop-belt-slot .catch-ball');
      for (const sprite of sprites) {
        const style = getComputedStyle(sprite),
          url = style.backgroundImage.slice(5, -2),
          drawn = sprite.offsetWidth,
          frame = Math.round(-parseFloat(style.backgroundPositionX) / drawn),
          flipped = style.transform !== 'none' && new DOMMatrix(style.transform).a < 0,
          box = await filledBox(url, frame, frameSize),
          at = rect(sprite),
          artPixel = at.width / frameSize;
        const middleX = (box.left + box.right) / 2,
          seenX = flipped ? at.right - middleX * artPixel : at.left + middleX * artPixel,
          seenY = at.top + ((box.top + box.bottom) / 2) * artPixel;
        const well = sprite.closest('.shop-belt-slot');
        let target;
        if (well) target = { x: rect(well).left + rect(well).width / 2, y: rect(well).top + rect(well).height / 2 };
        else {
          const picture = rect(sprite.closest('.shop-card-icon')),
            half = (drawn / 2) * screenScale; // the picture box is the ball's own drawn size
          target = { x: picture.left + half, y: picture.top + half };
        }
        if (Math.max(Math.abs(seenX - target.x), Math.abs(seenY - target.y)) > artPixel / 2 + 0.5)
          misses.push(url.split('/').pop() + ' frame ' + frame);
      }
      return { buttonsFit, measured: sprites.length > 0, misses };
    });
    expectState(look, { buttonsFit: true, measured: true, misses: [] }, 'the card buttons and the balls');
  },
};
