# STE linters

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

## Hooks (Claude Code only)

| Hook | When | Result |
|---|---|---|
| `inject-rules.js` | The first edit of a file from the Modes table in a session | The edit stops until this skill loads. |
| `ste-lint-after-write.js` | Each write to a file from the Modes table | `ste-lint.py` lints the file. A file in `.ste/drafts/` gets `ste-lint-grammar.py` (medium model), because no commit holds it. The hook lists the hard findings and the British spellings on the lines that the edit wrote. It gives only a count of the other advisory findings. |
| `ste-lint-commit.js` | Each `git commit` | `ste-lint-grammar.py` (medium model) lints the message and the changed lines of the docs. The commit stops while its message has a hard finding. A finding in a doc stops the commit one time in a session. |

The hooks do not use the transformer model, because a large file takes 10 seconds or more with it. Step 4 of the procedure does the transformer run.

To read the advisory findings, Jess runs `python tools/ste-lint-grammar.py --accurate --output .ste/lint-report.txt <file>` and gives the agent the lines to correct.
