# Amazon Quick catch-up (2026-11-22 to 2026-12-01)

Written 2026-12-01 at the end of a Claude Code session, for Quick's first session after two weeks away (Quick's last
session was 2026-11-21 evening: #138 Lost Pokemon built, #139 grilled). It expands what CONTEXT.md, STATE.md, TODO.md
and the DEVLOG already say; none of it replaces them, and where this file and a newer STATE.md disagree, STATE.md wins.
Delete this file once Quick has read it and the next session end has rewritten STATE.md.

Read order for this session: CONTEXT.md, STATE.md, this file, then CLAUDE.md (it changed a lot, see section 2).

## 1. Bringing the work machine up to date (Jess runs these)

The work is on `chore/213-split-smoke-ui`, which branches off `feature/126-ui-work-2`. Neither is merged to main yet.

```
git status
git fetch origin
git checkout -b chore/213-split-smoke-ui origin/chore/213-split-smoke-ui
git pull --ff-only
git config merge.ff false
git config pull.ff only
```

If the branch already exists on the work machine, use `git checkout chore/213-split-smoke-ui` instead of the `-b` line.
The two `git config` lines are needed once per machine (decision 2026-12-01-branch-per-slice-no-ff-merge). Push from
home first if `git status -sb` at home still says "ahead".

Quick has no node and no gh, so it cannot run `tools/catchup.js`, `tools/check.js` or the smoke tests. Jess can run
`node tools/catchup.js` at home and commit nothing (catchup-latest.md is gitignored), so for this session this file is
the briefing.

```mermaid
flowchart LR
  main["main<br/>(last merge: #166 telemetry, 11-30)"] --> ui126["feature/126-ui-work-2<br/>(#129 review, #186, #206, #102 merged in)"]
  ui126 --> s213["chore/213-split-smoke-ui<br/>(#213, 2 commits not yet pushed at writing)"]
```

## 2. How the way we work changed

