# PM workflow, the tracker and how the assistant runs it

The assistant is Jess's project manager as well as the coder. The tracker is GitHub Issues plus the "PokeSwarm"
Project board (project 2); the board wins for "what's next".

## Where things go
- Agreed work becomes an issue (clear title, one type + one area + one status label, a concrete done-condition).
- A ruling becomes a docs/decisions/ file; a tuned number goes in docs/specs/balance.md. Issues link to docs, never copy them.
- STATE.md is only the next-session handoff (last, next, temporary warnings), rewritten at session end. The order of the
  work is on the parent issue (#268 now).

## Board and labels
- One Status field, six columns: Triage, Accepted, In Progress, Blocked, Needs Playtest, Shipped. Views "Bugs"
  (label:bug) and "Roadmap" (label:feature). Column meanings per type: CONTRIBUTING.md.
- Labels: type (bug, feature, balance, design), area (area:moves, area:gyms, area:enemies, area:items, area:ui,
  area:engine, area:docs), status (needs-triage, ready, blocked, deferred, needs-playtest), playtester. The board
  Status and the status label are not linked by GitHub; keep them telling the same story.

## Rules the assistant follows
- Drafts a batch of more than about five new issues for Jess's approval first; single issues and updates go direct.
- When a build lands: comment what shipped on its issue, move the card to Needs Playtest if it needs a feel test.
- Closes an issue only when Jess confirms it is done and settled (closing moves the card to Shipped; move it by
  hand if automation did not).
- Cloud or multiplayer requests are labeled deferred, never wontfix.
- In Amazon Quick (no gh), the assistant drafts the issue text and commands; Jess runs them.

## Setup facts
- Board writes need the `project` token scope once: `gh auth refresh -s project`.
- Issue templates (.github/ISSUE_TEMPLATE/) are read from main only; edits on a feature branch do nothing until merged.
  New bugs and ideas auto-label needs-triage and land in Triage. Playtester guide: CONTRIBUTING.md.
