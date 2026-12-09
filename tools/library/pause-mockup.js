// tools/library/pause-mockup.js: the Full Screen Mockup mockups/pause, the pause menu (#233; Jess's mockup
// assets/excalidraw/new-pause-menu.excalidraw; decisions 2026-12-06-233-pause-menu-mockup-rulings and
// 2026-12-06-233-full-screen-mockups-approved-before-code). Four columns centred on a plain backdrop: the roster, the
// detail panel (main.team.detail, pause props), the middle column (held item, bags, Trash pocket, buttons,
// pause.pokemonRunStats) and pause.runInfoDetailed. Every piece is its composite's own builder. A plain script sharing
// the board's globals; it loads after mockups.js and every composite it places. A board copy: nothing here reads the game.
'use strict';
const PAUSE_SCREEN = {
  columnGap: 24, // px between the four columns
  roster: { size: 96, stroke: 4, gap: 16 }, // portrait.round, stacked
  middle: { width: PAUSE_PANELS.runStats.width, gap: 12 },
  buttons: { pad: 20, width: 210, height: 54, gap: 14 },
  // each panel's CRT, and the gap between starts: 9 panels end at 8 x 40 + 140 = 460 ms (Jess 2026-12-06)
  crt: { panelMs: 140, overlapMs: 40 },
};
const PAUSE_SCREEN_COLOURS = { backdrop: greyTone('ink'), veil: rgbaOf(greyTone('ink'), 0.7) };

// ---------- the roster: six portraits, the shown one selected (its yellow ring outside the type rim), the one on
// the field with the field ball (here the same one) ----------
const PAUSE_ROSTER = [
  { dex: 6, types: ['fire', 'flying'], selected: true, field: 'poke' },
  { dex: 9, types: ['water'] },
  { dex: 3, types: ['grass', 'poison'] },
  { dex: 25, types: ['electric'] },
  { dex: 94, types: ['ghost', 'poison'] },
  { dex: 130, types: ['water', 'flying'] },
];
function pauseRoster() {
  const { size, stroke, gap } = PAUSE_SCREEN.roster,
    face = (member) =>
      portraitFace({
        size,
        stroke,
        sample: { src: `${PORTRAIT_ART}${member.dex}/Portrait.png` },
        rim: typeRamp(member.types[0]).base,
        rimRight: member.types[1] ? typeRamp(member.types[1]).base : undefined,
        selected: member.selected,
        outside: true,
      }),
    unit = (member) =>
      `<div style="position:relative">${face(member)}${member.field ? fieldBall(member.field, size) : ''}</div>`;
  return `<div style="display:flex;flex-direction:column;gap:${gap}px">${PAUSE_ROSTER.map(unit).join('')}</div>`;
}

// ---------- the middle column ----------
const PAUSE_ITEM_SHEET = `${ROOT}assets/items/pokesprite-inventory.png`;
const LEFTOVERS_AT = '-1530px -136px';
const PAUSE_TRASH = [{ at: LEFTOVERS_AT }, { at: '-1360px -34px' }, {}, {}]; // Leftovers and an Oran Berry set aside
// the Trash pocket's ramp: color.attackStatus, the Status moves' greys (Jess's note), from the canon swatches
const attackStatusRamp = () => {
  const swatch = ATTACK_SWATCHES.find((entry) => entry.label === 'color.attackStatus');
  return Object.fromEntries(swatch.colours.map(([part, , hex]) => [part, hex.toLowerCase()]));
};
const pauseHeldItem = () => `<div style="position:relative;width:${SQUARE_SIZES.detail * SQUARE_ART_PIXEL}px">
  ${squareSvg(SQUARE_SIZES.detail, true)}<div style="position:absolute;left:50%;top:50%;width:32px;height:32px;
  margin:-16px 0 0 -16px;background:url('${PAUSE_ITEM_SHEET}') ${LEFTOVERS_AT}"></div></div>`;
