---
name: wrap-up
description: End a session on the PokeSurvivor fork. Records the handoff, the rulings and the devlog entry, then commits. Use when Jess says "wrap up", "end the session" or is about to switch machines.
---
Work from what is already in this conversation. Don't run checks or tests again.

1. Rewrite `STATE.md`, replacing the old text. It has three parts and nothing else:
   - **Last:** one or two lines on this session, or on the larger piece of work it belongs to.
   - **Next:** one line with what Jess said comes next. If Jess didn't say, write "not specified" and don't guess.
   - **Watch:** temporary warnings only. Remove each one that is no longer true. A permanent rule goes to `CLAUDE.md`
     or a hook, and an open decision goes to its GitHub issue as a comment.
2. Agreed work that has no issue gets one (`docs/process/pm-workflow.md`). If the order of the work changed, comment it on
   the parent issue.
3. Add about 6 lines to `DEVLOG.md`: what changed, was decided, broke, and where it stopped. Don't read the whole file.
4. Put each new ruling in its own file in `docs/decisions/`, then run `node tools/decisions-index.js`.
5. List for Jess each thing agreed in the session, beside the file or issue that holds it. Say so if one has no home.
6. Commit, and give Jess the push command.
