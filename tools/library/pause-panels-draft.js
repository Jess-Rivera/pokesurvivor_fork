// tools/library/pause-panels-draft.js: two pause menu composites (#233, decision 2026-12-06-233-pause-menu-mockup-rulings),
// both on panel.clean.rest:
//   pause.runInfoDetailed  today's Run Info panel (js/ui/pause-run-info.js, css/pause-menu.css): only its place changes
//   pause.pokemonRunStats  the shown Pokemon's run, moved out of the detail panel: its name, a divider, today's rows
//                          (js/ui/pause-pokemon.js runStatsRows)
// A plain script sharing the board's globals; it loads after clean-draft.js and inputs-draft.js. A board copy: nothing
// here reads the game.
'use strict';
const PAUSE_PANELS = {
  runInfo: { width: 549, height: 975, pad: 18, headSize: 22, titleSize: 20, titleLine: 30, rowSize: 18, rowLine: 30 },
  runStats: { width: 250, height: 392, pad: 14, nameSize: 30, rowSize: 14, rowLine: 26 },
  morale: { width: 250, height: 150, pad: 14, titleSize: 30, rowSize: 14, rowLine: 26, valueWidth: 54, valueGap: 12 },
  divider: { height: 2, gap: 8 },
  scroll: { fraction: 0.55 },
};
const PAUSE_PANEL_COLOURS = {
  text: greyTone('white'),
  title: unifiedTone(UNIFIED_YELLOW, 'base'), // today's title yellow #fff000
  value: unifiedTone(UNIFIED_TEAL, 'base'), // a word value ("None yet", "spent 0 / earned 0"); numbers stay white
  divider: CLEAN_PANEL.edge, // grey.slate, today's #495151
};
const pauseCleanPanel = (width, height, inner) => `<div class="lib-clean" style="width:${width}px;height:${height}px;
  --clean-body:${CLEAN_PANEL.body};--clean-edge:${CLEAN_PANEL.edge};--clean-edge-width:${CLEAN_PANEL.edgeWidth}px"
  ><div style="position:relative;height:100%;overflow:hidden;font-family:'HudModule';color:${PAUSE_PANEL_COLOURS.text}"
  >${inner}</div></div>`;
const pauseDivider = () => `<div style="height:${PAUSE_PANELS.divider.height}px;margin:${PAUSE_PANELS.divider.gap}px 0
  ${PAUSE_PANELS.divider.gap / 2}px;background:${PAUSE_PANEL_COLOURS.divider}"></div>`;

// ---------- pause.runInfoDetailed: today's sections, sample values mid-run ----------
const RUN_INFO_DETAILED_SAMPLE = {
  header: { title: 'KANTO RUN', time: '14:32' },
  sections: [
    {
      title: 'Progress',
      rows: [
        ['Loop', '1'],
        ['Badges', 'Boulder, Cascade (2)', 'word'],
        ['Gym splits', 'Boulder 05:10, Cascade 11:48', 'word'],
      ],
    },
    {
      title: 'Combat',
      rows: [
        ['Kills', '1,284'],
        ['Kills per minute', '88'],
        ['Elites', '6'],
        ['Biggest hit', '412 (Ember)'],
        ['Super effective', '31%'],
        ['Damage taken / healed', '2,310 / 1,145'],
      ],
    },
    { title: 'Faints', rows: [['Faints', '1']] },
    {
      title: 'Statuses inflicted',
      rows: [
        ['Burn', '214'],
        ['Paralysis', '37'],
        ['Damage over time', '3,902'],
      ],
    },
    {
      title: 'Loot',
      rows: [
        ['Coins', '1,950'],
        ['Silver', 'spent 300 / earned 1,250', 'word'],
        ['Items picked up', '4'],
        ['Shinies', 'seen 1, caught 0', 'word'],
        ['Caught this run', '3'],
      ],
    },
    {
      title: 'EVs earned',
      evs: [
        ['HP', '4'],
        ['Atk', '0'],
        ['Def', '2'],
        ['SpA', '12'],
        ['SpD', '0'],
        ['Spe', '6'],
      ],
    },
    { title: 'Region best', rows: [['Best', 'Loop 1, Gym 3 cleared, lasted 24:05', 'word']] },
  ],
};
function runInfoRow([label, value, kind]) {
  const { rowSize, rowLine } = PAUSE_PANELS.runInfo,
    colour = kind === 'word' ? PAUSE_PANEL_COLOURS.value : PAUSE_PANEL_COLOURS.text;
  return `<div style="display:flex;justify-content:space-between;gap:16px;font-size:${rowSize}px;line-height:${rowLine}px">
    <span>${esc(label)}</span><span style="color:${colour};text-align:right">${esc(value)}</span></div>`;
}
function runInfoEvs(evs) {
  const { rowSize, rowLine } = PAUSE_PANELS.runInfo,
    cell = ([label, value]) => `<div style="text-align:center;font-size:${rowSize}px;line-height:${rowLine}px">
      <div>${esc(label)}</div><div style="color:${PAUSE_PANEL_COLOURS.value}">${esc(value)}</div></div>`;
  return `<div style="display:grid;grid-template-columns:repeat(${evs.length}, 1fr)">${evs.map(cell).join('')}</div>`;
}
function runInfoSection(section, index) {
  const { titleSize, titleLine } = PAUSE_PANELS.runInfo;
  return `${index ? pauseDivider() : ''}<div style="font-size:${titleSize}px;line-height:${titleLine}px;
    color:${PAUSE_PANEL_COLOURS.title};text-transform:uppercase">${esc(section.title)}</div>
    ${section.evs ? runInfoEvs(section.evs) : section.rows.map(runInfoRow).join('')}`;
}
/** pause.runInfoDetailed: a pinned header (the run and its time) over the sections, which scroll. */
function runInfoDetailedHtml(sample = RUN_INFO_DETAILED_SAMPLE) {
  const { width, height, pad, headSize } = PAUSE_PANELS.runInfo,
    scrollTop = pad + headSize + 2 * PAUSE_PANELS.divider.gap,
    thumbRoom = INPUT.scroll.room;
  return `<div data-piece="pause.runInfoDetailed">${pauseCleanPanel(
    width,
    height,
    `<div style="position:absolute;left:${pad}px;right:${pad}px;top:${pad}px;display:flex;justify-content:space-between;
      font-size:${headSize}px;line-height:${headSize}px;color:${PAUSE_PANEL_COLOURS.title}">
      <span>${esc(sample.header.title)}</span><span>${esc(sample.header.time)}</span></div>
    <div style="position:absolute;left:${pad}px;right:${pad + thumbRoom}px;top:${scrollTop}px;bottom:${pad}px;overflow:hidden">
      ${sample.sections.map(runInfoSection).join('')}</div>
    ${scrollBar({
      height: height - scrollTop - pad,
      fraction: PAUSE_PANELS.scroll.fraction,
      style: `position:absolute;right:${pad / 2}px;top:${scrollTop}px`,
    })}`
  )}</div>`;
}

