---
title: "#39 closes on the feel test; 39b is not filed; tuning moves to its own issue (Jess)"
date: 2026-11-14
issues: [39]
area: gyms
canonical: "docs/specs/gyms/leader-ai.md Build order 5b; #39."
---
# 2026-11-14, #39 closes on the feel test; 39b is not filed; tuning moves to its own issue (Jess)

Jess's 39a feel test: Brock and Misty read as distinct leaders, only overtuned (Brock closes the distance too much for a
wall; Misty spends too long moving instead of fighting). That meets #39's main done-condition, so #39 closes. The half of
done-condition 4 that is not met (Misty attacking more than she moves) moves to a new balance issue, whose done-condition
is Jess's feel test. 39b (signature actions, per-action overrides) is not filed: decision D2 built it only if the leaders
did not read apart. Signature actions stay in the spec, unbuilt, until a leader needs one. Retuning is a tuning pass, not
part of an implementation slice.

Canonical: docs/specs/gyms/leader-ai.md Build order 5b; #39.