const pausePocket = (contents, ramp) => {
  const pocket = teamPocket(0, 0, contents, ramp, BAG_ROW.bagColumns);
  return `<div style="position:relative;width:${pocket.width}px;height:${pocket.height}px">${pocket.html}</div>`;
};
// the button panel's buttons: the pause menu's three, or Run Review's one (#92, PAUSE-MENU section 7)
const PAUSE_BUTTONS = {
  menu: [
    { label: 'Resume', intent: 'Neutral' },
    { label: 'End Run', intent: 'Negative' },
    { label: 'Settings', intent: 'Neutral' },
  ],
  review: [{ label: 'Back', intent: 'Neutral' }],
};
function pauseButtons(list) {
  const { pad, width, height, gap } = PAUSE_SCREEN.buttons,
    panelHeight = list.length * height + (list.length - 1) * gap + 2 * pad,
    buttons = list.map((button, index) => glitchButtonHtml({ ...button, width, height, focused: index === 0 }));
  return `<div class="lib-clean" style="width:${PAUSE_SCREEN.middle.width}px;height:${panelHeight}px;
    --clean-body:${CLEAN_PANEL.body};--clean-edge:${CLEAN_PANEL.edge};--clean-edge-width:${CLEAN_PANEL.edgeWidth}px">
    <div style="position:relative;height:100%;display:flex;flex-direction:column;align-items:center;justify-content:center;
      gap:${gap}px">${buttons.join('')}</div></div>`;
}
/** The middle column, top to bottom; each part is one CRT panel. Run Review (review) drops the three pockets, keeps
 *  one button and adds pause.pokemonMorale under the run stats (#236). */
const pauseMiddleParts = (review) =>
  review
    ? [
        ['heldItem', pauseHeldItem()],
        ['buttons', pauseButtons(PAUSE_BUTTONS.review)],
        ['runStats', pokemonRunStatsHtml()],
        ['morale', pokemonMoraleHtml()],
      ]
    : [
        ['heldItem', pauseHeldItem()],
        ['berries', pausePocket(TEAM_SLOT_BERRIES, berryRamp())],
        ['teamItems', pausePocket(sampleOf(TEAM_ITEM_STATES, 'four').items, pocketRamp('color.pocketItems'))],
        ['trash', pausePocket(PAUSE_TRASH, attackStatusRamp())],
        ['buttons', pauseButtons(PAUSE_BUTTONS.menu)],
        ['runStats', pokemonRunStatsHtml()],
      ];

// ---------- the screen ----------
const crtPanel = (id, inner) => `<div class="lib-pause-crt" data-crt="${id}">${inner}</div>`;
function pauseMenuHtml(review) {
  const middle = pauseMiddleParts(review)
    .map(([id, inner]) => crtPanel(id, inner))
    .join('');
  return `<div style="position:absolute;inset:0;display:flex;justify-content:center;align-items:center;
    gap:${PAUSE_SCREEN.columnGap}px">
    ${crtPanel('roster', pauseRoster())}
    ${crtPanel('detail', teamDetailHtml(TEAM_DETAIL_PROPS.pause))}
    <div style="display:flex;flex-direction:column;align-items:flex-start;gap:${PAUSE_SCREEN.middle.gap}px;
      width:${PAUSE_SCREEN.middle.width}px;height:${TEAM_DETAIL.panel.height}px">${middle}</div>
    ${crtPanel('runInfo', runInfoDetailedHtml())}</div>`;
}
// the two asks (decision 2026-12-06-233-pause-menu-mockup-rulings): modal.dialog.negative, opening on the back-out
const PAUSE_ASKS = {
  endRun: {
    intent: 'Negative',
    title: 'End Run?',
    message: '',
    note: 'You will lose any EVs earned and Pokemon caught, including the Poke Balls used.',
    confirm: 'End Run',
    cancel: 'Cancel',
    opensOn: 1,
  },
  destroyItems: {
    intent: 'Negative',
    title: 'Destroy Items?',
    message: 'Items in Trash Pocket will be destroyed.',
    note: 'Leftovers, Oran Berry',
    confirm: 'Destroy Items',
    cancel: 'Cancel',
    opensOn: 1,
  },
};
function pauseScreen(id, ask, review) {
  const veil = ask
    ? `<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;
        background:${PAUSE_SCREEN_COLOURS.veil}">${modalHtml(ask)}</div>`
    : '';
  return `<div class="lib-screen-positions">CRT: <button type="button" data-pause-play="in">Play entry</button>
      <button type="button" data-pause-play="out">Play exit</button></div>
    <div class="lib-area-scroll"><div class="lib-screen" data-state="mockups/pause:${id}" data-pause-screen
      style="width:${SCREEN.width}px;height:${SCREEN.height}px;background:${PAUSE_SCREEN_COLOURS.backdrop}"
      >${pauseMenuHtml(review)}${veil}</div></div>`;
}

