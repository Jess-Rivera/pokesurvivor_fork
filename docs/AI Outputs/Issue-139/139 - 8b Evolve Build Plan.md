# #139 8b: Evolve, build plan (2026-11-29)

Status: built 2026-11-29 (evolve-harness and smoke-evolve green; see "Built" at the end). [Approved] by Jess 2026-11-29 (decisions: 1a, 2b; decision 2026-11-29-139-8b-evolve-rulings). Opening, rulings and the end-goal test:
docs/AI Outputs/Issue-139/139 - 8b Evolve Slice Opening.md, decision 2026-11-29-139-8b-evolve-rulings.
Tests written first, both red today: docs/proposals/evolve-harness.js (the rules, skipped in check.js until built) and
tools/smoke-evolve.js (the Team menu, headless). No code in this file.

## Shape

```mermaid
flowchart LR
  P["pokeapi<br/>pokemon_evolution.csv"] --> GEN["A. tools/evolutions_data.js<br/>(generator, dev tool)"]
  GEN --> DATA["js/data/evolutions.js<br/>G.EvolutionData"]
  DATA --> RULES["B. js/systems/evolution.js<br/>G.Evolution: branches, isReady, evolve"]
  COP["G.Copies<br/>(new: change species)"] --> RULES
  ITM["G.EvoItems<br/>(new: spend)"] --> RULES
  CAN["G.Candy.levelFor"] --> RULES
  ST["G.Stats attack / defense"] --> RULES
  RULES --> UI["C to E. Team menu<br/>button, tooltip, mark, toast,<br/>confirm, sequence, branch popup"]
```

## Part A: the evolution table (generated)
- New dev tool tools/evolutions_data.js reads pokeapi and writes js/data/evolutions.js (GENERATED header, like
  evolvable.js and growth-curves.js). One entry per species that can evolve: each next species with its requirement.
- Rows kept: plain form only (a regional or White-Striped form row is dropped, D8); for each pair, the newest game's
  plain rows (several rows in that game become alternatives, such as either Pot).
- Each branch records: the target, the OOR level (absent when the line has none), gender, Atk vs Def, the Wurmple
  roll, the items it spends (the Box Link for a trade, the held item, the use-item; time of day dropped), or the reason
  it is not yet possible (stone, friendship, time of day, a known move, an in-run feat, a party member, Shedinja,
  Kingambit). The reason is what the tooltip prints.
- Hand rules in the generator, each with a comment naming the spec line: Karrablast gets Escavalier (Box Link) and
  Accelgor (Box Link and Shed Shell) because Shelmet is not in the game; Nincada's Ninjask and Shedinja are marked
  "waits for #142" (D7).
- check.js gains nothing new: the harness compares the table with pokeapi on its own.

## Part B: the rules (G.Evolution)
- New js/systems/evolution.js, loaded after evo-items.js in dev.html and added to the NEED list in js/main.js.
- branches(save, uid): every next species with a route, each with ready, what is missing (as English text) and what it
  spends. Ready means: the OOR level is reached (G.Candy.levelFor), the copy's gender fits, Atk vs Def fits (the copy's
  real Atk and Def at its OOR level from G.Stats.attack and G.Stats.defense, so IVs, EVs and nature count), every item is
  owned (G.EvoItems.count), and the branch has no "not yet" reason. Wurmple lists only the branch its uid gives (D6:
  a fixed split of the uid, about half each).
- isReady(save, uid): some branch is ready.
- evolve(save, uid, target): refuses with nothing changed when the copy is missing, the target is not a ready branch,
  or two branches are ready and no target (or, for an either-item line, no item) is given. Otherwise, in one step: spends the items, changes the species,
  points the team slot that holds the copy (and the lead partner, when it is slot 1) at the new species, marks the new
  species owned, counts stats.evolutions. The caller commits the save.
- G.Copies gains one writer that changes a copy's species (copies.js is the only code that reads the compact form).
  G.EvoItems gains spend (one of an item, refused when none is held).

## Part C: the Evolve button and its tooltip
- In the detail panel's space beside Moves (js/ui/menu-team-detail.js), built from the library's button like Level Up.
  Greyed when the copy is not ready; hovering it shows the shared tooltip (showTooltip) with the next species as its
  name and one line per missing requirement, one block per branch. ShortPanel (catch screen, keep-or-sell) does not get
  the button.

## Part D: the ready mark and the toast
- The mark: a small up arrow at the top right of the portrait, on team slots and box grid portraits, drawn in the
  Unified green (Positive), only for ready copies. It sits clear of the favorite and lock marks (bottom right).
