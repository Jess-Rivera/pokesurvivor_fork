---
name: asd-ste100
description: "Write and lint text in ASD-STE100 Simplified Technical English (STE). On the PokeSurvivor fork, use it for every Mode 2 text. Mode 2 text is plans, specs, audits, reviews, docs/decisions files, commit messages, DEVLOG, STATE, TODO, and issue and comment drafts. Only for development text between Jess and the AI agents. Not for any text in the game. When Jess types /asd-ste100, chat replies also use STE until Jess types no-ste."
metadata:
  version: 0.5.0-pokesurvivor
  upstream: "danyuchn/asd-ste100-skill v0.4.1, MIT (LICENSE). This file is a trimmed fork with the PokeSurvivor rules. Rule numbers refer to ASD-STE100 Issue 9."
---

# Simplified Technical English (ASD-STE100)

STE removes two causes of misreading: words with more than one meaning, and sentences with more than one possible structure.

## Modes

| Text | Mode |
|---|---|
| Plans, specs, audits and reviews in `docs/issue-files/` | Strict |
| Procedure steps and command lists for Jess | Strict |
| `docs/decisions/` files | Strict |
| Issue drafts and comment drafts | Strict |
| Commit messages | STE-flavored |
| `DEVLOG.md`, `STATE.md` and `TODO.md` | STE-flavored |

- Strict: apply every rule in this file.
- STE-flavored: apply the structural rules, the spelling rule and the project rules. Use the other lexical rules as advice.

This skill applies only to the development text in the Modes table, between Jess and the AI agents. It does not apply to text in the game, for example `lang-en.js` strings, `js/data/changelog.js` entries and UI labels. Game text keeps a natural voice and its current spelling.

## Chat

A file in the Modes table always uses STE. A chat reply uses STE only in work mode:

| Event | Result |
|---|---|
| This skill loads (Jess types `/asd-ste100`, or the grilling skill loads it) | Work mode starts. A plan or a grill round in chat uses the Strict mode. Other chat replies use the STE-flavored mode. |
| Jess types `no-ste`, or `-ste` as a separate word | Work mode stops. Chat replies use plain English again. Files keep STE. |
| Jess types `/asd-ste100` again | Work mode starts again. |

If the agent loads this skill only to write a file, work mode does not start. A skill stays in the conversation after it loads. Thus the off command is the only signal that work mode stopped. The linters do not check chat replies.

## Structural rules

| Rule | Do | Do not |
|---|---|---|
| Active voice (3.6) | "The agent opens the file." | "The file is opened." Use the passive only in descriptive text, and only when the actor is unknown. |
| No phrasal verbs (9.3) | "Remove the panel." | "Take off the panel." |
| One instruction for each sentence (5.2) | "Open the file. Read line 3." | "Open the file and read line 3, then check it." |
| Imperative instructions (5.3) | "Run the check." | "The check is run next." |
| Condition first (5.4) | "If the save is old, run the migration." | "Run the migration if the save is old." |
| Sentence length (5.1, 6.3) | 20 words or fewer for a procedure step. 25 words or fewer for a description. | A long compound sentence |
| No semicolons (8.1) | Two sentences | A semicolon |
| Noun clusters (2.1) | 3 words or fewer. Code identifiers do not count. | "high pressure fuel pump inlet valve" |
| No omitted words (4.2) | Keep the subject, the verb and the articles. Write "do not". | "Files not backed up will be lost." A contraction such as "don't". |
| Connecting words (4.4) | Connect related sentences with a word such as "then", "but" or "thus". | Short sentences that lose the logic between them |
| Pronouns (GR-3, GR-4) | Make sure that each pronoun refers to one item. If "this" can refer to two items, write the noun again. | "Close the cover before the test. This can cause damage." |
| The word "that" (GR-1) | "Make sure that the test passes." | "Make sure the test passes." |
| The word "with" (GR-2) | "Install the panel that has the green fasteners." | "Install the panel with the green fasteners." |
| No Latin abbreviations (GR-6) | "for example", "that is", "and so on" | "e.g.", "i.e.", "etc." |
| Keep modality | "The request may have failed." | A hedge that changes into a fact |
| Paragraphs (6.5, 6.6) | One topic and 6 sentences or fewer | A paragraph with two topics |
| Verb for an action (3.7) | "Analyze the log." | A noun for the action after "perform", "conduct" or "carry out" |
| No marketing adjectives | Give the measurement. | An adjective that claims quality and gives no measurement |

