// Move icons: every move's icon canvas is drawn and its HTML holds it, and the family badge (the corner pixel, in the
// badge's square or its yellow.base glyph since #218) shows exactly when G.MoveInfo gives the move a badge.
'use strict';
const { expectState } = require('../lib/expect.js');

const BADGE = Object.freeze({
  // the pixel the badge covers, on the small and the large (18 px) canvas; the square's colour (the glyph's comes from
  // the tokens, below)
  smallPixel: 10,
  largePixel: 12,
  largeWidth: 18,
  square: '#2b3454',
  minHtmlLength: 20,
});

module.exports = {
  async run(page) {
    const wrong = await page.evaluate((badge) => {
      const problems = [],
        colours = [badge.square, G.Tokens.color('color.yellow.base').toLowerCase()];
      for (const move of G.Moves.ALL) {
        const canvas = G.Icons.canvas('move:' + move.id),
          at = canvas.width === badge.largeWidth ? badge.largePixel : badge.smallPixel,
          pixel = canvas.getContext('2d').getImageData(at, at, 1, 1).data,
          hex = '#' + [pixel[0], pixel[1], pixel[2]].map((value) => value.toString(16).padStart(2, '0')).join('');
        if (!canvas.width || G.Icons.html('move:' + move.id, 16).length <= badge.minHtmlLength)
          problems.push(move.id + ' not drawn');
        else if (!!G.MoveInfo.badge(move.id) !== colours.includes(hex))
          problems.push(move.id + ' badge ' + (G.MoveInfo.badge(move.id) ? 'missing' : 'unexpected'));
      }
      return problems;
    }, BADGE);
    expectState(wrong, [], 'move icons');
  },
};
