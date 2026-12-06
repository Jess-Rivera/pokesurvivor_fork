# CONTEXT, start here (session rituals for all AI tools)

Rules: CLAUDE.md. Current handoff: STATE.md. This file is only the start and end rituals.

## Session start (do this first, every session)
1. Read this file and STATE.md. Nothing else is required.
2. Get the catch-up briefing. Jess normally runs `node tools/catchup.js` first and says "catchup is fresh": then read
   the gitignored catchup-latest.md (in Claude Code the hook hands it over) and do not run the script. Otherwise run
   the script (it prints the briefing and writes that file; a tool that cannot run node asks Jess to run it). Relay
   the briefing with a line or two of judgment: which items first, which drift matters. If the script is unavailable,
   build the briefing by hand per docs/AGENT-RULES-REFERENCE.md "Manual catch-up briefing".
3. If the tree may be behind (a tool switch), give Jess the update commands from docs/AGENT-RULES-REFERENCE.md
   "Bringing a machine up to date".
Search DEVLOG.md and BALANCE.md by keyword, never read them whole. DECISIONS.md is an index; open the one file in
docs/decisions/ for a ruling. Archives (DECISIONS-, DEVLOG-, TODO-archive, MP-PARKED-NOTES) are search only.

## Session end (before stopping or switching machines)
1. Rewrite STATE.md (under 3 KB, replace, do not append) and TODO.md (what is next, as issue numbers; file an issue
   for anything agreed that has none).
2. Append a DEVLOG.md entry (about 6 lines: changed, decided, broke, stopped). A new ruling is a docs/decisions/ file
   plus an index line in DECISIONS.md.
3. Commit and remind Jess to push. If STATE.md looks stale after a pull, suspect the other tool skipped this.
