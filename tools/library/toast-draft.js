// tools/library/toast-draft.js: the Toast page (#209). Look: the toast's pieces in our style. Live: a stand-in game
// window where toasts behave the way Base UI's toast does (decision 2026-12-03-209-toasts-replicate-base-ui). The
// behaviour follows Base UI's source (mui/base-ui, packages/react/src/toast: store.ts, root/ToastRoot.tsx,
// provider/ToastProvider.tsx, positioner/ToastPositioner.tsx, read 2026-12-03); Base UI's names are in the comments so
// the game code can follow them. The look is ours, and every size is a board value Jess tunes above the Live stage.
// A plain script sharing the board's globals (clean-draft.js's panel.clean, shop-draft.js's shopButton and px,
// tooltip-draft.js's close icon and placeTooltip, catch-draft.js's catchToast), so it loads after them. A board copy:
// nothing here reads the game, and nothing is saved.
'use strict';
// ---------- the look (ours): panel.clean with the tone's edge and today's 2 px ink ring ----------
const TOAST_LOOK = {
  width: 360, // one width for every toast, so the collapsed stack lines up (today: as wide as the words, up to 720)
  padding: { top: 10, right: 12, bottom: 12, left: 14 },
  titleSize: 16, // proposals: today's text is 20 on 30 lines (#209: too big); the tooltip's text is 12 on 16
  titleLine: 20,
  textSize: 14,
  textLine: 20,
  titleGap: 4, // the title to the text
  closeGap: 10, // the words to the action and the close button
  outline: 2, // today's grey.ink ring
  actionWidth: 84,
  actionHeight: 28,
  actionSize: 12,
};
const TOAST_TONES = {
  news: unifiedTone(UNIFIED_TEAL, 'base'), // today's teal edge
  bad: unifiedTone(UNIFIED_RED, 'base'), // today's red edge for bad news
};
const toastTone = (toast) => (toast.type === 'bad' ? TOAST_TONES.bad : TOAST_TONES.news);

/** The frame: panel.clean's body, the tone's edge, the ink ring, Michroma in white. */
function toastFrameStyle(toast) {
  const padding = TOAST_LOOK.padding;
  return [
    ['--clean-body', CLEAN_PANEL.body],
    ['--clean-edge', toastTone(toast)],
    ['--clean-edge-width', px(CLEAN_PANEL.edgeWidth)],
    ['box-shadow', `0 0 0 ${px(TOAST_LOOK.outline)} ${greyTone('ink')}`],
    ['padding', `${padding.top}px ${padding.right}px ${padding.bottom}px ${padding.left}px`],
    ['color', greyTone('white')],
    ['font-family', `${AREA_FONTS.meta},sans-serif`],
  ]
    .map(([name, value]) => `${name}:${value}`)
    .join(';');
}
/** The inside: Base UI's Title and Description, then its Action and Close (an anchored toast has no close). */
function toastContentHtml(toast) {
  const look = TOAST_LOOK,
    title = toast.title
      ? `<div class="lib-toast-title" style="color:${toastTone(toast)};font-size:${px(look.titleSize)};
          line-height:${px(look.titleLine)};margin-bottom:${px(look.titleGap)}">${esc(toast.title)}</div>`
      : '',
    text = `<div class="lib-toast-text" style="font-size:${px(look.textSize)};line-height:${px(look.textLine)}"
      >${esc(toast.description)}</div>`,
    action = toast.action
      ? `<span data-toast-action>${shopButton(toast.action, 'Positive', look.actionWidth, {
          height: look.actionHeight,
          fontSize: look.actionSize,
        })}</span>`
      : '',
    close = toast.anchored
      ? ''
      : `<button type="button" class="lib-toast-close" data-toast-close aria-label="Close"
          >${tooltipIconSvg('close', greyTone('white'))}</button>`;
  return `<div class="lib-toast-content" style="gap:${px(look.closeGap)}">
    <div class="lib-toast-words">${title}${text}</div>${action}${close}</div>`;
}

