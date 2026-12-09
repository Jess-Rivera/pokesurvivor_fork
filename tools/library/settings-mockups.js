// tools/library/settings-mockups.js: mockups/settings, the Settings screen from the library (#239; today
// js/ui/settings-ui.js and css/bw-settings.css). Jess 2026-12-08 picked layout A (the tab rail, one column of rows,
// the hint box; layouts B and C are in git history) and ruled: a setting with more than 2 values is a cycler, a
// 2-value choice is a toggle button group (toggle-button-draft.js), an on and off setting stays toggle.power, the rail
// tabs are their own tab piece (tabs-draft.js), Back has no key mark, and no Touch section (#212). Jess picked look A
// for both new pieces (the segmented toggle button, the raised tab); a click on a tab or a value plays its move. A
// plain script sharing the
// board's globals; it loads after the drafts it places (shop, inputs, toggle, cursor, slider, toggle button, tabs). A
// board copy: nothing here reads the game.
'use strict';

// ---------- sizes ----------
const SETTINGS = {
  inset: 28,
  titleSize: 24,
  titleTop: 24,
  dividerTop: 70,
  frame: { width: 1340, height: 820, railTop: 96, rowsLeft: 308, rowsWidth: 600 },
  row: { height: 42, labelSize: 16, headingSize: 13, controlGap: 10, valueSize: 16 },
  button: { height: 36, fontSize: 14, charWidth: 13, padding: 34 }, // a small button.glitch, sized by its label
  cyclerWidth: 260,
  keyWidth: 170, // a key row's button
  hint: { titleSize: 18, textSize: 15, lineHeight: 22, padding: 18 },
  backWidth: 156,
  arrowPixel: 2, // the cycler's arrows: the dropdown's chevron turned on its side
  barRoom: 16, // a row stops this far short of its column: the buttons' bars and the cursor bar stay inside the clip
  noteSize: 14,
};
const SETTINGS_COLOURS = {
  backdrop: greyTone('ink'),
  label: greyTone('white'),
  heading: tealTone('base'),
  value: tealTone('base'), // an information row's value
  hintTitle: tealTone('base'),
  hintText: greyTone('white'),
  note: greyTone('mid'),
};
const SETTINGS_TABS = ['Graphics', 'Controls', 'Sound', 'Account', 'About'];

