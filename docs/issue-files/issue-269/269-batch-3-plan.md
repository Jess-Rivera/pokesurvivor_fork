# 269: The plan for batch 3 and for the depth rule

- **Status:** Jess read this plan on 2026-12-29. Jess did not approve the build of 3a yet. The rules are in `docs/specs/engine/ecs-architecture.md`.
- **Goal:** Each unit uses the same systems, the render draws each unit in the same way, and `main.ts` only connects the folders.
- Stop after each part for the review of Jess.

## Why

- The crowd in `temporary/stand-ins.ts` moves with its own code and has no collision. Thus it shows errors that a real unit does not have.
- `main.ts` builds the command of the player and smooths only the movement of the player.

## 3a: each unit uses the same systems

| Part | Change |
|---|---|
| `components/` | All numbers move to typed arrays. New: the command, and the component of the player brain. |
| `data/` | New: the shape of the player input for one step. `input/` makes it from the keys. |
| `sim/systems/` | The order is: set the commands, steer, dash, move. `read-commands.ts` goes away. |
| `sim/` | The dash formulas move to a shared file. The last 3 known import violations then end. |
| Spawn | A spawn past 10,000 entities gives an error. |
| Tests | The movement tests use the new input. One new test covers the spawn limit. |

Done when: a comparison of 60,000 random steps before and after gives the same positions.

## 3b: each unit gets the same drawing

- `components/` gets the previous position, the ground height, the surface height and the name of the look. The sim sets them.
- A new file in `render/` adds a pill when a unit appears and removes it when the unit is gone. It also smooths the movement and draws the shadow. The colors stay in `render/`.
- The test rooms and the R key move from `main.ts` to `temporary/`.
- Risk: in the air, the height of a shadow can be one step old (1/60 of a second).

## 3c: the crowd becomes real

- `core/` gets the seeded random numbers. The world owns the generator.
- `sim/` gets a wander brain, which only sets the command. `temporary/` only spawns the crowd, on open ground.
- First numbers, in `data/`: 3 tiles for each second, a new direction after about 1.5 seconds, a jump after about 3 seconds, and no dash.
- Tests: a unit that wanders always lands and never stands on a wall. The same seed gives the same result two times.
- Measure the frame rate at 200 and at 1000 units. The measurement of talk 21 had no sim in it.

## After batch 3: the depth rule

`[Proposed]` The full section.

- The order is: the row of tiles, then the floor (the ground or a bridge), then the exact position down the map.
- The rule in `rooms.md`, "If two things share the same position, the height decides", does not work. A unit is at 20.5 and the deck is at row 20, so the two are almost never equal. Up to about 7 px of a head then shows through the deck.
- The floor is the number of the layer, not the height. With the height, a unit that climbs a cliff in a jump flickers behind it.
- `FEET_FRONT` in `draw-pill.ts` is 0.2 for each unit. It must come from the size of the feet, or the ground cuts a large Pokemon.
- A large object needs one strip for each row of its base. A helper that cuts a picture into strips does not exist yet.
- Bridges also need a second floor layer in the sim, and a limit for the height of a unit below a bridge.

`[Open]` The ghost. Jess prefers dithering or a silhouette to the faint copy of now:

| Style | Result |
|---|---|
| Silhouette | A flat shape of each covered unit shows through the cover, also of an enemy |
| Dithering | The cover gets a hole of dots near the player. An enemy outside the hole stays hidden. |

Build the two styles on a key, so that Jess can compare them.
