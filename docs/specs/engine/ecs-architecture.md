# ECS architecture: the sim, the render and the system order of the new game

- **Role:** The spec for the structure of the new game in `pokehades/` (#268). The code follows the folder rules now. The ECS starts with movement.
- **Owns:** The stack, the folder, the split between the sim and the render, the system order, the step rate, and the entity rules.
- **Does not own:** Aim and input: docs/specs/moves/attack-controls.md. Damage and stats: docs/specs/moves/combat-rules.md. Map cards: docs/specs/world/map-cards.md. Tests: docs/process/test-first.md.
- **Source:** Design talk between Jess and the AI agent on 2026-12-28 (the five `2026-12-28-268-*` decisions about the ECS choices).

Each rule is `[Approved]`, unless its line has a different tag. The old game keeps its own structure.

## Stack

| Part | Choice |
|---|---|
| ECS library | bitECS 0.4.0 from npm, with a pinned version |
| Language | TypeScript with `strict: true` |
| Build and dev server | Vite. The shipped game is a desktop app, and its wrapper is open (decision `2026-12-29-268-desktop-app-wrapper-open`). |
| Render of the room | PixiJS, from the first playable room |
| HUD and menus | Preact |
| Tests | Vitest |

- New code MUST NOT use `any` to hide a type error.
- Vite does not check types. Thus the normal check MUST run `tsc --noEmit`.
- The code MUST use only the TypeScript syntax that Node can run directly. Thus a sim script needs no build step.
- A large generated data file stays as it is. One type describes its shape.
- A JavaScript file that the new game keeps becomes TypeScript when a slice touches it.
- `[Proposed]` The config does not set `noUncheckedIndexedAccess`. The option has no effect without `strict`. With `strict`, it rejects the normal reads of a bitECS array.

## Folder

- The new game MUST live in `pokehades/`, in this repo. The folder has its own `index.html`, `src/`, `test/`, `package.json` and config files.
- The folders `docs/`, `.claude/` and `tools/` and the root documents stay at the root.
- Code in `pokehades/` MUST NOT import a file from the old game. A slice copies each file that it needs. After the copy, the version in `pokehades/` is the correct one.
- `pokehades/` gets only the sprites and the sounds that the new game uses.
- File names use lowercase kebab-case, for example `main-menu.tsx`.
- `main.ts` is the only file directly in `src/`. Each other file MUST live in a folder of the matrix.

### The import matrix

Imports go one way only (decision `2026-12-29-269-one-way-import-matrix`). An import that the matrix does not list is forbidden, also the import of a type.

| Folder in `src/` | Owns | May import | Starts |
|---|---|---|---|
| `data/` | Definitions: species, moves, room plans, game constants, shared types | Nothing | Now |
| `core/` | Helpers that know nothing about Pokemon: the step clock, seeded random, math | `data/` | Now |
| `components/` | The live values of each entity, and the type of the world. No logic. | `data/`, only types | Now |
| `sim/` | Everything that happens: systems, spawns, room rules, AI, cards | `data/`, `core/`, `components/`, `bitecs` | Now |
| `render/` | The PixiJS drawing and the camera | `data/`, `core/`, `components/`, `bitecs`, `pixi.js` | Now |
| `input/` | The code that reads the keyboard and the mouse | `data/` | Now |
| `state/` | Signals for the UI, and the queue of the UI choices | `data/`, `@preact/signals` | With the first screen |
| `ui/` | The Preact screens and the HUD | `data/`, `state/`, `preact` | With the first screen |
| `temporary/` | Test helpers that Jess removes later | Everything | Now |
| `main.ts` | The connections between the folders. No game logic. | Everything | Now |

- A file MAY import its own folder. A unit test MAY import everything.
- Only `main.ts` and `temporary/` MAY import `temporary/`.
- Only `sim/step.ts` MAY import `sim/systems/`. Thus a system never imports a different system. Systems share components.
- Only `sim/` and `temporary/` MAY write to a component. `render/` reads components.
- All live state MUST be in `components/` or on the world. A system file MUST NOT keep state. Only one world runs at a time.
- A constant of the game goes in `data/`. A number that only the drawing uses, for example a color, stays in `render/`.
- `tools/import-rules.json` holds the matrix for the check, `tools/check-imports.js`. `tools/import-violations.json` lists the violations from before the matrix, and the list only gets shorter.
- The files move to `components/`, `core/` and `temporary/` in the next batches of #269.
- A new folder starts only when a file needs it.
- The matrix comes from the research of Jess (`docs/issue-files/issue-262/repo-restructure-human-research.txt`, section 3), with `sim/` and `render/` in place of `engine/`.

## The sim and the render

The sim runs without a browser. A script can run a full room in Node.

1. The player, a script and the AI MUST use the same commands, for example move, aim, cast and swap. The AI decides in the sim. Only the input of the player or of a script comes from outside. The same systems then act on all units.
2. The sim MUST NOT use PixiJS, Preact, the page, the audio or the saves. ESLint enforces the rule.
3. The sim MUST use time steps of one constant length.
4. The sim MUST use seeded random numbers. On one build, the same seed and the same commands give the same fight.
5. The sim MUST report events, for example "hit" and "fainted", and plain data for the UI. `main.ts` gives them to the folders that need them. The render, the audio and the run records read the events. They MUST NOT decide a result.

A click in the UI sends a command. The UI MUST NOT change sim data directly.

## Step rate

- The sim MUST run at 60 steps for each second. A script uses the same rate.
- The render draws at the rate of the screen. It smooths the movement between two steps.
- Each tuning value MUST be in seconds, not in steps.
- If the computer is too slow, the game MUST run slower for a short time. The sim MUST limit the number of steps that it adds to one frame.

## System order

Each step runs these systems in this order:

| # | System | Result |
|---|---|---|
| 1 | Read the commands of the player, the scripts and the AI | All units act on the same state of the room |
| 2 | Update the timers: cooldowns, statuses and modifiers | An effect that ended does not act |
| 3 | Do the dodges, the swaps and the cancels | A dodge can cancel an attack in the same step |
| 4 | Do the casts | The attack keeps the attacker stats from the cast |
| 5 | Move the bodies, then the attacks. Then apply the walls. | Hits use the final positions |
| 6 | Update the growth of attacks and the timed child attacks | The child attacks go into the queue |
| 7 | Find all hits | The system makes a list and changes nothing |
| 8 | Apply damage, statuses and knockback | One damage path serves wild Pokemon, leaders and the player |
| 9 | Do the faints, the end of attacks, the XP and the drops | All faints of the step occur together |
| 10 | Apply the room rules: waves, doors and room clear | The rules see the final result of the fight |
| 11 | Remove the dead entities, then add the queue | A child attack acts from the next step (combat-architecture:R6) |
| 12 | Send the events and the UI data | The render, the audio and Preact see only complete steps |

Timing rules (Jess):

- If two units hit each other for lethal damage in the same step, both MUST faint.
- A dodge MUST protect the unit from the step of the button press.
- If a unit fires a move and gets a stun in the same step, the move still occurs. The stun stops the unit from the next step.

## Entity rules

A test of bitECS 0.4.0 on 2026-12-28 found these facts:

| Fact | Risk |
|---|---|
| bitECS uses the ID of a removed entity again immediately | A shot that follows a dead enemy can follow a new enemy |
| A component array keeps its old values | A new entity can start with the position of a dead entity |
| An entity that spawns in a query loop can join the loop | A child attack can act in the step of its parent |
| A write after the end of a typed array has no error | The value is lost |

- One module MUST do all spawns and all removals. Systems put their spawns and removals in its queue, and step 11 empties the queue.
- The module MUST set each component value of a new entity.
- TypeScript does not find an old entity ID, because an ID is a number. The room tests cover this risk.

## Rules from the parent issue

These rules come from #268:

- Flat values add first. Then the "increased" and "reduced" percents add into one sum. Each "more" and "less" percent multiplies the result on its own.
- Each stage multiplier is a modifier that has a time limit.
- A system computes a derived stat at each read. A component does not store it.
- The Leader AI keeps its own modules. Terrain stays with the map work.
