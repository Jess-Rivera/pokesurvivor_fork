# ONBOARDING, developer architecture guide

- **Role:** Developer architecture guide.
- **Owns:** Module map, load order, G namespace, build and run instructions.
- **Does not own:** Game design (GDD.md); combat rules (docs/COMBAT-RULES.md); sim and present direction (docs/SIM-PRESENT-BOUNDARY.md); agent rules (CLAUDE.md).
- **Status home:** STATE.md.
- **Last reconciled:** not yet

A practical map of the PokeSurvivor codebase for an English-speaking developer who
wants to fork it and add features. Pair this with GLOSSARY.md (the game language),
docs/SPANISH-CODE-REFERENCE.md (Spanish to English code names) and GDD.md (game design). Written from reading the source.

Open this reference only when a task needs architecture, module routing, load-order,
or build-pipeline information. Do not include it in routine chat startup context.
CONTEXT.md, STATE.md, and CLAUDE.md are the startup sources of truth.

## 1. What this is

A Vampire-Survivors-style bullet-heaven / horde-survival roguelite, as a Pokemon
fan game. The player is a Pokemon that auto-attacks; you dodge, pick level-up
cards, fight elites and gym leaders, and collect Pokemon via a
per-region gacha.

- **Pure front end:** vanilla HTML + CSS + JavaScript on Canvas 2D. No framework,
  no build step to run it, no runtime dependencies. Opening `index.html` works.
- **Everything local:** sprites, data, font, music and save all ship with the game.
  The game makes no internet request to play.
- **Deferred cloud:** Firebase, Cloudflare, accounts, cloud saves, friends, co-op,
  and leaderboards remain in the repository but are out of scope until Jess explicitly
  starts the cloud phase. The active project scope is the local single-player game.

## 2. How the code is wired (the `G` namespace)

Every module hangs off a single global object `G` (created in `js/core/util.js`
as `window.G = window.G || {}`). Modules register themselves on it, e.g.
`G.Combat`, `G.Player`, `G.Gacha`. There are no ES modules or imports; load order
is defined by the `<script>` tags in `dev.html`.

`js/main.js` is the entry point. It:
- lists every expected module in `NEED` and shows a "failed to load" screen if any
  is missing (helps on flaky mobile connections),
- has a `MAINTENANCE` flag (set `false` normally; `?dev` in the URL bypasses it),
- starts i18n DOM translation, waits for the pixel font, then calls `G.Flow.boot()`.

## 3. Build and publish pipeline

You develop against `dev.html`, NOT `index.html`. `dev.html` loads ~60 scripts
separately (readable, debuggable). `index.html` is generated for publishing.

```
node tools/build.js            # dev.html -> index.html + js/app.min.js + version.json
node tools/export_data.js      # exports game data for the SEO pages
python tools/make_seo_pages.py # builds the Spanish + English SEO pages, en/index.html, sitemap
```

Move Lab (dev tool, never shipped): open `tools/move-lab.html` (double-click or the local server). It loads the real move scripts, lists every routed move, loads a gym leader's lineup for any loop and level (each mon with its own moves and cards), and folds upgrade cards into each mon's moves, with base vs effective fields, the leader form and reach, and a paste-ready `moves` / `cards` block for js/data/gyms.js.

