// tools/library/portraits-draft.js: the Portraits page (the Current tab) and portrait.round's board builders, which
// the other pages draw with. A plain script sharing the board's globals (it uses clean-draft.js's helpers), so it
// loads after them; index.html loads the board's files in order, board.js first and start.js last.
'use strict';
// ---------- portrait.round (Jess 2026-11-19): the board builders, in Unified colours ----------
// A face in a circle with a stroke. Four states (Jess 2026-11-19): rest (grey.ink stroke, everywhere: the catch screen
// and TMs leave their light grey), active (the one out now: its type's canon base, the boss leader circles), selected
// (what the player has chosen, which stays while the cursor moves on: the pause roster's shown member, TMs' chosen
// Pokemon; baseYellow.base, the cursor's colour, plus today's pause shimmer) and fainted (dimmed). The EXP ring is a prop,
// not a state: a band that fills clockwise. Under the cursor is not a portrait state: cursor.bar shows that. A board
// copy: nothing here reads the game's portrait.
const PORTRAIT_ART = '../../assets/pokemon/'; // the board's folder is tools/library/
const PORTRAIT_SAMPLES = {
  pikachu: { src: PORTRAIT_ART + '25/Portrait.png', name: 'Pikachu' },
  charmander: { src: PORTRAIT_ART + '4/Portrait.png', name: 'Charmander' },
};
const PORTRAIT_COLOURS = {
  outline: greyTone('ink'), // the rest stroke and the face's backing; was #101010 (and catch, TMs light grey)
  selected: unifiedTone(UNIFIED_YELLOW, 'base'), // the cursor's yellow (Jess 2026-11-19); today green #38d030, TMs #29ceff
  shimmer: 'rgba(255, 255, 255, 0.55)', // today's pause shimmer, kept (white at 55%)
  ringFill: unifiedTone(UNIFIED_BLUE, 'base'), // EXP; the same hex as today
  ringTrack: greyTone('mid'), // was #7f7f7f
  faintedDim: 0.65, // the ink veil's opacity, today's
};
const PORTRAIT_RING = { outline: 2, band: 12 }; // px, today's (js/ui/lib/primitives/portrait/portrait.js RING)
/** One face: the circle, its stroke in the state's colour, the picture, the shimmer when selected, the veil fainted. */
// rimRight: a two-type Pokemon's second type, the stroke's right half (decision 2026-12-05-218-run-hud-slice-start).
// outside: the selected yellow is a ring of the stroke's width outside the rim, no gap, and the rim keeps its type
// colours (the pause roster, Jess 2026-12-06; the game's stateOutside).
function portraitFace({ size, stroke, sample, rim, rimRight, selected, fainted, outside }) {
  const yellowRim = selected && !outside,
    splitRim = !!rimRight && !yellowRim;
  const style = [
    ['width', size + 'px'],
    ['height', size + 'px'],
    ['--portrait-stroke', stroke + 'px'],
    ['--portrait-rim', yellowRim ? PORTRAIT_COLOURS.selected : rim || PORTRAIT_COLOURS.outline],
    ['--portrait-selected', PORTRAIT_COLOURS.selected],
    ...(splitRim ? [['--portrait-rim-right', rimRight]] : []),
    ['--portrait-back', PORTRAIT_COLOURS.outline],
    ['--portrait-shimmer', PORTRAIT_COLOURS.shimmer],
    ['--portrait-dim', fainted ? PORTRAIT_COLOURS.faintedDim : 0],
  ]
    .map(([name, value]) => `${name}:${value}`)
    .join(';');
  const classes =
    (selected ? ' is-selected' : '') + (selected && outside ? ' is-outside' : '') + (splitRim ? ' is-split-rim' : '');
  return `<div class="lib-portrait${classes}" style="${style}">
    <img src="${esc(sample.src)}" alt="" /></div>`;
}
/** The ringed face: a 2 px ink outline, the band filled clockwise to fraction, then the face inside. ring sets the
 *  band's fill and track (EXP's blue on grey.mid by default; the catch screen's flee ring passes its own). */
function portraitRinged(state, size, stroke, fraction, ring = {}) {
  const inset = PORTRAIT_RING.outline + PORTRAIT_RING.band,
    face = portraitFace({ ...state, size: size - 2 * inset, stroke }),
    { fill = PORTRAIT_COLOURS.ringFill, track = PORTRAIT_COLOURS.ringTrack } = ring;
  return `<div class="lib-portrait-ringed" style="width:${size}px;height:${size}px;--portrait-back:${PORTRAIT_COLOURS.outline};
    --ring-fill:${fill};--ring-track:${track};--ring-angle:${Math.round(fraction * 360)}deg">
    <div class="lib-portrait-ring" style="inset:${PORTRAIT_RING.outline}px"></div>
    <div class="lib-portrait-ring-face" style="inset:${inset}px">${face}</div></div>`;
}
// ---------- the field ball (Jess 2026-12-06): the Pokemon on the field ----------
// The open frame of the ball it was caught in, centred on the face's rim at its top right: 1x on a 96 px face (the
// pause roster), the same proportion on any other (0.5x on the run HUD's 48 px). A board copy of the kit's FieldBall
// (js/ui/hud-kit-items.js), without its per-ball centring shift.
const FIELD_BALL = { fullScaleFace: 96, frame: 10, frames: 17, size: 32 };
/** The field ball for a round face of faceSize px, placed in the face's own box (its top left). */
function fieldBall(ball, faceSize) {
  const drawn = (FIELD_BALL.size * faceSize) / FIELD_BALL.fullScaleFace,
    radius = faceSize / 2,
    centre = radius + radius * Math.SQRT1_2;
  return `<div class="lib-field-ball" style="left:${centre - drawn / 2}px;top:${faceSize - centre - drawn / 2}px;
    width:${drawn}px;height:${drawn}px;background-image:url('${ROOT}assets/icons/pokeball/balls/${ball}.png');
    background-size:${drawn * FIELD_BALL.frames}px ${drawn}px;background-position:${-FIELD_BALL.frame * drawn}px 0"></div>`;
}

const PORTRAIT_TABS = [
  {
    id: 'current',
    title: 'Current',
    note: 'What the game draws today.',
    draw: () => primitiveBody('primitives/portraits'),
  },
];
const portraitsPage = (tab) => tabbedPage('Portraits', PORTRAIT_TABS, tab);
