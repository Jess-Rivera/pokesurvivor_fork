# Balance index

- **Role:** Record of tuned numbers and the reasons for them, one file per area.
- **Does not own:** Rule text, which lives in the owning spec; live values, which are in code (current value: see the code file).

| File | Holds |
|---|---|
| docs/specs/moves/balance.md | Move power and cooldowns, statuses, flinch, stat stages, the dodge, player HP and movement speed |
| docs/specs/progression/balance.md | Level-up cards, per-copy upgrades, friendship, fatigue, IVs, natures and EVs |
| docs/specs/items/balance.md | Drops, prices, Silver income, catch odds and the Lost Pokemon recruit |
| docs/specs/gyms/balance.md | The leader AI |

## Conventions

- Update the area's file whenever a number is changed, with the date and the reasoning: what the value was, what it is now, and why.
- One section per system. A new system goes in the file of its area; an area with no file gets one, and a row here.
- Format per change: `YYYY-MM-DD, <system>, <field>: <old> -> <new> (<why>)`.
- Reference the genre design reference (docs/reference/survivor-like-design-reference.md) for comparison points
  from Vampire Survivors, Brotato, and Halls of Torment where useful.
