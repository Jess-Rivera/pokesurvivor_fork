# Glossary: moves

The game's own language for this area. The index and the rules of the glossary are in docs/specs/glossary.md.

## Terms

**Player entity**:
The combat rule class that has everything a player has. Subclasses add their own rules: Player, Gym Leader, World Boss, Uber.

_Avoid_: strong host

Rule: docs/specs/moves/combat-rules.md "Host model"

**Host (co-op)**:
The player who owns a co-op room. Not a combat rule class; say "Player entity" or "Wild entity" for those.

_Avoid_: using "host" for the combat classes

Rule: docs/specs/moves/combat-rules.md "Host model"

**Authoring layers**:
Where a Player entity's differences from you come from, in order: the Player parent (your rules), then its class's authoring (every World Boss is a raid fight), then its instance's (a gym, "Gyarados, World Boss"). A layer with no authoring falls through to the one above. Class authoring is one declared list per class, never checks scattered in code.

Rule: docs/specs/moves/combat-rules.md "Host model", LEADER PRINCIPLE

**intent scenario**:
A staged fight in move-intent-scenarios.json with a hand-derived expected outcome.

Rule: docs/specs/moves/move-intent.md

**batch review**:
Jess's sign-off of newly routed moves that have no MOVE-INTENT entry.

Rule: CLAUDE.md "Move review rule"

## Damage and stats

**Orthogonal dials**:
Three independent scalars: the shared HP scalar, the player-to-enemy damage scalar, and the enemy-to-player damage scalar. A move's Power changes only the damage side, never HP.

Rule: docs/specs/moves/combat-rules.md "Orthogonal dials"

**Swap rule**:
Every slotted move runs its own cooldown whether active or not. Only the active group fires. A short hold after a swap stops instant back-and-forth swapping.

Rule: docs/specs/moves/combat-rules.md "Swap rule"

**Bond**:
A group of slotted moves that fire and take hits together (a bonded group). Under rework (Slot Compression and Synergy). What a "Bond" badge reward means is still open.

Rule: docs/specs/moves/combat-rules.md "Swap rule"

**Stat Stage** (also "stage" in the combat docs):
One step of a stat change from a move, straight from the mainline data (Swords Dance is +2, Leaf Storm is -2).

Rule: docs/specs/moves/combat-rules.md "Stat stages"

**Cap**:
The plus or minus 6 limit on a stage.

Rule: docs/specs/moves/combat-rules.md "Stat stages"

## Moves (the move schema)

English-native terms of the move schema rewrite. Owners: docs/specs/moves/move-axis-schema.md (grammar) and docs/specs/moves/combat-architecture.md (runtime); this section only names the terms.

**axis**:
One of the three parts of a move: `space` (shape), `delivery` (where, how it moves, when it ends), `payload` (effects).

**resolved definition**:
A move after defaults, derived values (cd, basePower, range) and overrides; `G.MoveDefs`, deep-frozen.

**routed**:
`G.MoveRoute.routed(id)`: the move has a resolved def and is not retired, so G.MoveSim runs it. The ROUTED list and the `?newcombat` flag were removed in slice 7b.

**legacy path**:
The old `kind`-based player-move code (the player half of combat.js, the old moves.js table, kinds.js, mechanics.js), deleted in slice 7b (2026-11-01). Its table is archived at tools/move-data/legacy-moves.js for the tools.

**G.MoveInfo**:
js/ui/move-info.js: what the menus, cards, icons and cast animation show about a move (name, type, badge, generated text), read from `G.MoveDefs`.

**badge (move)**:
The small move family glyph on a move icon, derived from the def's shape, motion and anchor for display only, never read by gameplay. Not the gym Badge above.

**7a guard**:
tools/kind-guard.js (run by check.js): fails on any legacy move-table read (`G.Moves.BY_ID`, `G.Kinds`, a move's `kind`) in a game file. Since 7b-2b no file is exempt.

**legacy-7b**:
History: a code comment tag on a legacy read left for slice 7b. None remain, and the guard excuses nothing for it (it still lists a stray tag).

**enemy owner**:
A gym leader mon casting through G.MoveSim as the cast's owner, with its own cards (D-ENEMY, slice 7a).

**instance**:
One live hitbox spawned by a cast (one per `space.count`).

**group**:
The `count` instances of one spawn; a persistent slot keeps one group alive.

**`endOn`**:
The conditions that end an instance (time, wall, offScreen, returned, ownerDeath, notActive).

**persistent**:
`persistent: true`: the slot owns the move's life, no cooldown; ends on a swap, stun or faint, respawns after an instance end (H25).

**aura / pulse**:
A persistent move with no `endOn` / with an `endOn` time, which respawns each cycle.

**self-cast**:
`anchor: self`, a shapeless cast (Swords Dance); its effects carry their own duration, no `endOn`.

**hit policy**:
When one instance may hit the same enemy again: `oncePerInstance`, `interval` (every `rehit` s).

**pierce**:
How many enemies an instance passes through before it ends; UNLIMITED never ends it.

**lens**:
The area multiplier (`moveRadiusMul`) applied to radii, arcs, beam length and orbit radius.

**cast gate**:
The check that holds a cast until a target is in reach (retries every 0.05 s). Not the stage Gate. A leader's attacks wait on it too, as yours (2026-11-09-42-leader-attacks-wait-on-your-cast-gate; built in #47a: the tell starts when the gate would let the move fire, G.MoveSim.gateOpen).

**maxStacks**:
RETIRED 2026-10-30 by the stat stage model; on the new path until slice 5, the live applications one self-buff move may keep on its host.

**stage tracker**:
One per (Pokemon, move, stat) on a recipient: its stages, Gate timer and Duration timer.

Rule: docs/specs/moves/combat-rules.md "Stat stages"

**stage Gate**:
The minimum time between two climbs of one stage tracker, 6.0 s at base (x2 for self drops). Not the cast gate.

Rule: docs/specs/moves/combat-rules.md "Stat stages"

**stage Duration**:
How long a stage tracker holds after its last success, 6.1 s at base.

Rule: docs/specs/moves/combat-rules.md "Stat stages"
