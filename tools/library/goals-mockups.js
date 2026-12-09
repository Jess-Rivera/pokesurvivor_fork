// tools/library/goals-mockups.js: mockups/goals, the Missions and Achievements screen from the library (#240; today
// js/ui/goals-ui.js, #scr-goals). It uses the Settings window (decision 2026-12-08-239-settings-design: the title, the
// tab rail, Back with no key mark). Jess 2026-12-08: the Profile tab goes, so the rail holds Missions and
// Achievements. The screen shows today's missions and achievements (the rework is #254, its own branch). Jess picked
// look A (decision 2026-12-08-240-goals-design; look B, cards and rows, is in git history): Missions as rows,
// Achievements as a grid of cards three across, no title prizes. The category pick is a cycler (4 values: the
// Settings rule). A plain script sharing the board's globals; it loads after
// settings-mockups.js (the window's pieces) and its drafts. A board copy: nothing here reads the game.
'use strict';

// ---------- sizes ----------
const GOALS = {
  content: { left: SETTINGS.frame.rowsLeft, top: SETTINGS.frame.railTop }, // right of the rail, under the divider
  heading: { height: 36, size: 13, subSize: 14 },
  barHeight: 8,
  icon: { artPixel: 3 }, // the 12 x 12 G.Icons art at 3 px (36 px), as today's medal
  coinPixel: 2,
  mission: { rowHeight: 68, rowGap: 8, barWidth: 360, buttonWidth: 150 },
  achievement: { columns: 3, cardHeight: 140, gap: 12 },
  textSize: { name: 16, line: 13, count: 13 },
};
GOALS.content.width = SETTINGS.frame.width - GOALS.content.left - SETTINGS.inset;
GOALS.content.height = SETTINGS.frame.height - GOALS.content.top - 2 * SETTINGS.inset - SHOP.buttonHeight;
const GOALS_COLOURS = {
  name: tealTone('base'),
  text: greyTone('white'),
  dim: greyTone('mid'),
  track: greyTone('ink'),
  trackEdge: greyTone('slate'),
  fill: tealTone('base'),
  outline: greyTone('ink'),
};
const GOALS_TABS = ['Missions', 'Achievements'];

// ---------- the art: board copies of G.Icons medal1 to medal3, medalOff and coin (js/ui/icons.js) ----------
const MEDAL_ROWS = [
  '.kkk....kkk.',
  '.krk....kqk.',
  '..krk..kqk..',
  '...krkkqk...',
  '....kkkk....',
  '...kmmmmk...',
  '..kmwmmmnk..',
  '.kmwmsmmmnk.',
  '.kmmsssmmnk.',
  '.kmmmsmmmnk.',
  '..kmmmmmnk..',
  '...kkkkkk...',
];
const MEDAL_PALETTES = {
  1: { r: '#ff5f6d', q: '#b8283a', m: '#d08a4a', n: '#8a5226', w: '#ffd0a0', s: '#ffe8c8' },
  2: { r: '#4fb4ff', q: '#2a6fb0', m: '#c9d2de', n: '#7d8899', w: '#ffffff', s: '#ffffff' },
  3: { r: '#c47bff', q: '#7a3fb0', m: '#ffd23f', n: '#c08a10', w: '#fff3b0', s: '#fffbe0' },
  off: { r: '#3a4870', q: '#2a3458', m: '#3a4870', n: '#2a3458', w: '#4a5a88', s: '#4a5a88' },
};
const COIN_ROWS = [
  '....kkkk....',
  '..kkyyyykk..',
  '.kyywwyyyyk.',
  '.kywyyyyyok.',
  'kyyyyooyyyok',
  'kywyoyyoyyok',
  'kyyyoyyoyyok',
  'kyyyyooyyyok',
  '.kyyyyyyyok.',
  '.kooyyyyook.',
  '..kkooookk..',
  '....kkkk....',
];
const COIN_PALETTE = { y: '#ffd23f', o: '#c08a10', w: '#fff4b0' };
const medalSvg = (tier, earned) =>
  charMapSvg(MEDAL_ROWS, { k: GOALS_COLOURS.outline, ...MEDAL_PALETTES[earned ? tier : 'off'] }, GOALS.icon.artPixel);
const coinSvg = (artPixel = GOALS.coinPixel) =>
  charMapSvg(COIN_ROWS, { k: GOALS_COLOURS.outline, ...COIN_PALETTE }, artPixel);

