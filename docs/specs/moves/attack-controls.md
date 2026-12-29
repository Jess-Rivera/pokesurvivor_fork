# Attack controls: how the player aims and fires in the new game

- **Role:** The spec for manual aim and for the input of the four move slots in the ECS rewrite (#268, #175). No code uses these rules yet.
- **Owns:** The attack buttons, the aim, the firing styles, wind-ups, and the cancel of an attack.
- **Does not own:** Damage, statuses and stats: docs/specs/moves/combat-rules.md. The shape of each move: docs/specs/moves/move-intent.md. The decisions of the leader AI: docs/specs/gyms/leader-ai.md.
- **Source:** Design talk between Jess and the AI agent on 2026-12-28 (decision `2026-12-28-175-manual-aim-rules`).

Each rule is `[Approved]`, unless its line has a different tag. The current game keeps its old rules until the rewrite replaces them.

## Buttons

| Move slot | Default button |
|---|---|
| 1 | Left click |
| 2 | Right click |
| 3 | Left Shift and left click |
| 4 | Left Shift and right click |

- The player can change each button.
- While the player holds Shift, a click fires only the Shift move.
- The press of the click selects the move. If the player releases Shift before the click, the move does not change.
- Shake off is on E. The keys 1 to 6 swap the team.
- No move is "selected" now. Thus the keys for the next attack and the previous attack go away in a fight.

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

- `[Open]` Which of the four moves the red dot shows, because no move is "selected". For example, a lobbed move goes above a wall that stops a straight shot.
- `[Open]` The firing style, the wind-up and the curve of each move. Jess and the agent review them when each batch of moves goes to the ECS.
- `[Open]` The badge reward "Bond" (docs/specs/progression/boss-rework.md section 3g) needs a different reward.