// ---------- samples: today's messages (js/ui callers) ----------
const TOAST_CARDS = ['Box 4: 2,000', 'Berry slot 3: 1,500', 'Item slot 2: 3,000']; // unaffordable buys
// wide enough for the longest label at the card font (button.glitch's 18 px with 3 px letter spacing runs wide)
const TOAST_CARD = { width: 320, fontSize: 14 };
const TOAST_SAMPLES = [
  { id: 'news', caption: "News: the teal edge (today's)", toast: { description: 'Box 3 unlocked!' } },
  {
    id: 'bad',
    caption: "Bad news: the red edge (today's)",
    toast: { description: 'Oh no! It broke free.', type: 'bad' },
  },
  {
    id: 'long',
    caption: 'A long one wraps inside the one width',
    toast: { description: 'Gotcha! Oddish was caught! It joins your Pokebox when the run ends.' },
  },
  {
    id: 'titled',
    caption: "A title over the text (Base UI's Title and Description; no caller has a title yet)",
    toast: { title: 'Run saved', description: 'The game hit an error, so your run was saved up to here.', type: 'bad' },
  },
  {
    id: 'action',
    caption: "An action (Base UI's Action; no caller has one yet)",
    toast: { description: 'Bulbasaur is ready to evolve!', action: 'Show' },
  },
  {
    id: 'anchored',
    caption: 'Anchored: by the button refused, for 1500 ms, no close button (Jess 2026-12-03)',
    toast: { description: 'Unable to Afford', type: 'bad', anchored: true },
  },
];
const toastSample = (id) => TOAST_SAMPLES.find((sample) => sample.id === id).toast;

// ---------- Look ----------
function toastSampleHtml(toast) {
  const widthRule = toast.anchored ? `max-width:${px(TOAST_LOOK.width)}` : `width:${px(TOAST_LOOK.width)}`,
    frame = `<div class="lib-clean lib-toast-static" style="${toastFrameStyle(toast)};${widthRule}"
      >${toastContentHtml(toast)}</div>`;
  if (!toast.anchored) return frame;
  return `<div class="lib-toast-anchor-sample" style="gap:${px(TOOLTIP_BEHAVIOUR.gap)}">${frame}${shopButton(
    TOAST_CARDS[0],
    'Positive',
    TOAST_CARD.width,
    { disabled: true, fontSize: TOAST_CARD.fontSize }
  )}</div>`;
}
function toastLookSection() {
  const look = TOAST_LOOK,
    figures = TOAST_SAMPLES.map(
      (sample) => `<figure class="lib-state">
      <div class="lib-stage" data-state="toast:${sample.id}" style="background:${CLEAN_STAGE}"
        >${toastSampleHtml(sample.toast)}</div>
      <figcaption>${nameButton('toast.' + sample.id)}<br>${esc(sample.caption)}</figcaption></figure>`
    ).join(''),
    today = `<figure class="lib-state">
      <div class="lib-stage" data-state="toast:today" style="background:${CLEAN_STAGE}"
        >${catchToast({ text: 'Box 3 unlocked!' })}</div>
      <figcaption>Today: Michroma ${CATCH.toast.size} on ${CATCH.toast.lineHeight}, as wide as its words up to
        ${CATCH.toast.maxWidth} px, one at a time</figcaption></figure>`;
  return `<section class="lib-story" data-draft="toast">
    <h3>${nameButton('toast')} ${draftTag('clean: the toast on panel.clean (a board copy; every size a proposal)')}</h3>
    <div class="lib-states">${figures}</div>
    <h4 class="lib-dim">Today's toast, for comparison</h4>
    <div class="lib-states">${today}</div>
    <dl class="lib-facts">
      <dt>Pieces</dt><dd>${nameButton('panel.clean')}<span>with the edge passed in the tone's colour, and today's
        ${look.outline} px ink ring outside it</span></dd>
      ${cleanColour('Body', 'color.grey.panel', CLEAN_PANEL.body)}
      ${cleanColour('Edge, news', 'color.teal.base', TOAST_TONES.news)}
      ${cleanColour('Edge, bad news', 'color.red.base', TOAST_TONES.bad)}
      ${cleanColour('Text', 'color.grey.white', greyTone('white'))}
      ${cleanColour('Ring', 'color.grey.ink', greyTone('ink'))}
      <dt>Font</dt><dd>${nameButton('font.michroma')}<span>the title at ${look.titleSize} on ${look.titleLine} in the
        tone's colour, the text at ${look.textSize} on ${look.textLine} (today 20 on 30)</span></dd>
      <dt>Width</dt><dd>${look.width} px for every toast, so the collapsed stack lines up (today: as wide as the words,
        up to 720 px); narrower when the window is</dd>
      <dt>Parts</dt><dd>Base UI's Title, Description, Action (button.glitch Positive) and Close (the tooltip's 12 x 12
        close X, at 1 px)</dd>
      <dt>Anchored</dt><dd>As wide as its words up to the width, no close button (Base UI's anchored example has none);
        the arrow (Base UI's Toast.Arrow) is not drawn</dd>
      <dt>Open</dt><dd>Every size, the width and the place are proposals: tune them on the Live tab</dd>
      <dt>Decided</dt><dd>2026-12-03-209-toasts-replicate-base-ui</dd>
      <dt>Layer</dt><dd>${nameButton('layer.toast')}<span>under the tooltip layer</span></dd>
      <dt>Board copy</dt><dd>Every value lives in tools/library/toast-draft.js; changing one changes only the board</dd>
    </dl></section>`;
}