// ---------- the CRT entry and exit (decision 2026-12-06-233-pause-menu-mockup-rulings) ----------
// entry: the button panel first, the rest in a random order, each starting overlapMs after the one before; exit: all
// at once, the entry in reverse
function shuffled(list) {
  const copy = [...list];
  for (let index = copy.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [copy[index], copy[other]] = [copy[other], copy[index]];
  }
  return copy;
}
function playPauseCrt(screen, direction) {
  const panels = [...screen.querySelectorAll('[data-crt]')],
    first = panels.find((panel) => panel.dataset.crt === 'buttons'),
    order = direction === 'in' ? [first, ...shuffled(panels.filter((panel) => panel !== first))] : panels,
    { panelMs, overlapMs } = PAUSE_SCREEN.crt;
  order.forEach((panel, index) => {
    panel.classList.remove('is-crt-in', 'is-crt-out');
    void panel.offsetWidth; // restart the animation
    panel.style.setProperty('--crt-ms', panelMs + 'ms');
    panel.style.setProperty('--crt-delay', (direction === 'in' ? index * overlapMs : 0) + 'ms');
    panel.classList.add(direction === 'in' ? 'is-crt-in' : 'is-crt-out');
  });
}
document.addEventListener('click', (event) => {
  const play = event.target.closest('[data-pause-play]');
  if (!play) return;
  const screen = document.querySelector('[data-pause-screen]');
  if (screen) playPauseCrt(screen, play.dataset.pausePlay);
});

// ---------- the page ----------
const pauseFacts = () => `<dl class="lib-facts">
    <dt>Columns</dt><dd>Centred, ${PAUSE_SCREEN.columnGap} px apart: the roster (${PAUSE_SCREEN.roster.size} px
      ${nameButton('portrait.round')} rimmed in its types, no HP bar or status chip; the shown Pokemon
      ${nameButton('portrait.round.selected')}, the yellow rim and the shimmer), ${nameButton('main.team.detail')}
      (pause props), the middle column (${PAUSE_SCREEN.middle.width} px) and ${nameButton('pause.runInfoDetailed')}</dd>
    <dt>Middle column</dt><dd>The held item square (${nameButton('pause.pokemonDetail.heldItem')}, outside the detail
      panel), the berry pocket over the team items pocket (as the run screen), the Trash pocket in
      ${nameButton('color.attackStatus')}, the button panel (${nameButton('panel.clean.rest')}: Resume and Settings
      Neutral, End Run Negative), then ${nameButton('pause.pokemonRunStats')}</dd>
    <dt>Bags</dt><dd>Hover a filled well: a tooltip with the name as the title and the description as the body; a
      team item with a live tracker adds its tracker line after the body in ${nameButton('color.baseTeal.base')} (#227;
      not drawn here)</dd>
    <dt>CRT</dt><dd>Entry: each panel ${PAUSE_SCREEN.crt.panelMs} ms, the button panel first, the rest in a random
      order, each starting ${PAUSE_SCREEN.crt.overlapMs} ms after the one before. Exit: every panel at once, the entry
      in reverse. Use the buttons above the screen</dd>
    <dt>Backdrop</dt><dd>Plain ${nameButton('color.grey.ink')}; the game freezes the run behind it</dd>
    <dt>Board copy</dt><dd>Only tools/library/pause-mockup.js and mockups.css; every piece is its composite’s own
      builder</dd>
  </dl>`;
const pauseTab = (id, title, ask, note, review = false) => ({
  id,
  title,
  note,
  draw: () =>
    `<section class="lib-story" data-draft="mockups/pause">${pauseScreen(id, ask, review)}${pauseFacts()}</section>`,
});
const PAUSE_MOCKUP_TABS = [
  pauseTab('menu', 'Menu', null, 'Approved and built (#233, Jess 2026-12-06): the pause menu as the game draws it.'),
  pauseTab('endRun', 'End Run?', PAUSE_ASKS.endRun, 'End Run opens modal.dialog.negative; it opens on Cancel.'),
  pauseTab(
    'destroyItems',
    'Destroy Items?',
    PAUSE_ASKS.destroyItems,
    'Resume with items in the Trash pocket opens modal.dialog.negative; the note lists the items. It opens on Cancel.'
  ),
  pauseTab(
    'review',
    'Run Review',
    null,
    'DRAFT (#236): Run Review, the menu read-only after a run. No pockets, one Back button, and pause.pokemonMorale ' +
      'under the run stats.',
    true
  ),
];
const pauseMockupPage = (tab) => tabbedPage('Pause', PAUSE_MOCKUP_TABS, tab);
