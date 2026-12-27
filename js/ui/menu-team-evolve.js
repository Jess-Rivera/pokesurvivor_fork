/* ============ menu-team-evolve.js: Evolve in the Team menu (G.MenuTeamEvolve; #139 8b) ============
 * The detail panel's Evolve button and its tooltip, the ready mark on slot and box portraits, the branch popup, the
 * confirm and the evolve sequence. The rules are G.Evolution's; js/ui/menu-team.js makes one flow (create) and hands it
 * to the drawn pieces as `menu.evolve`.
 * Rules: decision 2026-11-29-139-8b-evolve-rulings; plan docs/issue-files/issue-139/139-8b-evolve-build-plan.md parts C
 * to E. ShortPanel (the catch screen, keep-or-sell) has no Evolve.
 */
G.MenuTeamEvolve = (() => {
  const overlay = G.HudOverlay,
    windowKit = G.MenuWindowKit;
  if (!overlay || !overlay.ready || !windowKit.ready) return { ready: false };
  const { html, hooks, RoundPortrait, portraitSource, portraitFallback, tooltipHandlers } = overlay.kit;
  const { px, CursorButton } = windowKit;

  // ---------- sizes (panel pixels) and timing ----------
  const BUTTON = { width: 120, height: 44, fontSize: 15 },
    POPUP = {
      width: 640,
      pad: 16,
      titleHeight: 60,
      row: 92,
      portrait: 72,
      stroke: 2,
      close: { width: 150, height: 44 },
    },
    SPRITE = { size: 320, scale: 4 },
    MARK = { size: 20 };
  // The evolve sequence (docs/specs/items/balance.md "Evolve sequence"): the two sprites swap as white silhouettes,
  // faster each time, until the new species shows with the starburst. Input is held for all of it.
  const SEQUENCE = Object.freeze({ allMs: 2500, flashMs: 1700, firstSwapMs: 320, speedUp: 0.78, leastSwapMs: 40 });
  const BRANCH_ID = 'evo-branch-',
    CLOSE_ID = 'evo-close';

  const nameOf = (copy) => copy.nickname || G.DEX_BY[copy.speciesID].name;
  const itemName = (id) => G.EvoItems.BY[id].name;
  const withArticle = (name) => (/^[AEIOU]/i.test(name) ? 'an ' : 'a ') + name;
  /** "a Pokemon Box Link and a Metal Coat" */
  const spendText = (spends) => spends.map((id) => withArticle(itemName(id))).join(' and ');

  /** The tooltip over the button: one block per branch, each naming what is missing. */
  function tipFor(copy) {
    const list = G.Evolution.branches(G.DB.save, copy.pokemonUUID);
    if (!list.length) return { name: nameOf(copy), lines: ['Does not evolve'] };
    const linesOf = (branch) => (branch.ready ? ['Ready to evolve'] : branch.missing);
    if (list.length === 1) return { name: G.Evolution.speciesName(list[0].to), lines: linesOf(list[0]) };
    return {
      name: 'Next evolutions',
      lines: list.map((branch) => G.Evolution.speciesName(branch.to) + ': ' + linesOf(branch).join('; ')),
    };
  }

  /** The Evolve button beside Moves, greyed until the copy is ready; hovering it names what is missing. */
  function EvolveButton({ menu, copy, area, style }) {
    const ready = G.Evolution.isReady(G.DB.save, copy.pokemonUUID);
    return html`<div
      class="tm-evolve"
      style=${{ ...style, width: px(BUTTON.width), height: px(BUTTON.height) }}
      ...${tooltipHandlers(() => tipFor(copy))}
    >
      <${CursorButton}
        cursor=${menu.cursor}
        id="evolve"
        label="Evolve"
        look="glitch"
        intent="positive"
        width=${BUTTON.width}
        height=${BUTTON.height}
        fontSize=${BUTTON.fontSize}
        disabled=${!ready}
        onPress=${() => menu.evolve.press(copy.pokemonUUID)}
        area=${area}
        style=${{ left: 0, top: 0 }}
      />
    </div>`;
  }

  /** The ready mark: a small up arrow in the Unified green, at a portrait's top right. */
  const ReadyMark = ({ style }) =>
    html`<span class="tm-ready-mark" style=${style} data-tip="Ready to evolve">
      <svg width=${MARK.size} height=${MARK.size} viewBox="0 0 10 10">
        <path d="M5 0.5 L9.5 5.5 H6.5 V9.5 H3.5 V5.5 H0.5 Z" />
      </svg>
    </span>`;

  // ---------- the flow: press, pick, confirm, evolve, play ----------
  /**
   * One Team menu's Evolve. evolved(uid, result) is called once the evolve is saved (the menu follows the new species);
   * revealed(dex) when the sequence shows the new species (the starburst); redraw() after any other change;
   * refusalAnchor() the element a refusal's toast sits by (the cursor's; an item dropped passes its own, #209).
   */
  function create({ evolved, revealed, redraw, refusalAnchor }) {
    let popup = null, // { uid, choices: the ready branches }
      playing = null; // { from, to, fromName, toName }

    async function confirm(uid, branch) {
      popup = null;
      redraw();
      const copy = G.Copies.get(G.DB.save, uid),
        toName = G.Evolution.speciesName(branch.to);
      const question = `Evolve ${nameOf(copy)} into ${toName}?`;
      const yes = await G.UI.ask(
        question + (branch.spends.length ? ' This uses ' + spendText(branch.spends) + '.' : ''),
        { title: 'Evolve', ok: 'Evolve', intent: 'positive' }
      );
      if (!yes) return redraw();
      // the last item tells apart two branches to one species (either Pot); any other branch has it among its own
      const result = G.Evolution.evolve(G.DB.save, uid, branch.to, branch.spends[branch.spends.length - 1]);
      if (!result.ok) {
        G.Audio.sfx('error');
        G.UI.toast('That Pokemon cannot evolve right now');
        return redraw();
      }
      G.DB.commit(true);
      G.Audio.sfx('confirm');
      playing = { from: result.from, to: result.to, fromName: nameOf(copy), toName };
      evolved(uid, result);
    }
    /** Evolve pressed: one ready branch asks at once; two or more open the popup. */
    function press(uid) {
      if (playing) return;
      const ready = G.Evolution.branches(G.DB.save, uid).filter((branch) => branch.ready);
      if (!ready.length) return G.Audio.sfx('error');
      G.Audio.sfx('click');
      if (ready.length === 1) return confirm(uid, ready[0]);
      popup = { uid, choices: ready };
      redraw();
    }
    /**
     * An evolution item put on copy `uid` from the Items Bag (#139 8c part 2): Evolve pressed over only the evolutions
     * that spend that item. None spends it, or none of those is ready: refused with the reason, by `element` (where a
     * drag let the item go), else by the cursor's element (#209).
     */
    function pressWithItem(uid, itemId, element) {
      if (playing) return;
      const copy = G.Copies.get(G.DB.save, uid),
        using = G.Evolution.branches(G.DB.save, uid).filter((branch) => branch.spends.includes(itemId)),
        ready = using.filter((branch) => branch.ready);
      const refuse = (text) => G.Lib.MenuCursor.refuse(text, element || refusalAnchor());
      if (!using.length)
        return refuse(`${copy ? nameOf(copy) : 'That Pokemon'} does not evolve with ${withArticle(itemName(itemId))}.`);
      if (!ready.length) return refuse(using[0].missing[0]);
      G.Audio.sfx('click');
      if (ready.length === 1) return confirm(uid, ready[0]);
      popup = { uid, choices: ready };
      redraw();
    }
    function close() {
      popup = null;
      redraw();
    }
    const choose = (index) => confirm(popup.uid, popup.choices[index]);
    /** The popup's cursor stops. */
    const items = () => (popup ? [...popup.choices.map((choice, index) => BRANCH_ID + index), CLOSE_ID] : []);
    /** Enter on a popup stop. */
    function pressItem(id) {
      if (id === CLOSE_ID) return close();
      if (id.startsWith(BRANCH_ID)) choose(+id.slice(BRANCH_ID.length));
    }
    function finish() {
      playing = null;
      redraw();
    }
    return {
      press,
      pressWithItem,
      close,
      choose,
      items,
      pressItem,
      finish,
      revealed,
      popup: () => popup,
      playing: () => playing,
      isOpen: () => !!popup,
      isPlaying: () => !!playing,
    };
  }

  // ---------- the branch popup ----------
  function BranchPopup({ menu, at }) {
    const popup = menu.evolve.popup();
    if (!popup) return null;
    const stage = menu.layout(),
      height = POPUP.titleHeight + popup.choices.length * POPUP.row + POPUP.close.height + 3 * POPUP.pad,
      copy = G.Copies.get(G.DB.save, popup.uid);
    return html`<div class="tm-dim" onClick=${menu.evolve.close}></div>
      <div
        class="panel-clean tm-moves evo-branch-popup"
        style=${{
          left: px((stage.width - POPUP.width) / 2),
          top: px((stage.height - height) / 2),
          width: px(POPUP.width),
          height: px(height),
        }}
      >
        <div class="tm-moves-title" translate="no">${'Evolve ' + nameOf(copy) + ' into'}</div>
        ${popup.choices.map((choice, index) => {
          const id = BRANCH_ID + index;
          return html`<div
            key=${id}
            class=${'tm-move evo-branch' + (at === id ? ' is-cursor' : '')}
            style=${{ left: px(POPUP.pad), top: px(POPUP.titleHeight + index * POPUP.row), width: px(POPUP.width - 2 * POPUP.pad) }}
            data-branch=${choice.to}
            data-cursor-id=${id}
            data-cursor-area="evolve"
            onMouseEnter=${() => menu.cursor.hover(id)}
            onMouseLeave=${() => menu.cursor.hover(null)}
            onClick=${() => menu.evolve.choose(index)}
          >
            <${RoundPortrait}
              size=${POPUP.portrait}
              stroke=${POPUP.stroke}
              src=${portraitSource(choice.to, copy.isShiny)}
              dex=${choice.to}
              onError=${portraitFallback}
            />
            <div class="tm-move-text">
              <div class="tm-move-name">${G.Evolution.speciesName(choice.to)}</div>
              <div class="tm-move-desc">
                ${choice.spends.length ? 'Uses ' + spendText(choice.spends) : 'Uses no item'}
              </div>
            </div>
          </div>`;
        })}
        <${CursorButton}
          cursor=${menu.cursor}
          id=${CLOSE_ID}
          label="Close"
          look="glitch"
          width=${POPUP.close.width}
          height=${POPUP.close.height}
          fontSize=${15}
          onPress=${menu.evolve.close}
          area="evolve"
          style=${{ left: px(POPUP.width - POPUP.pad - POPUP.close.width), bottom: px(POPUP.pad) }}
        />
      </div>`;
  }

  // ---------- the evolve sequence ----------
  /** When the sprites swap: from 0 to flashMs, each gap shorter than the last. */
  function swapTimes() {
    const times = [];
    let gap = SEQUENCE.firstSwapMs;
    for (let at = gap; at < SEQUENCE.flashMs; at += gap) {
      times.push(at);
      gap = Math.max(SEQUENCE.leastSwapMs, gap * SEQUENCE.speedUp);
    }
    return times;
  }
  /** A still sprite in a host div. */
  function Sprite({ dex, className }) {
    const host = hooks.useRef(null);
    hooks.useEffect(() => {
      const canvas = G.UI.spriteCanvas(dex, SPRITE.size, SPRITE.size, {
        scale: SPRITE.scale,
        hero: true,
        still: true,
        shadow: false,
      });
      host.current.replaceChildren(canvas);
    }, [dex]);
    return html`<div ref=${host} class=${'evo-sprite ' + className}></div>`;
  }
  function SequenceBody({ menu, playing }) {
    const [phase, setPhase] = hooks.useState({ showingNew: false, revealed: false });
    hooks.useEffect(() => {
      const timers = swapTimes().map((at, index) =>
        setTimeout(() => setPhase({ showingNew: index % 2 === 0, revealed: false }), at)
      );
      timers.push(
        setTimeout(() => {
          setPhase({ showingNew: true, revealed: true });
          G.Audio.sfx('levelup');
          menu.evolve.revealed(playing.to);
        }, SEQUENCE.flashMs)
      );
      timers.push(setTimeout(menu.evolve.finish, SEQUENCE.allMs));
      return () => timers.forEach(clearTimeout);
    }, [playing]);
    const panel = menu.layout().detail,
      silhouette = phase.revealed ? '' : ' is-silhouette';
    return html`<div class="tm-catcher"></div>
      <div
        class="panel-clean evo-stage"
        style=${{ left: px(panel.left), top: px(panel.top), width: px(panel.width), height: px(panel.height) }}
      >
        <${Sprite} dex=${playing.from} className=${(phase.showingNew ? 'is-hidden' : '') + silhouette} />
        <${Sprite} dex=${playing.to} className=${(phase.showingNew ? '' : 'is-hidden') + silhouette} />
        <div class="evo-line" translate="no">
          ${phase.revealed ? `${playing.fromName} evolved into ${playing.toName}!` : `${playing.fromName} is evolving...`}
        </div>
      </div>`;
  }
  function Sequence({ menu }) {
    const playing = menu.evolve.playing();
    if (!playing) return null;
    return html`<div class="evo-sequence">
      <${SequenceBody} menu=${menu} playing=${playing} />
    </div>`;
  }

  return { ready: true, create, EvolveButton, ReadyMark, BranchPopup, Sequence, SEQUENCE, BUTTON };
})();