// ---------- the sample (today's English, from js/data/lang-en.js) ----------
const missionOf = (text, prog, goal, prize, state) => ({ text, prog, goal, prize, state });
// state: claim (done), swap (running, the daily swap unused), running, claimed
const GOALS_MISSIONS = {
  daily: {
    title: 'Daily',
    refresh: 'Refreshes in 9 h 12 min',
    list: [
      missionOf('Defeat 500 Pokémon', 500, 500, 290, 'claim'),
      missionOf('Defeat 50 Fire-type Pokémon', 18, 50, 330, 'swap'),
      missionOf('Reach level 12 in a run', 12, 12, 290, 'claimed'),
    ],
  },
  weekly: {
    title: 'Weekly',
    refresh: 'Refreshes in 3 d 9 h',
    list: [
      missionOf('Defeat 6,000 Pokémon', 2140, 6000, 1250, 'running'),
      missionOf('Complete 8 daily missions', 8, 8, 1250, 'claim'),
    ],
  },
};
const achievementOf = (name, desc, tier, value, goal, prize) => ({ name, desc, tier, value, goal, prize });
const GOALS_ACHIEVEMENTS = {
  summary: '4 of 30 achievements',
  category: 'Collection 4/10',
  list: [
    achievementOf('First partner', 'Own 1 Pokémon.', 1, 1, 1, 100),
    achievementOf('Small team', 'Own 10 Pokémon.', 1, 10, 10, 230),
    achievementOf('Collector', 'Own 50 Pokémon.', 2, 50, 50, 650),
    achievementOf('A hundred friends', 'Own 100 Pokémon.', 2, 72, 100, 650),
    achievementOf('Pokémon Master', 'Own 250 Pokémon.', 3, 72, 250, 1300),
    achievementOf('Encyclopedia', 'Own 500 Pokémon.', 3, 72, 500, 1300),
    achievementOf('Pokémon Professor', 'Own every Pokémon in the game.', 3, 72, 966, 2500),
    achievementOf('Something shines', 'Get 1 shiny.', 1, 1, 1, 230),
    achievementOf('An eye for shine', 'Get 5 shinies.', 2, 2, 5, 650),
    achievementOf('Shiny hunter', 'Get 20 shinies.', 3, 2, 20, 1300),
  ],
};
const earnedOf = (achievement) => achievement.value >= achievement.goal;

// ---------- shared pieces ----------
const goalsText = (text, size, colour, style = '') =>
  `<span style="position:relative;font:${px(size)}/1.25 'HudModule',sans-serif;color:${colour};${style}">${esc(
    text
  )}</span>`;
/** A progress bar: a clean ink strip filled teal to the share. */
const progressBar = (share, width) => `<span class="lib-clean" style="position:relative;display:block;flex:none;
  width:${px(width)};height:${px(GOALS.barHeight)};--clean-body:${GOALS_COLOURS.track};
  --clean-edge:${GOALS_COLOURS.trackEdge};--clean-edge-width:${px(CLEAN_PANEL.edgeWidth)}">
  <span style="position:absolute;left:0;top:0;bottom:0;width:${Math.min(1, share) * 100}%;
    background:${GOALS_COLOURS.fill}"></span></span>`;
const countText = (value, goal) =>
  goalsText(
    `${Math.min(value, goal).toLocaleString('en')} / ${goal.toLocaleString('en')}`,
    GOALS.textSize.count,
    GOALS_COLOURS.dim
  );
const prizeHtml = (coins) => `<span style="position:relative;display:inline-flex;align-items:center;gap:6px;flex:none">
  ${coinSvg()}${goalsText(coins.toLocaleString('en'), GOALS.textSize.name, GOALS_COLOURS.text)}</span>`;
/** A section heading: the title in teal capitals on the left, its line on the right. */
const goalsHeading = (title, line) => `<div style="height:${px(GOALS.heading.height)};display:flex;align-items:flex-end;
  justify-content:space-between;padding-bottom:6px;box-sizing:border-box">
  <span style="font:${px(GOALS.heading.size)}/1 'HudModule',sans-serif;letter-spacing:2px;text-transform:uppercase;
    color:${SETTINGS_COLOURS.heading}">${esc(title)}</span>${line ? goalsText(line, GOALS.heading.subSize, GOALS_COLOURS.dim) : ''}</div>`;
