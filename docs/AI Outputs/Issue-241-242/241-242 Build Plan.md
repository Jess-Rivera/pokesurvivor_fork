# #241 + #242 build plan: remove the old Pokedex, News and Support screens

Branch: `feature/241-242-remove-old-screens`, from `feature/126-ui-work-2`. The done-condition is on the two issues (section "Slice opening (Jess 2026-12-08)").

```mermaid
flowchart LR
  T[1. Test first] --> D[2. Pokedex screen]
  D --> N[3. News screen]
  N --> S[4. Support and Funding]
  S --> C[5. Comments and text keys]
  C --> V[6. Checks and docs]
```

## 1. Test first

| File | Change |
|---|---|
| `tools/smokes/boot/boots-on-file.js` | Add one check after the boot. These items MUST NOT be in the page: `#scr-dex`, `#scr-news`, `#scr-support`, `#btn-news`, `#btn-support`. The Settings About tab MUST NOT show `#set-news`. |
| `tools/smokes/tooltips/no-title-tips.js` | Remove the `#scr-dex` row and `scr-dex` from its hide list. |
| `tools/smokes/tooltips/pokedex-tooltips.js` | Remove the file. Its only target is the old Pokedex screen. The Pokedex tab of the Team menu has no move icons and no type filter. Thus no target can replace it. |

The boot smoke MUST fail on the current code before the next step starts.

## 2. Pokedex screen (#241)

| File | Change |
|---|---|
| dev.html | Remove the `#scr-dex` section and the two script tags of `menu-dex-grid.js` and `menu-pokedex.js`. |
| `js/ui/menu-dex-grid.js`, `js/ui/menu-pokedex.js` | Remove the files (303 and 111 lines). |
| `js/main.js` | Remove `MenuDexGrid` and `MenuPokedex` from the NEED list. |
| `js/ui/ui.js` | Remove `scr-dex` from the screen list. |
| `js/game.js` | Remove `scr-dex` from the open-screen check (`['scr-dex', 'scr-friends', 'scr-rank', 'scr-goals']`). |
| `css/style.css` | Remove each `#scr-dex` rule (about lines 108, 2519 to 2574, 2618, 3151 to 3173). |

No live caller uses a helper from the two files. `js/systems/team-list.js` refers to `menu-dex-grid.js` only in its header comment.

## 3. News screen (#242)

| File | Change |
|---|---|
| dev.html | Remove `#btn-news` and the `#scr-news` section. Remove the script tag of `news-ui.js`. |
| `js/ui/news-ui.js` | Remove the file (72 lines). |
| `js/game.js` | Remove the `G.NewsUI.init()` call. |
| `js/ui/settings-ui.js` | Remove the `set-news` row ("Patch Notes") from the About tab and its click handler. |
| `css/bw-menu.css` | Remove `#topbar #btn-news` from its selector list. |
| `css/style.css` | Remove the `.news-btn` rules. |

`js/data/changelog.js` stays (the ruling of Jess on the issue). Its reader is the build stamp in `js/core/debug-run-trace.js`.

## 4. Support screen and Funding (#242)

| File | Change |
|---|---|
| dev.html | Remove `#btn-support`, the `#scr-support` section, and the script tags of `support-ui.js` and `funding.js`. |
| `js/ui/support-ui.js`, `js/data/funding.js` | Remove the files (46 and 21 lines). |
| `js/main.js` | Remove `Funding` and `SupportUI` from the NEED list. |
| `js/game.js` | Remove the `G.SupportUI.init()` call. |
| `js/ui/run-ui.js` | Remove `askSupport` and the `#over-ask` Ko-fi block in the End Run fallback. Remove the close handler of `#over-ask`. |
| `css/bw-menu.css` | Remove `#topbar #btn-support` from its selector list. |
| `css/style.css` | Remove the `#scr-support`, `#btn-support span` and `.support-ask` rules. |
| `tools/export_data.js` | Remove `js/data/funding.js` from the load list and the `funding` key from the output. No file in the repo reads that key. |

## 5. Comments and text keys

| File | Change |
|---|---|
| `js/systems/team-list.js` | The header comment MUST name only the Pokedex tab. |
| `js/ui/menu.js` | The header comment MUST NOT name the two removed files. |
| `js/ui/lib/tokens/tokens.js` | The `usedBy` text of the toast token MUST NOT name `#scr-support`. |
| `js/data/lang-en.js` | Remove each Spanish key that only the removed markup used, for example "Novedades" and "Apoyar el proyecto". The step MUST examine each key for other users before the removal. |

## 6. Checks and docs

1. Run `node tools/check.js` and `npm run format`.
2. Run the smokes `boot/boots-on-file.js`, `tooltips/no-title-tips.js` and `team-menu/pokedex-uncaught-silhouette.js`.
3. Search the repo again for each removed identifier. The search excludes `js/app.min.js`, the archives and the `docs/` history.
4. Update the docs that name the removed screens (the doc-drift agent finds them). Then update STATE, TODO and DEVLOG at the slice close.

## Risks

| Risk | Control |
|---|---|
| `js/app.min.js` keeps the old code. | The build makes that file again. The slice does not edit it. |
| A screen or key handler opens `scr-dex` by a path that the search did not find. | The boot smoke and the Team menu smoke run on the new tree. Jess also does the feel test. |
| The End Run fallback layout changes when the Ko-fi block goes. | The block shows only when `G.Funding.url` exists. Thus the usual End Run screen does not change. |
