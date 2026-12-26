# Naming rules (repo restructure)

Working list for the repo restructure on the branch `chore/repo-restructure`, 2026-12-26. The list is not a spec. The final home of the rules is open (item 3 of "Open").

## Jess

- Folders MUST use lowercase kebab-case. Example: `docs/ai-outputs/issue-130/`.
- Files that Jess or the agents write MUST use lowercase kebab-case. Example: `130-room-cards.md`.
- The main root files MUST keep ALL CAPS. Examples: `README.md` and `CLAUDE.md`.
- An ALL CAPS name MUST use a hyphen between words, not an underscore. Example: `BOSS-REWORK.md`.
- Python files MUST use snake_case, the PEP 8 style. Example: `add_base_stats.py`.
- Vendored and third-party files MUST keep their upstream names. Examples: `preact-hooks.min.js`, and `tools/ste-lint.py` from the upstream asd-ste100 skill.

## Facts

- `.github/ISSUE_TEMPLATE/` MUST keep its name, because GitHub reads that path.
- Config files that a tool expects MUST keep their names. Examples: `package.json`, `eslint.config.js` and `.prettierrc.json`.
- The rules apply to file and folder names only. Identifier names in code are a separate topic.
- The hyphen rule changes `FEATURES_GRAB.md` to `FEATURES-GRAB.md` if the file stays at the root.

## Open

1. Which root files are main root files. The root has 16 ALL CAPS `.md` files now. Finding 4 of the 2026-12-05 audit moves the specs (`BALANCE.md`, `BOSS-REWORK.md`, `FEATURES_GRAB.md`, `GDD.md`, `GLOSSARY.md`, `ONBOARDING.md`) to `docs/`. A spec in `docs/` then follows the kebab rule.
2. A standard for identifier names in code.
3. The home of the final rules: a file in `docs/`, `.claude/rules/`, or `CLAUDE.md`.

## Notes for the sweep

- On Windows, a rename that changes only the case needs `git mv -f` or two renames. Example: `ONBOARDING.md` to `onboarding.md`.
- `CLAUDE.md`, `.claude/hooks/rules.js` and some skills name the path `docs/AI Outputs/`. A rename of the folder MUST update each of those files.
