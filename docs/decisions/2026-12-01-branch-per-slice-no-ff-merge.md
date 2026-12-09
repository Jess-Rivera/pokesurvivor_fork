---
title: "Each slice gets its own branch, merged back with --no-ff so it shows as a lane (Jess)"
date: 2026-12-01
issues: []
area: docs
canonical: "CLAUDE.md"
---
# 2026-12-01: a branch per slice, merged back with --no-ff (Jess)

- [Approved] Every slice opens its own branch off the branch it belongs to (a tracker branch such as
  feature/126-ui-work-2, or main), named `<type>/<issue>-<short-name>`, and closes with a merge back that always makes a
  merge commit, so the slice shows as its own lane in the git graph (Git Panel, VS Code).
- [Approved] The merge message is `Merge #<issue>: <slice title>`, so `git log --first-parent --oneline` lists one
  line per slice.
- [Approved] Repo settings, once per machine: `git config merge.ff false` and `git config pull.ff only` (a pull only
  fast-forwards, so it never adds a merge commit).
- Jess runs the branch and merge commands; the assistant pastes them at each slice opening and close. Squash merges
  are out (they remove the lane); rebasing before the merge is out (it rewrites pushed history across two machines).

Canonical: CLAUDE.md "Git and GitHub"
