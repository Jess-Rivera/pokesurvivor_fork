/* ============ end-run.js: the End Run screen, shown when a solo run ends (#103; library rebuild #236) ============
 * Spec: docs/specs/ui/pause-menu.md section 7. Look: the board page mockups/end-run (decision 2026-12-07-236-end-screen-mockup-picks).
 * Co-op keeps the old results card (scr-over) while multiplayer is deferred.
 *
 * Full grey.ink over the run (the run HUD hides as it does for the pause menu). The title "EXPEDITION OVER" (Michroma,
 * color.red.base) centred top to bottom, and 180 px under its top two Neutral button.glitch, side by side:
 *   Run Review              the pause menu reopened read-only (#92); its Back comes back here
 *   Learn from the Loss     when the run has whole EVs to give: the EV screen
 *   Return Home             when it has none (a quit never has any, #103): back to the main menu
 *
 * The intro (INTRO): the dim to black, the title slams out of the tube onto the glass with a shake at the impact, a
 * beat, then each button's CRT (the pause menu's keyframes and CRT timing). One button picked at random fails to turn
 * on 1 or 2 times first. A key (not a held repeat) or a click during the intro skips to its end and does nothing else.
 * After the intro no button has the focus: Move_Left focuses Run Review, Move_Right the second button, the first Enter
 * focuses Run Review (the kit's createButtonRow). Then Left / Right and a hover move the focus, either Enter presses.
 * Esc does nothing, so a stray key cannot skip the EVs (Jess, 2026-11-12). Run Review's Back shows the screen at once,
 * with no intro, Run Review focused.
 *
 * Layout: the pause menu's 1920x1080 stage, scaled down to fit smaller windows, never up (the kit's fitToStage).
 *
 *   G.EndRun.show({ hasEvs, review, learn, home })   review / learn / home: what each button does
 *   G.EndRun.hide()                                  gone at once (a button was pressed, or a new run starts)
 *   G.EndRun.isOpen(), G.EndRun.isFullyOpen()        shown; shown with the intro ended
 *   G.EndRun.keys()                                  G.Game calls it each frame while the run is over
 */
