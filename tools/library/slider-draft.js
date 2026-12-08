// tools/library/slider-draft.js: the Sliders page, the slider draft (#239; Jess 2026-12-08 chose a new library piece
// for the Settings sliders: Music, Effects, DPS Panel Opacity, Tooltip Delay). Today each one is a browser
// <input type="range"> (js/ui/settings-ui.js sliderRow, settingSliderRow). The draft speaks the toggle's language: the
// track is a clean strip, the filled part is teal.base (the toggle's on), the handle is a white block that turns
// yellow.base under the keys' cursor, and the readout sits on the right. Left and right move one step. A plain script
// sharing the board's globals; it loads after toggle-draft.js (tealTone) and cursor-draft.js. Board only.
'use strict';
const SLIDER = {
  width: 280, // px, the track
  trackHeight: 10,
  handle: { width: 12, height: 28 },
  readoutGap: 16, // px between the track's end and the readout
  readoutWidth: 88, // the widest readout ("100%", "2.00 s") never moves the track
  readoutSize: 16,
};
const SLIDER_COLOURS = {
  track: greyTone('ink'),
  edge: greyTone('slate'),
  fill: tealTone('base'),
  heldFill: tealTone('light'),
  handle: greyTone('white'),
  cursor: unifiedTone(UNIFIED_YELLOW, 'base'),
  readout: greyTone('white'),
};
/** One slider: share is 0 to 1; state is rest, cursor (the keys' cursor is on it) or held (dragged, or a key held). */
function sliderHtml({ share, readout, state = 'rest', width = SLIDER.width }) {
  const { trackHeight, handle, readoutGap, readoutWidth, readoutSize } = SLIDER,
    handleLeft = Math.round(share * (width - handle.width)),
    fill = state === 'held' ? SLIDER_COLOURS.heldFill : SLIDER_COLOURS.fill,
    handleColour = state === 'rest' ? SLIDER_COLOURS.handle : SLIDER_COLOURS.cursor;
  return `<span class="lib-slider" style="position:relative;display:inline-flex;align-items:center;
    height:${px(handle.height)};gap:${px(readoutGap)}">
    <span class="lib-clean" style="position:relative;display:block;width:${px(width)};height:${px(trackHeight)};
      --clean-body:${SLIDER_COLOURS.track};--clean-edge:${SLIDER_COLOURS.edge};--clean-edge-width:${px(CLEAN_PANEL.edgeWidth)}">
      <span style="position:absolute;left:0;top:0;bottom:0;width:${px(handleLeft + handle.width / 2)};
        background:${fill}"></span></span>
    <span style="position:absolute;left:${px(handleLeft)};top:0;width:${px(handle.width)};height:${px(handle.height)};
      background:${handleColour};box-shadow:0 0 0 2px ${SLIDER_COLOURS.track}"></span>
    <span style="width:${px(readoutWidth)};font:${px(readoutSize)}/1 'HudModule',sans-serif;letter-spacing:1px;white-space:nowrap;
      color:${SLIDER_COLOURS.readout}">${esc(readout)}</span></span>`;
}
const SLIDER_STATES = [
  { id: 'rest', title: 'At rest', share: 0.7, readout: '70%' },
  {
    id: 'cursor',
    title: 'Under the keys’ cursor: the handle turns yellow',
    share: 0.7,
    readout: '70%',
    state: 'cursor',
  },
  {
    id: 'held',
    title: 'Held (a drag, or a held arrow): the fill lightens',
    share: 0.45,
    readout: '45%',
    state: 'held',
  },
  { id: 'min', title: 'At its lowest', share: 0, readout: '0%' },
  { id: 'max', title: 'At its highest', share: 1, readout: '100%' },
  { id: 'seconds', title: 'A readout in seconds (Tooltip Delay)', share: 0.2, readout: '0.40 s' },
];
const sliderTile = (sample) => `<figure class="lib-state">
  <div class="lib-stage" data-state="slider.track:${sample.id}" style="background:${CLEAN_PANEL.body};padding:24px">
    ${sliderHtml(sample)}</div>
  <figcaption>${nameButton('slider.track.' + sample.id)}<br>${esc(sample.title)}</figcaption></figure>`;
const sliderColour = (part, token, value) =>
  `<dt>${esc(part)}</dt><dd>${nameButton(token)}<span>${esc(value)}</span></dd>`;
const SLIDER_TABS = [
  {
    id: 'draft',
    title: 'Draft',
    note: 'A draft for #239 (Settings). Jess picks or changes it on the Settings mockup.',
    draw: () => `<section class="lib-story" data-draft="primitives/sliders">
      <div class="lib-states">${SLIDER_STATES.map(sliderTile).join('')}</div>
      <dl class="lib-facts">
        ${sliderColour('Track', 'color.grey.ink', SLIDER_COLOURS.track)}
        ${sliderColour('Track edge', 'color.grey.slate', SLIDER_COLOURS.edge)}
        ${sliderColour('Fill', 'color.baseTeal.base', SLIDER_COLOURS.fill)}
        ${sliderColour('Fill, held', 'color.baseTeal.light', SLIDER_COLOURS.heldFill)}
        ${sliderColour('Handle', 'color.grey.white', SLIDER_COLOURS.handle)}
        ${sliderColour('Handle, cursor', 'color.baseYellow.base', SLIDER_COLOURS.cursor)}
        <dt>Sizes</dt><dd>Track ${SLIDER.width} x ${SLIDER.trackHeight}, handle ${SLIDER.handle.width} x
          ${SLIDER.handle.height}, readout Michroma ${SLIDER.readoutSize} in a ${SLIDER.readoutWidth} px box</dd>
        <dt>Keys</dt><dd>Left and right move one step. Today’s steps: Music and Effects 1% (0 to 100%), DPS Panel
          Opacity 5% (20 to 100%), Tooltip Delay 0.05 s (0 to 2 s). A held arrow repeats and shows the held look</dd>
        <dt>Mouse</dt><dd>A press on the track jumps the handle there; a drag moves it</dd></dl></section>`,
  },
];
const slidersPage = (tab) => tabbedPage('Sliders', SLIDER_TABS, tab);
