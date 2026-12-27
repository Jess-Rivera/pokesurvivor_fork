---
title: "Slice 4: one hit contract, STAB everywhere, mainline type chart with true immunity (Jess)"
date: 2026-11-06
issues: []
area: moves
canonical: "docs/specs/moves/combat-rules.md \"Damage\" and \"Type chart\"; plan: docs/AI Outputs/Gym Leader AI/Entity Model Slice 4 - Hit Contract and Hard Typing.txt"
---
## 2026-11-06, Slice 4: one hit contract, STAB everywhere, mainline type chart with true immunity (Jess)
Slice 4 splits: 4a, a behavior-neutral hit contract where the TARGET's family runs the defense half and picks the side-effect rules; then 4b, a deliberate balance change. STAB 1.5 everywhere from any attacker to any target at the mainline spot (after the +2); wild STAB on with the stand-in wild Power 40 to 27. Hits on the human take the 0.5 scale, every other target 1.0. DoT gets one entry per family, state models stay apart. Flat damage stays outside the contract. Type chart becomes mainline x2 / x0.5 / x0 both ways, dual clamp [x0.25, x4] unless immune. True x0: immunity beats the floor of 1, an immune hit has no side effects and no hurt feedback but still stops a shot, grey Immune text rate-limited, mainline on every target class (no boss exception), fixed-damage moves check immunity only. Test dummies (harnesses and the debug test page) are typeless so every move lands in tests. Lifts QA-12.
Canonical: docs/specs/moves/combat-rules.md "Damage" and "Type chart"; plan: docs/AI Outputs/Gym Leader AI/Entity Model Slice 4 - Hit Contract and Hard Typing.txt