/** The mission's button: Claim (Positive), Swap (Neutral), or a disabled In Progress or Claimed. focused: the keys. */
function missionButton(mission, width, focused = false) {
  const style = 'position:relative;flex:none';
  const button = (label, intent, extra = {}) =>
    shopButton(label, intent, width, {
      height: SETTINGS.button.height,
      fontSize: SETTINGS.button.fontSize,
      style,
      ...extra,
    });
  if (mission.state === 'claim') return button('Claim', 'Positive', { focused });
  if (mission.state === 'swap') return button('Swap', 'Neutral', { focused });
  return button(mission.state === 'claimed' ? 'Claimed' : 'In Progress', 'Neutral', { disabled: true });
}
const raisedPanel = (
  style,
  inner
) => `<div class="lib-clean" style="position:relative;--clean-body:${SHOP_CARD_PANEL.body};
  --clean-edge:${SHOP_CARD_PANEL.edge};--clean-edge-width:${px(SHOP_CARD_PANEL.edgeWidth)};${style}">${inner}</div>`;

// ---------- Missions, look A: rows ----------
function missionRow(mission, focused) {
  const m = GOALS.mission;
  return raisedPanel(
    `height:${px(m.rowHeight)};display:flex;align-items:center;gap:24px;padding:0 16px;box-sizing:border-box;
    opacity:${mission.state === 'claimed' ? SHOP.card.dimmed : 1}`,
    `<div style="position:relative;flex:1;display:flex;flex-direction:column;gap:8px">
      ${goalsText(mission.text, GOALS.textSize.name, GOALS_COLOURS.text)}
      <div style="display:flex;align-items:center;gap:12px">${progressBar(mission.prog / mission.goal, m.barWidth)}
        ${countText(mission.prog, mission.goal)}</div></div>
    ${prizeHtml(mission.prize)}${missionButton(mission, m.buttonWidth, focused)}`
  );
}
const missionRows = (focus) =>
  ['daily', 'weekly']
    .map((key) => {
      const section = GOALS_MISSIONS[key];
      return `${goalsHeading(section.title, section.refresh)}<div style="display:flex;flex-direction:column;
        gap:${px(GOALS.mission.rowGap)}">${section.list
          .map((mission, index) => missionRow(mission, focus.section === key && focus.index === index))
          .join('')}</div>`;
    })
    .join(`<div style="height:${px(SETTINGS.inset)}"></div>`);

// ---------- Achievements: the summary and the category cycler, then a grid (look A) or rows (look B) ----------
const achievementsTop = () => `<div style="display:flex;align-items:center;justify-content:space-between;
  margin-bottom:16px">${goalsText(GOALS_ACHIEVEMENTS.summary, GOALS.heading.subSize, GOALS_COLOURS.dim)}
  ${cyclerHtml({ options: [GOALS_ACHIEVEMENTS.category], picked: 0 }, true)}</div>`;
/** The progress, or Unlocked! for an earned one. */
const achievementProgress = (achievement, barWidth) =>
  earnedOf(achievement)
    ? goalsText('Unlocked!', GOALS.textSize.line, GOALS_COLOURS.name)
    : `<span style="position:relative;display:flex;align-items:center;gap:10px">${progressBar(
        achievement.value / achievement.goal,
        barWidth
      )}${countText(achievement.value, achievement.goal)}</span>`;
function achievementCard(achievement) {
  const a = GOALS.achievement,
    width = (GOALS.content.width - SETTINGS.barRoom - (a.columns - 1) * a.gap) / a.columns;
  return raisedPanel(
    `width:${px(width)};min-height:${px(a.cardHeight)};display:flex;gap:14px;padding:14px;box-sizing:border-box;
    opacity:${earnedOf(achievement) ? 1 : 0.85}`,
    `<span style="position:relative;flex:none">${medalSvg(achievement.tier, earnedOf(achievement))}</span>
    <div style="position:relative;flex:1;display:flex;flex-direction:column;gap:6px">
      ${goalsText(achievement.name, GOALS.textSize.name, GOALS_COLOURS.name)}
      ${goalsText(achievement.desc, GOALS.textSize.line, GOALS_COLOURS.text)}
      ${achievementProgress(achievement, width - 200)}${prizeHtml(achievement.prize)}</div>`
  );
}
const achievementGrid = () => `${achievementsTop()}<div style="display:flex;flex-wrap:wrap;
  gap:${px(GOALS.achievement.gap)}">${GOALS_ACHIEVEMENTS.list.map(achievementCard).join('')}</div>`;
