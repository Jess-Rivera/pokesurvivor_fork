# STE structure linter rules

`tools/ste/lint.py` checks each Mode 2 draft against the rules below. The rule IDs come from the Mode 2 prose rules in the PokeSurvivor agent instructions. This file gives each check in our own words. It holds no text from the ASD-STE100 standard.

## Commands

| Command | Result |
|---|---|
| `python tools/ste/lint.py .ste/drafts/current.md` | The linter checks the draft. |
| `python tools/ste/lint.py --selftest` | The linter runs the fixtures in `tools/ste/fixtures/`. |

Each run writes its full output to `.ste/lint-latest.txt` and replaces the old file. Exit code 0 means no findings. Exit code 1 means one finding or more. Exit code 2 means a setup error. Notes do not change the exit code.

## Setup on each machine

1. Create a venv: `python -m venv .ste/.venv`
2. Install the pins: `.ste/.venv/Scripts/python -m pip install -r tools/ste/requirements.txt`
3. Run the self-test: `python tools/ste/lint.py --selftest`

On a machine with no `.ste/.venv/Scripts` folder, use `.ste/.venv/bin/python` in step 2. Any Python can start `lint.py`, because the script starts itself again under `.ste/.venv`.

## Checks

| ID | Kind | The linter reports |
|---|---|---|
| P2 | finding | A passive verb. spaCy gives it the label `auxpass` or `nsubjpass`. |
| P3 | finding | A sentence with more than 25 words. In a procedure step, the limit is 20 words. |
| P4 | finding | A semicolon in prose. |
| P5 | note | A word from an `_Avoid_` line in `GLOSSARY.md`. |
| P5 | note | Two verbs from one synonym group in one draft. |
| P9 | finding | A run of more than 3 adjacent nouns and adjectives that ends in a noun. spaCy gives each word its part of speech. |
| P10 | finding | A token with the tag `VBG`, or `have` before a verb with the tag `VBN`. |
| P12 | finding | A paragraph with more than 6 sentences. |
| P13 | finding | A list item that ends with "and" or "or". |
| P17 | finding | A phrasal verb from a short list: `spin up`, `reach out`, `dive into`, `kick off`, `circle back` and `touch base`. |
| P18 | finding | `perform`, `conduct` or `carry out`, then an article, then a noun that ends in `-tion`, `-sion`, `-ment`, `-ance`, `-ence` or `-ysis`. |
| P19 | finding | An adjective from a short list: `seamless`, `robust`, `cutting-edge`, `effortless`, `blazing-fast`, `world-class`, `state-of-the-art` and `game-changer`. |
| DASH | finding | An em-dash or an en-dash at any place in the file. Code is not an exception. |

## Words and paragraphs

- A word is a piece of text between spaces with one letter or digit or more.
- Inline code and a URL each count as one word.
- Each list item and each table cell is one paragraph.
- A procedure step is a numbered list item. Its first verb has the tag `VB` and no subject.

## What the parse skips

| Text | Reason |
|---|---|
| Code fences and Mermaid blocks | Code is not prose. |
| Inline code and URLs | The linter puts one placeholder word in their place. |
| Headings | A heading is not a sentence. |
| Front matter and HTML comments | Readers do not see this text as prose. |

## P5 notes

An `_Avoid_` word MUST NOT name the term above it in `GLOSSARY.md`. The word is correct in other meanings. The linter cannot see the meaning of a word, so each match is a note for Jess to judge.

- The note names the term. When the entry has a qualifier, the note also gives the full entry.
- An entry with a word in quotes matches the word in quotes. An example is `using "host" for the combat classes`.
- An entry with "as" or "alone" matches the text before that word. An example is `candy XP as a size name`.
- The linter masks each `GLOSSARY.md` term of two words or more before the P5 check. So `Copy upgrade` gives no note for `upgrade`.
- The linter does not mask a term of one word. A mask of `Host (co-op)` removes each note for `host`.
- A synonym group holds verbs that name one action, for example `check`, `verify`, `confirm` and `validate`. `SYNONYM_GROUPS` in `lint.py` lists each group.
- The synonym check uses the spaCy lemma and part of speech, so a noun gives no note.

## Manual checks

The linter does not check these rules. The author checks them by hand.

| ID | Rule | Note |
|---|---|---|
| P1 | RFC 2119 keywords for each requirement | |
| P4 | One idea in each sentence | The linter finds only semicolons. |
| P6 | Exact identifiers, not group labels | |
| P7 | A table or a list for 3 items or more | |
| P8 | The facts from a file or a message that the text names | |
| P11 | One instruction in the imperative for each procedure step | |
| P13 | Articles and conjunctions stay in the text | The linter finds only an open list item. |
| P14 | A command at the start of each warning | |
| P15 | Dictionary words in their approved part of speech | Issue #224 |
| P16 | Meaning before vocabulary | |

## Limits

- `en_core_web_sm` 3.8.0 gives the correct tag to 97.29% of tokens. So P2, P9 and P10 can give a false finding. Clear each false finding by hand.
- The P17 and P19 lists are short. Other phrasal verbs and marketing words do not give a finding.

## Credits

The patterns for P4, P13, P17, P18 and P19 and the synonym groups come from danyuchn/asd-ste100-skill (`scripts/ste-lint.py`), MIT license. `LICENSE-danyuchn.txt` holds the notice.
