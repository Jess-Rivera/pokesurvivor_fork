/* ============ goals-ui.js: Missions and Achievements (G.GoalsUI; #240), and the public profile (G.ProfileUI) ============
 * G.GoalsUI: a window from the UI library (G.MenuWindowKit.TabbedWindow, the Settings window) with two tabs. Rulings:
 * decision 2026-12-08-240-goals-design; board: mockups/goals (tools/library/goals-mockups.js).
 *   Missions      3 daily and 2 weekly missions as rows, under Daily and Weekly with their "Refreshes in". Each row:
 *                 the text, the bar, the count, the PokeCoin prize and one button: Claim, Swap (a daily, once a day),
 *                 or the disabled In Progress or Claimed (the row dims). The rules live in G.Progress.
 *   Achievements  the summary, the category as field.cycler, and a grid of cards three across: the medal, the name,
 *                 the text, the bar or "Unlocked!", and the prize. No title prizes (the Profile tab is gone; #255).
 * Keys: Q and E change the tab; Up and Down move between the missions or the achievements; Left and Right change the
 * category; Enter presses the mission's button; Esc and Back return to the Main Menu.
 * G.ProfileUI: the public profile window of any player (G.ProfileUI.show; online, out of the local scope).
 */
(() => {
  const $ = G.UI.$;
  const esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  const fmt = (t) => (t >= 3600 ? Math.floor(t / 3600) + ':' + G.U.mmss(t % 3600).padStart(5, '0') : G.U.mmss(t));

  // ======================= SCREEN =======================

  G.GoalsUI = (() => {
    const overlay = G.HudOverlay,
      windowKit = G.MenuWindowKit,
      goalsScreen = document.getElementById('scr-goals');
    const pieces = [G.Lib.Field, G.Lib.Bar, G.Lib.Cursor, G.Lib.Panel];
    if (
      !overlay ||
      !overlay.ready ||
      !windowKit ||
      !windowKit.ready ||
      !goalsScreen ||
      !pieces.every((piece) => piece.ready)
    ) {
      console.warn('[Missions] the UI library did not load: Missions cannot open');
      return { init() {}, open() {} };
    }
    const { html, preact, fitToStage, IconCanvas } = overlay.kit,
      { TabbedWindow, CursorButton, TABBED_WINDOW, TABBED_CONTENT, stepTab, sidewaysOf, px } = windowKit,
      { Cycler } = G.Lib.Field,
      { TimerBar } = G.Lib.Bar,
      { CursorBar } = G.Lib.Cursor;

    const TABS = [
      { id: 'missions', label: 'Missions' },
      { id: 'ach', label: 'Achievements' },
    ];
    // stage px (the board's GOALS in tools/library/goals-mockups.js)
    const LAYOUT = Object.freeze({
      headingHeight: 36,
      sectionGap: TABBED_WINDOW.inset,
      barHeight: 8,
      medalSize: 36, // the 12 x 12 G.Icons art at 3 px
      coinSize: 24,
      mission: { rowHeight: 68, rowGap: 8, barWidth: 360, buttonWidth: 180 },
      button: { height: 36, fontSize: 14 },
      achievement: { columns: 3, cardHeight: 140, gap: 12 },
      cyclerWidth: 260,
      dimmed: 0.45, // a claimed mission's row (the Shop's dimmed card)
      unearned: 0.85, // an achievement not earned yet
    });
    const CONTENT_WIDTH = TABBED_WINDOW.width - TABBED_CONTENT.left - TABBED_WINDOW.inset,
      CARD_WIDTH =
        (CONTENT_WIDTH - TABBED_WINDOW.scrollRoom - (LAYOUT.achievement.columns - 1) * LAYOUT.achievement.gap) /
        LAYOUT.achievement.columns;
    const TEAL = G.Tokens.color('color.teal.base');
    const count = (value, goal) => `${Math.min(value, goal).toLocaleString('en')} / ${goal.toLocaleString('en')}`;

    let tab = 'missions',
      category = G.AchDefs.CATS[0][0],
      showing = false;

    // ---------------- missions ----------------
    function untilText(kind) {
      const now = new Date();
      // Midnight (dailies) or Monday (weeklies), Spain time approximated by the browser's.
      const end = new Date(now);
      end.setHours(24, 0, 0, 0);
      if (kind === 'w') {
        const add = (8 - (now.getDay() || 7)) % 7;
        end.setDate(end.getDate() + add);
      }
      const mins = Math.max(1, Math.round((end - now) / 60000));
      return mins >= 1440
        ? Math.floor(mins / 1440) + ' d ' + Math.floor((mins % 1440) / 60) + ' h'
        : Math.floor(mins / 60) + ' h ' + (mins % 60) + ' min';
    }

    /** Every mission shown, in order: { key ('daily-0'), mission, index, weekly }. */
    function missionEntries() {
      const missions = G.DB.save.missions,
        entriesOf = (list, weekly) =>
          list.map((mission, index) => ({ key: (weekly ? 'weekly-' : 'daily-') + index, mission, index, weekly }));
      return [...entriesOf(missions.daily, false), ...entriesOf(missions.weekly, true)];
    }
    /** A mission's button: { label, intent, disabled, onPress } (decision 2026-12-08-240-goals-design). */
    function missionButton({ mission, index, weekly }) {
      if (mission.claimed) return { label: 'Claimed', disabled: true };
      if (G.Progress.done(mission))
        return {
          label: 'Claim',
          intent: 'positive',
          claim: true,
          onPress: () => {
            if (!G.Progress.claim(mission, weekly)) return;
            G.Audio.sfx('buy');
            G.UI.toast('Reward claimed!');
            draw();
          },
        };
      if (!weekly && !G.DB.save.missions.rerolled)
        return { label: 'Swap', onPress: () => G.Progress.reroll(index) && draw() };
      return { label: 'In Progress', disabled: true };
    }

    /** A progress bar: a panel.clean strip with bar.timer filled teal to the share; width px, or none to fill the
     *  room its line leaves. */
    const ProgressBar = ({ share, width }) =>
      html`<span
        class=${'panel-clean goals-bar' + (width ? '' : ' is-fill')}
        style=${{ width: width ? px(width) : undefined, height: px(LAYOUT.barHeight) }}
      >
        <${TimerBar}
          fraction=${Math.min(1, share)}
          height=${LAYOUT.barHeight - 2}
          colour=${TEAL}
          style=${{ left: 0, top: 0, width: '100%' }}
        />
      </span>`;
    const Prize = ({ coins }) =>
      html`<span class="goals-prize">
        <${IconCanvas} icon="coin" size=${LAYOUT.coinSize} />${coins.toLocaleString('en')}
      </span>`;
    const Heading = ({ title, line }) =>
      html`<div class="goals-heading" style=${{ height: px(LAYOUT.headingHeight) }}>
        <span>${title}</span><span class="goals-heading-line">${line}</span>
      </div>`;

    function MissionRow({ entry }) {
      const { key, mission } = entry,
        button = missionButton(entry),
        sizes = LAYOUT.mission;
      return html`<div
        class="panel-clean panel-shop-card goals-row"
        data-mission=${key}
        style=${{ height: px(sizes.rowHeight), opacity: mission.claimed ? LAYOUT.dimmed : 1 }}
      >
        <div class="goals-row-text">
          <span class="goals-name">${G.Progress.text(mission)}</span>
          <span class="goals-progress">
            <${ProgressBar} share=${mission.prog / mission.goal} width=${sizes.barWidth} />
            <span class="goals-count">${count(mission.prog, mission.goal)}</span>
          </span>
        </div>
        <${Prize} coins=${G.MissionDefs.BY[mission.id].reward.coins} />
        <span class="goals-button" data-claim=${button.claim ? '' : undefined}>
          <${CursorButton}
            cursor=${cursor}
            id=${key}
            label=${button.label}
            look="glitch"
            intent=${button.intent || 'neutral'}
            width=${sizes.buttonWidth}
            height=${LAYOUT.button.height}
            fontSize=${LAYOUT.button.fontSize}
            disabled=${!!button.disabled}
            onPress=${button.onPress || (() => {})}
          />
        </span>
      </div>`;
    }

    function MissionsTab() {
      const entries = missionEntries(),
        section = (title, kind, weekly) =>
          html`<${Heading} title=${title} line=${'Refreshes in ' + untilText(kind)} />
            <div class="goals-rows" style=${{ gap: px(LAYOUT.mission.rowGap) }}>
              ${entries
                .filter((entry) => entry.weekly === weekly)
                .map((entry) => html`<${MissionRow} key=${entry.key} entry=${entry} />`)}
            </div>`;
      return html`${section('Daily', 'd', false)}
        <div style=${{ height: px(LAYOUT.sectionGap) }}></div>
        ${section('Weekly', 'w', true)}`;
    }

    // ---------------- achievements ----------------
    const earned = (achievement) => !!(G.DB.save.ach && G.DB.save.ach[achievement.id]);
    const inCategory = (key) => G.AchDefs.LIST.filter((achievement) => achievement.cat === key);
    function stepCategory(direction) {
      const keys = G.AchDefs.CATS.map(([key]) => key),
        index = (keys.indexOf(category) + direction + keys.length) % keys.length;
      category = keys[index];
      G.Audio.sfx('click');
      draw();
    }

    function AchievementCard({ achievement }) {
      const id = 'ach:' + achievement.id,
        got = earned(achievement),
        value = Math.min(achievement.goal, achievement.value(G.DB.save)),
        shown = cursor.isShownOn(id);
      return html`<div
        class="panel-clean panel-shop-card goals-card"
        style=${{ width: px(CARD_WIDTH), minHeight: px(LAYOUT.achievement.cardHeight), opacity: got ? 1 : LAYOUT.unearned }}
        data-achievement=${achievement.id}
        data-cursor-id=${id}
        data-cursor-shown=${shown ? '' : undefined}
        onMouseEnter=${() => cursor.hover(id)}
        onMouseLeave=${() => cursor.hover(null)}
      >
        <span class="goals-medal" style=${{ width: px(LAYOUT.medalSize), height: px(LAYOUT.medalSize) }}>
          <${IconCanvas} icon=${got ? 'medal' + achievement.tier : 'medalOff'} size=${LAYOUT.medalSize} />
        </span>
        <div class="goals-card-text">
          <span class="goals-name is-teal">${achievement.name}</span>
          <span class="goals-line">${achievement.desc}</span>
          ${
            got
              ? html`<span class="goals-line is-teal">Unlocked!</span>`
              : html`<span class="goals-progress">
                  <${ProgressBar} share=${value / achievement.goal} />
                  <span class="goals-count">${count(value, achievement.goal)}</span>
                </span>`
          }
          <${Prize} coins=${achievement.reward.coins} />
        </div>
        ${shown ? html`<${CursorBar} height=${LAYOUT.achievement.cardHeight} />` : null}
      </div>`;
    }

    function AchievementsTab() {
      const all = G.AchDefs.LIST,
        list = inCategory(category),
        label = G.AchDefs.CATS.find(([key]) => key === category)[1],
        shown = cursor.isShownOn('category');
      return html`<div class="goals-top">
          <span class="goals-heading-line">${all.filter(earned).length} of ${all.length} achievements</span>
          <${Cycler}
            label=${`${label} ${list.filter(earned).length}/${list.length}`}
            width=${LAYOUT.cyclerWidth}
            cursor=${shown}
            onStep=${stepCategory}
            attrs=${{
              'data-category': category,
              'data-cursor-id': 'category',
              'data-cursor-shown': shown ? '' : undefined,
              onMouseEnter: () => cursor.hover('category'),
              onMouseLeave: () => cursor.hover(null),
            }}
          />
        </div>
        <div class="goals-grid" style=${{ gap: px(LAYOUT.achievement.gap) }}>
          ${list.map((achievement) => html`<${AchievementCard} key=${achievement.id} achievement=${achievement} />`)}
        </div>`;
    }

    // ---------------- the cursor and the keys ----------------
    function eligibleItems() {
      if (!showing) return [];
      if (tab === 'ach')
        return ['category', ...inCategory(category).map((achievement) => 'ach:' + achievement.id), 'back'];
      const pressable = missionEntries().filter((entry) => !missionButton(entry).disabled);
      return [...pressable.map((entry) => entry.key), 'back'];
    }
    const host = document.createElement('div');
    host.className = 'tabbed-window-host';
    goalsScreen.appendChild(host);
    const fitStage = fitToStage(host);
    const cursor = windowKit.createMenuCursor({
      host,
      isOpen: () => G.UI.isOpen('scr-goals'),
      eligibleItems,
      home: 'back',
      press: (id) => {
        const button = cursor.elementOf(id).querySelector('button');
        if (button) button.click();
      },
      escape: back,
      keys: { q: () => pickTab(stepTab(TABS, tab, -1)), e: () => pickTab(stepTab(TABS, tab, 1)) },
    });
    function onKey(event) {
      const direction = G.UI.isOpen('scr-goals') && !G.UI.isOpen('scr-ask') ? sidewaysOf(event) : 0;
      if (direction && cursor.cursorOn() === 'category') {
        stepCategory(direction);
        event.preventDefault();
        event.stopImmediatePropagation();
        return;
      }
      cursor.onKey(event);
    }

    function pickTab(id) {
      if (!id || id === tab) return;
      tab = id;
      G.Audio.sfx('select');
      draw(true);
    }

    // ---------------- drawing, open and close ----------------
    // version: the draw's count, handed down so the tabs draw again on each draw (they take no other props)
    function Screen({ version }) {
      if (!showing) return null;
      return html`<div class="pm-stage tabbed-window-stage">
        <${TabbedWindow} cursor=${cursor} title="Missions" tabs=${TABS} open=${tab} onTab=${pickTab} onBack=${back}>
          <div class="goals-content">${tab === 'ach' ? html`<${AchievementsTab} version=${version} />` : html`<${MissionsTab} version=${version} />`}</div>
        </${TabbedWindow}>
      </div>`;
    }
    // the version changes on every draw: the signals' Preact hook skips a component whose props did not change
    let drawCount = 0;
    /** Draws the screen; newTab: the cursor goes to the tab's first item. */
    function draw(newTab) {
      if (newTab) cursor.moveTo(eligibleItems()[0]);
      preact.render(html`<${Screen} version=${++drawCount} />`, host);
    }

    function init() {
      addEventListener('keydown', onKey);
    }
    /** Opens on a tab ('missions' or 'ach'), or the last one. */
    function open(tabId) {
      if (tabId) tab = tabId;
      G.Progress.ensure(G.DB.save);
      G.Progress.checkAch();
      G.UI.show('scr-goals', true);
      showing = true;
      fitStage();
      draw(true);
    }
    /** Back and Esc: the Main Menu. */
    function back() {
      if (!showing) return;
      showing = false;
      draw();
      G.Audio.sfx('back');
      G.MenuUI.open();
    }

    return { init, open };
  })();

  // ======================= PUBLIC PROFILE =======================

  G.ProfileUI = (() => {
    function init() {
      $('prof-close').onclick = close;
      $('scr-profile').onclick = (e) => {
        if (e.target.id === 'scr-profile') close();
      };
    }
    function close() {
      $('scr-profile').classList.add('hidden');
    }

    /** Opens another player's profile by their uid. */
    async function show(uid) {
      if (!uid) return;
      if (uid === G.Social.uid) {
        showData(G.Social.profileData());
        return;
      }
      $('prof-body').innerHTML = '<p class="sub">Cargando…</p>';
      $('scr-profile').classList.remove('hidden');
      const d = await G.Social.getProfile(uid);
      if (!d) {
        $('prof-body').innerHTML = '<p class="sub">Este jugador aún no tiene perfil.</p>';
        return;
      }
      showData(d);
    }

    function showData(d) {
      const b = d.best || {};
      const body = $('prof-body');
      body.innerHTML = `
        <div class="prof-head"><h2 translate="no">${esc(d.name || '???')}</h2>${d.title ? `<span class="prof-title">${esc(d.title)}</span>` : ''}</div>
        <div class="fav-slots view" id="prof-favs"></div>
        <div class="prof-marks">
          <div><span>Mejor tiempo</span><b>${fmt(b.solo || 0)}</b></div>
          <div><span>En grupo</span><b>${fmt(b.group || 0)}</b></div>
          <div><span>Nivel máximo</span><b>${b.level || 0}</b></div>
          <div><span>Jefes</span><b>${(b.bosses || 0).toLocaleString('es')}</b></div>
          <div><span>Derrotados</span><b>${(b.kills || 0).toLocaleString('es')}</b></div>
        </div>
        <h3>Medallas <span class="sub">${b.medals || 0}</span></h3>
        <div class="prof-medals" id="prof-medals"></div>`;
      const favs = $('prof-favs');
      for (const f of (d.favs || []).slice(0, 3)) {
        if (!G.DEX_BY[f.dex]) continue;
        const slot = document.createElement('div');
        slot.className = 'fav-slot';
        slot.appendChild(G.UI.spriteCanvas(f.dex, 120, 100, { scale: 2, lively: true, shiny: !!f.shiny }));
        slot.insertAdjacentHTML(
          'beforeend',
          `<b>${f.shiny ? G.Icons.html('shiny', 12) + ' ' : ''}${esc(G.DEX_BY[f.dex].name)}</b>`
        );
        favs.appendChild(slot);
      }
      if (!favs.children.length) favs.innerHTML = '<p class="sub">Sin favoritos todavía.</p>';
      const med = $('prof-medals');
      for (const id of d.medals || []) {
        const a = G.AchDefs.BY[id];
        if (!a) continue;
        const m = document.createElement('div');
        m.className = 'pm';
        m.title = a.name;
        m.innerHTML = G.Icons.html('medal' + a.tier, 36);
        m.insertAdjacentHTML('beforeend', `<small>${esc(a.name)}</small>`);
        med.appendChild(m);
      }
      if (!med.children.length) med.innerHTML = '<p class="sub">Aún sin medallas.</p>';
      $('scr-profile').classList.remove('hidden');
    }

    return { init, show, showData };
  })();
})();
