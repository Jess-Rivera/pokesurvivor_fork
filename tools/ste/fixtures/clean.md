# Clean fixture

The linter reads one draft. It writes one line for each result.

| Check | Rule |
|---|---|
| P2 | The draft uses active verbs. |
| P3 | Each sentence has 25 words or fewer. |

1. Open Git Bash in the repo.
2. Run `python tools/ste/lint.py --selftest` from the repo root.

- The tool skips inline code, for example `is_checked_by_jess(); then_reading()`.
- The tool skips each code fence.

```mermaid
flowchart TD
  A["The file is being read"] --> B["Findings were written; the tool stops"]
```
