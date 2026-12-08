// tools/library/toggle-button-draft.js: the Toggle Buttons page, the toggle button draft (#239). Jess 2026-12-08:
// button.glitch is the action button; a value that stays picked (a choice group, for example Fullscreen | Windowed)
// gets its own primitive, so one primitive does not do two jobs. Jess picked look A, the segmented strip (look B,
// separate boxes, is in git history): one strip, the picked segment filled teal, the keys' cursor edges the strip
// yellow as field.text's. A new pick sends the fill over (Jess 2026-12-08): the fill CRT-closes to a line on the old
// value, the line slides to the new value, and it CRT-opens there, as if the picture moves to the next value. Click a
// value on the board to play it. A plain script sharing the board's globals; it loads after toggle-draft.js
// (tealTone) and cursor-draft.js. Board only.
'use strict';
const TOGGLE_BUTTON = {
  height: 36,
  fontSize: 14,
  letterSpacing: 2,
  padX: 16, // px of air each side of a label
};
// the move's three steps (a draft, for the feel test; Jess 2026-12-08: much snappier, about half the first try)
const TOGGLE_BUTTON_MOVE = {
  closeMs: 40,
  slideMs: 60,
  openMs: 60,
  line: 0.08, // the closed fill's height, a share of the full height
  overshoot: 1.12, // the open fill passes full height once, as cursor.bar's CRT on
  flicker: 0.3, // its one dip of opacity before it settles
};
const TOGGLE_BUTTON_COLOURS = {
  body: CLEAN_PANEL.body,
  edge: CLEAN_PANEL.edge,
  pickedFill: tealTone('base'),
  pickedInk: greyTone('ink'), // the picked label on the teal fill
  text: greyTone('white'),
  cursor: unifiedTone(UNIFIED_YELLOW, 'base'),
};
const toggleButtonFont = () =>
  `font:${px(TOGGLE_BUTTON.fontSize)}/1 'HudModule',sans-serif;letter-spacing:${px(TOGGLE_BUTTON.letterSpacing)};
  white-space:nowrap`;
const segmentLook = (on) =>
  `background:${on ? TOGGLE_BUTTON_COLOURS.pickedFill : 'transparent'};
  color:${on ? TOGGLE_BUTTON_COLOURS.pickedInk : TOGGLE_BUTTON_COLOURS.text}`;
/** toggle.button: one strip; the picked segment is filled teal; the cursor edges the whole strip yellow. */
function toggleButtons({ options, picked, cursor = false }) {
  const edge = cursor ? TOGGLE_BUTTON_COLOURS.cursor : TOGGLE_BUTTON_COLOURS.edge,
    segments = options
      .map((option, index) => {
        const divider = index ? `border-left:${px(CLEAN_PANEL.edgeWidth)} solid ${TOGGLE_BUTTON_COLOURS.edge};` : '';
        return `<span data-segment${index === picked ? ' data-picked' : ''} style="position:relative;z-index:1;display:flex;align-items:center;
          padding:0 ${px(TOGGLE_BUTTON.padX)};cursor:pointer;${divider}${segmentLook(index === picked)}">${esc(
            option
          )}</span>`;
      })
      .join('');
  return `<span data-toggle-strip style="position:relative;display:inline-flex;flex:none;
    height:${px(TOGGLE_BUTTON.height)};box-sizing:border-box;border:${px(CLEAN_PANEL.edgeWidth)} solid ${edge};
    background:${TOGGLE_BUTTON_COLOURS.body};${toggleButtonFont()}">${segments}</span>`;
}