// ---------- pause.pokemonRunStats: the name, a divider, today's twelve rows ----------
const POKEMON_RUN_STATS_SAMPLE = {
  name: 'Charizard',
  rows: [
    ['Kills', '612'],
    ['Field', '09:41'],
    ['Damage', '48.2k'],
    ['Share', '44%'],
    ['Best hit', '412'],
    ['Super eff.', '28%'],
    ['Taken', '940'],
    ['Healed', '510'],
    ['Faints', '0'],
    ['Down', '00:00'],
    ['Statuses', '121'],
    ['DoT dmg', '2.1k'],
  ],
};
/** pause.pokemonRunStats: the shown Pokemon's name (font.silver, left), a divider, its run's rows. */
function pokemonRunStatsHtml(sample = POKEMON_RUN_STATS_SAMPLE) {
  const { width, height, pad, nameSize, rowSize, rowLine } = PAUSE_PANELS.runStats,
    row = ([label, value]) => `<div style="display:flex;justify-content:space-between;font-size:${rowSize}px;
      line-height:${rowLine}px"><span>${esc(label)}</span><span>${esc(value)}</span></div>`;
  return `<div data-piece="pause.pokemonRunStats">${pauseCleanPanel(
    width,
    height,
    `<div style="padding:${pad}px">
      <div style="font-family:'Silver 10px';font-size:${nameSize}px;line-height:${nameSize}px">${esc(sample.name)}</div>
      ${pauseDivider()}${sample.rows.map(row).join('')}</div>`
  )}</div>`;
}