// ---------- Live: the behaviour, Base UI's ----------
const TOAST_BEHAVIOUR = {
  limit: 3, // Base UI's limit (default 3): past it the oldest are marked limited, kept but hidden and inert
  timeout: 5000, // Base UI's timeout (default 5000 ms; Jess 2026-12-03, was 2200); 0 stays until closed
  anchoredTimeout: 1500, // the anchored refusals (Jess 2026-12-03)
  place: 'bottom left', // Base UI leaves the place to the CSS; bottom left (Jess 2026-12-03; today bottom centre)
  edge: 30, // from the window's edge (today's 30)
  gap: 10, // between toasts while the stack is spread out
  peek: 10, // how far each older toast shows past the front one while the stack is collapsed
  scaleStep: 0.1, // each older toast this much smaller while collapsed (Base UI's example: 0.1)
  swipe: 'down right', // Base UI's swipeDirection (default ['down', 'right']); anchored toasts never swipe
  moveMs: 500, // the stack's slide (Base UI's example: 0.5 s)
  fadeMs: 250, // a hidden toast's text fading in, an anchored toast appearing
  anchoredSide: 'top', // an anchored toast's side, placed the way a tooltip is (Base UI's Positioner, default 'top')
};
const TOAST_SWIPE_THRESHOLD = 40; // Base UI's SWIPE_THRESHOLD: px past which letting go dismisses
const TOAST_TABLES = { look: TOAST_LOOK, behaviour: TOAST_BEHAVIOUR };
const TOAST_INPUTS = [
  { table: 'behaviour', key: 'limit', label: 'Limit', step: 1 },
  { table: 'behaviour', key: 'timeout', label: 'Timeout (ms)', step: 500 },
  { table: 'behaviour', key: 'anchoredTimeout', label: 'Anchored timeout (ms)', step: 100 },
  {
    table: 'behaviour',
    key: 'place',
    label: 'Place',
    choices: ['bottom center', 'bottom right', 'bottom left', 'top center', 'top right', 'top left'],
  },
  { table: 'behaviour', key: 'edge', label: 'From the edge (px)', step: 2 },
  { table: 'behaviour', key: 'gap', label: 'Gap, spread (px)', step: 1 },
  { table: 'behaviour', key: 'peek', label: 'Peek, collapsed (px)', step: 1 },
  { table: 'behaviour', key: 'scaleStep', label: 'Shrink per toast', step: 0.05 },
  {
    table: 'behaviour',
    key: 'swipe',
    label: 'Swipe to dismiss',
    choices: ['down right', 'down', 'right', 'up right', 'up', 'left right', 'none'],
  },
  { table: 'behaviour', key: 'moveMs', label: 'Slide (ms)', step: 50 },
  { table: 'behaviour', key: 'fadeMs', label: 'Fade (ms)', step: 50 },
  { table: 'behaviour', key: 'anchoredSide', label: 'Anchored side', choices: ['top', 'bottom', 'left', 'right'] },
  { table: 'look', key: 'width', label: 'Width (px)', step: 10 },
  { table: 'look', key: 'textSize', label: 'Text size (px)', step: 1 },
  { table: 'look', key: 'textLine', label: 'Text line (px)', step: 1 },
  { table: 'look', key: 'titleSize', label: 'Title size (px)', step: 1 },
  { table: 'look', key: 'titleLine', label: 'Title line (px)', step: 1 },
];
const TOAST_FIRES = [
  { id: 'news', label: 'News', toasts: [toastSample('news')] },
  { id: 'bad', label: 'Bad news', toasts: [toastSample('bad')] },
  { id: 'long', label: 'Long text', toasts: [toastSample('long')] },
  { id: 'titled', label: 'With a title', toasts: [toastSample('titled')] },
  { id: 'action', label: 'With an action', toasts: [toastSample('action')] },
  {
    id: 'three',
    label: 'Three at once',
    toasts: ['Bulbasaur', 'Charmander', 'Squirtle'].map((name) => ({ description: name + ' is ready to evolve!' })),
  },
  { id: 'again', label: 'Same toast again', toasts: [{ id: 'again', description: 'Swapped slots' }] },
  {
    id: 'stay',
    label: 'Stays until closed',
    toasts: [{ description: 'Your keep-or-sell list was left open.', timeout: 0 }],
  },
];

