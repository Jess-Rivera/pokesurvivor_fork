// tools/library/tabs-draft.js: the Tabs page, the tab piece draft (#239). Jess 2026-12-08: the Settings rail tabs get
// their own primitive (not button.glitch, not the toggle button), and Jess picked look A, raised (look B, joined, is
// in git history): the open tab sits on a raised body with a teal bar on its left; a closed tab is its label in
// grey.mid. A tab change (Jess 2026-12-08, in button.glitch's language): on the old tab the grey slides left into the
// teal bar and the bar CRT-closes; at the same time, on the new tab the bar CRT-opens and the grey slides across. Click a tab on the
// board to play it. The keys' cursor is cursor.bar on the tab's right. A plain script sharing the board's globals; it
// loads after toggle-draft.js (tealTone), glitch-draft.js and cursor-draft.js. Board only.
'use strict';
const TAB_PIECE = {
  width: 240, // fits the longest label so far (Achievements, #240)
  height: 54,
  gap: 8,
  fontSize: 18,
  letterSpacing: 3,
  barWidth: 4, // the teal bar on the open tab's left
};
// the change's steps (a draft, for the feel test). Jess 2026-12-08: the old tab closes while the new one opens, and
// the whole change takes 200 ms (the new tab's open plus its slide; the old tab's close ends sooner)
const TAB_CHANGE = {
  slideOutMs: 90, // the old tab's grey into its bar
  closeMs: 60,
  openMs: 90, // the new bar: past full height once, one flicker, as cursor.bar's CRT on
  slideInMs: 110, // the new tab's grey across
  dot: 0.08, // the closed bar's height, a share of the full height
  overshoot: 1.12,
  flicker: 0.3,
};
const TAB_PIECE_COLOURS = {
  raised: SHOP_CARD_PANEL.body, // the open tab's body (grey.raised)
  bar: tealTone('base'),
  open: greyTone('white'),
  closedText: greyTone('mid'),
};
const tabFont = () =>
  `font:${px(TAB_PIECE.fontSize)}/1 'HudModule',sans-serif;letter-spacing:${px(TAB_PIECE.letterSpacing)}`;
/** tab.rail's tab: the raised body and the teal bar (both shown only when open) under the label. */
function tabRaised(label, open, cursor) {
  return `<div class="lib-cursor-host" data-rail-tab${open ? ' data-open' : ''} style="position:relative;
    width:${px(TAB_PIECE.width)};height:${px(TAB_PIECE.height)};display:flex;align-items:center;justify-content:center;
    cursor:pointer;${tabFont()};${cursorStyle()}">
    <span data-tab-body style="position:absolute;left:0;top:0;bottom:0;width:${open ? '100%' : '0'};
      background:${TAB_PIECE_COLOURS.raised}"></span>
    <span data-tab-bar style="position:absolute;left:0;top:0;bottom:0;width:${px(TAB_PIECE.barWidth)};
      background:${TAB_PIECE_COLOURS.bar};opacity:${open ? 1 : 0}"></span>
    <span data-tab-label style="position:relative;color:${open ? TAB_PIECE_COLOURS.open : TAB_PIECE_COLOURS.closedText}">${esc(
      label
    )}</span>${cursor ? staticBar() : ''}</div>`;
}
/** A column of tabs: open is the open tab's index, cursorAt the one the keys are on (or null). */
const tabRail = (labels, open, cursorAt = null) =>
  `<div data-tab-rail style="display:flex;flex-direction:column;gap:${px(TAB_PIECE.gap)}">${labels
    .map((label, index) => tabRaised(label, index === open, index === cursorAt))
    .join('')}</div>`;

// ---------- the change: the old tab closes while the new one opens ----------
const tabPart = (tab, part) => tab.querySelector(`[data-tab-${part}]`);
/** Plays one step, then writes its end look into the style and drops the animation (a held last frame would
 *  hide every later style change). */