- The toast ("Bulbasaur can evolve!") fires when Level Up, dropped candy or a Shop buy turns a copy from not ready to
  ready. Level Up and candy check the one copy; a Shop buy of an evolution item checks the box and names the first copy
  it made ready (plus "and N more" when there are several).

## Part E: the confirm, the sequence and the branch popup
- New js/ui/menu-team-evolve.js (menu-team.js is at 936 lines; this keeps it under 1000).
- One ready branch: Evolve opens G.UI.ask ("Evolve Kadabra into Alakazam? This uses a Pokemon Box Link."). Two or more:
  Evolve opens a popup with one portrait per ready branch, each naming what it spends; an either-item line shows one
  entry per item it can spend (2b); clicking one opens the same ask.
- On Confirm: evolve, commit the save, then the sequence plays over the detail panel's portrait: the old and new
  sprites flash as white silhouettes (the silhouette drawing the Pokedex tab already uses), faster each swap, then the
  new species shows with the Level Up starburst and the line "Kadabra evolved into Alakazam!". Length 2.5 s, a named
  constant in the module and a line in BALANCE.md. Input is held while it plays.
- A changelog line.

## Plan check
| | |
|---|---|
| Reuses | G.Candy.levelFor and xpForLevel, G.EvoItems count and names, G.Stats.attack and defense, G.Copies get and its compact writers' pattern, showTooltip, G.UI.ask, G.UI.toast, the starburst, the silhouette sprite canvas, the library button, the Unified green token |
| New | tools/evolutions_data.js, js/data/evolutions.js, js/systems/evolution.js (three functions), js/ui/menu-team-evolve.js, one G.Copies writer, G.EvoItems.spend, the mark |
| Not built | stones (#162), friendship and in-run flags and the main menu popup (8c), Shedinja (#142), Kingambit (#143), regional forms (D8, no issue: no forms slice is planned), cancelling during the sequence (ruled out by D4 b) |
| Where | data in js/data, rules in js/systems, drawing in js/ui; the rules never read the UI |
| Size | menu-team-detail.js grows by the button (460 to about 520); menu-team.js by the toast hook only; menu-team-slots.js and menu-team-grid.js by the mark |
| Save | no new field: the species is the existing copy field. Old saves load unchanged (E8) |
| Risks | the tooltip is the shared one with its known gaps (#102, #158); a new script means a dev.html line, a NEED entry and a rebuild; the team slot and partner must follow the copy or the slot unlinks on the next load (linkTeam matches by species) |

## Decisions (ruled 2026-11-29: 1a, 2b)
1. **Applin into Dipplin changes growth rate** (Erratic to Slow; the only 8b line that does). Candy XP is what a copy
   stores, so after evolving the same XP can read as a lower OOR level. Options: a. keep the XP (the OOR level may drop
   a little) / b. keep the OOR level (the XP is set to the new curve's total for that level).
2. **Either-item lines when you own both** (Sinistea's two Pots, Poltchageist's two Teacups, Kubfu's two Scrolls lead to
   the same species here). Options: a. spend the one you hold more of / b. the branch popup lists each item as its own
   choice / c. always the first in Shop order.

## Built (2026-11-29): where the build differs from the plan
| Where | Plan | Built, and why |
|---|---|---|
| Data rule | plain-form rows, newest game first | also drops rows with an evolved regional form or a region id (Cubone's newest row is Alolan Marowak's, Cyndaquil's is Hisui's); Feebas keeps its Prism Scale trade beside the newest Beauty row, since D1 b says every #140 item line works. The harness got the same two rules. |
| Toast | menu-team.js hook only | the "can evolve!" note is added to the Level Up / candy toast in menu-team-exp-bag.js (the one toast would otherwise replace it) and to the Shop buy toast in gacha-ui.js. G.Evolution gained readyUids and readyText for it, and copyIsReady for the box grid. |
| Sequence | over the detail panel's portrait | the detail panel has no portrait, so the sequence covers the whole panel (sprites at 4x, the line under them). |
| Tests | as written first | evolve-harness now loads js/core/stats.js (Atk vs Def needs it) and reads Hitmontop's "equal" (pokeapi 0) as a condition; smoke-evolve's bag is S candy (with XL, two Level Ups pass Ivysaur's OOR 32, so the "no mark on Ivysaur" check was wrong). |
| Also | | a shiny copy marks the new species shiny-caught too; a species that never evolves shows the greyed button with "Does not evolve". |
