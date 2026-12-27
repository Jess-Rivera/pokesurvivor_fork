# 262: Cloud code removal plan

Status: approved by Jess, 2026-12-27. Rules: `docs/AI Outputs/Repo-Structure/folder-structure.md`, "Jess" and "Open" item 5.

## Goal

The game has no online code. A solo run plays the same as before.

`G.FIREBASE_CONFIG` is `null`. Thus `G.DB.online` is always false, and `G.Coop.active` is always false. The cloud code does not run now. The tag `cloud-phase-reference` is on GitHub and holds all of it. No cloud file changed after the tag.

## Done when

1. `js/net/` and `js/core/firebase-config.js` do not exist.
2. No file in `js/` names `G.Coop`, `G.Net`, `G.Social`, `G.Ranking` or `G.Signups`.
3. The end-goal test passes. `node tools/check.js` and the smoke tests pass.
4. Jess plays one solo run from `dev.html` on an existing save.

## End-goal test (written first)

No current test covers `G.DB` accounts. One new smoke test covers the local path, before and after the removal:

- Register a local account, buy or earn something, and reload the page. The save returns.
- Close the account session, and open it again with the same name and password. Then delete the account.
- Load a save from before the removal. The daily and weekly missions keep their progress.

The harness `gyms-only-harness.js` reads the period ids from their new home.

## The steps

| Step | What changes | Who can build it |
|---|---|---|
| 1. Period ids | `periodIds` and its two date helpers move from `js/net/ranking.js` to `js/systems/progress.js`. The missions use the ids to know the day and the week. The id text MUST stay the same, or each player's missions reset. | Lead session |
| 2. Co-op branches | Each branch keeps its solo side. See "Call sites". | Lead session for `game.js` and `enemy.js`. A Sonnet agent for the other files. |
| 3. Online screens | `social-ui.js`, `ranking-ui.js` and `mod-ui.js` go, with their HTML sections and CSS. The public profile in `goals-ui.js` goes. | Sonnet agent |
| 4. `js/core/db.js` and sign-in | Remove the cloud half (Q2). The local accounts stay. | Lead session, because this file holds the save |
| 5. The module files | Remove `js/net/`, `firebase-config.js`, their script tags in `dev.html`, and the four names in the `NEED` list of `js/main.js`. | Sonnet agent |
| 6. Config and docs | See "Files that go". Then rebuild `index.html` with `tools/build.js`. | Sonnet agent |

The game stays playable after each step. Each step is one commit.

## Call sites

| File | The change |
|---|---|
| `js/game.js` | Remove the co-op argument of `startRun`, `coopApi`, the hold state (`holdBy` and `'held'`), `startCoop`, the group pause, the puppet updates, and the ranking and profile calls at the run end. `afterRun` always goes to the menu. |
| `js/entities/enemy.js` | Remove the `remote` enemy copies, their `netUpdate`, and each host broadcast. |
| `js/entities/player.js` | Remove the teammate `netUpdate`. |
| `js/entities/pickup.js`, `js/world/world.js` | Remove the guest check and the host messages. |
| `js/systems/events.js`, `gym-arena.js`, `weather.js`, `interact.js`, `hazards.js` | Remove `authority`, because solo play always has it. Remove the broadcasts and the network event handlers. |
| `js/systems/spawner.js` | Remove `scaleRate`. Its value for one player is exactly 1, so the spawn rate stays the same. |
| `js/systems/shops.js`, `rescue.js` | Remove the co-op checks. |
| `js/systems/move-effects.js`, `move-sim.js`, `elites.js` | Remove the `remote` checks. `move-riders-mutate.js` holds one of these lines, so it changes too. |
| `js/ui/hud.js`, `hud-player-panel.js` | Remove `drawCoop` and the co-op checks. Silver always shows. |
| `js/ui/run-ui.js` | Remove the group pause line and the co-op test. The old results card stays as the fallback until #248. |
| `js/ui/menu.js`, `settings-ui.js`, `login.js`, `ui.js`, `js/core/updater.js` | Remove the room and friend lines, and the sync and account reads that Q2 makes dead. |
| `js/core/debug.js`, `js/systems/log.js` | Remove the two `remote` checks and the co-op factor in the log text. |
| `sw.js` | Remove one comment line about Firebase. |
| `js/data/lang-en.js` | Remove each entry that no other string uses. |

Tools and tests: remove `EXEMPT_DIR` in `tools/kind-guard.js`, the `firebase` global in `eslint.config.js`, and the `G.Coop` stubs in the drops, shops, rescue and team-cards harnesses.

## Files that go

- `.firebaserc`, `firebase.json`, `firestore.rules`, `firestore.indexes.json` and `database.rules.json`
- `functions/` and `cloudflare/`
- `docs/FIREBASE.md`, `docs/TURN.md`, `docs/ORIGINAL-OWNER-RULES.md` and `docs/MP-PARKED-NOTES.md`

The pointers to these files in `CLAUDE.md`, `CONTEXT.md`, `ONBOARDING.md`, `README.md` and the agent files change in the same commit. `dev.html` loses its Google preconnect line and the co-op claims in its page description.

## What does not change

- Save data. Old fields such as `stats.bestGroupTime` stay in the save, and no migration runs. The build does not touch `ps.cloud.*` keys in the browser.
- Balance, combat and spawn numbers.
- The deferred cloud issues. They stay open, and each one can point to the tag.

## Risks

| Risk | Guard |
|---|---|
| A save does not load | The end-goal test runs before and after step 4. |
| A branch keeps the wrong side | Each condition uses `G.Coop.active` = false and `G.Coop.isHost` = false. A text search for the five module names closes step 5. |
| The missions reset | The harness compares the ids for fixed dates before and after step 1. |
| Random rolls change | Removed branches do not call the random source in solo play. The harnesses with fixed seeds check for a change. |

## Jess's answers (2026-12-27)

- **Q1.** The Friends and Leaderboard rows stay, and each one keeps its toast. Thus `rows-in-english.js` does not change.
- **Q2.** The cloud half of `js/core/db.js` goes, with the Google button and the Gmail recovery window. Local accounts and guest play stay.
- **Q3.** The privacy text says that all saves are stored locally. The parts about Firebase, Google, friends, ranking and group games go.