/** A toast's natural height, measured with the stack's clamp off (Base UI's recalculateHeight). */
function naturalHeight(element) {
  const previous = element.style.height;
  element.style.height = 'auto';
  const height = element.offsetHeight;
  element.style.height = previous;
  return height;
}
/** Base UI's getDismissDirection: the allowed direction the pointer went furthest in, past the threshold. */
function swipeDismissDirection(directions, { x, y }) {
  const pulls = { right: x, left: -x, down: y, up: -y },
    passed = directions.filter((direction) => pulls[direction] > TOAST_SWIPE_THRESHOLD);
  passed.sort((first, second) => pulls[second] - pulls[first]);
  return passed[0] || null;
}
/** One toast manager's state (Base UI's ToastStore): the stack is one, the anchored toasts another. */
const newToastGroup = (root, stacked) => ({
  root,
  stacked,
  toasts: [],
  hovering: false,
  focused: false,
  paused: false,
});

function startToastDemos() {
  document.querySelectorAll('[data-toast-demo]:not([data-ready])').forEach(startToastDemo);
}
function startToastDemo(demo) {
  demo.dataset.ready = '';
  const stage = demo.querySelector('[data-toast-stage]'),
    cards = demo.querySelector('[data-toast-cards]'),
    readout = demo.querySelector('[data-toast-readout]'),
    reached = demo.querySelector('[data-toast-reached]'),
    stack = newToastGroup(demo.querySelector('[data-toast-viewport]'), true),
    anchored = newToastGroup(demo.querySelector('[data-toast-anchored]'), false),
    groups = [stack, anchored],
    now = () => performance.now();
  let windowFocused = document.hasFocus(),
    returnFocus = null,
    clicksReached = 0,
    nextId = 1,
    lastNote = '';

  // ---- timers: Base UI's scheduleTimer, pauseTimers and resumeTimers; a paused timer keeps the time it had left ----
  function durationOf(group, toast) {
    if (toast.timeout !== undefined) return toast.timeout;
    return group.stacked ? TOAST_BEHAVIOUR.timeout : TOAST_BEHAVIOUR.anchoredTimeout;
  }
  function startTimer(group, toast, duration) {
    clearTimeout(toast.timer);
    toast.timer = 0;
    toast.remaining = duration;
    if (!(duration > 0) || group.paused) return; // a paused group starts it when it resumes
    toast.startedAt = now();
    toast.timer = setTimeout(() => closeToast(group, toast), duration);
  }
  const timeLeft = (toast) => (toast.timer ? toast.remaining - (now() - toast.startedAt) : toast.remaining);
  /** Base UI pauses while the viewport is hovered or focused, or the window is out of focus (expandedOrOutOfFocus). */
  function syncPause(group) {
    const pause = group.hovering || group.focused || !windowFocused;
    if (pause === group.paused) return;
    group.paused = pause;
    group.toasts.forEach((toast) => {
      if (toast.status === 'ending' || !(toast.remaining > 0)) return;
      if (!pause) return startTimer(group, toast, toast.remaining);
      toast.remaining = timeLeft(toast);
      clearTimeout(toast.timer);
      toast.timer = 0;
    });
  }

  // ---- the elements ----
  function fillElement(toast) {
    toast.el.setAttribute('style', toastFrameStyle(toast));
    toast.el.innerHTML = toastContentHtml(toast);
    toast.el.dataset.type = toast.type || 'news';
  }
  function buildElement(group, toast) {
    toast.el = document.createElement('div');
    toast.el.className = 'lib-clean ' + (group.stacked ? 'lib-toast' : 'lib-toast-anchored');
    toast.el.tabIndex = 0; // Base UI's Root is focusable, so F6 and Tab reach it
    toast.el.setAttribute('role', 'dialog'); // Base UI: 'dialog', or 'alertdialog' for priority high
    toast.el.setAttribute('aria-modal', 'false');
    toast.el.toggleAttribute('data-toast-root', true);
    toast.el.toggleAttribute('data-starting-style', true);
    fillElement(toast);
    wireToast(group, toast);
  }

  // ---- the manager: add, update, close (Base UI's addToast, updateToast, closeToast) ----
  function addToast(group, options) {
    const existing = options.id && group.toasts.find((toast) => toast.id === options.id && toast.status !== 'ending');
    if (existing) return updateToast(group, existing, options);
    const toast = { ...options, id: options.id || 'toast-' + nextId++, status: 'starting', limited: false };
    toast.updateKey = 0;
    buildElement(group, toast);
    group.toasts.unshift(toast); // the newest goes to the front
    group.root.prepend(toast.el);
    startTimer(group, toast, durationOf(group, toast));
    layout(group);
    // two frames, so the starting style is drawn before it goes and the slide in runs (data-starting-style)
    requestAnimationFrame(() => requestAnimationFrame(() => openToast(toast)));
  }
  function openToast(toast) {
    if (toast.status !== 'starting') return;
    toast.status = 'open';
    toast.el.removeAttribute('data-starting-style');
  }
  /** Base UI's upsert: the same id again updates the toast in place, restarts its timer and bumps updateKey. */
  function updateToast(group, toast, changes) {
    Object.assign(toast, changes, { updateKey: toast.updateKey + 1 });
    fillElement(toast);
    startTimer(group, toast, durationOf(group, toast));
    toast.el.classList.remove('is-updated');
    void toast.el.offsetWidth; // replays the pulse
    toast.el.classList.add('is-updated');
    layout(group);
  }
  /** Marks it ending so the others close up, then removes it once its exit has played. */
  function closeToast(group, toast) {
    if (toast.status === 'ending') return;
    toast.status = 'ending';
    clearTimeout(toast.timer);
    toast.timer = 0;
    toast.el.toggleAttribute('data-ending-style', true);
    toast.el.inert = true;
    layout(group);
    setTimeout(() => removeToast(group, toast), Math.max(TOAST_BEHAVIOUR.moveMs, TOAST_BEHAVIOUR.fadeMs));
  }
  function removeToast(group, toast) {
    toast.el.remove();
    group.toasts.splice(group.toasts.indexOf(toast), 1);
    layout(group);
  }

  // ---- the stack's layout: the CSS variables Base UI's Root sets ----
  function layout(group) {
    if (group.focused && !group.root.contains(document.activeElement)) group.focused = false;
    if (group.stacked) layoutStack(group);
    syncPause(group);
  }
  function layoutStack(group) {
    const open = group.toasts.filter((toast) => toast.status !== 'ending'),
      expanded = group.hovering || group.focused;
    // Base UI's applyLimited: the newest `limit` open toasts show; older ones stay, marked limited and inert
    open.forEach((toast, index) => {
      toast.limited = index >= TOAST_BEHAVIOUR.limit;
      toast.el.toggleAttribute('data-limited', toast.limited);
      toast.el.inert = toast.limited;
      toast.height = naturalHeight(toast.el);
    });
    let offset = 0;
    group.toasts.forEach((toast, domIndex) => {
      const ending = toast.status === 'ending',
        index = ending ? domIndex : open.indexOf(toast),
        content = toast.el.querySelector('.lib-toast-content');
      toast.el.style.setProperty('--toast-index', index);
      toast.el.style.setProperty('--toast-offset-y', px(offset));
      toast.el.style.setProperty('--toast-height', px(toast.height || 0));
      toast.el.toggleAttribute('data-expanded', expanded);
      content.toggleAttribute('data-behind', index > 0);
      content.toggleAttribute('data-expanded', expanded);
      if (!ending) offset += toast.height;
    });
    group.root.style.setProperty('--toast-frontmost-height', px(open.length ? open[0].height : 0));
  }

  // ---- one toast's pointer and keys ----
  function wireToast(group, toast) {
    const element = toast.el;
    element.addEventListener('click', (event) => {
      event.stopPropagation(); // a click on a toast stops there, never reaching the game under it (Jess 2026-12-03)
      if (event.target.closest('[data-toast-close]')) closeToast(group, toast);
      if (!event.target.closest('[data-toast-action]')) return;
      lastNote = `${toast.action} pressed on "${toast.description}"`;
      closeToast(group, toast);
    });
    element.addEventListener('pointerdown', (event) => {
      event.stopPropagation();
      if (group.stacked) startSwipe(group, toast, event);
    });
    element.addEventListener('pointerenter', () => setHovering(group, true));
    element.addEventListener('pointerleave', (event) => {
      const goingTo = event.relatedTarget,
        into = goingTo && goingTo.closest && goingTo.closest('[data-toast-root]');
      if (!into || !group.root.contains(into)) setHovering(group, false);
    });
    element.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') closeToast(group, toast); // Base UI's Root: Escape closes the focused toast
    });
  }
  function setHovering(group, hovering) {
    group.hovering = hovering;
    layout(group);
  }
  /** Base UI's swipe: drag in a swipe direction past the threshold and let go to dismiss; otherwise it springs back. */
  function startSwipe(group, toast, down) {
    const directions = TOAST_BEHAVIOUR.swipe === 'none' ? [] : TOAST_BEHAVIOUR.swipe.split(' '),
      element = toast.el;
    if (down.button !== 0 || !directions.length || down.target.closest('button')) return;
    // a pull the toast cannot be swiped in is damped (Base UI's applyDirectionalDamping; the square root is ours)
    const follow = (delta, positive, negative) =>
        (delta > 0 && directions.includes(positive)) || (delta < 0 && directions.includes(negative))
          ? delta
          : Math.sign(delta) * Math.sqrt(Math.abs(delta)),
      moved = (event) => ({
        x: follow(event.clientX - down.clientX, 'right', 'left'),
        y: follow(event.clientY - down.clientY, 'down', 'up'),
      }),
      setMovement = ({ x, y }) => {
        element.style.setProperty('--toast-swipe-movement-x', px(x));
        element.style.setProperty('--toast-swipe-movement-y', px(y));
      },
      move = (event) => setMovement(moved(event)),
      end = (event) => {
        element.removeEventListener('pointermove', move);
        element.removeEventListener('pointerup', end);
        element.removeEventListener('pointercancel', end);
        element.removeAttribute('data-swiping');
        const direction = event.type === 'pointercancel' ? null : swipeDismissDirection(directions, moved(event));
        if (!direction) return setMovement({ x: 0, y: 0 });
        element.dataset.swipeDirection = direction;
        closeToast(group, toast);
      };
    element.setPointerCapture(down.pointerId);
    element.toggleAttribute('data-swiping', true);
    element.addEventListener('pointermove', move);
    element.addEventListener('pointerup', end);
    element.addEventListener('pointercancel', end);
  }

  // ---- anchored toasts: placed the way a tooltip is, following the anchor; a gone anchor hides the toast ----
  function placeAnchored() {
    const stageBox = stage.getBoundingClientRect(),
      behaviour = { ...TOOLTIP_BEHAVIOUR, side: TOAST_BEHAVIOUR.anchoredSide };
    anchored.toasts.forEach((toast) => {
      const hidden = !toast.anchor.isConnected || !toast.anchor.offsetParent; // Base UI's anchorHidden
      toast.el.toggleAttribute('data-anchor-hidden', hidden);
      if (hidden) return;
      const box = toast.anchor.getBoundingClientRect(),
        at = placeTooltip(
          { x: box.left - stageBox.left, y: box.top - stageBox.top, width: box.width, height: box.height },
          { width: toast.el.offsetWidth, height: toast.el.offsetHeight },
          { width: stage.clientWidth, height: stage.clientHeight },
          behaviour
        );
      toast.el.style.left = px(at.left);
      toast.el.style.top = px(at.top);
    });
  }

  // ---- the readout ----
  function groupLine(group, name) {
    const state = [group.paused ? 'paused' : 'running'];
    if (group.hovering || group.focused) state.push('spread out');
    const toasts = group.toasts.map((toast) => {
      const flags = [toast.status];
      if (toast.limited) flags.push('limited');
      if (toast.el.hasAttribute('data-anchor-hidden')) flags.push('anchor hidden');
      flags.push(toast.remaining > 0 ? (Math.max(0, timeLeft(toast)) / 1000).toFixed(1) + ' s left' : 'stays');
      return `${toast.description} (${flags.join(', ')})`;
    });
    return `${name} [${state.join(', ')}]: ${toasts.join(' | ') || 'none'}`;
  }
  function tick() {
    if (!demo.isConnected) return stop();
    placeAnchored();
    readout.textContent = [
      groupLine(stack, 'Stack'),
      groupLine(anchored, 'Anchored'),
      windowFocused ? 'Window in focus' : 'Window out of focus: every timer paused',
      lastNote,
    ].join('\n');
    reached.textContent = `Clicks that reached the window under the toasts: ${clicksReached}`;
    requestAnimationFrame(tick);
  }

  // ---- the window, F6 and the page ----
  const onWindowFocus = () => {
      windowFocused = true;
      groups.forEach(layout);
    },
    onWindowBlur = () => {
      windowFocused = false;
      groups.forEach(layout);
    },
    // Base UI: F6 jumps into the toast region and F6 again returns focus to where it was
    onKey = (event) => {
      if (event.key !== 'F6') return;
      event.preventDefault();
      if (stack.root.contains(document.activeElement)) return leaveToasts();
      const front = stack.toasts.find((toast) => toast.status !== 'ending' && !toast.limited);
      if (!front) return;
      returnFocus = document.activeElement;
      front.el.focus();
    };
  function leaveToasts() {
    if (returnFocus && returnFocus.isConnected) returnFocus.focus();
    else document.activeElement.blur();
  }
  function stop() {
    groups.forEach((group) => group.toasts.forEach((toast) => clearTimeout(toast.timer)));
    removeEventListener('focus', onWindowFocus);
    removeEventListener('blur', onWindowBlur);
    document.removeEventListener('keydown', onKey);
  }
  function applyVars() {
    const behaviour = TOAST_BEHAVIOUR;
    stack.root.dataset.place = behaviour.place;
    [
      ['--toast-width', px(TOAST_LOOK.width)],
      ['--toast-edge', px(behaviour.edge)],
      ['--toast-gap', px(behaviour.gap)],
      ['--toast-peek', px(behaviour.peek)],
      ['--toast-scale-step', behaviour.scaleStep],
      ['--toast-move-ms', behaviour.moveMs + 'ms'],
      ['--toast-fade-ms', behaviour.fadeMs + 'ms'],
    ].forEach(([name, value]) => stage.style.setProperty(name, value));
  }
  const refill = (group) => {
    group.toasts.forEach(fillElement);
    layout(group);
  };
  function refuse(card) {
    const button = card.querySelector('button');
    button.classList.remove('refused');
    void button.offsetWidth; // replays button.glitch's refused shake
    button.classList.add('refused');
  }

  demo.querySelectorAll('[data-toast-fire]').forEach((button) => {
    const fire = TOAST_FIRES.find((entry) => entry.id === button.dataset.toastFire);
    button.addEventListener('click', () => fire.toasts.forEach((toast) => addToast(stack, { ...toast })));
  });
  demo.querySelector('[data-toast-close-all]').addEventListener('click', () => {
    stack.toasts.slice().forEach((toast) => closeToast(stack, toast)); // Base UI's close() with no id
  });
  demo.querySelector('[data-toast-redraw]').addEventListener('click', () => {
    cards.innerHTML = toastCardsHtml();
    lastNote = 'Cards redrawn: an anchored toast on an old card is anchor hidden, and its timer runs on';
  });
  demo.querySelectorAll('[data-toast-input]').forEach((input) => {
    input.addEventListener('input', () => {
      const [table, key] = input.dataset.toastInput.split('.');
      TOAST_TABLES[table][key] = input.tagName === 'SELECT' ? input.value : +input.value;
      applyVars();
      groups.forEach(refill);
    });
  });
  stage.addEventListener('click', (event) => {
    clicksReached += 1;
    const card = event.target.closest('[data-toast-card]');
    if (!card) return;
    refuse(card);
    const id = 'refused-' + card.dataset.toastCard;
    addToast(anchored, { id, description: 'Unable to Afford', type: 'bad', anchored: true, anchor: card });
  });
  addEventListener('focus', onWindowFocus);
  addEventListener('blur', onWindowBlur);
  document.addEventListener('keydown', onKey);
  stack.root.addEventListener('focusin', () => {
    stack.focused = true;
    layout(stack);
  });
  stack.root.addEventListener('focusout', (event) => {
    if (stack.root.contains(event.relatedTarget)) return;
    stack.focused = false;
    layout(stack);
  });
  applyVars();
  requestAnimationFrame(tick);
}