| Change | Where it lives | What it means for Quick |
|---|---|---|
| CLAUDE.md trimmed (15.8 KB to about 7 KB); long text moved | docs/AGENT-RULES-REFERENCE.md | Sections ending "Full text" point there. CLAUDE.md is still the only home for agent rules. |
| CONTEXT.md is only the start and end rituals | CONTEXT.md | Start: CONTEXT, STATE, catch-up briefing. End: rewrite STATE (under 3 KB) and TODO, append DEVLOG (about 6 lines), commit. |
| Catch-up script | tools/catchup.js, catchup-latest.md | "Catch me up" means this script. Quick reads catchup-latest.md when Jess generates it. |
| docs/AI Outputs sorted per issue | docs/AI Outputs/Issue-N/ | Plans, reviews and reports go in the issue's folder (a letter suffix shares the parent's; no issue: a topic folder). |
| Decision files need front matter | docs/decisions/, checked by check.js | Five front matter fields on every new decision file; copy one from 2026-12-01 as a template. |
| A branch per slice, merged with `--no-ff` | CLAUDE.md "Git and GitHub" | At a slice opening, give Jess `git checkout -b <type>/<issue>-<name>`; at the close, the merge back with `-m "Merge #<issue>: <title>"`. |
| Slice shape (repo-wide) | CLAUDE.md "Slice shape" | Agree goal, done and the end-goal test (written first) before any build; the issue carries them. |
| English-native i18n | CLAUDE.md, decision 2026-12-01-spanish-goes-as-we-touch-it | Zero Spanish is the goal. A touched file loses its Spanish strings (replaced by the lang-en.js English), comments and unclear names. New strings are English only. Spanish is retired as a language (#207). |
| No touch or mobile support | decision 2026-12-01-no-touch-or-mobile-support | #72 closed; #212 removes the touch code. |
| Docs-only commits skip check.js and format | CLAUDE.md "Git and GitHub" | Matters for Quick: a commit with no code needs neither. |
| Subagents and plan-checker | .claude/agents/, CLAUDE.md "Subagents" | Claude Code only. plan-checker reviews game-code plans before Jess reads them; not used on small or tools-only plans. |
| Project hooks | .claude/hooks/ | Claude Code only (em-dash ban, git allowlist, heavy-file reads, decision front matter). Quick follows the same rules by hand. |
| No known failures in tests | decision 2026-12-01-213-smoke-tests-four-rules | A red test is a real failure; there is no baseline list any more. |

## 3. What got built, by issue (all closed unless marked)

| Dates | Issue | What it is now |
|---|---|---|
| 11-22 | #139 8a | Candy: one drop function for all loot (tiers rarest first, G.Drops), G.Candy, growth curves, save key `c`. Target 40,007 XP per full level-based line. |
| 11-23 | #97 numbers | Upgrade price shape approved (exponential per level, scaled by BST stars, bands at OOR 1/10/20/40/80); numbers stay [Proposed] until real PokeCoin income. |
| 11-23 to 24 | #167, #168 | New Team menu (G.TeamDraft, G.TeamList, library pieces, saves at once, Back and Revert) and its teal mosaic background. The old Team screen is gone. |
| 11-24 | #139 Part F | Candy in the Team menu: XP bar, Level Up, the EXP Bag popup, pointer-dragged candy. |
| 11-26 | #97 slice C | Upgrade popup (catalog, BST-star prices, raised base stats in G.Stats, crit, Cooldown, Regeneration). Account-wide remainder is #172 (open). |
| 11-26 | #145 | Damage class badge in every move tooltip. |
| 11-26 to 27 | #146 | Keep-or-sell list: overflow catches wait in `save.heldCatches`; Main Menu list with Make Room through the Team menu. |
| 11-27 | #173 | Held catches carry the copy rolled at the catch window; short detail panels either side of the catch window and the keep-or-sell list (948 px windows). |
| 11-27 to 29 | #141 | The 8 evolution moves (Dragon Cheer, Taunt, Mimic, Rollout and others) imported and signed off through the Move Review page (a tools page with a helper server, tools/Move Review.cmd). Crit stages 10% each, cap 3. |
| 11-29 | #140 | 39 evolution items sold in the Team Items tab (G.EvoItems, `save.evoItems`); Pokemon Box Link replaces the Link Cable. |
| 11-29 | #139 8b | Evolve: js/data/evolutions.js (generated), G.Evolution, the Evolve button, branch popup, 2.5 s sequence. The ability slot survives evolving. |
| 11-30 | #139 8c | Friendship and fatigue (G.Friendship, copy keys `w` and `q`), fatigue items (G.FatigueItems), the Bags button (EXP Bag and Items Bag), 8 binary hearts and a fatigue bar, the exhausted down arrow, in-run evolution flags (G.EvoFlags, copy key `z`). #139 closed. |
| 11-30 | merge | feature/138-146 merged to main. #142, #143, #177, #178 moved to a later evolution branch. |
| 11-30 | #166 | Run telemetry under `?dev` (the run trace on G.SimBus, tools/telemetry-dashboard.js writes out/telemetry/dashboard.html). Run 3: 52 min, 8 gyms, 239 PokeCoins/min, Silver piles up, fire did 88% of damage. Filed #183 to #185. |
| 11-30 | #126 | Reshaped into a standing UI tracker; HUD-STYLE retires slice by slice; a shared behavior layer was planned. |
| 12-01 | #129 run 1 | Combat loop architecture review (docs/AI Outputs/Issue-129/); 18 candidates filed as #187 to #204. |
| 12-01 | #186 | Behavior layer: js/ui/lib/behavior/ (G.Lib.Input, MenuCursor, Dialog); no behavior change. |
| 12-01 | #205 | First smoke runner (since replaced by #213's). |
| 12-01 | #206 | Main Menu rows and the region picker are Preact pieces on MenuCursor; keys match the other menus. |
| 12-01 | #102 | Every hover tooltip is one Preact tooltip (G.Lib.TooltipLayer and G.Lib.Tooltip) placed and timed like Base UI's: 0.4 s delay (a 0 to 2 s slider in Settings), 600 ms warm window. |
| 12-01 | #213 (open) | The smoke rebuild, section 4. |

New saves fields since Quick last looked (all null-checked and defaulted for old saves): `heldCatches`, `evoItems`,
`fatigueItems`, and on each copy `c` (candy XP), `w` (fatigue), `q` (caught-in ball), `z` (evolution flags).

## 4. #213, the smoke rebuild (the open slice)

### What it is for
The old browser checks were a handful of huge files (smoke-ui.js alone was 3,431 lines) that took minutes, carried a
list of 16 "known failures", and often failed because of the check rather than the game. #213 replaces them with one
runner and hundreds of small tests, so any one test runs alone in seconds, the whole suite runs in minutes, and a red
test always means something is wrong.

### The four rules (every test, harness and check)
1. It actually tests a condition (not "no error thrown" or "something changed").
2. It knows what right looks like (an exact expected state, or an approved screenshot); anything else fails.
3. It is necessary for game functionality (dev tools and code wiring are not tested).
4. It is the smallest test for one function or one group of connected functions.

### How it works now
- `node tools/run-smokes.js` runs everything; `node tools/run-smokes.js shop` runs one area; `node tools/run-smokes.js
  shop/ball-sell` runs one test; `--failed` reruns the last run's failures; `--lanes N` sets parallel tests (6 by
  default, measured).
