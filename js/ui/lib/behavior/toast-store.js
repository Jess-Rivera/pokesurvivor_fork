/* ============ toast-store.js: the toasts' rules, with no screen in them (G.Lib.ToastStore; #209) ============
 * Behavior layer (decision 2026-11-30-126-ui-behaviour-layer). After Base UI's toast store (mui/base-ui,
 * packages/react/src/toast/store.ts; decision 2026-12-03-209-toasts-replicate-base-ui). Pure: no DOM and no Preact,
 * so docs/proposals/toast-store-harness.js loads it alone in Node with a fake clock. G.Lib.ToastLayer draws it.
 *   createToastStore(clock, onChange)  a store; clock { now, setTimeout, clearTimeout }; onChange() after each change.
 *   add(options)  options { id, text, title, action, tone, anchor, timeout, anchored, anchorPresent }; returns the id.
 *       An id already open updates that toast in place and restarts its timer (Base UI's upsert). With no timeout an
 *       anchored toast gets RULES.anchoredMs and a stacked one RULES.stackedMs; a caller's time wins (decision
 *       2026-12-04-209-anchored-refusals-keep-caller-time); 0 stays until closed. An anchored toast whose anchor was
 *       gone at add goes to the stack and keeps the anchored time.
 *   close(id)  marks it ending, so its exit plays; remove(id) drops it once the exit has played.
 *   pauseStack(paused)  the stack's own pause (hover, focus, a background window); anchored toasts run on.
 *   holdRun(stopped)  the run stopped (pause menu, level-up draft, choice screens): holds the toasts open now, while
 *       a toast added during the stop runs (decision 2026-12-04-209-no-swipe-pause-holds-toasts). Releasing resumes
 *       only the held toasts the stack's pause is not also stopping.
 *   toasts()  every toast, newest first: { id, key, text, title, action, tone, anchor, anchored, limited, ending };
 *       key tells two toasts with one id apart (one ending, one new), for the layer's drawing. The
 *       limit counts the stack only; past it the oldest stacked toasts are limited (kept but hidden) and their timers
 *       run on (Base UI's applyLimited).
 */
G.Lib = G.Lib || {};
G.Lib.ToastStore = (() => {
  const RULES = Object.freeze({
    limit: 3, // Base UI's limit: the stack shows this many, older ones are limited
    stackedMs: 5000, // Base UI's timeout (Jess 2026-12-03)
    anchoredMs: 1500, // an anchored refusal (Jess 2026-12-03)
  });

  function createToastStore(clock, onChange) {
    const all = []; // newest first
    let nextNumber = 1,
      stackPaused = false,
      runHeld = false;

    const openToast = (id) => all.find((toast) => toast.id === id && !toast.ending);
    const durationOf = (options) => {
      if (options.timeout != null) return options.timeout;
      return options.anchored ? RULES.anchoredMs : RULES.stackedMs;
    };
    const stopped = (toast) => toast.held || (stackPaused && !toast.anchored);
    const contentOf = (options) => ({
      text: options.text,
      title: options.title,
      action: options.action,
      tone: options.tone,
      anchor: options.anchor,
    });

    function stopTimer(toast) {
      if (!toast.timer) return;
      clock.clearTimeout(toast.timer);
      toast.timer = 0;
      toast.remaining -= clock.now() - toast.startedAt;
    }
    function runTimer(toast) {
      if (toast.timer || toast.ending || !(toast.remaining > 0) || stopped(toast)) return;
      toast.startedAt = clock.now();
      toast.timer = clock.setTimeout(() => {
        toast.timer = 0;
        close(toast.id);
      }, toast.remaining);
    }
    /** Runs or stops a timer by the reasons that stop it now. */
    const syncTimer = (toast) => (stopped(toast) ? stopTimer(toast) : runTimer(toast));
    function restartTimer(toast, duration) {
      stopTimer(toast);
      toast.remaining = duration;
      runTimer(toast);
    }

    function add(options) {
      const existing = options.id != null && openToast(options.id);
      if (existing) {
        Object.assign(existing, contentOf(options));
        restartTimer(existing, durationOf(options));
        onChange();
        return existing.id;
      }
      const toast = {
        ...contentOf(options),
        id: options.id != null ? options.id : 'toast-' + nextNumber,
        key: nextNumber,
        anchored: !!options.anchored && options.anchorPresent !== false,
        held: false,
        ending: false,
        timer: 0,
        remaining: 0,
        startedAt: 0,
      };
      nextNumber++;
      all.unshift(toast);
      restartTimer(toast, durationOf(options));
      onChange();
      return toast.id;
    }
    function close(id) {
      const toast = openToast(id);
      if (!toast) return;
      stopTimer(toast);
      toast.ending = true;
      onChange();
    }
    function remove(id) {
      const index = all.findIndex((toast) => toast.id === id && toast.ending);
      if (index < 0) return;
      all.splice(index, 1);
      onChange();
    }
    function pauseStack(paused) {
      if (paused === stackPaused) return;
      stackPaused = paused;
      all.forEach(syncTimer);
      onChange();
    }
    function holdRun(stop) {
      if (stop === runHeld) return;
      runHeld = stop;
      all.forEach((toast) => {
        toast.held = stop && !toast.ending;
        syncTimer(toast);
      });
      onChange();
    }
    function toasts() {
      let stackIndex = 0;
      return all.map((toast) => {
        let limited = false;
        if (!toast.anchored && !toast.ending) {
          limited = stackIndex >= RULES.limit;
          stackIndex++;
        }
        const { id, key, anchored, ending } = toast;
        return { ...contentOf(toast), id, key, anchored, limited, ending };
      });
    }

    return { add, close, remove, pauseStack, holdRun, toasts };
  }

  return { RULES, createToastStore };
})();
