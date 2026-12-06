// tools/library/modal-draft.js: the Modal page (the Current tab) and the dialog's board builder, which the other pages
// draw with. A plain script sharing the board's globals (it draws with clean-draft.js's panel.clean and
// glitch-draft.js's button.glitch, so it loads after them); index.html loads the board's files in order, board.js
// first and start.js last.
'use strict';
// ---------- modal.dialog (Jess 2026-11-19): the dialog as panel.clean, Michroma and button.glitch ----------
// A dialog is the game talking, the code's interface, so it is clean (decision
// 2026-11-18-155-pixel-panels-for-one-pokemon-clean-for-the-rest): panel.clean, Michroma for every line (the meta tier,
// decision 2026-11-18-155-font-scheme-three-tiers) and button.glitch (decision
// 2026-11-18-155-button-glitch-replaces-slanted-and-rounded). A question has two answers and they never share an
// intent (Jess 2026-11-20, decision 2026-11-20-155-dialog-answers-never-share-an-intent): the confirm takes the intent
// of what it does (positive spends or gains, negative loses), the back-out answer is always Neutral, and each button
// uses its own normal focus look. An ask whose confirm would be Neutral is not asked. A notice has one Neutral button.
// A board copy: nothing here reads the game's modal.
const MODAL = {
  width: 720, // px, today's on the 1920 x 1080 menu stage
  padding: '32px 40px 36px',
  gap: 24, // px between the buttons, today's
  title: 24, // px Michroma, from the Fonts candidates (14, 18, 24, 32); today 30
  message: 18, // px Michroma; today GameFont 27.1429
  note: 14, // px Michroma; today GameFont 20
  text: greyTone('white'),
  note_colour: unifiedTone(UNIFIED_TEAL, 'base'), // Unified teal: secondary text
};
const intentOf = (name) => GLITCH_INTENTS.find((kind) => kind.intent === name);
/** button.glitch's colours for a dialog button: the confirm takes the ask's intent, the back-out is always Neutral. */
const modalButtonStyle = (kind, cancel) => glitchColours(cancel ? intentOf('Neutral') : kind, false, false);
// the asks the board shows: a positive one, a negative one and a notice (one button). intent is the confirm's; the
// back-out is Neutral. opensOn: the button the cursor starts on
const MODAL_ASKS = [
  {
    id: 'positive',
    intent: 'Positive',
    title: 'Buy TM',
    message: 'Spend 7,000 Pok\u00e9Coins on TM Thunderbolt?',
    note: 'You will have 2,000 left.',
    confirm: 'Buy',
    cancel: 'Cancel',
    opensOn: 0,
    places: ['main.shop.buyAsk'],
  },
  {
    id: 'negative',
    intent: 'Negative',
    title: 'Let It Go',
    message: 'Let Pikachu go? It will not come back.',
    note: null,
    confirm: 'Let It Go',
    cancel: 'Keep',
    opensOn: 1, // a negative ask opens on the back-out, so a stray Enter loses nothing
    places: ['catch.letGoAsk', 'main.team.sellAsk', 'ev.goHomeAsk', 'run.hud.replaceMoveAsk'],
  },
  {
    id: 'notice',
    intent: 'Neutral',
    title: 'New save',
    message: 'Your save is from an older version, so it was started fresh.',
    note: null,
    confirm: 'OK',
    cancel: null,
    opensOn: 0,
    places: ['main.newSaveNotice'],
  },
];
function modalHtml(ask) {
  const kind = intentOf(ask.intent),
    buttons = [[ask.confirm, false]];
  if (ask.cancel) buttons.push([ask.cancel, true]);
  const buttonHtml = buttons
    .map(
      (
        [label, cancel],
        index
      ) => `<button type="button" class="lib-glitch-button${index === ask.opensOn ? ' focused' : ''}"
      tabindex="-1" data-modal-button="${index}" data-label="${esc(label)}" style="${modalButtonStyle(kind, cancel)}"
      >${esc(label)}</button>`
    )
    .join('');
  const style = [
    ['--clean-body', CLEAN_PANEL.body],
    ['--clean-edge', CLEAN_PANEL.edge],
    ['--clean-edge-width', CLEAN_PANEL.edgeWidth + 'px'],
    ['--modal-title', MODAL.title + 'px'],
    ['--modal-message', MODAL.message + 'px'],
    ['--modal-note', MODAL.note + 'px'],
    ['--modal-text', MODAL.text],
    ['--modal-note-colour', MODAL.note_colour],
    ['--modal-gap', MODAL.gap + 'px'],
    ['width', MODAL.width + 'px'],
  ]
    .map(([name, value]) => `${name}:${value}`)
    .join(';');
  return `<div class="lib-clean lib-modal" role="dialog" style="${style}"><div class="lib-modal-inner"
    style="padding:${MODAL.padding}">
    <div class="lib-modal-title">${esc(ask.title)}</div>
    <p class="lib-modal-message">${esc(ask.message)}</p>
    ${ask.note ? `<p class="lib-modal-note">${esc(ask.note)}</p>` : ''}
    <div class="lib-modal-buttons">${buttonHtml}</div></div></div>`;
}

const MODAL_TABS = [
  {
    id: 'current',
    title: 'Current',
    note: 'What the game draws today.',
    draw: () => primitiveBody('primitives/modal'),
  },
];
const modalPage = (tab) => tabbedPage('Modal', MODAL_TABS, tab);
