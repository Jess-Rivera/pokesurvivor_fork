# Glossary: progression

The game's own language for this area. The index and the rules of the glossary are in docs/specs/glossary.md.

## Terms

**Run**:
One play session, from the start to death or Return Home. Death still commits EVs and progress.

_Avoid_: game, partida

Rule: docs/specs/progression/boss-rework.md section 4

**OOR level (out-of-run level)**:
A copy's permanent level, 1 to 100, raised only by Exp Candy. It sets the copy's evolution stage and which starting moves it may pick; every run still starts at level 1.

_Avoid_: candy level, meta level

Rule: decision 2026-11-21-139-oor-level-candy-sources-friendship-model; Acquisition v2 spec section 6

**Copy upgrade**:
A permanent upgrade bought with PokeCoins for one copy in the Team menu's Upgrade popup: a base stat % (HP++ to Speed++), Critical Hit++, Cooldown++ (the design's Reflexes), Regeneration++ (was Synthesis), Starting Move Choice and Second Starting Move. Lost if the copy is sold or released.

_Avoid_: species upgrade, perk

Rule: decision 2026-11-23-97-upgrade-system-redesign

**Character Upgrade**:
An account-wide upgrade bought in the Main Menu Shop's Character Upgrades tab (Magnet, Card Reroll, Veto, PokeCoin %, Silver %, the pockets).

_Avoid_: Team Upgrade, meta perk

Rule: decision 2026-11-23-97-upgrade-system-redesign

**Sidegrade**:
A copy perk that trades or bends a rule instead of adding raw power (Bench Nurse, Tactician). Designed in #164.

Rule: decision 2026-11-23-97-upgrade-system-redesign

**Egg move unlock**:
A copy may start a run with one of its species' egg moves once you have ever owned a member of a line that shares its egg group and learns that move by level-up (the mainline breeding father).

Rule: decision 2026-11-21-139-oor-level-candy-sources-friendship-model

**Fatigue**:
A copy's tiredness, 0 to 100%: +0.4% per field minute and +0.2% per bench minute of a run, -0.4% per minute of a run it sits out. It cuts friendship gains and raises losses; from 80% the copy is exhausted and gains drop to 0.5x down to 0.1x. Moomoo Milk, Lava Cookie and Old Gateau remove 20, 30 and 50% of it. Shown as the grey bar right of Evolve in the Team menu (a red tick at 80%); an exhausted copy wears a down arrow on every portrait.

Rule: decisions 2026-11-21-139-oor-level-candy-sources-friendship-model, 2026-11-29-139-8c-friendship-fatigue-model

**Friendship**:
A copy's bond, 0 to 255, starting at its species' base. It changes once at each run end: time alive raises it (a bench minute counts half), time fainted and each faint lower it, and fatigue scales both. Friendship evolutions need 160 (220 for Pichu, Chingling, Swadloon). Shown in the Team menu as 8 hearts, its binary digits (a filled heart is a 1); the tooltip gives the number.

_Avoid_: friendship minutes, happiness

Rule: decision 2026-11-29-139-8c-friendship-fatigue-model

**Region Complete**:
All 8 gym leaders and all 4 Elite Four defeated.

Rule: docs/specs/progression/boss-rework.md section 4

**Loop**:
A run starts at Loop 1. Loop N fields the first N mons of every gym and Elite Four roster, all at once. Six loops per region. Continuing to the next loop is called Keep Going (also "Unlock Safeties").

Rule: docs/specs/progression/boss-rework.md section 4a (approved, not built)

**Return Home**:
The end-of-region choice that goes back to the main menu with the completion bonus.

Rule: docs/specs/progression/boss-rework.md section 4a

**In-run evolution flag**:
A requirement an evolution needs to happen during a run: a move in the copy's run moveset, a teammate on the team (the bench counts), or a feat (Goodra's rain, Pawmot's moving, Maushold's run level, Palafin's swap out and back in). Once met it is saved on the copy for life and a toast says the copy is ready to evolve. A quit keeps it.

Rule: decision 2026-11-30-139-8c-part-4-rulings; spec section 6 (G.EvoFlags)
