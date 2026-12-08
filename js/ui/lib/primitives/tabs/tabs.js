/* ============ tabs.js: the tab rail (G.Lib.Tabs; #239) ============
 *   tab.rail  TabRail: a column of tabs that picks the page of a screen (Settings; Missions and Achievements). The open
 *             tab sits on a grey.raised body with a teal.base bar on its left; a closed tab is its label in grey.mid.
 *             A press opens the tab at once (data-open moves with it) and the change plays over it (TAB_CHANGE): on
 *             the old tab the body slides left into the bar and the bar CRT-closes to a dot; at the same time the new
 *             tab's bar CRT-opens and its body slides across. Look A (raised), ported from the board
 *             (tools/library/tabs-draft.js). Props only: the screen owns which tab is open. Style: tabs.css.
 */
G.Lib = G.Lib || {};
G.Lib.Tabs = (() => {
  const preact = window.preact,
    preactHooks = window.preactHooks,
    htmFactory = window.htm;
  if (!preact || !preactHooks || !htmFactory) return { ready: false };
  const html = htmFactory.bind(preact.h);
  const TAB_RAIL = Object.freeze({ width: 240, height: 54, gap: 8, barWidth: 4 });
  // Jess 2026-12-08: the old tab closes while the new one opens, and the whole change takes 200 ms (the new tab's open
  // plus its slide; the old tab's close ends sooner)
  const TAB_CHANGE = Object.freeze({
    slideOutMs: 90, // the old tab's body into its bar
    closeMs: 60,
    openMs: 90, // the new bar: past full height once, one flicker, as cursor.bar's CRT on
    slideInMs: 110, // the new tab's body across
    dot: 0.08, // the closed bar's height, a share of the full height
    overshoot: 1.12,
    flicker: 0.3,
  });

  /** Plays the close on the old tab and the open on the new one. Each step holds its first frame until it starts. */
  function playChange(oldTab, newTab) {
    const change = TAB_CHANGE,
      barPx = TAB_RAIL.barWidth + 'px',
      dot = `scale(0.5, ${change.dot})`,
      step = (tab, part, frames, duration, delay, easing) =>
        tab.querySelector('.tab-rail-' + part).animate(frames, { duration, delay, easing, fill: 'backwards' });
    if (oldTab) {
      step(oldTab, 'body', [{ width: '100%' }, { width: barPx }], change.slideOutMs, 0, 'ease-in');
      const closing = [
        { transform: 'scaleY(1)', opacity: 1 },
        { transform: `scaleY(${change.dot})`, opacity: 1, offset: 0.6 },
        { transform: dot, opacity: 0 },
      ];
      step(oldTab, 'bar', closing, change.closeMs, change.slideOutMs, 'ease-in');
    }
    const opening = [
      { transform: dot, opacity: 1 },
      { transform: `scaleY(${change.overshoot})`, opacity: 1, offset: 0.55 },
      { transform: 'scaleY(1)', opacity: change.flicker, offset: 0.75 },
      { transform: 'scaleY(1)', opacity: 1 },
    ];
    step(newTab, 'bar', opening, change.openMs, 0, 'ease-out');
    step(newTab, 'body', [{ width: barPx }, { width: '100%' }], change.slideInMs, change.openMs, 'ease-out');
  }

  /** tabs: [{ id, label }]; open: the open tab's id; onPick(id): a click on a tab. */
  function TabRail({ tabs, open, onPick }) {
    const rail = preactHooks.useRef(null),
      before = preactHooks.useRef(open);
    preactHooks.useEffect(() => {
      if (before.current === open) return;
      const tabOf = (id) => rail.current.querySelector(`[data-tab-id="${CSS.escape(id)}"]`),
        oldTab = tabOf(before.current);
      before.current = open;
      playChange(oldTab, tabOf(open));
    }, [open]);
    return html`<div ref=${rail} class="tab-rail" data-tab-rail style=${{ gap: TAB_RAIL.gap + 'px' }}>
      ${tabs.map(
        (tab) =>
          html`<div
            key=${tab.id}
            class=${'tab-rail-tab' + (tab.id === open ? ' is-open' : '')}
            data-rail-tab
            data-tab-id=${tab.id}
            data-open=${tab.id === open ? '' : undefined}
            style=${{ width: TAB_RAIL.width + 'px', height: TAB_RAIL.height + 'px' }}
            onClick=${() => onPick(tab.id)}
          >
            <span class="tab-rail-body"></span>
            <span class="tab-rail-bar" style=${{ width: TAB_RAIL.barWidth + 'px' }}></span>
            <span class="tab-rail-label">${tab.label}</span>
          </div>`
      )}
    </div>`;
  }

  return { ready: true, TAB_RAIL, TAB_CHANGE, TabRail };
})();