// ---------- pause.pokemonMorale (#236, includes #181): the shown Pokemon's friendship and fatigue, before and after
// the run (G.Friendship.settleRun). Run Review only. Friendship is its number (0 to 255), fatigue a whole percent
// (menu-team-detail.js wholePercent); a dash where the run has no saved copy (a run that the dev tools start).
// Titled "Morale", not "Bond": a bond is a bonded move group (GLOSSARY). Jess 2026-12-07: font.michroma throughout,
// the After friendship green when it rose and red when it fell, the After fatigue on the fatigue gradient. ----------
const POKEMON_MORALE_SAMPLES = {
  gain: { name: 'Charizard', friendship: [112, 120], fatigue: [18, 34] },
  hardRun: { name: 'Gengar', friendship: [120, 116], fatigue: [34, 71] },
  exhausted: { name: 'Snorlax', friendship: [140, 128], fatigue: [71, 93] },
  noCopy: { name: 'Pikachu', friendship: [null, null], fatigue: [null, null] },
};
const MORALE_COLOURS = {
  rose: unifiedTone(UNIFIED_GREEN, 'base'),
  fell: unifiedTone(UNIFIED_RED, 'base'),
};
// the fatigue gradient: green at 0%, orange half way to the 80% trip (G.Friendship exhaustedFrom), red at the trip,
// then red to dark red at 100%. Orange is the Fighting type base: the Unified colours have no orange.
const FATIGUE_GRADIENT = [
  { percent: 0, colour: unifiedTone(UNIFIED_GREEN, 'base') },
  { percent: 40, colour: typeRamp('fighting').base },
  { percent: 80, colour: unifiedTone(UNIFIED_RED, 'base') },
  { percent: 100, colour: unifiedTone(UNIFIED_RED, 'dark') }, // Jess 2026-12-07: not black, lost on the panel
];
/** The fatigue gradient's colour at a whole percent, mixed between the two stops around it. */
function fatigueColour(percent) {
  const upperIndex = Math.max(
      1,
      FATIGUE_GRADIENT.findIndex((stop) => stop.percent >= percent)
    ),
    lower = FATIGUE_GRADIENT[upperIndex - 1],
    upper = FATIGUE_GRADIENT[upperIndex],
    share = (percent - lower.percent) / (upper.percent - lower.percent),
    lowerChannels = rampChannels(lower.colour),
    upperChannels = rampChannels(upper.colour);
  return rampHex(lowerChannels.map((value, index) => value + (upperChannels[index] - value) * share));
}
const friendshipAfterColour = ([before, after]) =>
  after > before ? MORALE_COLOURS.rose : after < before ? MORALE_COLOURS.fell : PAUSE_PANEL_COLOURS.text;
/** pause.pokemonMorale: the title "Morale" (left), a divider, a Before and After head, two rows; all font.michroma. */
function pokemonMoraleHtml(sample = POKEMON_MORALE_SAMPLES.gain) {
  const { width, height, pad, titleSize, rowSize, rowLine, valueWidth, valueGap } = PAUSE_PANELS.morale,
    hasCopy = sample.friendship[1] !== null,
    cell = (text, colour = PAUSE_PANEL_COLOURS.text) =>
      `<span style="width:${valueWidth}px;margin-left:${valueGap}px;text-align:right;color:${colour}">${esc(text)}</span>`,
    row = (label, [before, after], colours = {}) => `<div style="display:flex;font-size:${rowSize}px;
      line-height:${rowLine}px"><span style="flex:1;color:${colours.label || PAUSE_PANEL_COLOURS.text}">${esc(label)}</span
      >${cell(before, colours.label)}${cell(after, colours.after || colours.label)}</div>`,
    shown = (value, unit = '') => (value === null ? '-' : `${value}${unit}`),
    friendship = sample.friendship.map((value) => shown(value)),
    fatigue = sample.fatigue.map((value) => shown(value, '%'));
  return `<div data-piece="pause.pokemonMorale">${pauseCleanPanel(
    width,
    height,
    `<div style="padding:${pad}px">
      <div style="font-size:${titleSize}px;line-height:${titleSize}px">Morale</div>
      ${pauseDivider()}${row('', ['Before', 'After'], { label: PAUSE_PANEL_COLOURS.title })}
      ${row('Friendship', friendship, { after: hasCopy ? friendshipAfterColour(sample.friendship) : undefined })}
      ${row('Fatigue', fatigue, { after: hasCopy ? fatigueColour(sample.fatigue[1]) : undefined })}</div>`
  )}</div>`;
}

// ---------- the pages ----------
const pausePanelTile = (id, title, inner) => `<figure class="lib-state">
  <div class="lib-stage" data-state="${id}:draft" style="background:${CLEAN_STAGE}">${inner}</div>
  <figcaption>${nameButton(id)}<br>${esc(title)}</figcaption></figure>`;
