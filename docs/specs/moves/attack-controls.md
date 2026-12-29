# Attack controls: how the player aims and fires in the new game

- **Role:** The spec for manual aim and for the input of the four move slots in the ECS rewrite (#268, #175). No code uses these rules yet.
- **Owns:** The attack buttons, the aim, the firing styles, wind-ups, and the cancel of an attack.
- **Does not own:** Damage, statuses and stats: docs/specs/moves/combat-rules.md. The shape of each move: docs/specs/moves/move-intent.md. The decisions of the leader AI: docs/specs/gyms/leader-ai.md.
- **Source:** Design talk between Jess and the AI agent on 2026-12-28 (decision `2026-12-28-175-manual-aim-rules`) and on 2026-12-29 (decision `2026-12-29-175-move-slot-style-and-keys`).

Each rule is `[Approved]`, unless its line has a different tag. The current game keeps its old rules until the rewrite replaces them.

## Buttons

A Move Slot is a button. A move is what the button fires. A Pokemon has Moves 1 to 4, in an order that the player sets.

The setting "Move Slot Style" has two values, Wheel-Pair (the default) and Individual:

| Button | Default | Wheel-Pair | Individual |
|---|---|---|---|
| Wheel up | Wheel up | Selects Pair I (Moves 1 and 2) | Nothing |
| Wheel down | Wheel down | Selects Pair II (Moves 3 and 4) | Nothing |
| Move Slot 1 | Left click | Fires Move 1 or Move 3 | Fires Move 1 |
| Move Slot 2 | Right click | Fires Move 2 or Move 4 | Fires Move 2 |
| Move Slot 3 | Mouse4 (side button) | Disabled | Fires Move 3 |
| Move Slot 4 | Mouse5 (side button) | Disabled | Fires Move 4 |

| Action | Default |
|---|---|
| Walk | WASD or the arrow keys |
| Jump | Space |
| Dash, which is also the dodge | Left Shift |
| Shake off | E |
| Swap the team | 1 to 6 |

- The player can change each button.
- The wheel MUST NOT cycle. Wheel up is always Pair I, and wheel down is always Pair II.
- In Wheel-Pair, the HUD lights the active pair, and a small I or II is beside the crosshair. Individual shows neither.
- The press of the click selects the move. If the player turns the wheel while a move fires, the move continues. The new pair applies from the next click.
- The player MUST be able to put each move in each position. The order of the moves is the same in the two styles.

## Aim

- Each attack goes in the direction of the cursor. Auto-aim is gone, also as a setting.
- The player can always fire, also when no enemy is there. The move then goes on cooldown as usual.
- A move that lands on a spot lands exactly at the cursor. If the cursor is out of range, the move lands at its maximum range.
- Each dash move has a toggle: it stops at the cursor, up to its maximum, or it always goes the full distance.
- Some shots still curve to an enemy. The data of the move sets it.
- If an object is between the player and the cursor, the game MUST show a small red dot on the object. The dot is at the place where the shot stops. A wall, a cliff and a tree are examples (decision `2026-12-28-175-red-dot-shows-where-a-shot-stops`). The line test is in docs/specs/world/rooms.md.

## Firing styles

Each move has one firing style:

| Style | While the player holds the click | When the player releases the click | Moves |
|---|---|---|---|
| On press | The move fires each time it is ready | Nothing | Most moves, for example Water Gun |
| While held | The move continues to fire, up to a maximum time | The move stops | Continuous moves, for example Flamethrower |
| On release | The game shows the range and the landing area | The move fires if it is ready | Moves that land on a spot, for example Rock Slide |
| Wind-up | The game shows the area. The wind-up starts when the cooldown is over. The move fires at the end of the wind-up. | The wind-up stops, and the move stays ready | Heavy moves |

- A move fires when its button is down and the move is ready. A move that affects only its user follows the same rule, for example Swords Dance.
- If the player releases an "on release" move before it is ready, nothing fires.
- During a wind-up, the aim follows the cursor with a lag.
- The game shows an area only for the last two styles. For the other moves, the player sees only the cursor and the red dot.

## Timing and movement

- A short gap separates each two attacks. The first test value is 0.2 s.
- If the player taps a button a short time before the move is ready, the move still fires. The first test value is 0.15 s.
- The player moves at full speed during an attack, unless the move says a different thing.
- The player and wild Pokemon can fire straight shots in the air. The line test is in docs/specs/world/rooms.md.
- The player cannot use another move while a "while held" move fires.
- The player cannot use another move while the click of an "on release" move or a wind-up move is down.

## Cancel

A dodge or a swap cancels an attack. During a wind-up, the release of the click also cancels it.

| Time of the cancel | Result |
|---|---|
| Before the move fires: the aim or the wind-up | The attack does not happen. The move stays ready. |
| After the move starts to fire | The part that fired stays. The move goes on its full cooldown. |

- For an "on release" move, a dodge is the way to stop the aim without a shot.

## Bonds

- Bonds between moves go away. Each move slot fires alone.

## Leaders

- `[Proposed]` A Gym Leader follows the same attack rules as the player.

## Open

- `[Open]` Which move the red dot shows: one of the two moves of the active pair, or one of four in Individual. For example, a lobbed move goes above a wall that stops a straight shot.
- `[Open]` The firing style, the wind-up and the curve of each move. Jess and the agent review them when each batch of moves goes to the ECS.
- `[Open]` The badge reward "Bond" (docs/specs/progression/boss-rework.md section 3g) needs a different reward.
