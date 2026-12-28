---
name: improve-codebase-architecture
description: "Scan one area of the game code for deepening opportunities (shallow modules, leaky seams, code hard to test through its interface), write them up as a Markdown report with Mermaid before/after diagrams, then grill through the candidate Jess picks until it becomes an issue. Run only when Jess asks for an architecture review or names #129."
disable-model-invocation: true
---

<!-- Adapted from mattpocock/skills (upstream improve-codebase-architecture, the untouched original) on
2026-12-01 for #28. Changes: the codebase-design vocabulary points at docs/specs/engine/glossary.md "Design language" and
docs/process/test-first.md instead of a second skill; the temp-dir HTML report (Tailwind and Mermaid by CDN) becomes Markdown
with Mermaid in docs/issue-files/issue-129/ (CLAUDE.md "Output format"); ADRs are docs/decisions/ files; the
domain-modeling skill is replaced by direct glossary edits; exploration fans out to the read-only architecture-scout
agent (Sonnet) by scope group; Design It Twice runs as one scout call with two designs, in prose; a grilled candidate
ends as an issue, never as code. CLAUDE.md wins wherever this file differs. -->

# Improve codebase architecture

Find architecture that resists change and propose **deepening**: turning shallow modules into deep ones, so future
changes are local and the harnesses can test through one interface. Every refactor that comes out of this is
behavior-neutral and goes through the normal slice shape, prose plan and plan-checker.

Vocabulary: docs/specs/engine/glossary.md "Design language" (module, interface, seam, depth, leverage, locality, deletion test) for the
architecture, docs/specs/glossary.md domain terms for the game. Testability rules: docs/process/test-first.md "Designing for testability".
Not this skill's job: a branch's own diff before merge (structural-review) or bugs in a diff (the built-in
/code-review).

## 1. Scope
- One area per run, named by Jess or by #129's tracker (done so far: see #129's comments). Never the whole repo.
- Run `git log --since=<two months back> --name-only --format= -- js` and count files: the area's hot spots weight
  the scan. Note the 1000+ line files in the area (structural-review keeps the list).
- Split the area into scope groups of roughly 4,000 lines or less, by subsystem (loop and entities, move system,
  shared rules, and so on). One group per scout keeps each read deep. At most three groups per run; a bigger area is
  two runs.
- Always out: generated data, and what CLAUDE.md "Efficient repository exploration" skips.
- State the groups, files and line counts to Jess before spawning.

## 2. Explore (fan out)
Spawn one architecture-scout per group in parallel, in scan mode (standing permission: read-only project agent). Each
brief carries: its group's files, the other groups' files as neighbors (so it reports seams that cross into them but
does not scan them), the hot-spot counts, and the decisions or specs that own the area (CLAUDE.md "Where current rules
live").

## 3. Merge and verify
- Merge the cards; where two scouts reported the same seam from both sides, combine them into one card.
- Check every `file:line` citation against the code before Jess sees it. A card whose evidence does not hold is
  dropped or marked unverified. Check each candidate against docs/decisions/: one that contradicts a decision stays
  only if the friction is worth reopening it, and says which decision.
- Rank: Strong, Worth exploring, Speculative. Pick a top recommendation.

## 4. Write the report
`docs/issue-files/issue-129/<area>-architecture-review.md`. Markdown, Mermaid, tables fine, prose minimal, no code.
- Header: area, date, scope groups and files, hot spots, what was left out.
- One section per candidate: name, strength, files, problem, solution (no interface yet), benefits (locality,
  leverage, tests), before and after Mermaid graphs side by side in sequence, cost, overlapping issues, decision
  conflicts.
- Top recommendation and why. Then "Not checked".

Tell Jess the path and draft the issue batch (step 6). The review run ends at filing; grilling waits until Jess picks
an issue up (Jess, 2026-12-01).

## 5. Grill a candidate (when its issue is picked up, not during the review run)
Load the grilling skill and walk the tree: constraints, what sits behind the seam, which callers change, what the
harnesses test through, load-order and save risk. The answers rewrite the issue's done-condition and end-goal test.
- If Jess wants interface alternatives, call the architecture-scout once in design mode (two contrasting designs,
  prose only) and compare them with Jess.
- A new or sharpened term goes into docs/specs/glossary.md right away (free-edit doc).
- A rejection with a load-bearing reason: offer a docs/decisions/ file so later reviews do not re-suggest it. Skip
  "not now" and self-evident reasons.

## 6. End
- Each candidate Jess accepts becomes its own issue (docs/process/pm-workflow.md labels): the problem and direction from the
  report, a draft done-condition marked for the pickup grilling, a link to the report section, #129 and any
  overlapping issues. More than about five at once: draft them for Jess first. Small non-architecture findings go in
  one cleanup issue; a suspected bug gets its own needs-triage issue.
- Comment on #129: the area reviewed, the report path, the issues filed, the candidates dropped and why.