### Word count (8.4 to 8.7)

Each of these items counts as one word:

- A number, or a number with its unit
- An abbreviation or an identifier
- Quoted text, and the text in parentheses
- A title, a heading or a label
- A proper noun
- A hyphenated word

In a vertical list, a colon ends a sentence for the word count.

## Tenses

Use the infinitive, the imperative, the simple present, the simple past and the simple future. You can use a past participle as an adjective (3.3). Do not use the present perfect or other compound forms (3.4). Write "we received", not "we have received".

Use an "-ing" form only as a technical noun or in a technical noun, such as "loading screen" (3.5). Do not use an "-ing" form as a verb. Only `tools/ste-lint-grammar.py` checks this rule.

Exception: keep a compound form when it gives information that the simple form cannot give. Examples are current relevance ("the job has completed") and a hedge ("may have failed").

## Lexical rules

This skill does not hold the ASD dictionary of about 900 approved words, so these rules are advice. ASD permits no copy of the dictionary in the repo. On the home machine, `tools/ste_dictionary_extract.py` reads Jess's copy of the PDF in the gitignored `.ste/` folder into `.ste/ste-dictionary.json`. That file is private: never commit it, and never paste its content into a tracked file. `tools/ste-lint-grammar.py` uses it for advisory findings.

- Plain words: use the plainest common word that keeps the meaning.
- One word for one meaning: use one word for one action in a document. Do not use two synonyms for the same action.
- One part of speech for each word: write "Apply oil to the valve", not "Oil the valve". A technical noun stays a noun, and a technical verb stays a verb (1.7, 1.13).
- Technical terms: keep a necessary technical term. Take it from `docs/specs/glossary.md` (rule L2).
- Spelling (1.14): use American English, for example "color" and "behavior". This rule applies in both modes. Change a British spelling when you edit a text from the Modes table. Do not change the spelling of game text or of code identifiers.

## Project rules

| ID | Rule |
|---|---|
| L1 | Use RFC 2119 keywords (`MUST`, `MUST NOT`, `SHOULD`, `MAY`) for each requirement, constraint and edge case. |
| L2 | Use one term for each concept. Take the term from `docs/specs/glossary.md`. Do not use an `_Avoid_` word as the name of the term it sits under. The word is correct in its other meanings (decision `2026-12-05-avoid-words-name-only-their-term`). |
| L3 | Give the exact identifier, string literal or `file:function` location. Do not use a group label, such as "the X refusals". |
| L4 | Put each group of 3 or more items in a table or a list. |
| L5 | When you refer to a file or an earlier message, give the facts that the reader needs from it. |

## Procedure

1. Find the mode for the text in the Modes table.
2. Write the draft in STE from the start. Do not write normal English and convert it later.
3. Lint the draft (see "Linter"):
   - In Claude Code, the hook lints each write. Correct each finding that it lists.
   - In Amazon Quick, run `python tools/ste-lint.py <file>`. Correct each hard finding, and judge each advisory finding.
4. Before Jess reads a build plan or a plan check, run `python tools/ste-lint-grammar.py --accurate --hard-only <file>` one time. Correct each hard finding.
5. Check these items by hand: the word "with", pronouns, one instruction for each sentence, the meaning rules below, and the rules L1 to L5. In Quick, also check noun clusters and "-ing" forms.
6. Give the text with the result line of the linter.

Keep the meaning of the source text:

- Keep each fact, number, condition and identifier.
- Keep the strength of each hedge. The confidence of the author is content.
- Use one hedge for one claim. If a sentence holds two or more hedges, keep the one that gives the confidence of the author and remove the others.
- Do not add a fact that the source does not give.
- If a rule removes necessary precision, keep the longer text. Add a `Kept as-is:` line that names the phrase and the precision.
- Stop when the sentence has one meaning. The shortest sentence is not the goal.
- STE corrects form, not content. If the text has nothing to say, tell Jess.

## Examples