// ---------- the rows (today's labels, values and hints; the Touch section left out) ----------
const toggleRowOf = (label, on, onText, offText, hint) => ({ kind: 'toggle', label, on, onText, offText, hint });
const choiceRowOf = (label, options, picked, hint) => ({ kind: 'choice', label, options, picked, hint });
const sliderRowOf = (label, share, readout, hint) => ({ kind: 'slider', label, share, readout, hint });
const keyRowOf = (label, keys) => ({ kind: 'key', label, keys, hint: 'Click to change this key. Esc cancels.' });
const infoRowOf = (label, value, hint) => ({ kind: 'info', label, value, hint });
const actionRowOf = (label, intent, hint) => ({ kind: 'action', label, intent, hint });
const GRAPHICS_ROWS = [
  choiceRowOf(
    'Quality',
    ['Auto', 'High', 'Medium', 'Low'],
    0,
    'How many effects and particles are drawn. Auto lowers it by itself if the game stutters (now: high).'
  ),
  toggleRowOf(
    'Damage Numbers',
    true,
    'Numbers',
    'Vibes Only',
    'Numbers shows the figures that pop up when you hit or get hit. Vibes Only hides them.'
  ),
  toggleRowOf('Shake & Flash', false, 'Calm', 'Not Calm', 'Calm tones down the camera shake and the bright flashes.'),
  toggleRowOf(
    'Vignette',
    true,
    'On',
    'Off',
    "Darkens the screen's edges. Off keeps the edges clear and runs faster on slower machines."
  ),
  toggleRowOf(
    'Team Menu Background',
    true,
    'Animated',
    'Static',
    'Animated moves the mosaic behind the Team menu. Static draws one still picture and runs faster.'
  ),
  toggleRowOf(
    'Level Up Starburst',
    true,
    'On',
    'Off',
    'A level up in the Team menu sends a burst of light through its background. Needs the animated background.'
  ),
  toggleRowOf('Show FPS', false, 'Yes', 'No', 'Frames per second, in the bottom corner during a run.'),
  toggleRowOf(
    'DPS Panel',
    true,
    'Yes',
    'No',
    "The damage per second graph and your run's upgrade cards, during a run."
  ),
  sliderRowOf(
    'DPS Panel Opacity',
    0.75,
    '80%',
    'How see-through the DPS panel is: its box, text and graph together. Left is fainter.'
  ),
  choiceRowOf(
    'DPS Panel Position',
    ['Below Roster', 'Next to Roster', 'Below Weather Notice', 'Centered Right'],
    0,
    'Where the DPS panel sits during a run.'
  ),
  choiceRowOf('Fullscreen', ['Fullscreen', 'Windowed'], 1, 'Fullscreen hides the browser bars.'),
];
// the default keys (js/core/input.js COMMON and PRESETS.compact)
const CONTROLS_ROWS = [
  { kind: 'heading', label: 'Accessibility' },
  toggleRowOf(
    'Auto Shake Off',
    false,
    'Yes',
    'No',
    'Shakes off sleep, freeze, paralysis, confusion, trap and daze for you, 3 taps per second. No button mashing.'
  ),
  { kind: 'heading', label: 'Keyboard' },
  sliderRowOf(
    'Tooltip Delay',
    0.2,
    '0.40 s',
    'How long the pointer or the selection cursor rests on something before its tooltip shows.'
  ),
  {
    kind: 'buttons',
    label: 'Key Layout',
    buttons: ['Compact', 'Full', 'Reset'],
    hint: 'Compact: WASD move, I J K L skills. Full: WASD move, Num1-4 skills. Space is kept for the dodge.',
  },
  keyRowOf('Up', 'W / ↑'),
  keyRowOf('Down', 'S / ↓'),
  keyRowOf('Left', 'A / ←'),
  keyRowOf('Right', 'D / →'),
  keyRowOf('Dodge', 'Space'),
  keyRowOf('Attack 1', 'I / Num1'),
  { ...keyRowOf('Attack 2', 'J / Num2'), capturing: true },
  keyRowOf('Attack 3', 'K / Num3'),
  keyRowOf('Attack 4', 'L / Num4'),
  keyRowOf('Previous attack', 'Q'),
  keyRowOf('Next attack', 'E / Tab'),
  keyRowOf('Pause', 'P / Esc'),
  keyRowOf('Swap to previous', 'Z'),
  keyRowOf('Swap to next', 'C'),
  ...[1, 2, 3, 4, 5, 6].map((slot) => keyRowOf(`Swap to slot ${slot}`, String(slot))),
  keyRowOf('Shake off (tap fast)', 'H'),
  keyRowOf('Reroll', 'R'),
];
const SOUND_ROWS = [
  sliderRowOf('Music', 0.6, '60%', 'The volume of the music.'),
  sliderRowOf('Effects', 0.8, '80%', 'The volume of hits, clicks and other sound effects.'),
  toggleRowOf('Mute All', false, 'Yes', 'No', 'Turns every sound off without losing your volume levels.'),
];
// the local account (G.DB.mode 'local', sync state 'local'): the state a local-first player sees
const ACCOUNT_ROWS = [
  infoRowOf('Nickname', 'Trainer', 'It is unique and cannot be changed.'),
  infoRowOf('Account Type', 'This browser', ''),
  infoRowOf('Save', 'Saved in this browser only', ''),
  actionRowOf('Sign Out', 'Neutral', 'Back to the sign-in screen. Your progress stays saved.'),
  actionRowOf('Delete Account', 'Negative', 'Deletes your account and all your progress, forever.'),
];
const ABOUT_ROWS = [
  infoRowOf('Version', '1.2 · 2026-10-09', ''),
  {
    kind: 'text',
    lines: [
      'A free fan project, non-profit: no ads, no purchases. Pokémon and its characters belong to Nintendo, ' +
        'Creatures and GAME FREAK; this project is not affiliated with them.',
      'Sprites: PMD SpriteCollab and its artists (CC BY-NC 4.0). Pokémon data: PokéAPI. Music and sounds: ' +
        'original, generated by the game itself. Fonts: Silver by Poppy Works (CC BY 4.0), Monogram, Pokemon B/W ' +
        'fan font, Michroma (SIL OFL).',
    ],
  },
  actionRowOf('Legal Notice', 'Neutral', 'Legal notice and privacy.'),
];
// each state: the open tab, its rows, and the row under the keys' cursor
const settingsStateOf = (id, tab, caption, rows, cursor) => ({ id, tab, caption, rows, cursor });
const SETTINGS_STATES = [
  settingsStateOf('graphics', 0, 'Graphics: the cursor on Quality', GRAPHICS_ROWS, 0),
  settingsStateOf(
    'controls',
    1,
    'Controls: Attack 2 waits for a key',
    CONTROLS_ROWS,
    CONTROLS_ROWS.findIndex((row) => row.capturing)
  ),
  settingsStateOf('sound', 2, 'Sound: the cursor on Music', SOUND_ROWS, 0),
  settingsStateOf('account', 3, 'Account: the cursor on Sign Out', ACCOUNT_ROWS, 3),
  settingsStateOf('about', 4, 'About: the cursor on Legal Notice', ABOUT_ROWS, 2),
];

