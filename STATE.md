# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-05 late morning (Quick, work). Branch: feature/126-ui-work-2 (pushed, 2f0dcb7).

## START HERE
No slice is open. Pick at catch-up:
1. At home, run the #223 self-test (next section). A pass closes #223 and frees #224 and #225.
2. #218 run HUD layout (ready). In a run, toasts cover the lower roster rows until #218 lands.
3. The #220 pixelfx lab under tools/, #219 renames or #214 held move list.
Triage #215 #216 #183 #184 #185 #203 #220. Playtest #217.

## Home self-test for #223
1. Pull `feature/126-ui-work-2`.
2. Create the venv and install the pins, as `tools/ste/rules.md` "Setup on each machine" says.
3. Run `python tools/ste/lint.py --selftest`.
4. Close #223 when the result line reads `ste-lint selftest: pass`.
5. Commit each fix on `chore/223-ste-lint-structure`.
6. Merge `chore/223-ste-lint-structure` into `feature/126-ui-work-2` again after a fix.

## Done this session
- #223 linter in `tools/ste/`. The self-test and `node tools/check.js` passed at work.
- `feature/126-ui-work-2` holds an early merge of `chore/223-ste-lint-structure`. #223 stays open.
- Filed #224 (Issue 9 dictionary and P15) and #225 (rewrite fidelity). Both wait on #223.
- Two rulings: grill rounds give no recommended answer, and an `_Avoid_` word MUST NOT name the term above it.
- The Quick agent gained the Mode 2 rules P17 to P19.

## Waiting on Jess (from the folder audit)
- Pick which findings to act on: 1 to 6, 8 and 11.
- The large findings move the harnesses out of docs/proposals, group tools/, move root specs into docs/ and take
  spaces out of folder names.
- Pick one slice or one issue for each finding, and the rule for names.
- `git rm -r --cached tools/out` untracks the 80 MB `tools/out/` folder (finding 1). Jess runs it.

## Watch
- Jess judges smoke timing at home (decision 2026-12-04-209-smoke-timing-on-the-home-machine).
- #110 lists the behaviors with no check, for example the player-move-trace movement rules.
- Re-Do revives with a bare `invuln = 2` in `player.js`. `EnemyMgr.separate` ignores `immovable`, so it pushes Elites.
- These species still have stubs: Ninjask, Shedinja (#142), Kingambit (#143), Annihilape, Wyrdeer (#178), Alcremie,
  Melmetal and Feebas.
- DECISIONS.md is 64 KB. Jess decides on a move of old entries to docs/DECISIONS-archive.md.
- A new `_Avoid_` word that also appears in `tools/ste/fixtures/clean.md` fails the #223 self-test.

## Open owner decisions
- #218: the default DPS place and the swap shade. #220: live or bake.
- #163: the type-to-material map and the shop price. #158: the pin and close icons.
- The wording for "last Elite Four beaten".
- No detail here: #174, #164, #165, #131, #49, #107, #86, #99, #93, #60 and #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