| Rule | Before | After |
|---|---|---|
| "-ing" forms, passive voice, compound tense | "Closing a toast marks it ending, so its exit plays, and it is removed once the exit has played." | "When a toast closes, the store sets it to the end state, and its exit plays. The store removes the toast after the exit." |
| Pronoun "this" (GR-4) | "Run the harness after the save migration. This can fail on an old save." | "Run the harness after the save migration. The migration can fail on an old save." |
| Keep the hedge, add no fact | "The spawn rate may be too high in loop 3, which is probably why the frame rate drops." | "The spawn rate may be too high in loop 3. The high rate may cause the frame drop." |

In the last row, "The spawn rate is too high, and it causes the drop" is not correct. That rewrite changes two hedges into facts.

## Output

Give the text, then the result line of the linter, then each `Kept as-is:` line. Do not add a preamble or a summary of changes. If Jess asks for the reasons, give a table with the columns Rule, Original and Rewrite.

## Linter

There are two linters. Both read files or stdin. A hard finding makes the run fail. An advisory finding does not change the exit code.

| Linter | Needs | Runs in |
|---|---|---|
| `tools/ste-lint.py` | The Python standard library (Python 3.12 or later) | Amazon Quick and Claude Code |
| `tools/ste-lint-grammar.py` | spaCy, the models `en_core_web_md` and `en_core_web_trf`, and `.ste/ste-dictionary.json` | Claude Code on the home machine |

`ste-lint-grammar.py` runs each check of `ste-lint.py`, then its own checks. If spaCy, a model or the dictionary is missing, it does not do the checks that need it, and it writes a note.

| Option | Result |
|---|---|
| `--json` | The linter prints the findings as JSON. |
| `--baseline N` | The run passes when the hard findings are N or fewer. |
| `--disable a,b` | The linter does not report the rules a and b. |
| `--selftest` | `ste-lint.py` only. The linter runs its built-in tests. |
| `--accurate` | `ste-lint-grammar.py` only. The linter uses the transformer model. It is slower, and it is more accurate. |
| `--hard-only` | `ste-lint-grammar.py` only. The linter prints the hard findings and a count of the advisory findings. |
| `--output FILE` | `ste-lint-grammar.py` only. The linter writes the report to FILE in UTF-8. Use it in PowerShell, because `>` can write UTF-16. |

| Finding | Linter | Level |
|---|---|---|
| Semicolon, long sentence, nominalization, marketing adjective, synonym rotation, list item that ends in a conjunction | Both | Hard |
| Contraction, Latin abbreviation, "make sure" without "that", phrasal verb from a list | Both | Hard |
| British spelling | Both | Advisory |
| Passive voice, compound tense | `ste-lint.py` (regex) | Advisory |
| Passive voice, compound tense | `ste-lint-grammar.py` (parser). These findings replace the regex findings. | Advisory |
| Any phrasal verb, "-ing" form as a verb, noun cluster of more than 3 words, condition after the instruction | `ste-lint-grammar.py` | Hard |
| Word that the dictionary does not approve, approved word in a different part of speech | `ste-lint-grammar.py` | Advisory |

A synonym rotation finding can come from a `docs/specs/glossary.md` term pair. Judge each one. The dictionary findings do not include `docs/specs/glossary.md` words, proper nouns or code identifiers. The long-sentence check counts words with the word count rules above.

The linters do not check the word "with", pronouns, one instruction for each sentence, or the meaning rules. They do not report hedges.

### Hooks (Claude Code only)

| Hook | When | Result |
|---|---|---|
| `inject-rules.js` | The first edit of a file from the Modes table in a session | The edit stops until this skill loads. |
| `ste-lint-after-write.js` | Each write to a file from the Modes table | `ste-lint-grammar.py` (medium model) lints the file. The hook lists the hard findings and the British spellings on the lines that the edit wrote. It gives only a count of the other advisory findings. |
| `ste-lint-commit.js` | Each `git commit` | The commit stops while its message has a hard finding. |

The hooks do not use the transformer model, because a large file takes 10 seconds or more with it. Step 4 of the procedure does the transformer run.

To read the advisory findings, Jess runs `python tools/ste-lint-grammar.py --accurate --output .ste/lint-report.txt <file>` and gives the agent the lines to correct.