function toastCardsHtml() {
  return TOAST_CARDS.map(
    (label, index) => `<span class="lib-toast-card" data-toast-card="${index}"
      >${shopButton(label, 'Positive', TOAST_CARD.width, { disabled: true, fontSize: TOAST_CARD.fontSize })}</span>`
  ).join('');
}
function toastInputHtml({ table, key, label, step, choices }) {
  const value = TOAST_TABLES[table][key],
    data = `data-toast-input="${table}.${key}"`;
  if (choices)
    return `<label class="lib-tip-input">${esc(label)} <select ${data}>${choices
      .map((choice) => `<option ${choice === value ? 'selected' : ''}>${choice}</option>`)
      .join('')}</select></label>`;
  return `<label class="lib-tip-input">${esc(label)}
    <input type="number" step="${step}" min="0" value="${value}" ${data}></label>`;
}
function toastLiveSection() {
  const fires = TOAST_FIRES.map(
    (fire) => `<button type="button" class="lib-toast-fire" data-toast-fire="${fire.id}">${esc(fire.label)}</button>`
  ).join('');
  queueMicrotask(startToastDemos);
  // the stage is the Tooltip page's stand-in window (lib-tip-stage): drag its corner to try a small window
  return `<section class="lib-story lib-toast-demo" data-toast-demo>
    <div class="lib-tip-inputs">${TOAST_INPUTS.map(toastInputHtml).join('')}</div>
    <div class="lib-toast-fires">${fires}
      <button type="button" class="lib-toast-fire" data-toast-close-all>Close all</button>
      <button type="button" class="lib-toast-fire" data-toast-redraw>Redraw the cards</button></div>
    <p class="lib-dim lib-mono lib-toast-readout" data-toast-readout></p>
    <p class="lib-dim lib-mono" data-toast-reached></p>
    <div class="lib-tip-stage" data-toast-stage style="background:${CLEAN_STAGE}">
      <div class="lib-toast-cards" data-toast-cards>${toastCardsHtml()}</div>
      <div class="lib-toast-viewport" data-toast-viewport role="region" aria-live="polite"
        aria-label="Notifications"></div>
      <div class="lib-toast-anchored-layer" data-toast-anchored></div>
    </div>
    <dl class="lib-facts">
      <dt>Stack</dt><dd>Newest in front; older ones peek out behind it, smaller, their text hidden. Hover or focus the
        stack and it spreads out (Base UI's data-expanded)</dd>
      <dt>Limit</dt><dd>Past the limit the oldest are kept but hidden and inert (data-limited), never closed early</dd>
      <dt>Timers</dt><dd>Each toast its own. Paused while the stack is hovered or focused and while the window is out of
        focus, then resumed with the time left. Pausing the game does not pause them (Jess 2026-12-03)</dd>
      <dt>Same again</dt><dd>A toast added with the id of one showing updates it in place, restarts its timer and pulses
        (Base UI's upsert and updateKey)</dd>
      <dt>Swipe</dt><dd>Drag a toast in a swipe direction past ${TOAST_SWIPE_THRESHOLD} px and let go to dismiss (Base
        UI's default: down and right); anchored toasts never swipe</dd>
      <dt>Keys</dt><dd>F6 jumps to the front toast and back; Tab moves between toasts; Escape closes the focused
        one</dd>
      <dt>Clicks</dt><dd>A click on a toast stops there; the counter above counts only clicks that reached the
        window</dd>
      <dt>Anchored</dt><dd>Click a dimmed Buy: Unable to Afford sits by that button for the anchored timeout, placed the
        way a tooltip is. Click it again: the same toast restarts. Redraw the cards: its button is gone, so the toast
        hides (anchor hidden) and its timer runs on</dd>
      <dt>Source</dt><dd>Base UI's toast source, read 2026-12-03: store.ts, root/ToastRoot.tsx,
        provider/ToastProvider.tsx, positioner/ToastPositioner.tsx</dd>
      <dt>Window</dt><dd>Drag the stage's bottom right corner to try a small window</dd>
      <dt>Decided</dt><dd>2026-12-03-209-toasts-replicate-base-ui</dd>
    </dl></section>`;
}
const TOAST_TABS = [
  {
    id: 'look',
    title: 'Look',
    note: "The toast's pieces in our style. Every size is a proposal: tune it on the Live tab.",
    draw: toastLookSection,
  },
  {
    id: 'live',
    title: 'Live',
    note:
      "Toasts that behave the way Base UI's do, in a stand-in game window. Fire some with the buttons, click a " +
      'dimmed Buy, tune above.',
    draw: toastLiveSection,
  },
];
const toastPage = (tab) => tabbedPage('Toast', TOAST_TABS, tab);
