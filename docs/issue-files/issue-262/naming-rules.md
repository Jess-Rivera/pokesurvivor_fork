# Naming rules (repo restructure)

Working list for the repo restructure on the branch `chore/repo-restructure`, 2026-12-26. The list is not a spec. The final home of the rules is open (item 2 of "Open").

## Jess

- Folders MUST use lowercase kebab-case. Example: `docs/issue-files/issue-130/`.
- Files that Jess or the agents write MUST use lowercase kebab-case. Example: `130-room-cards.md`.
- The main root files MUST keep ALL CAPS. An ALL CAPS name MUST use a hyphen between words, not an underscore. Example: `BOSS-REWORK.md`.
- These 11 files MUST stay at the root in ALL CAPS:
  - `README.md`, `LICENSE`, `LICENSE-NONCOMMERCIAL.md`, `CONTRIBUTING.md` and `CREDITS.md`
  - `CLAUDE.md`, `CONTEXT.md`, `STATE.md` and `TODO.md`
  - `DEVLOG.md` and `DECISIONS.md`
- Python files MUST use snake_case, the PEP 8 style. Example: `add_base_stats.py`.
- Vendored and third-party files MUST keep their upstream names. Examples: `preact-hooks.min.js`, and `tools/ste-lint.py` from the upstream asd-ste100 skill.

## Facts

- `.github/ISSUE_TEMPLATE/` MUST keep its name, because GitHub reads that path.
- Config files that a tool expects MUST keep their names. Examples: `package.json`, `eslint.config.js` and `.prettierrc.json`.
- The rules apply to file and folder names only. Identifier names in code are a separate topic.
- The other root `.md` files leave the root. `BALANCE.md`, `BOSS-REWORK.md`, `FEATURES_GRAB.md`, `GDD.md` and `GLOSSARY.md` split or move into `docs/specs/`. `ONBOARDING.md` moves to `docs/process/`. In `docs/`, each file follows the kebab rule.

## Open

1. A standard for identifier names in code.
2. The home of the final rules: a file in `docs/`, `.claude/rules/`, or `CLAUDE.md`.

## Notes for the sweep

- On Windows, a rename that changes only the case needs `git mv -f` or two renames. Example: `ONBOARDING.md` to `onboarding.md`.
- `CLAUDE.md`, `.claude/hooks/rules.js` and some skills name the path of the old issue folder. A rename of the folder MUST update each of those files.