async function playStep(element, frames, duration, easing, endStyle) {
  const step = element.animate(frames, { duration, easing, fill: 'forwards' });
  await step.finished;
  Object.assign(element.style, endStyle);
  step.cancel();
}
async function closeTab(tab) {
  const change = TAB_CHANGE;
  tabPart(tab, 'label').style.color = TAB_PIECE_COLOURS.closedText;
  await playStep(
    tabPart(tab, 'body'),
    [{ width: '100%' }, { width: px(TAB_PIECE.barWidth) }],
    change.slideOutMs,
    'ease-in',
    { width: '0' }
  );
  await playStep(
    tabPart(tab, 'bar'),
    [
      { transform: 'scaleY(1)', opacity: 1 },
      { transform: `scaleY(${change.dot})`, opacity: 1, offset: 0.6 },
      { transform: `scale(0.5, ${change.dot})`, opacity: 0 },
    ],
    change.closeMs,
    'ease-in',
    { opacity: '0' }
  );
}
async function openTab(tab) {
  const change = TAB_CHANGE;
  await playStep(
    tabPart(tab, 'bar'),
    [
      { transform: `scale(0.5, ${change.dot})`, opacity: 1 },
      { transform: `scaleY(${change.overshoot})`, opacity: 1, offset: 0.55 },
      { transform: 'scaleY(1)', opacity: change.flicker, offset: 0.75 },
      { transform: 'scaleY(1)', opacity: 1 },
    ],
    change.openMs,
    'ease-out',
    { opacity: '1' }
  );
  tabPart(tab, 'label').style.color = TAB_PIECE_COLOURS.open;
  await playStep(
    tabPart(tab, 'body'),
    [{ width: px(TAB_PIECE.barWidth) }, { width: '100%' }],
    change.slideInMs,
    'ease-out',
    { width: '100%' }
  );
}
// a click on a closed tab plays the change (one at a time per rail)
document.addEventListener('click', async (event) => {
  const to = event.target.closest('[data-tab-rail] [data-rail-tab]');
  if (!to) return;
  const rail = to.parentElement,
    from = rail.querySelector('[data-rail-tab][data-open]');
  if (!from || from === to || rail.dataset.changing) return;
  rail.dataset.changing = '1';
  delete from.dataset.open;
  to.dataset.open = '';
  await Promise.all([closeTab(from), openTab(to)]);
  delete rail.dataset.changing;
});

// ---------- the page ----------
const TAB_SAMPLE_LABELS = ['Graphics', 'Controls', 'Sound', 'Account', 'About'];
const TAB_SAMPLES = [
  { id: 'rest', title: 'Graphics open. Click a tab to play the change', open: 0, cursorAt: null },
  { id: 'cursor', title: 'Graphics open, the keys’ cursor on Sound', open: 0, cursorAt: 2 },
  { id: 'cursorOpen', title: 'The keys’ cursor on the open tab', open: 1, cursorAt: 1 },
];
const tabTile = (sample) => `<figure class="lib-state">
  <div class="lib-stage" data-state="tab.rail:${sample.id}" style="background:${CLEAN_PANEL.body};
    padding:24px 40px 24px 24px">${tabRail(TAB_SAMPLE_LABELS, sample.open, sample.cursorAt)}</div>
  <figcaption>${nameButton('tab.rail.' + sample.id)}<br>${esc(sample.title)}</figcaption></figure>`;
const TAB_TABS = [
  {
    id: 'draft',
    title: 'Draft',
    note: 'Look A, raised (Jess 2026-12-08). A draft for #239 (the Settings rail).',
    draw: () => `<section class="lib-story" data-draft="primitives/tabs">
      <div class="lib-states">${TAB_SAMPLES.map(tabTile).join('')}</div>
      <dl class="lib-facts">
        <dt>Job</dt><dd>Picks the page of a screen (Settings: Graphics, Controls, Sound, Account, About). A press
          opens the tab at once; the change plays over it</dd>
        <dt>Change</dt><dd>Old tab: its label turns grey.mid, the grey slides left into the teal bar
          (${TAB_CHANGE.slideOutMs} ms), the bar CRT-closes to a dot (${TAB_CHANGE.closeMs} ms). At the same time, new tab: the bar CRT-opens (${TAB_CHANGE.openMs} ms: past full height once, one flicker, as
          cursor.bar’s CRT on), its label turns white, the grey slides across (${TAB_CHANGE.slideInMs} ms)</dd>
        <dt>Sizes</dt><dd>${TAB_PIECE.width} x ${TAB_PIECE.height}, Michroma ${TAB_PIECE.fontSize}, ${TAB_PIECE.gap}
          px between tabs, the bar ${TAB_PIECE.barWidth} px</dd>
        <dt>Cursor</dt><dd>${nameButton('cursor.bar')} on the tab’s right, as on each other piece</dd></dl></section>`,
  },
];
const tabsPage = (tab) => tabbedPage('Tabs', TAB_TABS, tab);
