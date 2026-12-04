// tools/library/mockups.js: the Full Screen Mockups pages (Jess 2026-12-04): whole screens put together from the
// board's composites, each hung where today's game puts it on a 1920 x 1080 screen (the HUD is fixed CSS pixels at
// its 1080p sizes, css/hud-overlay.css). Nothing is redrawn here: every piece is its composite's own builder with its
// own page's sample, so a change on a composite's page shows here too. A plain script sharing the board's globals; it
// loads after every composite it places (hud-area, hud-team-slot, hud-team-items, hud-top). A board copy: nothing here
// reads the game.
'use strict';
const SCREEN = { width: 1920, height: 1080 }; // px, the game's 1080p layout
const sampleOf = (states, id) => states.find((state) => state.id === id);

// ---------- In Run - Active: the run screen in play, outside a gym fight, no popup open ----------
// each composite's crop and the screen edge it hangs from (its own page's places are inside its crop)
const RUN_ACTIVE_PIECES = [
  { name: 'run.hud.runInfo', at: 'left:0;top:0', draw: () => runInfoHtml(sampleOf(RUN_INFO_STATES, 'mid')) },
  {
    name: 'run.hud.worldInfo',
    at: `left:${WORLD_INFO.stage.screenLeft}px;top:0`,
    draw: () => worldInfoHtml(sampleOf(WORLD_INFO_STATES, 'rain')),
  },
  { name: 'run.hud.teamSlot', at: 'left:0;bottom:0', draw: teamAreaHtml },
  {
    name: 'run.hud.playerActive.area',
    at: `left:${(SCREEN.width - AREA.stage.width) / 2}px;bottom:0`,
    draw: areaHtml,
  },
  {
    name: 'run.hud.teamItems',
    at: 'right:0;bottom:0',
    draw: () => teamItemsArea(sampleOf(TEAM_ITEM_STATES, 'four')),
  },
];

function runActiveScreen() {
  const pieces = RUN_ACTIVE_PIECES.map(
    (piece) => `<div class="lib-screen-piece" data-piece="${esc(piece.name)}" style="${piece.at}">${piece.draw()}</div>`
  ).join('');
  return `<div class="lib-area-scroll"><div class="lib-screen" data-state="mockups/in-run-active"
    style="width:${SCREEN.width}px;height:${SCREEN.height}px;background:${AREA_COLOURS.stage}">${pieces}</div></div>`;
}

function runActivePage() {
  return `<h2>In Run - Active</h2>
    <p class="lib-note">The run screen in play at 1x (${SCREEN.width} x ${SCREEN.height}), built from the HUD
      composites. Scroll to see all of it.</p>
    <section class="lib-story" data-draft="mockups/in-run-active">
    ${runActiveScreen()}
    <dl class="lib-facts">
      <dt>Pieces</dt><dd>${RUN_ACTIVE_PIECES.map((piece) => nameButton(piece.name)).join(' ')}, each drawn by its own
        page with that page's sample</dd>
      <dt>Places</dt><dd>Each composite's crop hangs from the edge today's game puts it on: run.hud.runInfo top left,
        run.hud.worldInfo from x ${WORLD_INFO.stage.screenLeft} to the right edge (the kills line on the centre line),
        run.hud.teamSlot bottom left, run.hud.playerActive.area bottom centre, run.hud.teamItems bottom right. The crops'
        own backgrounds step aside so one stand-in map shows under all of them</dd>
      <dt>Not shown</dt><dd>${nameButton('run.hud.gymLeader')} (a gym fight or an elite only), the walk-in shops, the
        forget-move and bond popups, toasts, and the map itself</dd>
      <dt>Board copy</dt><dd>The screen's places live in tools/library/mockups.js; every piece's look lives on its own
        page</dd>
    </dl></section>`;
}
