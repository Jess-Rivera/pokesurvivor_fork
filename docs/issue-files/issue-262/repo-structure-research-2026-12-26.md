# How to structure a code repo: options for the PokeSurvivor fork

This report collects documented practice on repository layout. It maps each pattern to the fork as it is on 2026-12-26:

- A vanilla-JS Canvas 2D game in `js/`
- About 600 files in `tools/`, and about 800 docs
- Two AI assistants
- A possible move to bitECS on a Vite dev server. The shipped build MUST still boot from `file://` (#216).

The report gives each pattern as options with trade-offs. It does not rank an option.

## Scope and gaps

Six tracks covered code layout, game and ECS layouts, tests and tools, docs, AI-agent layout, and naming plus rename practice. The tracks looked for these items and did not find them:

- No primary source gives a file-count limit at which a layout style stops working. The only number is one blog's opinion (about 10 to 15 files of each type for layer folders).
- Vite's own docs say nothing about `file://` builds. The maintainer position comes from a closed 2020 issue.
- No source names a folder for smoke tests or hand-written mutation tests.
- No source gives a rule for JS and Python scripts in one folder.
- No standard exists for a `docs/archive/` folder, for a size at which to rotate a log file, or for a repo-wide docs index file.
- No study isolates the effect of folder structure on agent accuracy. Two studies on AGENTS.md files disagree on cost.

## Code layout: by kind, by feature, or both

Three layouts recur. A layer layout groups files by technical kind (all components together, all helpers together) [[1](https://legacy.reactjs.org/docs/faq-structure.html)]. A feature layout puts the code, styles and tests for one feature or route in one folder. The React docs say that the author decides what a feature is [[1](https://legacy.reactjs.org/docs/faq-structure.html)]. The same docs say that larger projects often use a mix of both. Thus the first choice is less important than it seems [[1](https://legacy.reactjs.org/docs/faq-structure.html)].

| Layout | What it gives | What it costs |
|---|---|---|
| By kind | Easy to find every file of one type | A new feature touches every layer folder, and related code sits in many folders [[2](https://androidengineers.in/roadmap/system-design/lesson/package-by-feature-vs-layer)] |
| By feature | Files that change together sit together | Can be overkill for small projects or for features that are not yet well defined [[3](https://medium.com/flutter-community/scalable-folder-structure-for-flutter-applications-183746bdc320)] |
| Hybrid (Feature-Sliced Design) | Layers on top, domain slices inside, technical segments inside slices, with a rule that a layer imports only from layers below | More rules to follow, and its examples are business apps, not games [[4](https://feature-sliced.design/docs/get-started/overview)] |

The principle under the feature layout is colocation: things that change together should sit as close as reasonable [[5](https://kentcdodds.com/blog/colocation)]. Dodds names its limits too. A shared helper in a `utils/` folder can stay after its only caller is gone. End-to-end tests go at the project root, because they do not map to the source tree [[5](https://kentcdodds.com/blog/colocation)]. Feature-Sliced Design keeps code reused across the project in its Shared layer, which is not colocated with any one feature [[4](https://feature-sliced.design/docs/get-started/overview)].

The React docs suggest three or four nested folder levels at most. Relative imports get harder to write and to update when files move [[1](https://legacy.reactjs.org/docs/faq-structure.html)]. Feature-Sliced Design says it fits any size but advises against switching if the current architecture causes no trouble [[4](https://feature-sliced.design/docs/get-started/overview)].

**For the fork:** `js/` today is a layer layout (core, data, entities, systems, ui, world). An ECS rewrite keeps that kind of shape (components, systems). Thus the main code question is whether features such as Leader AI or maps also get their own folders.

## Game and ECS layouts

bitECS describes itself as minimal and less opinionated, leaving the architecture to the developer [[6](https://github.com/NateTheGreatt/bitECS)]. It prescribes no folder layout, and its README example says components can go wherever you want [[6](https://github.com/NateTheGreatt/bitECS)]. It has no formal systems, only queries, and it recommends plain functions chained together as systems [[7](https://github.com/NateTheGreatt/bitECS/blob/main/docs/Intro.md)]. bitECS includes prefabs: reusable entity templates with `IsA` inheritance, excluded from queries [[7](https://github.com/NateTheGreatt/bitECS/blob/main/docs/Intro.md)]. Passing an object to `createWorld` makes it the world, which gives a place for tick and game-state singletons [[7](https://github.com/NateTheGreatt/bitECS/blob/main/docs/Intro.md)].

The bitECS repo has only a networking example, with no full game [[8](https://github.com/NateTheGreatt/bitECS/tree/main/examples/networking)], and a 2024 discussion asks for non-trivial game examples [[9](https://github.com/NateTheGreatt/bitECS/discussions/166)]. A community answer in that thread lays out `src/world.js`, `src/components/` and `src/systems/` with singleton components, written for bitECS v0.3 [[9](https://github.com/NateTheGreatt/bitECS/discussions/166)].

| Project | Top-level split | Code split | Data and assets |
|---|---|---|---|
| ourcade phaser3-bitecs example | `src/`, `public/` | `src/components/` (one PascalCase file per component), `src/systems/` (one lowercase file per system), `src/scenes/` [[10](https://api.github.com/repos/ourcade/phaser3-bitecs-getting-started/git/trees/master?recursive=1)] | `public/assets`. No prefab or data folder. |
| Mozilla Hubs (bitECS user) | `src/` | `bit-components.js` (one file), `bit-systems/`, `prefabs/`, `inflators/`, beside older `components/` and `systems/` [[11](https://api.github.com/repos/Hubs-Foundation/hubs/contents/src)] | `src/assets/`, `src/loaders/` |
| Phaser Vite template | `index.html`, `public/`, `src/`, `vite/` | `src/game/main.js`, `src/game/scenes/` [[12](https://github.com/phaserjs/template-vite)] | `public/assets` for static files, plus imported assets |
| Pokemon Showdown | `data/`, `sim/`, `server/`, `lib/`, `test/`, `tools/`, `translations/` [[13](https://github.com/smogon/pokemon-showdown)] | Simulation in `sim/`, apart from `server/` [[14](https://raw.githubusercontent.com/smogon/pokemon-showdown/master/ARCHITECTURE.md)] | Data tables in top-level `data/` |

Hubs is the one example of an ECS migration in place. Its `bit-` prefix keeps new ECS code apart from older A-Frame components and systems while both exist [[11](https://api.github.com/repos/Hubs-Foundation/hubs/contents/src)]. Its `prefabs/` folder holds entity templates such as `duck.tsx` [[15](https://api.github.com/repos/Hubs-Foundation/hubs/contents/src/prefabs)].

Engine guides split two ways. Godot groups assets as close to their scenes as possible (for example `/characters/enemies/goblin/`). It keeps third-party files in a top-level `addons/` folder. It asks for snake_case names to prevent case problems [[16](https://raw.githubusercontent.com/godotengine/godot-docs/master/tutorials/best_practices/project_organization.rst)]. Unity's examples split by asset type. Unity says that no single structure is necessary, but the team must document the structure and keep it consistent [[17](https://unity.com/how-to/organizing-your-project)]. Unity also advises deciding the structure early, because many version-control systems see a move as a delete plus an add [[17](https://unity.com/how-to/organizing-your-project)].

For data, Game Programming Patterns' Type Object moves kinds (monster breeds) into data files, so a new kind needs no code. The cost is that per-type behavior gets harder, and the suggested fix is data that selects from a fixed set of behavior functions [[18](https://gameprogrammingpatterns.com/type-object.html)]. The Pokemon Showdown client keeps generated data and JS out of git under a "built from other sources" block and rebuilds them with `node build` [[19](https://raw.githubusercontent.com/smogon/pokemon-showdown-client/master/.gitignore), [20](https://raw.githubusercontent.com/smogon/pokemon-showdown-client/master/README.md)]. Its sprites and audio are not in the repo at all, for size reasons [[20](https://raw.githubusercontent.com/smogon/pokemon-showdown-client/master/README.md)].

## Vite and the file:// constraint

Vite puts `index.html` at the project root as source code and the entry to the module graph, not inside `public/` [[21](https://vite.dev/guide/)]. The root is wherever `index.html` is [[22](https://vite.dev/config/shared-options)]. Vite does not require `src/`. The `src/` folder is a template convention [[23](https://vite.dev/guide/assets)].

Assets take two paths. Vite serves files in `public/` at `/` and copies them as-is, with fixed names. Imported files join the build graph and get hashed names. Vite inlines an imported file that is smaller than 4 KiB [[23](https://vite.dev/guide/assets), [24](https://vite.dev/config/build-options)]. The docs prefer imports, unless a file needs the `public/` guarantees [[23](https://vite.dev/guide/assets)]. A dynamic URL such as a sprite keyed by Pokemon id works through `new URL()` with a template literal, but not into subfolders [[23](https://vite.dev/guide/assets)]. The build config lists each HTML entry (for example a game page and `dev.html`) as an input [[25](https://vite.dev/guide/build)]. Build output goes to `dist/` by default [[24](https://vite.dev/config/build-options)], and a relative base (`./`) makes the generated URLs relative to each file [[25](https://vite.dev/guide/build)].

The `file://` gap is real. In 2020, a maintainer said that Vite makes dist files for http(s), not for `file://`. The entry is a module script, and module scripts enforce CORS. CORS does not work for `file:///` [[26](https://github.com/vitejs/vite/issues/820)]. Users still hit the same origin 'null' CORS error in 2023 [[27](https://stackoverflow.com/questions/77448006/why-does-compiled-vite-app-throw-cors-error)]. One known workaround, vite-plugin-singlefile, inlines all JS and CSS into `dist/index.html` so the page opens by double-click. Its limits are one entry only, `public/` files not inlined, no usable source maps, and dynamic `import()` chunks that can still fail under `file://` [[28](https://github.com/richardtallent/vite-plugin-singlefile/blob/main/README.md)]. IIFE output exists in Vite only in library mode [[24](https://vite.dev/config/build-options)].

**For the fork:** #216 (the built `index.html` boots on `file://`) is the constraint any Vite move has to meet. The research found no Vite-native answer, only plugins with stated limits.

## Tests, harnesses and tools

Test runners accept either placement. Vitest's default glob matches `*.test.js` or `*.spec.js` anywhere, and its docs show `test/unit` and `test/e2e` as separate projects [[29](https://vitest.dev/config/include)]. Jest matches both `__tests__/` folders and suffixed files [[30](https://jestjs.io/docs/configuration)]. Playwright scaffolds a `tests/` folder, or `e2e/` if `tests/` exists [[31](https://playwright.dev/docs/intro)].

| Placement | Argument for | Argument against |
|---|---|---|
| Next to the source | The developer sees and updates the tests with the file that they test [[5](https://kentcdodds.com/blog/colocation)] | Does not fit tests that span many modules |
| Separate tree | Fits many functional tests, and keeps tests apart from app code [[32](https://docs.pytest.org/en/stable/explanation/goodpractices.html)] | A mirrored tree drifts when a source file moves or goes away [[5](https://kentcdodds.com/blog/colocation)] |

For scripts, GitHub's "Scripts To Rule Them All" uses a `script/` folder with one script per job (bootstrap, setup, test, cibuild), so contributors learn the pattern and not the app [[33](https://github.com/github/scripts-to-rule-them-all)]. Its `script/test` runs lint first so it fails fast [[33](https://github.com/github/scripts-to-rule-them-all)], which is the role `node tools/check.js` plays here. The community Go layout is not an official standard. It puts build and analysis jobs in `/scripts`, and support tools that may import project code in `/tools`. It puts test apps and test data in `/test` [[34](https://github.com/golang-standards/project-layout)]. In npm, `bin/` means executables installed for package users, not developer scripts [[35](https://docs.npmjs.com/cli/v11/configuring-npm/package-json)].

Python sets one hard limit. PEP 8 asks for short lowercase module names with optional underscores [[36](https://peps.python.org/pep-0008/)], and Python identifiers allow only letters, digits and underscores [[37](https://docs.python.org/3/reference/lexical_analysis.html)]. A file named `foo-bar.py` can run by path but cannot appear in an import statement. pytest also needs directory and file names that map to import names [[32](https://docs.pytest.org/en/stable/explanation/goodpractices.html)].

For generated output, git's docs put shared ignore patterns in `.gitignore` and one user's patterns in `.git/info/exclude`, and a trailing slash matches only directories [[38](https://git-scm.com/docs/gitignore)]. Playwright writes run output to `test-results/` and cleans it each run, while snapshot baselines are inputs kept next to the tests [[39](https://playwright.dev/docs/api/class-testconfig)]. Stryker keeps its temp copy in `.stryker-tmp` and writes reports under `reports/` [[40](https://stryker-mutator.io/docs/stryker-js/configuration/)]. Stryker defines no folder for mutation tests. It mutates source copies and reruns the normal suite, and its default mutate glob assumes source in `src/` or `lib/` [[40](https://stryker-mutator.io/docs/stryker-js/configuration/)].

GitHub lets you mark checked-in generated files with `linguist-generated` in `.gitattributes`, which hides them by default in diffs and leaves them out of language stats [[41](https://docs.github.com/en/repositories/working-with-files/managing-files/customizing-how-changed-files-appear-on-github)]. The general rule keeps generated files out of the repo, because they drift from their source. The documented exceptions are:

- A build that cannot run the step
- A slow step
- Hand edits after generation
- A source that rarely changes
- A fresh checkout that must run without the tool

Source: [[42](https://softwareengineering.stackexchange.com/questions/192113/do-i-check-generated-code-in-to-source-control-or-not)].

**For the fork:** the 72 harnesses and roughly 40 mutate files in `docs/proposals/` are tests in a docs folder. The researched options are `tools/harnesses/` beside `tools/smokes/`, or a top-level `test/` tree. With `file://` play and no install step, the generated `js/data` files fall under the "fresh checkout must run without the tool" exception, and `linguist-generated` would hide their diffs.

## Docs: types, decisions, root files and legacy

Diátaxis sorts docs into tutorials, how-to guides, reference and explanation [[43](https://diataxis.fr/)]. It warns against four empty folders at the start. The structure forms as the content improves, in small changes, not in a full rewrite [[44](https://diataxis.fr/how-to-use-diataxis/)]. Google's guide asks for docs changed in the same change as the code [[45](https://google.github.io/styleguide/docguide/best_practices.html)].

Decision records have well-defined conventions. Nygard's 2011 original used `doc/arch/adr-NNN.md`, numbered and never reused, one or two pages each, with old decisions kept and marked superseded [[46](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions)]. MADR 4.0.0 (2024-09-17) uses `docs/decisions/`, file names `NNNN-title-with-dashes.md`, optional front matter (status, date, decision-makers), and statuses proposed, rejected, accepted, deprecated or superseded [[47](https://adr.github.io/madr/)]. MADR enforces no folder structure. It allows category subfolders, but then a number is unique only in its category. It allows other name patterns, but some tools may then not work [[47](https://adr.github.io/madr/)]. adr-tools uses `doc/adr` by default. Its supersede command updates both records. It can generate a table of contents in place of a hand-kept index [[48](https://github.com/npryce/adr-tools), [49](https://github.com/npryce/adr-tools/blob/master/src/adr-generate)].

**For the fork:** `docs/decisions/` already matches MADR's folder. Its dated names are not the MADR default, which MADR allows. A generated table of contents is a researched option to the 68 KB hand-kept `DECISIONS.md`.

GitHub reads README from `.github/`, the root or `docs/`, in that order [[50](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes)]. CONTRIBUTING, CODE_OF_CONDUCT, SECURITY and SUPPORT may live in any of the same three places [[51](https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions/creating-a-default-community-health-file)]. A license must be in each repository [[51](https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions/creating-a-default-community-health-file)]. GitHub expects no specs, handoff files or CREDITS anywhere, so moving GDD, BALANCE or GLOSSARY into `docs/` changes nothing GitHub sees. CHANGELOG.md has a name convention but no expected folder [[52](https://keepachangelog.com/en/1.1.0/)].

Superseded docs have two documented treatments:

| Treatment | Practice | Trade-off |
|---|---|---|
| Delete | Google's guide deletes by default, since git keeps the history. A small set of fresh docs is better than a large set of old docs [[45](https://google.github.io/styleguide/docguide/best_practices.html)] | Old reasoning is reachable only through git |
| Keep with a banner | WordPress marks a page "outdated as of VERSION, maintained for archival purposes only" and links to the current page [[53](https://make.wordpress.org/docs/style-guide/formatting/obsolete-content/)] | History stays readable in place, but old pages stay in search results |

Google adds that after the build, design docs are archives of decisions. They are not current docs that are only partly accurate [[45](https://google.github.io/styleguide/docguide/best_practices.html)]. A GitBook guide calls modern game design documents (GDDs) living documents. The guide puts decisions that affect many disciplines in the GDD, and single-feature decisions in feature docs. A short changelog stops repeated debates [[54](https://www.gitbook.com/blog/how-to-write-a-game-design-document)].

For large logs, Node.js keeps a root CHANGELOG.md as an index that links per-version files in `doc/changelogs/` and an Archive [[55](https://github.com/nodejs/node/blob/main/CHANGELOG.md)]. It splits by release line. No source covers a split by date or at a size limit. The nearest general argument is Nygard's: large documents are never kept up to date [[46](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions)].

**For the fork:** the genre shift away from hordes is the case Google's "archives of decisions" line describes. GDD, the horde-era parts of BALANCE, and the spawner docs become marked archives, or Jess deletes them. The current direction moves from the `docs/issue-files/issue-130/` talk files into specs.

## Layout for AI agents

AGENTS.md is a vendor-neutral Markdown file for agent-only context, and it has no required fields. The Agentic AI Foundation under the Linux Foundation now manages it [[56](https://agents.md)]. A repo can hold nested AGENTS.md files, and the nearest one to the edited file wins [[56](https://agents.md)]. Codex walks from the root down, joins the files it finds, and stops at 32 KiB combined [[57](https://developers.openai.com/codex/guides/agents-md)]. Copilot reads `.github/copilot-instructions.md`, path-specific instruction files, AGENTS.md, or a single root CLAUDE.md [[58](https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions)].

Claude Code reads AGENTS.md only when no CLAUDE.md exists at or above the working directory. A CLAUDE.md can share one file with other tools through an `@AGENTS.md` import [[59](https://code.claude.com/docs/en/memory)]. Root and ancestor CLAUDE.md files load when a session starts, and Claude Code joins them. A subfolder CLAUDE.md loads only when Claude touches a file in that folder [[59](https://code.claude.com/docs/en/memory)]. The docs target fewer than 200 lines for each CLAUDE.md, and warn at 40,000 characters for each file. Imports organize a file, but they do not decrease its context cost [[59](https://code.claude.com/docs/en/memory)]. `.claude/rules/` holds one topic per file with optional `paths:` front matter, so a rule loads only for matching files [[59](https://code.claude.com/docs/en/memory)].

The `.claude/` map lists CLAUDE.md, `rules/`, `settings.json`, `skills/<name>/SKILL.md`, `commands/`, `agents/` and `output-styles/`. The hooks configuration is in `settings.json`. A `hooks/` script folder is a convention, not an official folder [[60](https://code.claude.com/docs/en/claude-directory)]. Commands are now part of skills. A skill's body loads only when used, and SKILL.md should stay under 500 lines with detail in supporting files [[61](https://code.claude.com/docs/en/skills)].

Anthropic's best-practice page says to record only the facts that Claude cannot find in the repo, and lists "describe your architecture and file layout in CLAUDE.md" as advice to stop following. Multi-step procedures go in skills, and a rule Claude keeps missing belongs in a hook [[62](https://code.claude.com/docs/en/best-practices)]. That advice assumes an agent that can search and run tools. Anthropic's context-engineering post says folder hierarchy, naming and timestamps are signals agents use, and that recall falls as context grows [[63](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)].

The two studies disagree in direction. One found context files did not raise task success and raised inference cost by over 20%, and found repository overviews unhelpful [[64](https://arxiv.org/abs/2602.11988)]. The other, on 10 repos and 124 PRs, found 28.64% lower median runtime and 16.58% fewer output tokens with comparable completion [[65](https://arxiv.org/abs/2601.20404)]. They measure different things (total inference cost vs output tokens and runtime).

**For the fork:** CLAUDE.md is 8.4 KB and routes to the docs that own each topic, which fits the "one fact, one home" pattern. A Quick assistant cannot run search tools the way Claude Code can, so it leans on that routing more. Consistent names and short files help both.

## Naming and the rename sweep

The language guides disagree. Google's JS guide (no longer updated) asks for all-lowercase names with dashes or underscores and says to follow the project's convention [[66](https://google.github.io/styleguide/jsguide.html)]. Airbnb's asks for a file name that matches its default export, so mixed case [[67](https://www.bookstack.cn/read/airbnb-js-style-en/readme-naming-conventions)]. PEP 8 asks for lowercase modules with optional underscores, and says consistency within a project matters more than PEP 8 itself [[36](https://peps.python.org/pep-0008/)]. No style standard covers Markdown doc names. GitHub's own example uses `docs/CONTRIBUTING.md` [[50](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes)].

| Name feature | Problem | Source |
|---|---|---|
| Spaces | Bash splits unquoted expansions on spaces, so every path variable needs quotes | [[68](https://www.gnu.org/software/bash/manual/html_node/Word-Splitting.html)] |
| Spaces in links | A space must be percent-encoded as `%20` in a URL | [[69](https://www.rfc-editor.org/info/rfc3986/)] |
| Mixed case | Windows is case-insensitive, Linux is case-sensitive, so a wrong-case path can work locally and fail on a Linux host | [[70](https://learn.microsoft.com/en-us/windows/wsl/case-sensitivity)] |
| Hyphens in Python | Not valid in an import name | [[37](https://docs.python.org/3/reference/lexical_analysis.html)] |

Git sets `core.ignoreCase` on Windows clones, and its docs warn against changing it by hand [[71](https://git-scm.com/docs/git-config)]. A case-only rename on Windows needs `git mv -f`, or two renames through a temporary name. Only secondary sources describe the two methods [[72](https://stackoverflow.com/questions/1793735/change-case-of-a-file-on-windows)].

On the git side, git stores no rename data. `git mv` and a delete plus add give the same result [[73](https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository)]. Git finds renames afterward at a default 50% similarity. Thus a file that one commit renames and also edits heavily can show as a delete and an add [[74](https://git-scm.com/docs/git-diff)]. Exhaustive detection covers 1,000 files by default [[71](https://git-scm.com/docs/git-config)]. `git log --follow` tracks one file at a time [[75](https://git-scm.com/docs/git-log)], and `git blame` follows whole-file renames on its own [[76](https://git-scm.com/docs/git-blame)]. A root `.git-blame-ignore-revs` file hides listed commits from blame, locally and on GitHub [[77](https://docs.github.com/en/repositories/working-with-files/using-files/viewing-and-understanding-files)]. `git mv -n` is a dry run [[78](https://git-scm.com/docs/git-mv)].

No doc prescribes one commit per move or one big commit. Together, the 50% threshold, single-file `--follow` and per-commit blame ignoring support keeping pure-rename commits apart from reference-fix commits. That is a conclusion drawn from the docs, not a documented rule.

Tools that find broken paths after a sweep:

- lychee checks Markdown and HTML links. It has an `--offline` mode for local files. Its `--dump` flag lists every link, as an inventory before and after the sweep [[79](https://lychee.cli.rs/guides/cli/)].
- markdown-link-check runs on a folder and has a pre-commit hook and a GitHub Action [[80](https://github.com/tcort/markdown-link-check)].
- jscodeshift rewrites JS import paths with dry-run and print modes [[81](https://github.com/facebook/jscodeshift)].

Plain string paths in hooks, agents and check scripts need a text search for each old name.

**For the fork:** the naming decision has a fixed constraint (a Python file that another file imports keeps underscores) and a free choice (kebab-case or UPPER-KEBAB for docs). The folder-space problem holds under any naming choice. A sweep with separate rename and reference-fix commits, plus a link check, matches what git's rename detection and the link tools support.


## References

\[1\] [https://legacy.reactjs.org/docs/faq-structure.html](https://legacy.reactjs.org/docs/faq-structure.html)

\[2\] [https://androidengineers.in/roadmap/system-design/lesson/package-by-feature-vs-layer](https://androidengineers.in/roadmap/system-design/lesson/package-by-feature-vs-layer)

\[3\] [https://medium.com/flutter-community/scalable-folder-structure-for-flutter-applications-183746bdc320](https://medium.com/flutter-community/scalable-folder-structure-for-flutter-applications-183746bdc320)

\[4\] [https://feature-sliced.design/docs/get-started/overview](https://feature-sliced.design/docs/get-started/overview)

\[5\] [https://kentcdodds.com/blog/colocation](https://kentcdodds.com/blog/colocation)

\[6\] [https://github.com/NateTheGreatt/bitECS](https://github.com/NateTheGreatt/bitECS)

\[7\] [https://github.com/NateTheGreatt/bitECS/blob/main/docs/Intro.md](https://github.com/NateTheGreatt/bitECS/blob/main/docs/Intro.md)

\[8\] [https://github.com/NateTheGreatt/bitECS/tree/main/examples/networking](https://github.com/NateTheGreatt/bitECS/tree/main/examples/networking)

\[9\] [https://github.com/NateTheGreatt/bitECS/discussions/166](https://github.com/NateTheGreatt/bitECS/discussions/166)

\[10\] [https://api.github.com/repos/ourcade/phaser3-bitecs-getting-started/git/trees/master?recursive=1](https://api.github.com/repos/ourcade/phaser3-bitecs-getting-started/git/trees/master?recursive=1)

\[11\] [https://api.github.com/repos/Hubs-Foundation/hubs/contents/src](https://api.github.com/repos/Hubs-Foundation/hubs/contents/src)

\[12\] [https://github.com/phaserjs/template-vite](https://github.com/phaserjs/template-vite)

\[13\] [https://github.com/smogon/pokemon-showdown](https://github.com/smogon/pokemon-showdown)

\[14\] [https://raw.githubusercontent.com/smogon/pokemon-showdown/master/ARCHITECTURE.md](https://raw.githubusercontent.com/smogon/pokemon-showdown/master/ARCHITECTURE.md)

\[15\] [https://api.github.com/repos/Hubs-Foundation/hubs/contents/src/prefabs](https://api.github.com/repos/Hubs-Foundation/hubs/contents/src/prefabs)

\[16\] [https://raw.githubusercontent.com/godotengine/godot-docs/master/tutorials/best\_practices/project\_organization.rst](https://raw.githubusercontent.com/godotengine/godot-docs/master/tutorials/best_practices/project_organization.rst)

\[17\] [https://unity.com/how-to/organizing-your-project](https://unity.com/how-to/organizing-your-project)

\[18\] [https://gameprogrammingpatterns.com/type-object.html](https://gameprogrammingpatterns.com/type-object.html)

\[19\] [https://raw.githubusercontent.com/smogon/pokemon-showdown-client/master/.gitignore](https://raw.githubusercontent.com/smogon/pokemon-showdown-client/master/.gitignore)

\[20\] [https://raw.githubusercontent.com/smogon/pokemon-showdown-client/master/README.md](https://raw.githubusercontent.com/smogon/pokemon-showdown-client/master/README.md)

\[21\] [https://vite.dev/guide/](https://vite.dev/guide/)

\[22\] [https://vite.dev/config/shared-options](https://vite.dev/config/shared-options)

\[23\] [https://vite.dev/guide/assets](https://vite.dev/guide/assets)

\[24\] [https://vite.dev/config/build-options](https://vite.dev/config/build-options)

\[25\] [https://vite.dev/guide/build](https://vite.dev/guide/build)

\[26\] [https://github.com/vitejs/vite/issues/820](https://github.com/vitejs/vite/issues/820)

\[27\] [https://stackoverflow.com/questions/77448006/why-does-compiled-vite-app-throw-cors-error](https://stackoverflow.com/questions/77448006/why-does-compiled-vite-app-throw-cors-error)

\[28\] [https://github.com/richardtallent/vite-plugin-singlefile/blob/main/README.md](https://github.com/richardtallent/vite-plugin-singlefile/blob/main/README.md)

\[29\] [https://vitest.dev/config/include](https://vitest.dev/config/include)

\[30\] [https://jestjs.io/docs/configuration](https://jestjs.io/docs/configuration)

\[31\] [https://playwright.dev/docs/intro](https://playwright.dev/docs/intro)

\[32\] [https://docs.pytest.org/en/stable/explanation/goodpractices.html](https://docs.pytest.org/en/stable/explanation/goodpractices.html)

\[33\] [https://github.com/github/scripts-to-rule-them-all](https://github.com/github/scripts-to-rule-them-all)

\[34\] [https://github.com/golang-standards/project-layout](https://github.com/golang-standards/project-layout)

\[35\] [https://docs.npmjs.com/cli/v11/configuring-npm/package-json](https://docs.npmjs.com/cli/v11/configuring-npm/package-json)

\[36\] [https://peps.python.org/pep-0008/](https://peps.python.org/pep-0008/)

\[37\] [https://docs.python.org/3/reference/lexical\_analysis.html](https://docs.python.org/3/reference/lexical_analysis.html)

\[38\] [https://git-scm.com/docs/gitignore](https://git-scm.com/docs/gitignore)

\[39\] [https://playwright.dev/docs/api/class-testconfig](https://playwright.dev/docs/api/class-testconfig)

\[40\] [https://stryker-mutator.io/docs/stryker-js/configuration/](https://stryker-mutator.io/docs/stryker-js/configuration/)

\[41\] [https://docs.github.com/en/repositories/working-with-files/managing-files/customizing-how-changed-files-appear-on-github](https://docs.github.com/en/repositories/working-with-files/managing-files/customizing-how-changed-files-appear-on-github)

\[42\] [https://softwareengineering.stackexchange.com/questions/192113/do-i-check-generated-code-in-to-source-control-or-not](https://softwareengineering.stackexchange.com/questions/192113/do-i-check-generated-code-in-to-source-control-or-not)

\[43\] [https://diataxis.fr/](https://diataxis.fr/)

\[44\] [https://diataxis.fr/how-to-use-diataxis/](https://diataxis.fr/how-to-use-diataxis/)

\[45\] [https://google.github.io/styleguide/docguide/best\_practices.html](https://google.github.io/styleguide/docguide/best_practices.html)

\[46\] [https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions](https://cognitect.com/blog/2011/11/15/documenting-architecture-decisions)

\[47\] [https://adr.github.io/madr/](https://adr.github.io/madr/)

\[48\] [https://github.com/npryce/adr-tools](https://github.com/npryce/adr-tools)

\[49\] [https://github.com/npryce/adr-tools/blob/master/src/adr-generate](https://github.com/npryce/adr-tools/blob/master/src/adr-generate)

\[50\] [https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes](https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-readmes)

\[51\] [https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions/creating-a-default-community-health-file](https://docs.github.com/en/communities/setting-up-your-project-for-healthy-contributions/creating-a-default-community-health-file)

\[52\] [https://keepachangelog.com/en/1.1.0/](https://keepachangelog.com/en/1.1.0/)

\[53\] [https://make.wordpress.org/docs/style-guide/formatting/obsolete-content/](https://make.wordpress.org/docs/style-guide/formatting/obsolete-content/)

\[54\] [https://www.gitbook.com/blog/how-to-write-a-game-design-document](https://www.gitbook.com/blog/how-to-write-a-game-design-document)

\[55\] [https://github.com/nodejs/node/blob/main/CHANGELOG.md](https://github.com/nodejs/node/blob/main/CHANGELOG.md)

\[56\] [https://agents.md](https://agents.md)

\[57\] [https://developers.openai.com/codex/guides/agents-md](https://developers.openai.com/codex/guides/agents-md)

\[58\] [https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions](https://docs.github.com/en/copilot/how-tos/configure-custom-instructions/add-repository-instructions)

\[59\] [https://code.claude.com/docs/en/memory](https://code.claude.com/docs/en/memory)

\[60\] [https://code.claude.com/docs/en/claude-directory](https://code.claude.com/docs/en/claude-directory)

\[61\] [https://code.claude.com/docs/en/skills](https://code.claude.com/docs/en/skills)

\[62\] [https://code.claude.com/docs/en/best-practices](https://code.claude.com/docs/en/best-practices)

\[63\] [https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents](https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents)

\[64\] [https://arxiv.org/abs/2602.11988](https://arxiv.org/abs/2602.11988)

\[65\] [https://arxiv.org/abs/2601.20404](https://arxiv.org/abs/2601.20404)

\[66\] [https://google.github.io/styleguide/jsguide.html](https://google.github.io/styleguide/jsguide.html)

\[67\] [https://www.bookstack.cn/read/airbnb-js-style-en/readme-naming-conventions](https://www.bookstack.cn/read/airbnb-js-style-en/readme-naming-conventions)

\[68\] [https://www.gnu.org/software/bash/manual/html\_node/Word-Splitting.html](https://www.gnu.org/software/bash/manual/html_node/Word-Splitting.html)

\[69\] [https://www.rfc-editor.org/info/rfc3986/](https://www.rfc-editor.org/info/rfc3986/)

\[70\] [https://learn.microsoft.com/en-us/windows/wsl/case-sensitivity](https://learn.microsoft.com/en-us/windows/wsl/case-sensitivity)

\[71\] [https://git-scm.com/docs/git-config](https://git-scm.com/docs/git-config)

\[72\] [https://stackoverflow.com/questions/1793735/change-case-of-a-file-on-windows](https://stackoverflow.com/questions/1793735/change-case-of-a-file-on-windows)

\[73\] [https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository](https://git-scm.com/book/en/v2/Git-Basics-Recording-Changes-to-the-Repository)

\[74\] [https://git-scm.com/docs/git-diff](https://git-scm.com/docs/git-diff)

\[75\] [https://git-scm.com/docs/git-log](https://git-scm.com/docs/git-log)

\[76\] [https://git-scm.com/docs/git-blame](https://git-scm.com/docs/git-blame)

\[77\] [https://docs.github.com/en/repositories/working-with-files/using-files/viewing-and-understanding-files](https://docs.github.com/en/repositories/working-with-files/using-files/viewing-and-understanding-files)

\[78\] [https://git-scm.com/docs/git-mv](https://git-scm.com/docs/git-mv)

\[79\] [https://lychee.cli.rs/guides/cli/](https://lychee.cli.rs/guides/cli/)

\[80\] [https://github.com/tcort/markdown-link-check](https://github.com/tcort/markdown-link-check)

\[81\] [https://github.com/facebook/jscodeshift](https://github.com/facebook/jscodeshift)