- One headless Chromium, a fresh context per test, every file served from memory (no local server), tests in parallel.
- Each test is one file under `tools/smokes/<area>/`; shared steps live in `tools/smokes/lib/` (boot, setup, expect,
  looks, plus one lib per screen, and tooltip-checks.js). Look tests compare against approved screenshots.
- A test fails on a throw, a time limit (10 s), any page or console error, or a failed request for a game file.

### Where it stands (2026-12-01)
- All 17 old smokes are gone: 15 migrated, smoke-newcombat and smoke-move-review deleted whole (Jess). The old runner
  (run-old-smokes.js) and smoke-known-failures.json are deleted.
- 308 tests, all green, about 110 s for the full suite.
- The ledger (docs/AI Outputs/Issue-213/Check ledger.md) records every one of the 976 old checks as kept, rewritten,
  folded or deleted. Jess reviewed and approved the deletes on 2026-12-01.
- Of smoke-ui's 16 known failures, 15 were the old check's fault. The last one was a real 2 px gap in the catch window
  (its 1 px border sits inside the window). Jess kept the game as it is, so the test now measures the window's outer edge.

### What is left before #213 closes
| # | Task | Can Quick do it? |
|---|---|---|
| 1 | Review the 74 harnesses in docs/proposals/ against the four rules; fill the "Harnesses" table in the ledger (keep, rewrite or delete, with a note). | Yes, by reading: it is a judgment pass and writes only the ledger. Applying a rewrite or delete needs node to verify, so leave that for home. |
| 2 | Review the tools/check.js steps the same way (the "tools/check.js steps" table), and remove the now-empty stale-harness skip list (`KNOWN_STALE`). | The review, yes. The code change, at home. |
| 3 | Build the mutation pass (break the condition a test guards and confirm the test turns red). Needs a short plan first. | Plan only; the build and run need node. |
| 4 | Confirm `--failed` reruns exactly the failed tests (a self-test fixture). | No (node). |
| 5 | Fix status-fx/enemy-status-places, which failed once in four full runs (a flaky test is a broken test). | No (node). |
| 6 | Docs: TEST-FIRST.md still says "headless smokes (file:// and http)"; check CLAUDE.md's "run any smoke it touches". | Yes. |
| 7 | Close comment on #213: every deleted check with its one-line reason, the lane count (6), and the bugs found. | Draft yes; posting needs gh, so Jess or home posts it. |

Then the close: the `--no-ff` merge of chore/213-split-smoke-ui back into feature/126-ui-work-2 (Jess runs it).

## 5. What comes after #213 (TODO.md order)

- #209 toasts (look at Base UI's toast first). Later in the UI line: #158 pinnable and nested tooltips, #210 online
  tips (deferred, cloud), #211 TYPE_NAME and RARITY_NAME to English, #212 touch code removal, #207 retire Spanish,
  #208 GEN_NAMES to English, #179 Items Bag grid (ready), #180, #181 (run-end friendship and fatigue), #105, #127 Main
  Menu v3.0.
- #172 Character Upgrades (account-wide), then #150 starting-move picker (needs a learnset rebake with levels).
- #129 architecture review: run 1 filed #187 to #204 (suggested order in #129's run comment); run 2 is Leader AI.
- Later evolution branch: #142 Shedinja, #143 Kingambit, #177 Luxury Ball, #178 Rage Fist and Psyshield Bash, #162,
  #163 materials shop tab.
- Untriaged: #183 keep both held items, #184 dodge at Speed +6, #185 team HP at run level 100+, #203 HUD cooldown ring
  reset by a gym leader's cast.

## 6. Open owner decisions and things to watch

Copied from STATE.md so they sit in one place: #174 shiny catches and #175 manual aim need slice openings; #164
sidegrades (its own grilling); #165 open items; the type-to-material map and shop price (#163); "last Elite Four
beaten" wording; #131 (Silver bonuses, shops 2 to 4); #49, #107, #86, #99, #93, #60; tooltip pin and close icons
(#158); #156.

Watch: in the Team grid, one mouse jump after using the keys may show no tooltip until the mouse moves; the top bar's
data-tip buttons are all hidden by css/bw-menu.css; Ninjask, Shedinja, Kingambit, Annihilape, Wyrdeer, Alcremie,
Melmetal and Feebas Beauty are still stubbed; Gen 8 and 9 learnsets look thin (the imported moves are Gen 1 to 6).
