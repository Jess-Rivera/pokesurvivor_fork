# 223 - STE Lint Structure Plan

Issue: #223. Branch: `chore/223-ste-lint-structure`. Date: 2026-12-05. Follow-up slices: #224 (dictionary and P15) and the rewrite fidelity issue.

Lint: not run. `tools/ste/lint.py` does not exist yet, so the author checked P1 to P16 by hand.

## 1. Goal and tests

[Approved] Goal: `tools/ste/lint.py` MUST check each Mode 2 draft against the structure rules before Jess reads it.

End-goal test (written first):

| # | Case | Pass when |
|---|---|---|
| 1 | `bad` fixture | Each check reports its violation with its rule ID and its line. |
| 2 | `clean` fixture | The result line reads `ste-lint: clean`. |
| 3 | `no-pipeline` case | The linter stops with the R22 setup error and exit code 2. |
| 4 | Notes in `bad` | Each P5 match prints as a note, and the result line does not count it. |

[Approved] Done-condition: `python tools/ste/lint.py --selftest` MUST pass under `.ste/.venv` on the work machine and on the home machine.

## 2. Current behavior

| Fact | Source |
|---|---|
| `tools/ste/` does not exist. | `tools/` listing |
| `tools/check.js` runs `node --check` on `tools/*.js` and each `*harness*.js` under `docs/`. It runs no Python. | `tools/check.js` |
| `npm run format` covers `tools/*.js` only. The repo has no Python formatter. | `package.json` |
| `.gitignore` line 87 holds `/.ste/`. | `.gitignore` |
| GLOSSARY.md holds 83 terms and 23 `_Avoid_` lines with 39 entries. | `GLOSSARY.md` |
| An `_Avoid_` word MUST NOT name the term above it. The word stays usable in other meanings. | Jess, 2026-12-05; `GLOSSARY.md` uses "script" for the mutation runner |
| danyuchn `scripts/ste-lint.py` has 3,698 lines. Most of them parse GitHub Markdown and HTML edge cases. | danyuchn repo, `ste-lint.py` |
| Its `RULES` table holds 6 regex checks. `SYNONYM_GROUPS` holds 10 verb groups. | `ste-lint.py:RULES`, `ste-lint.py:SYNONYM_GROUPS` |
| danyuchn uses the MIT license, copyright 2026 Dustin Yuchen Teng. | danyuchn `LICENSE` |
| `en_core_web_sm` 3.8.0 needs spaCy 3.8 and has a tag accuracy of 97.29%. | spaCy release page |

## 3. Run flow

```mermaid
flowchart TD
  A["Jess runs lint.py on a draft"] --> B{"Python runs from .ste/.venv?"}
  B -- no --> C{"Venv Python exists?"}
  C -- no --> X["Setup error, exit 2 (R22)"]
  C -- yes --> D["Start the venv Python with the same arguments (R36)"]
  D --> B
  B -- yes --> E{"spaCy and en_core_web_sm load?"}
  E -- no --> X
  E -- yes --> F["Read GLOSSARY.md terms and _Avoid_ entries"]
  F --> G["Parse the draft: skip code, split paragraphs (R29)"]
  G --> H["spaCy checks: P2, P3, P9, P10, P12"]
  G --> P["Pattern checks: P4, P13, DASH and decision 1 checks"]
  G --> I["Note checks: P5 _Avoid_ words and synonym groups"]
  H --> J["Write .ste/lint-latest.txt and print the same lines (R23)"]
  P --> J
  I --> J
  J --> K{"One finding or more?"}
  K -- no --> L["Exit 0"]
  K -- yes --> M["Exit 1"]
```

## 4. File map