Move Review (dev tool, never shipped, #141): double-click `tools/Move Review.cmd` (starts the server and opens the page; close its window to stop it), or run `node tools/move-review-server.js` and open the address it prints. It shows one move of an import batch (docs/move_rework_holding/import-batches/) at a time: mainline facts, its MOVE-INTENT ruling, the proposal, the resolved numbers and its scenarios, beside the real game in a sandbox arena. Save writes the edits into the batch file and re-runs tools/move_import.js and the export; Sign off writes batchReviewed. A batch with "inPools": false stays out of every learnset.

UI Library (dev tool, never shipped, #155): open `tools/library/index.html` (double-click; `tools/library.html` redirects there). The board: the tokens, every G.Lib primitive drawn by the real piece with placeholder data, and the approved composites, each by its board name. The UI reference since #126 (decision 2026-11-30-126-hud-style-retires-slice-by-slice). Design language only; no test checks it (decision 2026-11-19-155-no-tests-for-the-library-board). The older one-page tools/ui-library.html (#147) was deleted 2026-11-30.

Key facts about `tools/build.js`:
- It reads the script list between `<!-- scripts:begin -->` and `<!-- scripts:end -->`
  in `dev.html`, concatenates those files, and runs them through terser (minify) and
  javascript-obfuscator.
- In the published build the whole game is wrapped in an IIFE so `G` is NOT exposed
  on `window`. This is deliberate anti-cheat: it removes the console shortcuts for
  invincibility, skipping the clock, etc. `dev.html` stays un-wrapped for development.
- `--expose` builds un-wrapped/un-obfuscated (used for automated tests).
- It writes `version.json` (a short sha1 fingerprint). Do NOT remove this: the
  auto-updater depends on it.

CLAUDE.md holds the active fork rules and overrides this guide if they conflict.

## 4. The i18n system (why you do NOT translate strings)

`js/core/i18n.js` + `js/data/lang-en.js` make the game bilingual at RUNTIME. The
game is authored in Spanish; English is applied live:
- a `MutationObserver` walks the DOM and translates text nodes and attributes
  (placeholder, title, alt, aria-label),
- `CanvasRenderingContext2D.fillText/strokeText` are wrapped so canvas text (HUD,
  damage numbers) is translated too,
- `confirm()`/`alert()` are wrapped.

`lang-en.js` is a dictionary (~500+ entries) keyed on the exact Spanish string, with
three match levels: exact phrase, pattern with `{x}` holes, and whole-word fragments
inside longer text. Player-entered text (nicknames) is marked `translate="no"`.

Language is chosen by: saved setting (`ps.lang` in localStorage) > `/en/` in the URL
path > browser language (Spanish if the browser is Spanish, English otherwise).

**Implication for you:** inherited Spanish string literals in the code are i18n KEYS.
The goal is zero Spanish (decision 2026-12-01-spanish-goes-as-we-touch-it): when your
change touches one, replace it with its `lang-en.js` English and drop the entry once
nothing else uses it. Leave untouched ones alone. New user-facing strings are written
directly in English, with no `lang-en.js` entry.

## 5. Module map

### `js/core/` (engine services)
- `util.js` creates `G` (so does `js/ui/lib/tokens/tokens.js`, which loads first: the UI library's design tokens, `G.Tokens`, #155; util.js reads the type colours from it), shared helpers. `stats.js` (`G.Stats`) the shared combat-stat formulas (HP, attack factor, damage).
- `simbus.js` (`G.SimBus`) the sim-to-presentation event bus (docs/SIM-PRESENT-BOUNDARY.md). `debug.js` (`G.Debug`) dev tools behind `?dev` (plus `debug-run-screens.js`, `debug-leader.js`, `debug-leader-trace.js` and `debug-run-trace.js` (#124, #166, the run telemetry trace: `G.Debug.runTrace()`; it listens on G.SimBus under ?dev, saves go in out/telemetry/ and `node tools/telemetry-dashboard.js` builds out/telemetry/dashboard.html), which add their commands onto `G.Debug`; F6, 2026-11-14), including `G.Debug.newcombat(set)` (move test scenes; the name outlived the removed flag).
- `db.js` the save layer (localStorage, salted SHA-256 passwords; also the merge logic). A save's Pokemon copies (`save.box`) are read only through `js/systems/copies.js` (G.Copies), rolled from the generated `js/data/species-traits.js` (`tools/species_traits.js`). The game font is the face GameFont in `css/style.css`, a trimmed Silver (`tools/subset_silver.py`).
- `audio.js` Web Audio synthesizer + sound effects (scores live in `js/data/music.js`).
- `input.js` keyboard/mouse, `touch.js` mobile joystick + touch controls.
- `sprites.js` the PMD sprite animator (8 directions, per-animation frame sizes,
  ground-anchor alignment).
- `camera.js` camera/viewport.
- `settings.js` user settings (sound, graphics quality, controls).
- `i18n.js` runtime translation (see section 4).
- `firebase-config.js` Firebase keys (null = local-only mode).
- `updater.js` polls `version.json` every 5 min and reloads players onto new builds
  without data loss (see CLAUDE.md for the exact behavior rules).

### `js/data/` (static game data; some generated)
- `pokedex.js` the 966 Pokemon (stats, names, types; `leg` = legendary flag). Generated.
- `sprites-meta.js` sprite sheet metadata (`hv` hover flag, `sa` shiny-alt geometry). Generated, large, skip when reading.
- `moves.js` (`G.Moves`) since slice 7b: the learn pools per type, `RETIRED` (retired id to replacement, Bubble and Hail), the starting move per type and a slim slot instance (id, name, type, cd, timer) read from `G.MoveDefs`. It holds no move data; display reads `G.MoveInfo`. The old legacy table is archived at docs/move_rework_holding/legacy-moves.js for the tools.
- The new move system's data chain (load order): `move-attributes.js` (`G.MoveAttrs`, the grammar and validator rules, docs/MOVE-AXIS-SCHEMA.md), `moves-generated.js` (`G.MoveData`, generated from docs/move_rework_holding/move-conversions-described.json by `tools/export_moves.js`, never hand-edited), `move-overrides.js` (hand-set fields with a `why`), `move-handler.js` (special handlers), `move-resolver.js` (`G.MoveDefs`, the resolved and deep-frozen definitions).
- `enemies.js` enemy roster and tiers. `starters.js` the 29 starters + personality test.
- `leader-ai-settings.js` (`G.LeaderSettings`) the leader AI's baseline settings, tuning tables and per-gym `ai` resolution (LEADER-AI "Authoring a leader"); each name is also on `G.LeaderAI`. Loads after gyms.js.
- `upgrades.js` permanent upgrades. `items.js` equippable run items. `ground-items.js` (`G.Grounds`) items used on touch. `drops.js` (`G.Drops`) every drop chance, one table per source; docs/ITEMS.md is generated from these by tools/items_report.js.
- `ball-sprites.js` (`G.BALL_SPRITES`, generated) the Poke Ball animation strips. `balls.js` (`G.BALL_CATALOG`) every ball the Main Menu Shop shows, with its name and line; which balls a throw can use is `G.Catch`'s.
- `achievements.js`, `missions.js` quests/achievements. `changelog.js` the player-facing change record (no screen shows it since #242; js/core/debug-run-trace.js reads its newest date as the build stamp).
- `types.js` the type chart. `music.js` the song scores. `lang-en.js` the i18n dictionary.

### `js/entities/`
- `player.js`, `enemy.js` (`G.WildEntity`, also named `G.Enemy`, plus the `EnemyMgr` manager), `elite.js` (`G.Elite`, a `WildEntity` holding only its mods), `gym-leader.js` (`G.GymLeader`, a `PlayerEntity` driven through your controls by its AI player, for a gym with `playerEntity` in gyms.js; loads after player.js), `leader-ai.js` (`G.LeaderAI`, the AI player, one per leader team: it wraps the GymBrain's heading and slot choice as controller answers, docs/LEADER-AI.md; loads after gym-leader.js), `boss-ai.js` (`G.Boss`: `G.Boss.make` spawns a boss as an
  enemy.js body plus a brain; the GymBrain makes every gym leader decision), `projectile.js` (enemy shots in flight; player moves live in G.MoveSim),
  `pickup.js`, `fx.js` and `vfx.js` (the 23 pixel-art attack shapes).

### `js/systems/` (gameplay rules)
- `combat.js` enemy attacks on the player (enemy shots with wall cover, contact damage), `spawner.js` enemy spawning/waves, `levelup.js` the
  card draft (team cards; moves come from the shops, `shops.js`), `gacha.js` pulls/rarity/pity, `gym-arena.js` (`G.GymArena`, the gym gate and the leader's type arena),
  `weather.js`, `events.js` (mid-run events), `hazards.js` (traps/altars/springs),
  `interact.js`, `pathing.js` (BFS distance-field pathfinding), `progress.js`
  (coins/tickets/profile), `status.js` and `stages.js` (ailments and stat stages), `leader-memory.js` (`G.LeaderMemory`, what each leader remembers of you for the run, started and dropped by startRun and endRun, written only by leader-info.js; loads just before it), `leader-info.js` (`G.LeaderInfo`, what a leader's AI player can see: both rosters and your reveals, fed by the SimBus; loads after team.js), `leader-belief.js` (`G.LeaderBelief`, #50: what it believes, derived from leader-info.js and the run memory: cooldown windows, matchup, danger, opportunity; the Decider's only door; loads right after leader-info.js), `leader-planner.js` (`G.LeaderPlanner`, #51: the Decider's goal choice and plans, pure, read only from Belief's snapshot; loads right after leader-belief.js),
  `elites.js`, `gym.js` (run progression, BOSS-REWORK.md), `log.js` (dev logger).
- The move system (every move, player and gym leader, since slice 7b): `move-route.js` (`G.MoveRoute`, the per-frame entry and `routed(id)`: a resolved def that is not retired), `move-sim.js` (`G.MoveSim`, headless casts, instances, motion, collision, persistent upkeep; `castAt` for an enemy owner), `move-geom.js` (shapes and containment), `move-effects.js` (payload appliers, hits on the player too), `move-render.js` (drawing only), `team-cards.js` (`G.TeamCards`, the team card store, the fold onto a def and `STATS`, the Vitamins card's six stats). Rules: docs/current feature planning/combat-architecture.md.

### `js/net/` (online, all optional)
- `social.js` nicknames/friends, `net.js` WebRTC + relay + TURN handshake,
  `coop.js` the group-game authority model (host runs the sim), `ranking.js`
  leaderboards, `signups.js` account creation flows.

### `js/world/`
- `tiles.js` pixel-art terrain painted in code, `world.js` terrain generation,
  objects and collisions (16x16 tile chunks baked to ImageData).

### `js/ui/`
- `move-info.js` (`G.MoveInfo`: a move's display name, type, icon badge and generated card text, read from `G.MoveDefs`; loads
  before icons.js), `icons.js` pixel-art icons drawn in code, `status-fx.js` (`G.StatusFx`: the on-sprite status and stat
  change animations, drawn by every Pokemon from `G.STATUS_ANIMS` in `js/data/status-anims.js`), then `ui.js`, `hud.js`, `sheet.js` (the team sheet), `gym-present.js`, `login.js`,
  `menu.js` (`G.MenuUI`: the Main Menu and region select, Preact rows and cards on two `G.Lib.MenuCursor`s since #206; the only menu surface other modules call) and the menu
  screens split from it in #154: `menu-team.js` (the Team menu: state, keys, frame), `menu-team-slots.js`, `menu-team-grid.js`, `menu-team-detail.js`, `menu-team-sell.js` (its pieces; rules in js/systems/team-draft.js and team-list.js, #167) and `menu-upgrades.js` (display only, #97 replaces it), `test.js` (personality test), and the per-screen UIs: `gacha-ui.js` (the Main Menu Shop, with its
  Pokeballs tab in `shop-balls.js` and the pieces it shares with the Inventory in `menu-window-kit.js`; the kit's
  `TabbedWindow` is the window of Settings and of Missions and Achievements, #239 #240),
  `run-ui.js`, the run shops (#228: `run-shop-kit.js`, `G.RunShopKit`, the library pieces, then `shop-ui.js`,
  `G.ShopUI`, the Move Trainer and TR Shop screens, and `bond-ui.js`, `G.BondUI`, the bond screen, #222; style `css/bw-run-shops.css`), `social-ui.js`, `ranking-ui.js`, `settings-ui.js` (`G.SettingsUI`, Preact rows from one table since #239), `goals-ui.js` (`G.GoalsUI`, Missions and Achievements since #240, and `G.ProfileUI`),
  `layout-ui.js`, `mod-ui.js` and `slots.js` (gacha slot machine).
- The HTML HUD: the kit `hud-kit.js` (`G.HudKit`: library check, palette, shapes, buttons, cursor, portraits),
  `hud-kit-items.js` (scroll box, item pieces; passes the tooltip layer on), `hud-kit-hp-bars.js` (roster card, dark HP bar) and
  `hud-kit-chips.js` (status and effect chips), each reading only `G.HudKit`; then `hud-overlay.js` (`G.HudOverlay`:
  mounts the layer, joins the four into `G.HudOverlay.kit`, the per-frame read), then the `hud-*-panel.js` panels and
  the pause, End Run and EV screens, which read only `G.HudOverlay.kit`. The look reference is the UI library (tools/library.html).
- The UI library's primitives, `js/ui/lib/primitives/<piece>/` (a `.js` and a `.css` each, loaded before the behavior
  layer). #239 added `slider/` (`G.Lib.Slider`, slider.track), `tabs/` (`G.Lib.Tabs`, tab.rail),
  `toggle/toggle-button.js` (`G.Lib.ToggleButton`, toggle.button) and the `Cycler` in `field/field.js` (field.cycler).
- The UI library's behavior layer, `js/ui/lib/behavior/` (#186, decision 2026-11-30-126-ui-behaviour-layer): no looks,
  no markup (check.js guards it). `input.js` (`G.Lib.Input`: the page-wide keys or mouse mode; `hud-kit.js` passes it
  on as `inputMode`), `menu-cursor.js` (`G.Lib.MenuCursor`: one screen's selection cursor; `menu-window-kit.js`'s
  `createMenuCursor` wraps it with the corners), `dialog.js` (`G.Lib.Dialog`: the keys and focus of `G.UI.ask`), `tooltip-layer.js` (`G.Lib.TooltipLayer`: the
  page's one tooltip layer, its Base UI placement and timing, Esc and `data-tip`; #102; its look is the primitive
  `G.Lib.Tooltip`). They load after the primitives and before js/core, so they read G.Input, G.Settings, G.Audio and
  G.UI only when called.

### Top level
- `game.js` the main flow and game loop (`G.Game` / `G.Flow`).
- `functions/` Firebase Cloud Functions. `cloudflare/turn-worker.js` the TURN +
  online-counter Worker. `sw.js` the PWA service worker.
- `tools/` the generators and build scripts (build.js, export_data.js,
  make_seo_pages.py, fetch_*.py, make_font.py). Checks: `check.js` (syntax of every file, every
  `*harness*.js` under docs/, the move-data steps). Move tools: `export_moves.js` (source JSON to moves-generated.js; `--check` guards hand edits),
  `validate_moves.js` (grammar and validator rules; `--resolved` checks the resolver output), `move_parity.js` (new vs legacy cd and power),
  `move_report.js` (the per-move report; `--report` writes docs/current feature planning/move-report.md),
  `export_learnsets.js` (bakes pokeapi-master learnsets into js/data/learnsets.js, run by check.js with --check), `kind-guard.js` (the legacy move guard, run by check.js). Smokes: `run-smokes.js` (headless browser tests in tools/smokes/<area>/, shared steps in tools/smokes/lib/; `node tools/run-smokes.js [area or area/test]`).
- `docs/proposals/` the offline harnesses (`*-harness.js`, run by check.js) and mutation checks (`*-mutate.js`, run by hand through `tools/mutate-runner.js`).

## 6. Deferred server/ops facts

This material is reference-only until Jess explicitly starts the cloud phase. Do not
propose or implement cloud or multiplayer work during the local-first phase.

- Firebase project is **pokesurvivor-free**. **Never enable "Identity Platform"**
  (or MFA / blocking functions / "Upgrade to enable"): it bills per user. The free
  tier is a hard design constraint, and the code is tuned to minimize reads/writes
  (see docs/FIREBASE.md for the measured budget).
- Cloudflare TURN worker is capped at **$5/month** (see docs/TURN.md).
- `MAINTENANCE` flag lives in `js/main.js`; `?dev` lets you in to test during maintenance.

## 7. Where do I add a new feature?

- **New move:** while the move schema branch is live, author it in docs/move_rework_holding/move-conversions-described.json (grammar: docs/MOVE-AXIS-SCHEMA.md),
  run `node tools/export_moves.js`, add hand-set fields to `js/data/move-overrides.js`, and give it a MOVE-INTENT entry if it needs a ruling.
  It runs as soon as it has a resolved def (G.MoveRoute.routed), and gets an intent scenario; add it to a type pool in `js/data/moves.js` so Pokemon can learn it.
  Its card text, icon badge and sheet rows
  come from its definition automatically (`G.MoveInfo`, sheet.js); never read `kind` (the 7a guard fails). New user-facing text is authored in English
  only, with no lang-en.js entry (CLAUDE.md i18n rule).
- **New enemy / personality:** `js/data/enemies.js` for the roster/tiers; enemy
  behavior and personalities in `js/entities/enemy.js` (and spawn logic in
  `js/systems/spawner.js`). Boss behavior goes in a brain in `js/entities/boss-ai.js`, never in enemy.js.
- **New achievement or quest:** `js/data/achievements.js` / `js/data/missions.js`,
  surfaced through `js/ui/goals-ui.js` and tracked in `js/systems/progress.js`.
- **New upgrade:** `js/data/upgrades.js`, applied in `js/entities/player.js` / combat.
- **New UI screen:** add a `*-ui.js` under `js/ui/`, register it on `G`, add its
  `<script>` to `dev.html`, and wire it into the flow in `js/game.js`. Draw any
  icons in `js/ui/icons.js`. Remember to add it to the `NEED` list in `js/main.js`.
- **New gym / arena / weather:** `js/systems/gym-arena.js` (arena), `js/data/gyms.js` (rosters, moves, cards; docs/BOSS-AUTHORING.md), `js/data/gym-contact.js` (building contact mask, generated: rerun `node tools/gym_contact.js` after repainting gym-contact.png), `js/systems/weather.js`,
  terrain in `js/world/`.
- **Anything with new on-screen text:** author it directly in English. Inherited Spanish
  literals you touch become their English (see section 4).

Always add new scripts to BOTH the `dev.html` script block and the `NEED` array in
`js/main.js`, then rebuild with `node tools/build.js` before publishing.
Exception: the dev-only `js/core/debug*.js` files are not in `NEED` (inert without `?dev`, so a missing one never
blocks the game); `docs/proposals/debug-registry-harness.js` checks their wiring instead (decision
2026-11-14-debug-split-files-stay-out-of-need).