// ---------- the pieces of a row ----------
// the shop's text and buttons are absolute; a piece in a row's flow takes position:relative
const settingsText = (text, size, colour, style = 'position:relative') => shopText(text, size, colour, style);
const smallButtonWidth = (label) => label.length * SETTINGS.button.charWidth + SETTINGS.button.padding + SHOP.barWidth;
const smallButton = (label, intent, options = {}) =>
  shopButton(label, intent, options.width || smallButtonWidth(label), {
    height: SETTINGS.button.height,
    fontSize: SETTINGS.button.fontSize,
    focused: options.focused,
    style: 'position:relative;flex:none',
  });
/** A chevron turned to point left or right (the dropdown's own art). */
const sideArrow = (pointsRight) =>
  `<span style="display:inline-flex;transform:rotate(${pointsRight ? -90 : 90}deg)">${charMapSvg(
    CHEVRON_ROWS,
    { w: INPUT_COLOURS.text },
    SETTINGS.arrowPixel
  )}</span>`;
/** The cycler: one value between two arrows; Left and Right change it. */
const cyclerHtml = (row, cursor) =>
  `<span class="lib-clean lib-field" style="${fieldStyle(
    SETTINGS.cyclerWidth,
    cursor ? INPUT_COLOURS.cursor : INPUT_COLOURS.edge
  )};flex:none">${sideArrow(false)}<span style="flex:1;text-align:center;color:${INPUT_COLOURS.text}">${esc(
    row.options[row.picked]
  )}</span>${sideArrow(true)}</span>`;
/** A choice: more than 2 values is the cycler, 2 values toggle.button. */
const choiceHtml = (row, cursor) =>
  row.options.length > 2 ? cyclerHtml(row, cursor) : toggleButtons({ ...row, cursor });
const settingsToggle = (row) => `<button type="button" class="lib-toggle${row.on ? ' on' : ''}" tabindex="-1"
  aria-pressed="${row.on}" style="${toggleStyle}"><span class="lib-toggle-mark"><span></span></span>${esc(
    row.on ? row.onText : row.offText
  )}</button>`;
const actionButtons = (labels) =>
  `<span style="display:flex;gap:${px(SETTINGS.row.controlGap)}">${labels
    .map((label) => smallButton(label, 'Neutral'))
    .join('')}</span>`;