const PAUSE_PANEL_SECTIONS = {
  'pause.runInfoDetailed': () => `<section class="lib-story" data-draft="pause.runInfoDetailed">
    <h3>${nameButton('pause.runInfoDetailed')} ${draftTag('composite: the pause menu’s Run Info panel (a board copy)')}</h3>
    <div class="lib-states">${pausePanelTile('pause.runInfoDetailed', 'Mid-run sample', runInfoDetailedHtml())}</div>
    <dl class="lib-facts">
      <dt>Pieces</dt><dd>${nameButton('panel.clean.rest')}, ${nameButton('scroll.bar')} (teal), the dividers
        grey.slate</dd>
      <dt>Content</dt><dd>Today’s (js/ui/pause-run-info.js sections): a pinned header (the run and its time in the
        title yellow) over Progress, Combat, Faints, Statuses inflicted, Loot, EVs earned and Region best, which scroll.
        Section titles in the title yellow; numbers white, word values teal</dd>
      <dt>Size</dt><dd>${PAUSE_PANELS.runInfo.width} x ${PAUSE_PANELS.runInfo.height} px, the detail panel’s size
        (the mockup draws them the same)</dd>
      <dt>Not</dt><dd>${nameButton('run.hud.runInfo')}: that is the run screen’s DPS and Upgrades panel</dd>
    </dl></section>`,
  'pause.pokemonRunStats': () => `<section class="lib-story" data-draft="pause.pokemonRunStats">
    <h3>${nameButton('pause.pokemonRunStats')} ${draftTag('composite: the shown Pokemon’s run (a board copy)')}</h3>
    <div class="lib-states">${pausePanelTile('pause.pokemonRunStats', 'Charizard mid-run', pokemonRunStatsHtml())}</div>
    <dl class="lib-facts">
      <dt>Pieces</dt><dd>${nameButton('panel.clean.rest')}; the name in ${nameButton('font.silver')}
        ${PAUSE_PANELS.runStats.nameSize}, left; a grey.slate divider; the rows in ${nameButton('font.michroma')}
        ${PAUSE_PANELS.runStats.rowSize}</dd>
      <dt>Content</dt><dd>Today’s twelve rows (js/ui/pause-pokemon.js runStatsRows); Statuses keeps its per-kind
        hover tooltip</dd>
      <dt>Size</dt><dd>${PAUSE_PANELS.runStats.width} x ${PAUSE_PANELS.runStats.height} px: the middle column’s
        width, every row shown with no scroll</dd>
    </dl></section>`,
  'pause.pokemonMorale': () => `<section class="lib-story" data-draft="pause.pokemonMorale">
    <h3>${nameButton('pause.pokemonMorale')} ${draftTag('composite: the shown Pokemon’s friendship and fatigue (built, #236)')}</h3>
    <div class="lib-states">
      ${pausePanelTile('pause.pokemonMorale', 'A gain', pokemonMoraleHtml(POKEMON_MORALE_SAMPLES.gain))}
      ${pausePanelTile('pause.pokemonMorale', 'A hard run: friendship down, fatigue up', pokemonMoraleHtml(POKEMON_MORALE_SAMPLES.hardRun))}
      ${pausePanelTile('pause.pokemonMorale', 'Past the 80% trip', pokemonMoraleHtml(POKEMON_MORALE_SAMPLES.exhausted))}
      ${pausePanelTile('pause.pokemonMorale', 'No saved copy (dev runs only)', pokemonMoraleHtml(POKEMON_MORALE_SAMPLES.noCopy))}
    </div>
    <div class="lib-states">${[0, 20, 40, 60, 80, 90, 100]
      .map(
        (percent) => `<figure class="lib-state"><div class="lib-stage" style="background:${CLEAN_STAGE};
          font-family:'HudModule';font-size:${PAUSE_PANELS.morale.rowSize * 2}px;color:${fatigueColour(percent)}"
          >${percent}%</div><figcaption>Fatigue ${percent}%</figcaption></figure>`
      )
      .join('')}</div>
    <dl class="lib-facts">
      <dt>Pieces</dt><dd>${nameButton('panel.clean.rest')}; the title “Morale” ${PAUSE_PANELS.morale.titleSize}
        and the rows ${PAUSE_PANELS.morale.rowSize}, all in ${nameButton('font.michroma')}, left; a grey.slate
        divider</dd>
      <dt>Content</dt><dd>The Before and After head in the title yellow. Friendship as its number (0 to 255), fatigue
        as a whole percent, before and after the run (G.Friendship.settleRun, #181 F14). A dash where the run has no
        saved copy</dd>
      <dt>Colours</dt><dd>The Before numbers white. The After friendship ${nameButton('color.baseGreen.base')} when it
        rose, ${nameButton('color.baseRed.base')} when it fell, white when it stayed. The After fatigue on the gradient
        (the strip above): green at 0%, orange (the Fighting type base) at 40%, red at the 80% trip, ${nameButton('color.baseRed.dark')} at 100%</dd>
      <dt>Where</dt><dd>Run Review only: the middle column, under ${nameButton('pause.pokemonRunStats')} (the
        ${nameButton('mockups/pause')} Run Review tab). Q, E and a roster click change it with the shown Pokemon</dd>
      <dt>Size</dt><dd>${PAUSE_PANELS.morale.width} x ${PAUSE_PANELS.morale.height} px: the middle column’s width</dd>
    </dl></section>`,
};
const pausePanelPage = (id) => (tab) =>
  tabbedPage(
    id,
    [
      {
        id: 'draft',
        title: 'Draft',
        note: 'DRAFT (#233, decision 2026-12-06-233-pause-menu-mockup-rulings), for the pause menu mockup.',
        draw: PAUSE_PANEL_SECTIONS[id],
      },
    ],
    tab
  );
