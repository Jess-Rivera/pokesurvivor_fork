---
title: "The six stats use full words in code and data; speed means only the stat (Jess)"
date: 2026-12-04
issues: [219]
area: engine
canonical: "CLAUDE.md, \"Coding conventions\""
---
# 2026-12-04: Stat names are full words (Jess)

- [Approved] The six stats are `hp`, `attack`, `defense`, `specialAttack`, `specialDefense` and `speed`, in game code,
  js/data, tools and docs. They replace `atk`, `def`, `spa`, `spAtk`, `spd`, `spDef` and `spe`.
- [Approved] `speed` means only the Speed stat. Movement speed is `moveSpeed`; other speeds (animation playback) get
  their own descriptive name.
- [Approved] `def` meaning a definition (move, species, item, team card) is renamed to say what it holds.

Why: `spd` meant Speed in some places and was read as Sp. Def in others (the Shadow Ball and Flash Cannon fix,
2026-10-24). Full words leave no short form to misread.