G.EndRun = (() => {
  const overlay = G.HudOverlay;
  if (!overlay || !overlay.ready || !G.Lib.Button.ready) return { ready: false };
  const { html, signal, preact, fitToStage, createButtonRow } = overlay.kit;
  const { GlitchButton } = G.Lib.Button;

  // the board's END_SCREEN.buttons: 320 x 54 px (the row's place and gap are in css/pause-menu.css)
  const BUTTON = Object.freeze({ width: 320, height: 54 });
  // the board's END_SCREEN.intro and .flaky (Jess 2026-12-07). The slam is two animations, the flight then the landing,
  // so the impact falls at flightMs with no keyframe percent to keep in step; overshoot is the title's size at impact.
  const INTRO = Object.freeze({
    dimMs: 1000,
    flightMs: 210,
    landingMs: 240,
    overshoot: 1.12,
    shakeMs: 240,
    beatMs: 150,
    failMs: 130,
    failGapMs: 90,
    mostFails: 2,
  });
  const SLAM_AT = INTRO.dimMs,
    IMPACT_AT = SLAM_AT + INTRO.flightMs,
    BUTTONS_AT = IMPACT_AT + INTRO.landingMs + INTRO.beatMs;

  const buttons = signal([]), // [{ id, label, run }] for this ending
    buttonAnimations = signal([]); // per button, its CSS animation list while the intro plays
  let shownWith = null, // the last show() options, so Run Review's Back can bring the screen back
    phase = 'hidden', // hidden, intro or open
    introTimer = null,
    skipPending = false, // a key came during the intro; keys() ends it on the next frame
    clickBlocked = false; // the pointer went down during the intro, so its click presses nothing

  const row = createButtonRow({
    count: () => buttons.value.length,
    isOpen: () => phase === 'open',
    onPress: (index) => {
      const button = buttons.value[index];
      G.Audio.sfx('confirm');
      hide();
      if (button.run) button.run();
    },
  });
  function pressByClick(index) {
    if (clickBlocked) {
      clickBlocked = false;
      return;
    }
    row.press(index);
  }

  function Screen() {
    return html`<div class="er-dim"></div>
      <div class="pm-stage">
        <div class="er-shake">
          <div class="er-title">EXPEDITION OVER</div>
          <div class="er-buttons">
            ${buttons.value.map(
              (button, index) =>
                html`<div class="er-button" key=${button.id} style=${{ animation: buttonAnimations.value[index] }}>
                  <${GlitchButton}
                    id=${button.id}
                    label=${button.label}
                    intent="neutral"
                    width=${BUTTON.width}
                    height=${BUTTON.height}
                    focused=${row.focus.value === index}
                    onEnter=${() => {
                      if (phase === 'open') row.focus.value = index;
                    }}
                    onPress=${() => pressByClick(index)}
                  />
                </div>`
            )}
          </div>
        </div>
      </div>`;
  }

  const root = document.createElement('div');
  root.className = 'end-run er-hidden';
  root.setAttribute('translate', 'no'); // English-only text
  root.style.setProperty('--er-dim-ms', INTRO.dimMs + 'ms');
  root.style.setProperty('--er-slam-at', SLAM_AT + 'ms');
  root.style.setProperty('--er-flight-ms', INTRO.flightMs + 'ms');
  root.style.setProperty('--er-impact-at', IMPACT_AT + 'ms');
  root.style.setProperty('--er-landing-ms', INTRO.landingMs + 'ms');
  root.style.setProperty('--er-shake-ms', INTRO.shakeMs + 'ms');
  root.style.setProperty('--er-overshoot', String(INTRO.overshoot));
  document.body.appendChild(root);
  preact.render(html`<${Screen} />`, root);
  const fitStage = fitToStage(root);

  // ---------- the intro ----------
  /** Each button's CSS animation list: the CRT in, staggered as the pause menu's panels. One button picked at random
   *  first fails 1 to mostFails times, and its CRT waits for them. Returns the lists and when the last CRT ends. */
  function planButtons(count) {
    const { panelMs, overlapMs } = G.PauseMenu.CRT, // read here: pause-menu.js loads after this file
      flakyIndex = Math.floor(Math.random() * count),
      fails = 1 + Math.floor(Math.random() * INTRO.mostFails),
      tryMs = INTRO.failMs + INTRO.failGapMs;
    let endsAt = 0;
    const animations = Array.from({ length: count }, (unused, index) => {
      const start = BUTTONS_AT + index * overlapMs,
        failCount = index === flakyIndex ? fails : 0,
        crtStart = start + failCount * tryMs,
        failedTries = Array.from(
          { length: failCount },
          (unusedTry, tryIndex) => `er-crt-fail ${INTRO.failMs}ms ease-out ${start + tryIndex * tryMs}ms`
        );
      endsAt = Math.max(endsAt, crtStart + panelMs);
      // the CRT first: a later animation in the list wins, so each failed try shows over the CRT's waiting dot
      return [`pm-crt ${panelMs}ms ease-out ${crtStart}ms both`, ...failedTries].join(', ');
    });
    return { animations, endsAt: Math.max(endsAt, IMPACT_AT + INTRO.shakeMs) };
  }
  /** The intro's end (its timer, or a skip): every intro animation stops where it ends. */
  function finishIntro() {
    clearTimeout(introTimer);
    introTimer = null;
    skipPending = false;
    buttonAnimations.value = [];
    root.classList.remove('er-intro');
    phase = 'open';
  }
  function onSkipKey(event) {
    if (phase === 'intro' && !event.repeat) skipPending = true;
  }
  function onPointerDown() {
    clickBlocked = phase === 'intro';
    if (clickBlocked) finishIntro();
  }

  // ---------- show and hide ----------
  /** Show the screen for this ending, with the intro. hasEvs picks the second button; review, learn and home are what
   *  they do. */
  function show(options) {
    present(options);
    const plan = planButtons(buttons.value.length);
    buttonAnimations.value = plan.animations;
    phase = 'intro';
    row.focus.value = row.NO_FOCUS;
    root.classList.add('er-intro');
    introTimer = setTimeout(finishIntro, plan.endsAt);
  }
  /** Bring the screen back at once, with no intro and Run Review focused (Run Review's Back). */
  function reopen() {
    if (!shownWith) return;
    present(shownWith);
    phase = 'open';
    row.focus.value = 0;
  }
  function present(options) {
    hide();
    shownWith = options;
    buttons.value = [
      { id: 'review', label: 'Run Review', run: options.review },
      options.hasEvs
        ? { id: 'learn', label: 'Learn from the Loss', run: options.learn }
        : { id: 'home', label: 'Return Home', run: options.home },
    ];
    if (root.contains(document.activeElement)) document.activeElement.blur();
    fitStage();
    addEventListener('keydown', onSkipKey);
    addEventListener('pointerdown', onPointerDown, true);
    root.classList.remove('er-hidden');
    document.body.classList.add('er-open');
  }
  function hide() {
    clearTimeout(introTimer);
    introTimer = null;
    skipPending = false;
    clickBlocked = false;
    phase = 'hidden';
    removeEventListener('keydown', onSkipKey);
    removeEventListener('pointerdown', onPointerDown, true);
    root.classList.add('er-hidden');
    root.classList.remove('er-intro');
    document.body.classList.remove('er-open');
  }

  const isOpen = () => phase !== 'hidden';
  const isFullyOpen = () => phase === 'open';
  /** Each frame while the run is over: a key that skipped the intro does nothing more; else the button row's keys. */
  function keys() {
    if (phase === 'intro') {
      if (skipPending) finishIntro();
      return;
    }
    row.keys();
  }

  return { ready: true, show, reopen, hide, isOpen, isFullyOpen, keys };
})();
