# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-05 early morning, home (Claude Code). Branch: feature/126-ui-work-2 (committed; push it).

## START HERE
No slice open. Cleanup-only session (tracker and repo tidy). Pick at catch-up:
1. #218 run HUD layout (ready; toasts cover the lower roster rows in a run until it lands). Needs the default DPS
   place and the swap shade's shape on a circle first.
2. #220 pixelfx: the lab under tools/ (tools only, free to edit). Open: live vs bake, which moves first, Payload tiers.
3. #219 renames or #214 held move list (both ready).
Triage #215 #216 #183 #184 #185 #203 #220. Playtest #217.

## Done this session
- #95 unblocked (#97 closed, perksHp gone): ready, Accepted. Only its smoke check is left.
- #105 rescoped (Jess): umbrella for choice screens that bypass G.UI.ask. Sub-issues #221 item choice (#scr-item,
  gym rewards and pickups) and #222 bond pick (#scr-bond, still has hard-coded Spanish). #105 sits under #126.
- #126: #105 #156 #158 #179 linked as sub-issues; its list fixed (#102 done, #218 #179 added).
- Repo: removed ohmyposh transfer/, landing-skills/, quick skills/, art_test_mockups/, the empty _delete_/ and
  local leftovers. Audit: docs/AI Outputs/Repo-Structure/Folder Structure Audit 2026-12-05.md.

## Waiting on Jess (from the audit)
Which of findings 1-6, 8, 11 to act on (big ones: harnesses out of docs/proposals, tools/ grouping, root specs into
docs/, spaced folder names); one slice or one issue each; the naming rule to write down. Finding 1 (untrack 80 MB
tools/out/) needs Jess to run `git rm -r --cached tools/out`.

## Watch
- Smoke timing is judged at home (decision 2026-12-04-209-smoke-timing-on-the-home-machine).
- No check now (on #110): movement rules from player-move-trace, a stunned leader attacking, others listed there.
- Re-Do revives with a bare `invuln = 2` in player.js. EnemyMgr.separate ignores immovable (Elites get pushed).
- Still stubbed: Ninjask, Shedinja (#142), Kingambit (#143), Annihilape, Wyrdeer (#178), Alcremie, Melmetal, Feebas.
- DEVLOG.md is 41.6 KB: rotate old entries to docs/DEVLOG-archive.md next session.

## Open owner decisions
#218 default DPS place and swap shade; #220 live vs bake; #174; #164; #165; #163 type-to-material map and shop
price; "last Elite Four beaten" wording; #131, #49, #107, #86, #99, #93, #60; #158 pin and close icons; #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