/** The control on a row's right. */
function rowControl(row, cursor) {
  if (row.kind === 'toggle') return settingsToggle(row);
  if (row.kind === 'slider') return sliderHtml({ ...row, state: cursor ? 'cursor' : 'rest' });
  if (row.kind === 'choice') return choiceHtml(row, cursor);
  if (row.kind === 'buttons') return actionButtons(row.buttons);
  if (row.kind === 'info')
    return settingsText(row.value, SETTINGS.row.valueSize, SETTINGS_COLOURS.value, 'position:relative');
  if (row.kind === 'key')
    return smallButton(row.capturing ? 'Press a key…' : row.keys, 'Neutral', {
      width: SETTINGS.keyWidth,
      focused: row.capturing,
    });
  return '';
}
const rowLabel = (label) => `<span style="flex:none;white-space:nowrap;font:${px(SETTINGS.row.labelSize)}/1.2
  'HudModule',sans-serif;color:${SETTINGS_COLOURS.label}">${esc(label)}</span>`;
const rowHost = (cursor, inner, justify = 'space-between') => `<div class="${cursor ? 'lib-cursor-host' : ''}"
  style="position:relative;min-height:${px(SETTINGS.row.height)};display:flex;align-items:center;
  justify-content:${justify};gap:${px(SETTINGS.row.controlGap * 2)};${cursor ? cursorStyle() : ''}">${inner}${
    cursor ? staticBar() : ''
  }</div>`;
/** One row: a heading is a teal line; a text row is a paragraph; an action row is its button alone; any other row is
 *  the label on the left and its control on the right. The cursor row gets the bar. */
function settingsRow(row, cursor) {
  const { height, headingSize } = SETTINGS.row;
  if (row.kind === 'heading')
    return `<div style="height:${px(height)};display:flex;align-items:flex-end;padding-bottom:6px;box-sizing:border-box;
      font:${px(headingSize)}/1 'HudModule',sans-serif;letter-spacing:2px;text-transform:uppercase;
      color:${SETTINGS_COLOURS.heading}">${esc(row.label)}</div>`;
  if (row.kind === 'text')
    return row.lines
      .map(
        (line) => `<p style="margin:10px 0;font:${px(SETTINGS.noteSize)}/1.5 'HudModule',sans-serif;
        color:${SETTINGS_COLOURS.note}">${esc(line)}</p>`
      )
      .join('');
  // a button.glitch under the cursor shows its own focus look, so the row draws no cursor bar (cursor-draft.js)
  if (row.kind === 'action')
    return rowHost(false, smallButton(row.label, row.intent, { focused: cursor }), 'flex-start');
  return rowHost(cursor, rowLabel(row.label) + rowControl(row, cursor));
}
/** The rows at a place; past its height they clip and show the scroll bar (from the top). */
function settingsRows(rows, cursorIndex, left, top, width, height) {
  const rowsHtml = rows.map((row, index) => settingsRow(row, index === cursorIndex)).join(''),
    list = `<div style="padding-right:${px(SETTINGS.barRoom)}">${rowsHtml}</div>`,
    contentHeight = rows.length * SETTINGS.row.height;
  if (contentHeight <= height) return `<div style="${place(left, top)};width:${px(width)}">${list}</div>`;
  return scrollArea(left, top, width, height, list, { fraction: height / contentHeight, at: 0 });
}

// ---------- the window: the title, the tab rail, the rows, the hint box, Back ----------
/** The hint of the cursor row: its label in teal, then its text. */
const hintText = (row) => `${settingsText(row.label, SETTINGS.hint.titleSize, SETTINGS_COLOURS.hintTitle)}
  <div style="position:relative;margin-top:8px;font:${px(SETTINGS.hint.textSize)}/${px(SETTINGS.hint.lineHeight)}
    'HudModule',sans-serif;color:${SETTINGS_COLOURS.hintText}">${esc(row.hint || '')}</div>`;
