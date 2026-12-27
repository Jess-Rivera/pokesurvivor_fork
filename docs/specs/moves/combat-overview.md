# Combat overview

A short summary of combat. The specs it names win on details. Tags (`[Approved]`, `[Open]`...) are defined in CLAUDE.md. Lines labelled "current behavior" describe what the code does
today and carry no tag; "placeholder behavior" is live but due to be redesigned.

Summary only. Combat rules: docs/specs/moves/combat-rules.md. Moves: docs/specs/moves/move-axis-schema.md (data), docs/specs/moves/combat-architecture.md (runtime), docs/specs/moves/move-intent.md (per-move rulings).

- The Pokemon **attacks on its own** with its moves; the team swaps Pokemon in and out (swap rule: COMBAT-RULES).
- Each attack plays the corresponding **PMD animation**: `Attack`, `Shoot` or `Charge`.
- **Targeting** (current behavior): whatever is touching you > the boss if in range > the nearest
  enemy > (no enemies) the nearest rock or chest.
- Moves have no level; they grow through level-up upgrade cards (docs/specs/progression/economy.md). Move catalog: current value, see js/data/moves.js.
- Controls: current defaults in Settings > Controls (compact and full-keyboard presets).