```mermaid
flowchart LR
  subgraph tracked["Git tracks"]
    LINT["tools/ste/lint.py"]
    REQ["tools/ste/requirements.txt"]
    RULES["tools/ste/rules.md"]
    FIX["tools/ste/fixtures/"]
    LIC["tools/ste/LICENSE-danyuchn.txt"]
  end
  subgraph ignored[".ste/ (Git ignores)"]
    VENV[".ste/.venv/"]
    DRAFT[".ste/drafts/current.md"]
    OUT[".ste/lint-latest.txt"]
  end
  UP["danyuchn ste-lint.py tables"] -. "port (R14)" .-> LINT
  LIC -. "MIT notice" .-> LINT
  GLOSS["GLOSSARY.md"] --> LINT
  DRAFT --> LINT
  FIX --> LINT
  REQ -. "pip install" .-> VENV
  VENV --> LINT
  LINT --> OUT
  RULES -. "describes each check ID" .-> LINT
```

## 5. Files

| File | Git tracks it | Holds |
|---|---|---|
| `tools/ste/lint.py` | yes | The linter, the venv shim and `--selftest` |
| `tools/ste/requirements.txt` | yes | The spaCy pin and the `en_core_web_sm` 3.8.0 wheel URL |
| `tools/ste/rules.md` | yes | Each check ID in our own words, plus the manual checks (R13) |
| `tools/ste/LICENSE-danyuchn.txt` | yes | The full MIT text and copyright line for the ported tables (R43) |
| `tools/ste/fixtures/bad.md` | yes | One violation for each check (R12) |
| `tools/ste/fixtures/bad.expected` | yes | The line, the ID and the kind (finding or note) of each expected line |
| `tools/ste/fixtures/clean.md` | yes | Mode 2 text with no violation |
| `.ste/.venv/` | no | spaCy and `en_core_web_sm` (D8) |
| `.ste/drafts/current.md` | no | The current Mode 2 draft (R24) |
| `.ste/lint-latest.txt` | no | The output of the last run (R23) |

## 6. Checks

| ID | Check | Method | Source | Kind |
|---|---|---|---|---|
| P2 | Passive voice | spaCy dependency label `auxpass` or `nsubjpass` | ours | finding |
| P3 | Sentence length | More than 25 words, or more than 20 words in a procedure step | ours | finding |
| P4 | Semicolon | A `;` in prose | `ste-lint.py:RULES` semicolon | finding |
| P5 | `_Avoid_` words | A whole-word match of an `_Avoid_` entry. The note names the term and the qualifier. | ours | note |
| P5 | Synonym groups | Two members of one group in one draft. The note names the first member. | `ste-lint.py:SYNONYM_GROUPS` | note |
| P9 | Noun clusters | More than 3 words in a run of `compound` and `amod` tokens before a noun head | ours | finding |
| P10 | Tense and "-ing" forms | Tag `VBG`, or `have` plus `VBN`, or `be` plus `VBG` | ours | finding |
| P12 | Paragraph size | More than 6 sentences in one paragraph | ours | finding |
| P13 | Open list item | A list item that ends with "and" or "or" | `ste-lint.py` dangling-conjunction rule | finding |
| D1-A | Phrasal verbs | The 6 verbs in the danyuchn list | `ste-lint.py:RULES` phrasal-verb | finding |
| D1-B | Action nouns | "perform", "conduct" or "carry out", an article, then a `-tion`, `-ment` or `-ysis` noun | `ste-lint.py:RULES` nominalization | finding |
| D1-C | Marketing adjectives | The 8 words in the danyuchn list | `ste-lint.py:RULES` marketing-adjective | finding |
| DASH | Em-dash and en-dash | U+2014 or U+2013 at any place in the text | ours | finding |

The IDs D1-A, D1-B and D1-C wait for Decisions Needed item 1. P15 and the dictionary index belong to #224.

## 7. Output

| Line | Format | Source |
|---|---|---|
| Finding | `file:line  ID  message` | R4 |
| Note | `file:line  P5  note: message` | R42 |
| Result | `ste-lint: clean` or `ste-lint: N findings`, with `, M notes` when notes exist | R5, R42 |

## 8. Approved decisions