// ---------- the window and the screen ----------
/** The content in a scroll box from the top; the bar shows only when it is taller than the box. */
function goalsContent(inner, contentHeight) {
  const { left, top, width, height } = GOALS.content,
    padded = `<div style="padding-right:${px(SETTINGS.barRoom)}">${inner}</div>`;
  if (contentHeight <= height) return `<div style="${place(left, top)};width:${px(width)}">${padded}</div>`;
  return scrollArea(left, top, width, height, padded, { fraction: height / contentHeight, at: 0 });
}
function goalsWindow(state) {
  const frame = SETTINGS.frame,
    backLeft = frame.width - SETTINGS.inset - SETTINGS.backWidth,
    backTop = frame.height - SETTINGS.inset - SHOP.buttonHeight;
  return `${settingsText('Missions', SETTINGS.titleSize, SHOP_COLOURS.text, place(SETTINGS.inset, SETTINGS.titleTop))}
    ${divider(SETTINGS.inset, SETTINGS.inset, SETTINGS.dividerTop)}
    <div style="${place(SETTINGS.inset, frame.railTop)};z-index:2">${tabRail(GOALS_TABS, state.tab)}</div>
    ${goalsContent(state.draw(), state.contentHeight)}
    ${shopButton('Back', 'Neutral', SETTINGS.backWidth, { style: place(backLeft, backTop) })}`;
}
function goalsScreen(state) {
  const { width, height } = SETTINGS.frame,
    left = (SCREEN.width - width) / 2,
    top = (SCREEN.height - height) / 2;
  return `<div class="lib-area-scroll"><div class="lib-screen" data-state="mockups/goals:${state.id}"
    style="width:${px(SCREEN.width)};height:${px(SCREEN.height)};background:${SETTINGS_COLOURS.backdrop}">
    <div style="${place(left, top)};width:${px(width)};height:${px(height)}">
      ${cleanBox(0, 0, width, height, goalsWindow(state))}</div></div></div>`;
}

// ---------- the page ----------
const goalsFact = (title, body) => `<dt>${title}</dt><dd>${body}</dd>`;
const GOALS_FACTS = `
  ${goalsFact(
    'Window',
    'The Settings window (decision 2026-12-08-239-settings-design): the title, tab.rail, Back with no key mark. The ' +
      'Profile tab is gone (Jess 2026-12-08), so the rail holds Missions and Achievements'
  )}
  ${goalsFact(
    'Missions',
    'Today’s 3 daily and 2 weekly missions, each with its bar, its count, its PokeCoin prize and one button: Claim ' +
      '(Positive), Swap (once a day, Neutral), or the disabled In Progress or Claimed. A claimed mission dims'
  )}
  ${goalsFact(
    'Achievements',
    'The summary, then the category as a cycler (4 values, the Settings rule). Each achievement: its medal (bronze, ' +
      'silver, gold, or the grey medal until earned), name, text, the bar or Unlocked!, and the prize. No title ' +
      'prizes: the Profile tab that picked a title is gone (Jess 2026-12-08)'
  )}
  ${goalsFact(
    'Keys',
    'As Settings: Q and E change the tab, Up and Down move between missions or achievements, Left and Right change ' +
      'the category, Enter presses the mission’s button'
  )}
  ${goalsFact('Art', 'The medals and the coin are board copies of G.Icons medal1 to medal3, medalOff and coin')}`;
const GOALS_TOP_HEIGHT = 60; // the achievements' summary and cycler line
const missionsHeight = () =>
  2 * GOALS.heading.height + SETTINGS.inset + 5 * (GOALS.mission.rowHeight + GOALS.mission.rowGap);
const achievementsHeight = () =>
  GOALS_TOP_HEIGHT +
  Math.ceil(GOALS_ACHIEVEMENTS.list.length / GOALS.achievement.columns) *
    (GOALS.achievement.cardHeight + GOALS.achievement.gap);
const goalsTab = (id, title, note, states) => ({
  id,
  title,
  note,
  draw: () => `<section class="lib-story" data-draft="mockups/goals">
    ${states.map((state) => `<h4>${esc(state.caption)}</h4>${goalsScreen(state)}`).join('')}
    <dl class="lib-facts">${GOALS_FACTS}</dl></section>`,
});
const GOALS_FOCUS = { section: 'daily', index: 0 }; // the keys on the first daily mission (its Claim)
const GOALS_MOCKUP_TABS = [
  goalsTab('current', 'Current', 'Look A (Jess 2026-12-08): Missions as rows, Achievements as a grid of cards.', [
    {
      id: 'missions',
      tab: 0,
      caption: 'Missions: the keys on the first Claim',
      draw: () => missionRows(GOALS_FOCUS),
      contentHeight: missionsHeight(),
    },
    {
      id: 'achievements',
      tab: 1,
      caption: 'Achievements: Collection',
      draw: achievementGrid,
      contentHeight: achievementsHeight(),
    },
  ]),
];
const goalsMockupPage = (tab) => tabbedPage('Missions and Achievements', GOALS_MOCKUP_TABS, tab);
