// tools/smokes/lib/looks.js: look tests (#213). A look test screenshots the page and compares it pixel by pixel with
// its approved image, tools/smokes/looks/<area>/<test>.png (committed). The compare runs in the test's own browser on a
// canvas, so it needs no image library. Over the tolerance, the test fails and the expected, actual and diff images
// go to the OS temp folder. A test with no approved image fails; it never approves itself.
// With --update-looks (the runner sets SMOKES_UPDATE_LOOKS), each look test writes its new image instead and the
// runner writes a contact sheet (old beside new) for Jess to approve before the images are committed.
'use strict';
const fs = require('fs'),
  os = require('os'),
  path = require('path');

const LOOK = Object.freeze({
  channelTolerance: 24, // per colour channel out of 255: GPU anti-aliasing differs a little between runs
  maxDifferingShare: 0.001, // the share of pixels allowed past the channel tolerance
  approvedFolder: path.join(__dirname, '..', 'looks'),
  testsFolder: path.join(__dirname, '..'),
  tempFolder: path.join(os.tmpdir(), 'pokeswarm-smoke-looks'),
});
const updatedLooks = []; // { name, previousPath, newPath } for the contact sheet

const lookName = (testFile) => path.relative(LOOK.testsFolder, testFile).replace(/\\/g, '/').replace(/\.js$/, '');
const approvedPath = (name) => path.join(LOOK.approvedFolder, name + '.png');
const tempPath = (name, kind) => path.join(LOOK.tempFolder, name.replace(/\//g, '--') + '.' + kind + '.png');

/** Counts the pixels past the tolerance and draws a diff image (red where they differ), inside the browser. */
function comparePixels(comparePage, expectedImageBase64, actualImageBase64) {
  return comparePage.evaluate(
    async ({ expectedBase64, actualBase64, channelTolerance }) => {
      const loadImage = (base64) =>
        new Promise((resolve, reject) => {
          const image = new Image();
          image.onload = () => resolve(image);
          image.onerror = reject;
          image.src = 'data:image/png;base64,' + base64;
        });
      const pixelsOf = (image) => {
        const canvas = document.createElement('canvas');
        canvas.width = image.width;
        canvas.height = image.height;
        const context = canvas.getContext('2d');
        context.drawImage(image, 0, 0);
        return { canvas, context, data: context.getImageData(0, 0, image.width, image.height) };
      };
      const [expectedImage, actualImage] = [await loadImage(expectedBase64), await loadImage(actualBase64)];
      if (expectedImage.width !== actualImage.width || expectedImage.height !== actualImage.height)
        return { sizeMismatch: [expectedImage.width, expectedImage.height, actualImage.width, actualImage.height] };
      const expected = pixelsOf(expectedImage).data.data;
      const actual = pixelsOf(actualImage);
      const diff = actual.context.createImageData(actualImage.width, actualImage.height);
      let differing = 0;
      for (let index = 0; index < expected.length; index += 4) {
        const channels = [0, 1, 2, 3].map((channel) =>
          Math.abs(expected[index + channel] - actual.data.data[index + channel])
        );
        const isDifferent = Math.max(...channels) > channelTolerance;
        if (isDifferent) differing++;
        diff.data.set(isDifferent ? [255, 0, 0, 255] : [0, 0, 0, 40], index);
      }
      actual.context.putImageData(diff, 0, 0);
      return { differing, total: expected.length / 4, diffBase64: actual.canvas.toDataURL('image/png').split(',')[1] };
    },
    { expectedBase64: expectedImageBase64, actualBase64: actualImageBase64, channelTolerance: LOOK.channelTolerance }
  );
}

/** Screenshots the page (fonts loaded, animations off) and compares it with the test's approved image. */
async function compareLook(page, testFile, screenshotOptions = {}) {
  await page.evaluate(() => document.fonts.ready);
  const actual = await page.screenshot({ animations: 'disabled', caret: 'hide', ...screenshotOptions });
  const name = lookName(testFile);
  fs.mkdirSync(LOOK.tempFolder, { recursive: true });
  if (process.env.SMOKES_UPDATE_LOOKS) return recordNewLook(name, actual);
  if (!fs.existsSync(approvedPath(name)))
    throw new Error('no approved image for ' + name + ' (run with --update-looks, then approve the contact sheet)');
  const comparePage = await page.context().newPage();
  const expected = fs.readFileSync(approvedPath(name));
  const result = await comparePixels(comparePage, expected.toString('base64'), actual.toString('base64'));
  await comparePage.close();
  if (result.sizeMismatch) throw new Error(name + ': image size changed ' + result.sizeMismatch.join(' x '));
  if (result.differing / result.total <= LOOK.maxDifferingShare) return;
  fs.writeFileSync(tempPath(name, 'expected'), expected);
  fs.writeFileSync(tempPath(name, 'actual'), actual);
  fs.writeFileSync(tempPath(name, 'diff'), Buffer.from(result.diffBase64, 'base64'));
  throw new Error(name + ': ' + result.differing + ' pixels differ (images in ' + LOOK.tempFolder + ')');
}

function recordNewLook(name, actual) {
  const previousPath = fs.existsSync(approvedPath(name)) ? tempPath(name, 'previous') : null;
  if (previousPath) fs.copyFileSync(approvedPath(name), previousPath);
  fs.mkdirSync(path.dirname(approvedPath(name)), { recursive: true });
  fs.writeFileSync(approvedPath(name), actual);
  updatedLooks.push({ name, previousPath, newPath: approvedPath(name) });
}

/** Writes the contact sheet of this run's updated looks (old beside new); returns its path, or null when none. */
function writeContactSheet() {
  if (!updatedLooks.length) return null;
  const fileUrl = (filePath) => 'file:///' + filePath.replace(/\\/g, '/');
  const rows = updatedLooks
    .map(
      (look) =>
        '<h2>' +
        look.name +
        '</h2><div class="pair">' +
        (look.previousPath
          ? '<figure><img src="' + fileUrl(look.previousPath) + '"><figcaption>approved before</figcaption></figure>'
          : '<p>new look, no approved image before</p>') +
        '<figure><img src="' +
        fileUrl(look.newPath) +
        '"><figcaption>new</figcaption></figure></div>'
    )
    .join('\n');
  const sheetPath = path.join(LOOK.tempFolder, 'contact-sheet.html');
  fs.writeFileSync(
    sheetPath,
    '<!doctype html><meta charset="utf-8"><title>Smoke looks to approve</title><style>' +
      'body{font:14px sans-serif;background:#222;color:#eee;margin:20px}.pair{display:flex;gap:16px}' +
      'img{max-width:640px;border:1px solid #555}</style><h1>Looks to approve (' +
      updatedLooks.length +
      ')</h1>\n' +
      rows
  );
  return sheetPath;
}

module.exports = { compareLook, writeContactSheet };