| ID | Decision |
|---|---|
| D1 | [Approved] Mode 2 uses the STE writing rules and the Issue 9 dictionary. Slice 1 covers the writing rules. |
| D2 | [Approved] `GLOSSARY.md` supplies the terms. An `_Avoid_` word MUST NOT name the term above it. |
| D3 | [Approved] The linter is a Python script. |
| D4 | [Approved] The linter uses spaCy for part-of-speech tags. |
| D5 | [Approved] Git MUST NOT track the PDF or any data from it. Git tracks the code and our own rules. |
| D8 | [Approved] spaCy installs in a venv at `.ste/.venv`. A shim in `lint.py` starts the script again under that venv. |
| D10 | [Approved] The linter checks Mode 2 text only. A chat presentation goes to a draft file first. |
| Q1 | [Approved] Jess runs the linter in Git Bash. The agent reads `.ste/lint-latest.txt`. This replaces D9. |
| Q2 | [Approved] Two slices: #223 holds the structure rules, and #224 holds the dictionary. |
| Q3 | [Approved] Each slice closes only after the self-test passes on the home machine too. |
| Q4 | [Approved] A P5 match prints as a note and does not count in the result line. Jess judges each note. |
| Q5 | [Approved] Slice 1 also ports the semicolon, open list item, phrasal verb, action noun and marketing adjective checks. |
| Q6 | [Approved] The rewrite fidelity check from meiluosi/rewrite-fidelity-skill gets its own issue. |

D6 and D7 belong to #224. D11 keeps `CLAUDE.md` and Claude Code at home out of scope.

## 9. Rulings

Jess saw these rulings on 2026-12-05. Jess can veto each one.

| ID | Ruling |
|---|---|
| R4 | [Approved] The linter prints one line per finding, in the format `file:line  ID  message`. |
| R5 | [Approved] The last line reads `ste-lint: clean` or `ste-lint: N findings`. |
| R7 | [Approved] The linter skips code in backticks, numbers, and `GLOSSARY.md` terms. |
| R9 | [Proposed] Amended: P4 and P13 also stay manual checks, because the patterns catch only semicolons and open list items. |
| R10 | [Approved] `python tools/ste/lint.py --selftest` runs the fixtures. `tools/check.js` does not change. |
| R12 | [Approved] We write the fixtures ourselves. The fixtures MUST NOT hold ASD example sentences. |
| R13 | [Approved] `tools/ste/rules.md` gives the rules in our own words. It MUST NOT hold ASD text. |
| R14 | [Proposed] Slice 1 ports the danyuchn regex patterns, word lists and `SYNONYM_GROUPS`. It does not port the danyuchn Markdown parser. |
| R15 | Withdrawn. Q6 replaces it. |
| R16 | [Approved] Drafts go in `.ste/drafts/`. The tool lives in `tools/ste/`. |
| R22 | [Approved] If spaCy or the venv is absent, `lint.py` MUST stop with a setup error. It MUST NOT lint. |
| R23 | [Approved] Each run MUST overwrite `.ste/lint-latest.txt` with the full output. The linter writes this file itself. |
| R24 | [Approved] The agent writes each Mode 2 draft to `.ste/drafts/current.md` and overwrites it each time. |
| R25 | [Approved] The agent presents a draft with "lint: not run" and the command. Next, it reads `.ste/lint-latest.txt`. |
| R29 | [Approved] The parse skips code fences, Mermaid blocks and inline code. Each list item and table cell is one paragraph. |
| R30 | [Approved] P3 and P12 skip headings. A heading is not a sentence. |
| R31 | [Approved] A procedure step is a numbered list item whose root verb has tag `VB` and no subject. |
| R32 | [Approved] A word is a token with a letter or a digit. One span of code in backticks counts as one word. |
| R33 | [Proposed] Amended: the P5 parse keeps the qualifier in parentheses and puts it in the note. |
| R34 | Withdrawn. Each `_Avoid_` entry gives a note that names its term, so no entry needs a skip. |
| R35 | [Approved] The linter masks `GLOSSARY.md` terms first, longest term first. So a full term gives no P5 note. |
| R36 | [Approved] The shim compares `sys.prefix` with `.ste/.venv`. On a mismatch, it starts the venv Python with the same arguments. |
| R37 | [Approved] The shim looks for `Scripts/python.exe` first, then `bin/python`. |
| R38 | [Approved] Exit codes: 0 for no findings, 1 for findings, 2 for the R22 setup error. Notes do not change the exit code. |
| R39 | [Approved] `--selftest` prints only failures, then one result line. |
| R40 | [Approved] `requirements.txt` pins `spacy==3.8.18` and gives the wheel URL. It holds no hashes. |
| R41 | [Approved] Python style is PEP 8 with 120 columns. Slice 1 adds no formatter. |
| R42 | [Proposed] A note line uses the `P5` ID and the prefix `note:`. The result line adds the note count when notes exist. |
| R43 | [Proposed] `tools/ste/LICENSE-danyuchn.txt` holds the full MIT text. A `lint.py` comment names each ported table. |
| R44 | [Proposed] The port skips the danyuchn exemption for "may have" and "could have", because P10 allows only simple tenses. |
| R45 | [Proposed] The port skips the danyuchn participle list. spaCy tags `VBN` after `have` cover "has run", and the `bad` fixture proves it. |
| R46 | [Proposed] Synonym groups give notes, not findings. A group member can name a real thing, for example `gyms.js:validate`. |