// ---------- the move: close on the old value, slide, open on the new one ----------
const segmentBox = (segment) => ({ left: segment.offsetLeft + 'px', width: segment.offsetWidth + 'px' });
async function moveToggleFill(strip, from, to) {
  const move = TOGGLE_BUTTON_MOVE,
    fill = document.createElement('span');
  fill.style.cssText = `position:absolute;top:0;bottom:0;z-index:0;background:${TOGGLE_BUTTON_COLOURS.pickedFill}`;
  Object.assign(fill.style, segmentBox(from));
  strip.appendChild(fill);
  from.style.background = 'transparent';
  from.style.color = TOGGLE_BUTTON_COLOURS.text;
  await fill.animate([{ transform: 'scaleY(1)' }, { transform: `scaleY(${move.line})` }], {
    duration: move.closeMs,
    easing: 'ease-in',
    fill: 'forwards',
  }).finished;
  await fill.animate(
    [
      { ...segmentBox(from), transform: `scaleY(${move.line})` },
      { ...segmentBox(to), transform: `scaleY(${move.line})` },
    ],
    { duration: move.slideMs, easing: 'ease-in-out', fill: 'forwards' }
  ).finished;
  Object.assign(fill.style, segmentBox(to));
  to.style.color = TOGGLE_BUTTON_COLOURS.pickedInk;
  await fill.animate(
    [
      { transform: `scaleY(${move.line})`, opacity: 1 },
      { transform: `scaleY(${move.overshoot})`, opacity: 1, offset: 0.55 },
      { transform: 'scaleY(1)', opacity: move.flicker, offset: 0.75 },
      { transform: 'scaleY(1)', opacity: 1 },
    ],
    { duration: move.openMs, easing: 'ease-out', fill: 'forwards' }
  ).finished;
  to.style.background = TOGGLE_BUTTON_COLOURS.pickedFill;
  fill.remove();
}
// a click on a value plays the move (one at a time per strip)
document.addEventListener('click', async (event) => {
  const to = event.target.closest('[data-toggle-strip] [data-segment]');
  if (!to) return;
  const strip = to.parentElement,
    from = strip.querySelector('[data-picked]');
  if (!from || from === to || strip.dataset.moving) return;
  strip.dataset.moving = '1';
  delete from.dataset.picked;
  to.dataset.picked = '';
  await moveToggleFill(strip, from, to);
  delete strip.dataset.moving;
});

// ---------- the page ----------
const TOGGLE_BUTTON_SAMPLES = [
  {
    id: 'rest',
    title: 'At rest: Windowed picked. Click a value to play the move',
    options: ['Fullscreen', 'Windowed'],
    picked: 1,
  },
  { id: 'cursor', title: 'Under the keys’ cursor', options: ['Fullscreen', 'Windowed'], picked: 1, cursor: true },
  {
    id: 'three',
    title: 'Three values: the line slides past the middle one',
    options: ['Small', 'Normal', 'Large'],
    picked: 0,
  },
];
const toggleButtonTile = (sample) => `<figure class="lib-state">
  <div class="lib-stage" data-state="toggle.button:${sample.id}" style="background:${CLEAN_PANEL.body};
    padding:24px">${toggleButtons(sample)}</div>
  <figcaption>${nameButton('toggle.button.' + sample.id)}<br>${esc(sample.title)}</figcaption></figure>`;
const TOGGLE_BUTTON_TABS = [
  {
    id: 'draft',
    title: 'Draft',
    note: 'Look A, segmented (Jess 2026-12-08). A draft for #239 (Settings: Fullscreen).',
    draw: () => `<section class="lib-story" data-draft="primitives/toggle-buttons">
      <div class="lib-states">${TOGGLE_BUTTON_SAMPLES.map(toggleButtonTile).join('')}</div>
      <dl class="lib-facts">
        <dt>Job</dt><dd>A value that stays picked. ${nameButton('button.glitch')} stays the action button, and
          ${nameButton('toggle.power')} stays the on and off switch</dd>
        <dt>Move</dt><dd>The fill closes to a line on the old value (${TOGGLE_BUTTON_MOVE.closeMs} ms), slides to the new value (${TOGGLE_BUTTON_MOVE.slideMs} ms), and opens there
          (${TOGGLE_BUTTON_MOVE.openMs} ms: past full height once, one flicker, as cursor.bar’s CRT on). The old
          label turns white as the fill leaves; the new label turns ink as the fill opens</dd>
        <dt>Keys</dt><dd>Left and right move the pick at once (no Enter). The mouse picks with a click</dd>
        <dt>Sizes</dt><dd>${TOGGLE_BUTTON.height} px high, Michroma ${TOGGLE_BUTTON.fontSize}, ${TOGGLE_BUTTON.padX}
          px each side of a label</dd></dl></section>`,
  },
];
const toggleButtonsPage = (tab) => tabbedPage('Toggle Buttons', TOGGLE_BUTTON_TABS, tab);
