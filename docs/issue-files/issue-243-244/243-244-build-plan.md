# #243 + #244 build plan: the bond pink and the wayfinders read the library tokens

Issues: #243, #244 (under #126). Branch: `feature/243-244-bond-pink-hud-tokens` (off `feature/126-ui-work-2`).
Status: [Approved] by Jess on 2026-12-08. Q1 has an answer (section 0). Built in commit aa7609da, and Jess passed the feel test on 2026-12-08.
Decision: 2026-12-08-244-camera-test-layer-line. The arrows and the labels move with the camera. Thus they stay on the canvas, and they read `G.Tokens`.

## 0. Answers (Jess 2026-12-08)

| # | Question | Answer |
|---|---|---|
| Q1 | Part B changes the bond ring and burst in `js/game.js` `offerBond` (lines 781 and 782). Line 783 in the same block shows `'¡Vínculo! ' + n + ' movimientos a la vez'`. Line 769 in the same function shows `'Guardas el vínculo: aprende otro movimiento para usarlo'`. Which of the two strings change to their `lang-en.js` English in this slice: line 783, line 769, both or neither? | Both. |

If line 783 changes, the `lang-en.js` key `'¡Vínculo! {x} movimientos a la vez'` (line 191) has no other user, and the build removes it. If line 769 changes, the build removes the key on line 192 for the same reason. The key `'¡Vínculo!'` (line 183) stays, because the `#scr-bond` title in `dev.html` line 581 uses it (#222 owns that screen).

## 1. Tests (written, and red now)

| Test | What it checks | Done-condition |
|---|---|---|
| `tools/smokes/pause-detail/bond-pink-token.js` | The 6 bond files hold no `#ff8ad8`, no `#ffb3e6` and no `rgba(255, 138, 216`. The bonded move frame and the "Cast together" caption in the pause detail compute to `color.pink.base`. | #243 1 and 2 |
| `tools/smokes/hud/wayfinders/tokens.js` | `G.HUD.WAYFINDER_STYLE` equals the token values (shape in Part C). The wayfinder section of `js/ui/hud.js`, from `// ---------- floating arrows` to `function draw(`, holds no hex color and no `HudText`. | #244 1 and 2 |

The red state today: 11 copies of the bond pink in the 6 files, `G.HUD.WAYFINDER_STYLE` is absent, and the wayfinder section holds hex values. The smokes run on file://. The look check is the feel test of Jess.

## 2. Parts

```mermaid
flowchart LR
  T[js/ui/lib/tokens/tokens.js<br/>no change] --> A[Part A: CSS<br/>var --color-pink-base]
  T --> B[Part B: JS bond effects<br/>G.Tokens.color]
  T --> C[Part C: hud.js wayfinders<br/>WAYFINDER_STYLE]
  C --> D[Part D: board row<br/>tools/library]
```

`js/ui/lib/tokens/tokens.js` already holds `color.pink.base` (`#ff8ad8`), `color.pink.light` (`#ffb3e6`), the Special and Physical ramps, the Grass ramp, `color.grey.ink`, `color.grey.white` and `font.hudText`. It also sets each color as a CSS variable on `:root` (`--color-pink-base`). The tokens load first in `dev.html` (line 671), before `js/ui/hud.js` (line 827). Thus `hud.js` MAY read `G.Tokens` when its module loads.

### Part A: the bond pink in the CSS

| File and rule | Today | After |
|---|---|---|
| `css/pause-menu.css` `.pm-move-group.is-bonded` | `border: 2px solid #ff8ad8` | The border reads `var(--color-pink-base)`. |
| `css/pause-menu.css` `.pm-bond-caption` | No color (the color is inline in the JS) | The rule gets `color: var(--color-pink-base)`. |
| `css/style.css` `.bond-title`, `.card.bond .nm` | `color: #ff8ad8` | The color reads `var(--color-pink-base)`. |
| `css/style.css` `.card.bond` border | `#ff8ad8` | `var(--color-pink-base)` |
| `css/style.css` `.card.bond` background | A gradient from `rgba(255, 138, 216, 0.18)` to `rgba(255, 138, 216, 0.04)` | The same gradient. Each stop is a `color-mix` of `var(--color-pink-base)` and transparent, at 18% and at 4%. |

- Reuses: the token CSS variables, and the `color-mix` pattern from `js/ui/lib/primitives/panel/panel.css` line 69.
- Risk: `.hud-text` (`css/hud-overlay.css` line 42) sets no color. `css/pause-menu.css` loads after `css/hud-overlay.css`. Thus the caption color from `.pm-bond-caption` wins. The smoke checks the computed color.

### Part B: the bond pink in the JS

| File and location | Today | After |
|---|---|---|
| `js/ui/pause-pokemon.js` line 113 `BOND_PINK`, line 340 the caption | An inline style reads `BOND_PINK` | The build removes `BOND_PINK` and the inline style. The caption gets its color from Part A. |
| `js/game.js` `offerBond`, line 781 `G.FX.ring` | `'#ff8ad8'` | `G.Tokens.color('color.pink.base')` |
| `js/game.js` `offerBond`, line 782 `G.FX.burst` | `'#ffb3e6'` | `G.Tokens.color('color.pink.light')` |
| `js/systems/gym-arena.js` line 356 `G.FX.dmgText` | `'¡Vínculo!'` in `'#ff8ad8'` | The text is `'Bond!'` (ruled in the slice opening). The color is `G.Tokens.color('color.pink.base')`. |
| `js/systems/gym-arena.js` line 357 `G.FX.ring` | `'#ff8ad8'` | `G.Tokens.color('color.pink.base')` |
| `js/ui/hud.js` line 1071 `BOND` (the fallback move bar) | A local `'#ff8ad8'` in each frame | A module constant `BOND_PINK` reads `G.Tokens.color('color.pink.base')` one time, when the module loads. |

- Reuses: `G.Tokens.color`. The bond effects run one time for each bond event. Thus a token read at the call costs nothing.
- New: none.
- Not built: the other `#ff8ad8` users that do not show the bond. The slice opening lists them as out of scope.

### Part C: the wayfinders in `js/ui/hud.js`

The build replaces the 6 constants of the wayfinder section with one frozen object. The module builds the object from `G.Tokens` when it loads, and it exposes the object as `G.HUD.WAYFINDER_STYLE`.

| Key | Token | Replaces |
|---|---|---|
| `gym` | `G.Tokens.ramp('color.attack.special')` | `GYM_WAYFINDER` (same values) |
| `shop` | `G.Tokens.ramp('color.attack.physical')` | `SHOP_WAYFINDER` (same values) |
| `rescue` | `G.Tokens.ramp('color.type.grass')` | `RESCUE_WAYFINDER`: base `#3FAE5A` changes to `#3FA129`, light `#8FDDA5` to `#82C274`, dark `#22703A` to `#29691B` |
| `labelOutline` | `G.Tokens.color('color.grey.ink')` | `TEXT_OUTLINE` |
| `labelFill` | `G.Tokens.color('color.grey.white')` | `TEXT_WHITE` |
| `labelFont` | `20px` and the family of `font.hudText`, then `, monospace` | `WAYFINDING_FONT` |

| Location | Change |
|---|---|
| `wayfindingLabel` | It reads `labelFont`, `labelOutline` and `labelFill`. |
| `strokeChevron` | The chevron edge reads `labelOutline`. The chevron colors still come from the palette argument. |
| `draw`, the 3 `floatArrow` calls (gym gate, shops, rescue) | Each call passes `WAYFINDER_STYLE.gym`, `.shop` or `.rescue`. |
| The section comments | 3 comments name `#101010` or `HudText`. They change to the token names (`color.grey.ink`, `font.hudText`), because the static check reads comments too. |
| The return object (line 1406) | It adds `WAYFINDER_STYLE`. The smoke reads it. |

- Reuses: `G.Tokens.ramp`, `G.Tokens.color` and `G.Tokens.fonts`.
- New: `WAYFINDER_STYLE`. A frozen table that the module builds one time. The canvas draws with the same values as before. Thus the frame rate does not change.
- The font: `G.Tokens` has no accessor for a font by name. `hud.js` finds `font.hudText` in `G.Tokens.fonts` one time. The build adds no accessor, because `hud.js` is its only user (YAGNI).
- Not built: `drawSilver` and the fallback parts stay for #216. The screen-fixed parts go to the overlay in #257.
- Size: `js/ui/hud.js` has 1407 lines now. The change removes about 5 lines net.

### Part D: the board (tools/, no game change)

`tools/library/colours-pages.js` `FOLD_OUTSIDE` maps the 3 `rescueArrow` rows to `pocketBerries`. The build changes the 3 rows to the Grass ramp values and to `type.grass`, so that the board agrees with the game. Then the build runs `node tools/check.js`.

`docs/HUD-STYLE.md` line 398 still shows the old rescue green. That document retires, so the build does not edit it. `tools/library/doc-colours.js` is generated from HUD-STYLE, so it stays the same.

## 3. Build order

1. Part A and Part B. Run `pause-detail/bond-pink-token` until it passes.
2. Part C. Run `hud/wayfinders/tokens` until it passes.
3. Part D, then `node tools/check.js` and `npm run format`.
4. Run the two smokes and the `pause-detail` and `hud` groups one time through `tools/run-smokes.js`.
5. Do one GPU frame-rate run at high enemy density (Chromium with the GPU flags). The frame rate MUST NOT drop below the value on `feature/126-ui-work-2`.
6. Jess does the feel test. The gym and shop arrows MUST look the same. The rescue arrow MUST be the Grass green. The bond ring, burst, text and pause frame MUST look the same.

## 4. Touched-code cleanups

| Location | Cleanup |
|---|---|
| `js/systems/gym-arena.js` line 356 | `'¡Vínculo!'` becomes `'Bond!'` (ruled). The `lang-en.js` key stays, because `dev.html` line 581 uses it. |
| `js/game.js` lines 769 and 783 | The two strings become their `lang-en.js` English (Q1). The build removes the `lang-en.js` keys on lines 191 and 192. |

## 5. Slice close

| Item | Update |
|---|---|
| #243, #244 | Close with the test result and the feel test result. |
| `STATE.md`, `TODO.md`, `DEVLOG.md` | The slice closes. The next slice is #257. The #238 drift line goes. |
| doc-drift agent | It checks the docs for the old rescue green and for `BOND_PINK`. |