Withdrawn: R6, R15, R17, R18, R20, R21 and R34.

The R14 reason: the danyuchn parser covers GitHub HTML cases that agent drafts do not hold. A port of it MUST NOT go past the 1000-line limit for one file.

## 10. Self-test cases

| Case | Pass when | Reason |
|---|---|---|
| `bad` | The output set equals `bad.expected`, findings and notes together | Shows that each check finds its violation at the right line |
| `clean` | Zero findings and zero notes | Shows that the checks give no false findings on good Mode 2 text |
| `no-pipeline` | The loader gets a pipeline name that does not exist and stops with the R22 error | Shows that the linter never lints without tags |

The `bad` fixture holds "has run" for P10 (R45) and "validate" with "check" for the synonym note (R46).

## 11. Plan check (coding-principles)

| Item | Content |
|---|---|
| Reuses | spaCy sentence splits and tags. `GLOSSARY.md` as the term source. The danyuchn `RULES` patterns and `SYNONYM_GROUPS`. The one-line failure output of `tools/check.js`. |
| New | The seven tracked files in section 5. No file in `tools/` or `.claude/hooks/` reads `GLOSSARY.md`, so no parser exists to reuse. |
| Not built | P15, the index and `--explain` (#224). The rewrite fidelity check (its own issue). The danyuchn Markdown parser (R14). The R44 exemption. The R45 participle list. A `tools/check.js` hook. |
| Where it lives | `tools/ste/`, because `tools/` never ships. |
| Size | `lint.py` at about 500 lines. No file passes 1000 lines. |
| Touched-code cleanups | None |

## 12. Setup on each machine

1. Create a venv at `.ste/.venv` with the Python `venv` module.
2. Install `tools/ste/requirements.txt` into that venv with pip.
3. Run `lint.py` with `--selftest` from the repo root.

## 13. Risks

| Risk | Effect |
|---|---|
| P9 and P10 depend on spaCy tags, and the tag accuracy is 97.29%. | Some findings can be false. Jess clears each false finding by hand. |
| Notes do not count in the result line. | A draft can read clean and still hold a wrong term. Read each note. |
| The phrasal verb list holds 6 verbs, and the marketing list holds 8 words. | Other phrasal verbs and marketing words pass. P4 and P13 also stay partly manual (R9). |

## 14. Decisions Needed

1. Rules for the three new checks

   The phrasal verb, action noun and marketing adjective checks match no rule in P1 to P16.

   - Option A: Add P17, P18 and P19 to the Mode 2 prose rules, and the linter uses those IDs. Jess edits the agent instructions, and each finding then points to a stated rule.
   - Option B: Add no Mode 2 rule, and the linter uses the IDs `PV`, `NOUN` and `MKT`. The agent instructions stay the same, and the linter then enforces three rules that no instruction states.

   Text for Option A:

   | ID | Rule |
   |---|---|
   | P17 | You MUST NOT use a phrasal verb when one verb has the same meaning. |
   | P18 | Use a verb for an action. You MUST NOT put an action in a noun after "perform", "conduct" or "carry out". |
   | P19 | You MUST NOT use a marketing adjective. Give the measurement instead. |
