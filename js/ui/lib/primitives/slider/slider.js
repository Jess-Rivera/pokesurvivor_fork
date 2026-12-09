/* ============ slider.js: the slider (G.Lib.Slider; #239) ============
 *   slider.track  SliderTrack: a panel.clean strip filled teal.base up to the handle, a white handle that turns
 *                 yellow.base under the keys' cursor, and the readout on the right. Held (a drag): the fill turns
 *                 teal.light. A press on the track jumps the handle there; a drag moves it. Ported from the board
 *                 (tools/library/slider-draft.js). Props only: the screen owns the value, its step and the readout's
 *                 words. Style: slider.css.
 */
G.Lib = G.Lib || {};
G.Lib.Slider = (() => {
  const preact = window.preact,
    preactHooks = window.preactHooks,
    htmFactory = window.htm;
  if (!preact || !preactHooks || !htmFactory) return { ready: false };
  const html = htmFactory.bind(preact.h);
  const SLIDER = Object.freeze({
    width: 280, // px, the track
    trackHeight: 10,
    handle: { width: 12, height: 28 },
    readoutGap: 16, // px between the track's end and the readout
    readoutWidth: 88, // the widest readout ("100%", "2.00 s") never moves the track
  });

  /** The share (0 to 1) of the track at a pointer's x. The rectangle is the drawn one, so a scaled stage still fits. */
  function shareAt(track, clientX) {
    const rect = track.getBoundingClientRect();
    return Math.min(1, Math.max(0, (clientX - rect.left) / rect.width));
  }

  /**
   * One slider. share: 0 to 1; readout: the value's words; cursor: the keys' cursor is on it; onChange(share): a press
   * or a drag on the track (the screen rounds it to its step). range: { min, max, now } for the slider's role and its
   * aria values (the screen's own units). width: the track's px.
   */
  function SliderTrack({ share, readout, cursor, onChange, range, width = SLIDER.width }) {
    const [held, setHeld] = preactHooks.useState(false),
      { trackHeight, handle, readoutGap, readoutWidth } = SLIDER,
      handleLeft = Math.round(share * (width - handle.width));
    function onPointerDown(event) {
      if (event.button !== 0) return;
      const track = event.currentTarget;
      track.setPointerCapture(event.pointerId);
      setHeld(true);
      onChange(shareAt(track, event.clientX));
    }
    const onPointerMove = (event) => held && onChange(shareAt(event.currentTarget, event.clientX));
    const release = () => setHeld(false);
    return html`<span
      class=${'slider-track' + (held ? ' is-held' : '') + (cursor ? ' is-cursor' : '')}
      style=${{ height: handle.height + 'px', gap: readoutGap + 'px' }}
    >
      <span
        class="slider-hit"
        role="slider"
        aria-valuemin=${range.min}
        aria-valuemax=${range.max}
        aria-valuenow=${range.now}
        style=${{ width: width + 'px', height: handle.height + 'px' }}
        onPointerDown=${onPointerDown}
        onPointerMove=${onPointerMove}
        onPointerUp=${release}
        onPointerCancel=${release}
      >
        <span class="panel-clean slider-strip" style=${{ width: width + 'px', height: trackHeight + 'px' }}>
          <span class="slider-fill" style=${{ width: handleLeft + handle.width / 2 + 'px' }}></span>
        </span>
        <span
          class="slider-handle"
          style=${{ left: handleLeft + 'px', width: handle.width + 'px', height: handle.height + 'px' }}
        ></span>
      </span>
      <span class="slider-readout" style=${{ width: readoutWidth + 'px' }} data-slider-readout>${readout}</span>
    </span>`;
  }

  return { ready: true, SLIDER, SliderTrack };
})();