function settingsWindow(state) {
  const frame = SETTINGS.frame,
    top = frame.railTop,
    rowsHeight = frame.height - top - 2 * SETTINGS.inset - SHOP.buttonHeight,
    hintLeft = frame.rowsLeft + frame.rowsWidth + 2 * SETTINGS.inset,
    hint = cleanBox(
      hintLeft,
      top,
      frame.width - hintLeft - SETTINGS.inset,
      rowsHeight,
      hintText(state.rows[state.cursor]),
      {
        body: SHOP_CARD_PANEL.body,
        style: `padding:${px(SETTINGS.hint.padding)};box-sizing:border-box`,
      }
    ),
    railLeft = SETTINGS.inset,
    backLeft = frame.width - SETTINGS.inset - SETTINGS.backWidth,
    backTop = frame.height - SETTINGS.inset - SHOP.buttonHeight;
  return `${settingsText('Settings', SETTINGS.titleSize, SHOP_COLOURS.text, place(SETTINGS.inset, SETTINGS.titleTop))}
    ${divider(SETTINGS.inset, SETTINGS.inset, SETTINGS.dividerTop)}
    <div style="${place(railLeft, top)};z-index:2">${tabRail(SETTINGS_TABS, state.tab)}</div>
    ${settingsRows(state.rows, state.cursor, frame.rowsLeft, top, frame.rowsWidth, rowsHeight)}
    ${hint}${shopButton('Back', 'Neutral', SETTINGS.backWidth, { style: place(backLeft, backTop) })}`;
}
/** The screen: the menu behind under ink (plain ink on the board), the window in the middle. */
function settingsScreen(state) {
  const { width, height } = SETTINGS.frame,
    left = (SCREEN.width - width) / 2,
    top = (SCREEN.height - height) / 2;
  return `<div class="lib-area-scroll"><div class="lib-screen" data-state="mockups/settings:${state.id}"
    style="width:${px(SCREEN.width)};height:${px(SCREEN.height)};background:${SETTINGS_COLOURS.backdrop}">
    <div style="${place(left, top)};width:${px(width)};height:${px(height)}">
      ${cleanBox(0, 0, width, height, settingsWindow(state))}</div></div></div>`;
}

// ---------- the page ----------
const settingsFact = (title, body) => `<dt>${title}</dt><dd>${body}</dd>`;
const SETTINGS_FACTS = `
  ${settingsFact(
    'Layout',
    'A (Jess 2026-12-08): the tab rail on the left, one column of rows, the hint box on the right, Back at the ' +
      'bottom right with no key mark'
  )}
  ${settingsFact(
    'Rows',
    `More than 2 values: the cycler (Quality, DPS Panel Position). 2 values: ${nameButton('toggle.button')}
    (Fullscreen). On and off: ${nameButton('toggle.power')} naming the value. A slider:
    ${nameButton('slider.track')}. Key Layout and the key rows are actions: small ${nameButton('button.glitch')}. The
    Touch section is gone (#212)`
  )}
  ${settingsFact(
    'Pieces',
    `${nameButton('panel.clean')} window, title Michroma 24 and a divider as the run shops; the rail is the new
    ${nameButton('tab.rail')}; ${nameButton('cursor.bar')} on the cursor row`
  )}
  ${settingsFact(
    'Account',
    'Drawn as the local account (This browser). The rows and their actions stay as today; Sign Out and Delete ' +
      'Account become buttons (Delete Account Negative)'
  )}
  ${settingsFact(
    'Keys',
    'Jess 2026-12-08: Q and E change the tab (cycle_prev and cycle_next); Up and Down move between rows; Left and ' +
      'Right change a cycler, a toggle button or a slider. Esc is Back, as today'
  )}
  ${settingsFact('Behind', 'The Main Menu, or the pause menu (its Settings button opens the Sound tab), under ink')}`;
const SETTINGS_MOCKUP_TABS = [
  {
    id: 'current',
    title: 'Current',
    note: 'Layout A with the raised tab and the segmented toggle button. Click a tab or a Fullscreen value to play its move.',
    draw: () => `<section class="lib-story" data-draft="mockups/settings">
      ${SETTINGS_STATES.map((state) => `<h4>${esc(state.caption)}</h4>${settingsScreen(state)}`).join('')}
      <dl class="lib-facts">${SETTINGS_FACTS}</dl></section>`,
  },
];
const settingsMockupPage = (tab) => tabbedPage('Settings', SETTINGS_MOCKUP_TABS, tab);
