# STATE, current handoff (read this right after CONTEXT.md)

Keep under 3 KB. Rewrite each session (not append). History goes to DEVLOG.md.
Last updated: 2026-12-04 evening, work (Quick). Branch: feature/126-ui-work-2 (clean; #209 merged and pushed).

## START HERE
No slice open. Talk-only session: a UI issue review, then pixelfx move visuals (#220 filed). Pick at catch-up:
1. #218 run HUD layout (ready; toasts cover the lower roster rows in a run until it lands). Needs the default DPS
   place and the swap shade's shape on a circle first.
2. #220 pixelfx: the lab under tools/ (vendored pixelfx, Flamethrower contact sheet at Size Up 0/3/6 and Damage
   tiers 0/1/2). Tools only, free to edit. Open: live module vs bake on the pick, which moves first, Payload tiers.
3. #219 renames or #214 held move list (both ready).
Triage #215 #216 #183 #184 #185 #203.

## Found this session (not yet on the board)
- #105 is already built: G.UI.ask draws G.Lib.Modal.ModalDialog (155c-4, rebuilt in catch.window). Close it as
  built, or narrow it to the dim (#scr-ask still uses the old generic dim).
- The "old yellow ask" Jess still sees is the item choice, #scr-item (dev.html, run-ui.js showItemChoice): old box,
  gold Confirm, Enter wired in game.js, not G.Lib.Dialog. Opens when a picked-up item has no free place. No issue
  yet; overlaps #183 (same screen).
- Old gold-button screens left: #scr-pause and #scr-over/#scr-team (co-op or fallback only), main menu screens.
- Board drift: #95 still `blocked` with its blocker closed; #105 #156 #158 say "under #126" but are not linked as
  sub-issues; #126's own list still names #102 and lacks #218 #179.

## #220 porting rules (in the issue body)
Top-down split (ground motion aims, height goes up the screen with a shadow); the drawing matches the hitbox (size
settings fed from folded move fields, a reach setting scaling every layer); a measured canvas (one box for the whole
loop, pivot kept, faint glow left out); rebake on an upgrade pick while paused; glow caps; 2 to 3 variants per state.

## Watch
- Smoke timing is judged at home (decision 2026-12-04-209-smoke-timing-on-the-home-machine).
- No check now (on #110): movement rules from player-move-trace, a stunned leader attacking, others listed there.
- Re-Do revives with a bare `invuln = 2` in player.js. EnemyMgr.separate ignores immovable (Elites get pushed).
- Still stubbed: Ninjask, Shedinja (#142), Kingambit (#143), Annihilape, Wyrdeer (#178), Alcremie, Melmetal, Feebas.

## Open owner decisions
#218 default DPS place and swap shade; #220 live vs bake; #174; #164; #165; #163 type-to-material map and shop
price; "last Elite Four beaten" wording; #131, #49, #107, #86, #99, #93, #60; #158 pin and close icons; #156.

Rules: CLAUDE.md. Tests: docs/TEST-FIRST.md and decision 2026-12-02-213-the-retune-test.
