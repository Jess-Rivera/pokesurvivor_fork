/* ============ run-ui.js: pause and end of run (the level-up cards: js/ui/level-up-screen.js, #238) ============ */
G.RunUI = (() => {
  const $ = G.UI.$;
  /**
   * Support message (Ko-fi) on finishing: after a record or every 10 games,
   * never on the first and at most once a day. Closed with the X.
   */
  function askSupport(r) {
    if (!G.Funding || !G.Funding.url) return false;
    const runs = (G.DB.save && G.DB.save.stats && G.DB.save.stats.runs) || 0;
    if (runs < 2 || !(r.record || runs % 10 === 0)) return false;
    const today = new Date().toISOString().slice(0, 10);
    try {
      if (localStorage.getItem('ps.ask') === today) return false;
      localStorage.setItem('ps.ask', today);
    } catch (e) {
      return false;
    }
    return true;
  }

  // ---- EVs (pokebox step 5, docs/proposals/ev-progression.md) ----
  const EV_STATS = ['HP', 'Atk', 'Def', 'SpA', 'SpD', 'Spe'];
  /** "Atk 3 · Spe 1" for the nonzero entries of six numbers. */
  function evText(six) {
    const parts = six.map((v, k) => (v ? EV_STATS[k] + ' ' + v : '')).filter(Boolean);
    return parts.join(' · ') || 'none';
  }
  /** The fractions six banks (in thousandths) lose at the end of the run: "HP 0.240 · Atk 0.430". */
  function evLost(bank) {
    const parts = bank
      .map((v, k) => (v % 1000 ? EV_STATS[k] + ' ' + ((v % 1000) / 1000).toFixed(3) : ''))
      .filter(Boolean);
    return parts.join(' · ') || 'nothing';
  }

  function showOver(ending, onBack) {
    // Pokebox step 5: with whole EVs and a team copy, the button opens the allocation screen; otherwise one line (map F10).
    const evWhole = ending.evs ? G.Copies.wholeEvs(ending.evs.bank) : null,
      evGive = !!evWhole && evWhole.some((v) => v > 0) && ending.evs.team.length > 0;
    // #103: a solo run ends on the End Run screen (js/ui/end-run.js); co-op keeps this results card (deferred)
    if (!ending.coop && G.EndRun.ready && G.PauseMenu.ready) {
      const options = {
        hasEvs: evGive,
        review: () => {
          if (!G.PauseMenu.openReview(() => G.EndRun.reopen(), ending.morale)) G.EndRun.reopen();
        },
        learn: () => G.EvScreen.show(ending.evs, onBack),
        home: onBack,
      };
      G.UI.hideAll();
      G.EndRun.show(options);
      return;
    }
    const evLine = ending.evs
      ? `<div style="grid-column:1/-1"><span>EVs</span><b>${evGive ? evText(evWhole) + ' to give' : 'No whole EVs this run'}</b>
        <div style="font-size:12px;color:var(--muted)">Lost: ${evLost(ending.evs.bank)}</div></div>`
      : '';
    $('over-title').textContent = ending.dead ? 'You fell…' : 'Run over';
    $('over-stats').innerHTML = `
      ${G.Enemies.region ? `<div style="grid-column:1/-1"><span>Region</span><b class="gold">${G.MenuUI.GEN_NAMES[G.Enemies.region - 1]} Run</b></div>` : ''}
      <div><span>Time</span><b>${G.U.mmss(ending.time)}</b></div>
      <div><span>Level</span><b>${ending.level}</b></div>
      <div><span>Defeated</span><b>${ending.kills}</b></div>
      <div><span>Bosses</span><b>${ending.bosses}</b></div>
      <div style="grid-column:1/-1"><span>PokéCoins earned</span>
        <b class="gold"><span class="coin"></span> +${ending.coins}</b>
        <div style="font-size:12px;color:var(--muted)">${ending.breakdown}</div></div>
      ${
        ending.caught && ending.caught.length
          ? `<div style="grid-column:1/-1" class="caught"><span>${G.Icons.html('shiny', 12)} Shinies caught</span>
        <div class="caught-row" id="over-caught"></div></div>`
          : ''
      }
      ${evLine}
      ${ending.record ? '<div style="grid-column:1/-1;text-align:center" class="gold">New time record!</div>' : ''}
      ${
        askSupport(ending)
          ? `<div class="support-ask" id="over-ask" style="grid-column:1/-1">
        <button class="x" type="button" aria-label="Close">×</button>
        <p>Enjoying PokéSurvivor? I make it on my own and the servers cost money. If you'd like, you can help keep it online.</p>
        <a class="btn small gold" href="${G.Funding.url}" target="_blank" rel="noopener">${G.Icons.html('heart', 14)} Support on Ko-fi</a>
      </div>`
          : ''
      }`;
    const ask = $('over-ask');
    if (ask) ask.querySelector('.x').onclick = () => ask.remove();
    $('btn-again').textContent = evGive ? 'Give EVs' : 'Back to menu';
    $('btn-again').onclick = evGive && G.EvScreen.ready ? () => G.EvScreen.show(ending.evs, onBack) : onBack;
    // Team summary: every Pokemon's moves, upgrades and stat cards (the results card keeps only the run totals).
    const roster = ending.roster || [];
    $('btn-team').classList.toggle('hidden', !roster.length);
    $('btn-team').onclick = () => {
      G.Sheet.render($('team-sheet'), roster, { sel: Math.max(0, roster.indexOf(G.Game.player)) });
      G.UI.show('scr-team');
    };
    $('btn-team-back').onclick = () => G.UI.show('scr-over');
    if (ending.caught && ending.caught.length) {
      const row = $('over-caught');
      for (const c of ending.caught) {
        const w = document.createElement('div');
        w.appendChild(G.UI.spriteCanvas(c.dex, 90, 72, { shiny: true, lively: true, scale: 2 }));
        w.insertAdjacentHTML('beforeend', `<small>${G.DEX_BY[c.dex].name}${c.isNew ? ' · new!' : ''}</small>`);
        row.appendChild(w);
      }
    }
    G.UI.show('scr-over');
  }

  /**
   * You found an item and something is in the way: the NEW item is row 1, what you hold is row 2. Pick the one it replaces and Confirm, or Leave it.
   * @param held  item ids that could be replaced (the Pokemon's item, or the filled run slots)
   * @param cb    receives the id being replaced, or null for Leave it
   * @param lock  run tier only: the one held id that MUST be the one replaced (same-group rule, e.g. a second Stone); the others are dimmed
   */
  function showItemChoice(next, held, cb, run = false, lock = null) {
    const box = $('item-cards');
    box.innerHTML = '';
    const scr = $('scr-item');
    scr.querySelector('h2').textContent = run ? 'A team item!' : 'An item!';
    scr.querySelector('.sub').textContent =
      lock && run ? 'Only one Stone at a time' : run ? 'Your team item slots are full' : 'Only one per Pokemon';
    const confirm = $('item-confirm'),
      leave = $('item-leave');
    // SINGLE: one thing can be replaced (a lone held item, or a Stone lock). The held card starts highlighted (= keep it);
    // click the new card to take it instead. MULTI: several run slots; click the slot to replace (nothing is highlighted at first).
    const target = lock || (held.length === 1 ? held[0] : null);
    const single = !!target;
    const mk = (id, chip, k, extra = '') => {
      const it = G.Items.BY[id];
      const el = document.createElement('div');
      el.className = 'card' + extra;
      el.dataset.id = id;
      el.dataset.k = k;
      el.innerHTML = `<div class="ico">${G.Icons.html(it.icon || it.id, 36)}</div>
        <div class="txt"><div class="nm">${it.name}</div><div class="ds">${it.desc}</div></div>
        <span class="item-chip">${chip}</span>`;
      box.appendChild(el);
      return el;
    };
    // Row 1: the incoming item.
    const newEl = mk(next, 'New', single ? 2 : 0);
    // Row 2: what you hold now (one wide card per item).
    const lab = document.createElement('div');
    lab.className = 'item-row-label';
    lab.textContent = single ? 'You are holding' : 'Click the item to replace';
    box.appendChild(lab);
    const heldEls = held.map((id, i) => {
      const chip = run ? 'Slot ' + (i + 1) : 'Held';
      const el = mk(id, chip, single ? (id === target ? 1 : 0) : i + 1, lock && id !== lock ? ' dim' : '');
      return el;
    });
    let sel = null; // single: 'new' or the held id.  multi: the held id to replace.
    const paint = () => {
      newEl.classList.toggle('evo', single && sel === 'new');
      heldEls.forEach((e) => e.classList.toggle('evo', sel === e.dataset.id));
      confirm.disabled = sel == null;
    };
    if (single) {
      sel = target;
      newEl.onclick = () => {
        sel = 'new';
        paint();
      };
      heldEls.forEach((e) => {
        if (e.dataset.id === target)
          e.onclick = () => {
            sel = target;
            paint();
          };
      });
    } else {
      newEl.style.cursor = 'default';
      heldEls.forEach((e) => {
        e.onclick = () => {
          sel = e.dataset.id;
          paint();
        };
      });
    }
    paint();
    const done = (replace) => {
      G.UI.hide('scr-item');
      cb(replace);
    };
    // single + held highlighted = keep what you have (same as Leave it); single + new highlighted = swap; multi = replace the clicked slot.
    confirm.onclick = () => {
      if (sel == null) return;
      done(single ? (sel === 'new' ? target : null) : sel);
    };
    leave.onclick = () => done(null);
    G.UI.show('scr-item');
  }

  /** Keyboard on the item chooser: 1 to 4 pick a card (single: 1 = held, 2 = new; multi: the slot number); Enter confirms. */
  function itemKey(i) {
    const el = document.querySelector('#item-cards .card[data-k="' + (i + 1) + '"]');
    if (el && !el.classList.contains('dim')) el.click();
  }
  function itemConfirm() {
    const b = $('item-confirm');
    if (b && !b.disabled) b.click();
  }

  // ---------------- link: which moves fuse ----------------

  let bond = null; // { choices, pickMon, f, opt, cb, first, list }

  /**
   * @param choices  [{ f, opt }] one per living team member; opt = f.bondOptions(), null when it cannot bond now (dimmed)
   * @param cb       receives (f, opt, moves): the chosen member, its options and the list of moves that combine
   * With one eligible member the Pokemon step is skipped.
   */
  function showBond(choices, cb) {
    const ok = choices.filter((c) => c.opt);
    bond = { choices, pickMon: ok.length > 1, f: null, opt: null, cb, first: null, list: [] };
    if (!bond.pickMon) Object.assign(bond, ok[0]);
    $('bond-back').onclick = bondBack;
    renderBond();
    G.UI.show('scr-bond');
  }

  /** First step: which team member spends the link. */
  function renderBondMons() {
    $('bond-sub').textContent = 'Choose the Pokémon that bonds its moves';
    $('bond-back').classList.add('hidden');
    bond.list = bond.choices;
    const box = $('bond-cards');
    box.innerHTML = '';
    bond.choices.forEach(({ f, opt }, i) => {
      const desc = !opt
        ? 'Needs two unbonded moves (or one to add to its bond).'
        : opt.mode === 'add'
          ? 'Adds a move to ' + opt.group.map((m) => m.name).join(' + ') + '.'
          : 'Bonds two of: ' + opt.loose.map((m) => m.name).join(', ') + '.';
      const el = document.createElement('div');
      el.className = 'card' + (opt ? '' : ' off');
      if (!opt) el.style.opacity = '0.45';
      el.innerHTML = `<div class="ico"></div>
         <div class="txt"><div class="nm" translate="no">${f.mon.name}</div><div class="ds">${desc}</div></div>
         <div class="key">${G.Input.keyLabel('swap_' + (i + 1))}</div>`;
      el.querySelector('.ico').appendChild(G.UI.spriteCanvas(f.dex, 32, 32, { scale: 1, shiny: f.shiny }));
      el.dataset.sfx = 'none';
      el.onclick = () => pickBond(i);
      box.appendChild(el);
    });
  }

  function renderBond() {
    if (!bond.f) return renderBondMons();
    const { opt, first } = bond;
    const names = (ms) => ms.map((m) => m.name).join(' + ');
    const step2 = opt.mode === 'pair' && first;
    $('bond-sub').textContent =
      opt.mode === 'add'
        ? 'Elige qué movimiento se une a ' + names(opt.group)
        : step2
          ? '¿Con cuál unes ' + first.name + '?'
          : 'Elige el primer movimiento que vas a unir';
    $('bond-back').classList.toggle('hidden', !step2 && !bond.pickMon);
    bond.list = step2 ? opt.loose.filter((m) => m !== first) : opt.loose;
    const box = $('bond-cards');
    box.innerHTML = '';
    bond.list.forEach((m, i) => {
      const col = G.U.TYPE_COLOR[m.type];
      const desc =
        opt.mode === 'add'
          ? 'Se lanzará a la vez que ' + names(opt.group) + '.'
          : step2
            ? 'Se lanzará a la vez que ' + first.name + '. Queda un hueco libre.'
            : G.MoveInfo.desc(m.id);
      const el = document.createElement('div');
      el.className = 'card' + (opt.mode === 'add' || step2 ? ' bond' : '');
      el.innerHTML = `<div class="ico" style="background:${col}33">${G.Icons.html('move:' + m.id, 32)}</div>
         <div class="txt"><div class="nm">${m.name}</div><div class="ds">${desc}</div></div>
         <div class="key">${G.Input.keyLabel('attack_' + (i + 1))}</div>`;
      el.dataset.sfx = 'none';
      el.onclick = () => pickBond(i);
      box.appendChild(el);
    });
  }

  /** Card i of the current step (keys: swap_n on the Pokemon step, attack_n on the move steps). */
  function pickBond(i) {
    if (!bond || !bond.list[i]) return;
    if (!bond.f) {
      const c = bond.list[i];
      if (!c.opt) return;
      bond.f = c.f;
      bond.opt = c.opt;
      G.Audio.sfx('select');
      renderBond();
      return;
    }
    const m = bond.list[i];
    if (bond.opt.mode === 'pair' && !bond.first) {
      bond.first = m;
      G.Audio.sfx('select');
      renderBond();
      return;
    }
    const picked = bond.opt.mode === 'add' ? [m] : [bond.first, m];
    const { cb, f, opt } = bond;
    bond = null;
    G.UI.hide('scr-bond');
    cb(f, opt, picked);
  }

  function bondBack() {
    if (!bond) return;
    if (bond.first) bond.first = null;
    else if (bond.pickMon) bond.f = bond.opt = null;
    renderBond();
  }

  /** Which step the link screen is on, so the keyboard can pick the right key set. */
  const bondPickingMon = () => !!bond && !bond.f;

  function showPause(coop = false) {
    $('pause-coop').classList.toggle('hidden', !coop);
    $('btn-quit').textContent = coop ? 'Leave the game' : 'Quit run';
    const roster = G.Game.roster || [];
    G.Sheet.render($('pause-sheet'), roster, { sel: Math.max(0, roster.indexOf(G.Game.player)), canMoveItems: true });
    G.UI.show('scr-pause');
  }
  /** Solo pause: keyboard for the sheet (switch Pokemon, scroll the moves). */
  function pauseKeys() {
    if (G.UI.isOpen('scr-pause')) G.Sheet.keys($('pause-sheet'));
    else if (G.UI.isOpen('scr-team')) G.Sheet.keys($('team-sheet'));
  }

  function wirePause(onResume, onQuit) {
    $('btn-resume').onclick = onResume;
    $('btn-quit').onclick = onQuit;
  }

  return {
    showItemChoice,
    itemKey,
    itemConfirm,
    showBond,
    pickBond,
    bondPickingMon,
    bondBack,
    showOver,
    wirePause,
    showPause,
    pauseKeys,
  };
})();
