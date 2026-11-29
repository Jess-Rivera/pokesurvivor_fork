# #139 8b: Evolve in the Team menu, slice opening (agreed 2026-11-29)

Status: decisions D1 to D8 ruled by Jess 2026-11-29 (decision 2026-11-29-139-8b-evolve-rulings): D1 b, D2 b, D3 b and c (the mark: an up arrow at the portrait's top right), D4 b, D5 a, D6 b, D7 b, D8 a. Goal, done and test (E1 to E12) agreed by Jess 2026-11-29.
Rules it builds on: spec section 6 (docs/AI Outputs/Issue-128/Acquisition v2 - Spec.txt), decisions
2026-11-21-139-candy-opening-rulings (D8: no-level evolutions take no candy), 2026-11-29-140-evolution-items-shop-rulings
(every evolution item and the Box Link is used up at evolution).

## Where 8b sits

```mermaid
flowchart LR
  A["8a candy + Part F<br/>(built)"] --> B["8b Evolve button<br/>this slice"]
  I["#140 evolution items<br/>(built)"] --> B
  B --> C["8c friendship and<br/>in-run flags, ready popup"]
  B --> S["#142 Shedinja"]
  B --> K["#143 Kingambit"]
  B --> T["#162 gym stones"]
```

## What exists today
- G.Candy: OOR level from candy XP on each copy, Level Up, the EXP Bag (js/systems/candy.js).
- G.EvoItems: 39 items with counts in save.evoItems (js/systems/evo-items.js).
- The Team menu detail panel keeps a space for Evolve beside Moves (js/ui/menu-team-detail.js).
- No evolution table in js/data. pokeapi pokemon_evolution.csv holds it (one row per version group, so a newest-row rule
  is needed).

## Goal (draft)
A copy that meets its next evolution's requirement can be evolved from the Team menu, permanently; the evolved copy
keeps everything that is its own, and the items the evolution needs are spent.

## Done when (draft)
1. The 8b end-goal test passes inside node tools/check.js, mutants killed.
2. Jess feel-tests: level a copy with candy, press Evolve, see the new species; an item evolution spends its item; a
   branch asks; an old save loads unchanged.
3. #139 comment, spec section 6 updated, BALANCE.md if any number lands, changelog line.

## End-goal test (relations, per docs/TEST-FIRST.md)

| # | Check | Relation |
|---|---|---|
| E1 | Offered | Evolve is offered exactly when the OOR level is at or past the evolution level and every requirement 8b supports is met |
| E2 | Kept | After evolving, the copy has the evolved species and the same uid, IVs, EVs, nature, gender, nickname, candy XP and per-copy upgrades |
| E3 | Items | An item evolution removes exactly the items it needs, once; with an item missing, nothing evolves and nothing is spent |
| E4 | Branch | With two or more qualifying branches nothing evolves until one is picked; the pick decides the species |
| E5 | Copy data | Gender, nature and Atk vs Def branches follow the copy's own data, never a roll |
| E6 | Wurmple | The same copy always gets the same branch (from its uid); over many uids both branches occur, each about half |
| E7 | Not yet | A requirement outside 8b (stone, friendship, time of day, in-run flag, Nincada until #142, Kingambit, the ten regional-form lines) never offers Evolve |
| E8 | Old saves | An old save loads with every copy unchanged; nothing evolves on load |
| E9 | Pokedex | The evolved species reads as caught afterwards |
| E10 | Ready signal | The ready mark shows on a copy exactly when E1 offers Evolve; the toast fires once, when an action turns a copy from not ready to ready |
| E11 | Save first | The evolved copy is in the save before the sequence plays, so closing the game mid-sequence keeps the evolution |
| E12 | Not ready text | The greyed button's tooltip names the next species and each missing requirement |

## Assumptions (mainline behavior, say if any is wrong)
- Evolving changes only the species. The OOR level stays, and candy keeps raising it toward the next evolution or 100.
- Evolving is optional; leaving a ready copy unevolved costs nothing (no Everstone needed).
- The account counter stats.evolutions (already on the save) counts each evolve.
- Corrected: I first wrote "the newest game's pokeapi row wins". That is wrong. The newest rows are often the regional
  form's (Slowpoke's newest rows are the Galarica Cuff and Wreath for Galarian Slowpoke, not level 37). The rule is: the
  row for the plain form (no required form) wins, and where it has several games, the newest of those.
- From ruling D8 (no level, no candy): an evolution with no level in pokeapi needs no OOR level at all. So an Onix at
  OOR level 1 with a Box Link and a Metal Coat can become Steelix at once, and so can Happiny with an Oval Stone. That is
  what the ruling already says; I mention it because it shows up the first time you play.
- The time of day on three item evolutions (Happiny with Oval Stone by day, Sneasel with Razor Claw and Gligar with
  Razor Fang by night) is dropped, as the spec's "hold item + level: the item (Shop)" line already says.

## Decisions in depth (ruled 2026-11-29; kept as the record of the options)

Every species named below was checked in pokeapi (pokemon_evolution.csv, plain forms only).

### D1. Which requirement lines 8b covers

**What it decides.** What the Evolve button can do on day one. Everything 8b leaves out waits for 8c, #142, #143 or
#162 and shows as "not yet" (D2).

**The lines, with real examples.**

| Line | Count | Examples | Needs from the player |
|---|---|---|---|
| Plain level | 297 | Bulbasaur at 16, Abra at 16, Dratini at 30 | candy only |
| Gender | 10 | Combee (only female becomes Vespiquen), Burmy (female Wormadam, male Mothim), Espurr, Lechonk | the copy's gender |
| Atk vs Def | 3 | Tyrogue at 20: Hitmonlee if Atk is higher, Hitmonchan if Def is higher, Hitmontop if equal | the copy's stats |
| Nature | 1 | Toxel at 30: Amped or Low Key Toxtricity (one species here, so it only matters once forms exist) | nothing in practice |
| Random | 4 | Wurmple at 7: Silcoon or Cascoon. The other three (Dunsparce, Tandemaus) roll a form of the same species, so only Wurmple changes the species | nothing |
| Trade with a Box Link | 26 | Kadabra, Machoke, Graveler, Haunter, Boldore, Gurdurr, Phantump, Pumpkaboo | a Box Link (100,000) |
| Trade + held item | 17 | Onix + Metal Coat, Seadra + Dragon Scale, Porygon + Up-Grade, Clamperl + either Deep Sea item, Karrablast + Shed Shell (Accelgor) | a Box Link and the item (200,000) |
| Hold item + level | 3 | Happiny + Oval Stone, Sneasel + Razor Claw, Gligar + Razor Fang | the item |
| Newer use-items | 6 to 9 | Applin + any of the three apples, Charcadet + either armor, Scyther + Black Augurite, Sinistea + a Pot, Poltchageist + a Teacup, Kubfu + a Scroll, Ursaring + Peat Block, Duraludon + Metal Alloy | the item |

**Option a (the planned set: plain level, gender, Atk vs Def, nature, random).** The smallest slice. The Evolve flow is
built and tested on candy-only evolutions, and items stay unspent for now. The trouble: the 39 items you just added to
the Shop can be bought but do nothing until the next part, and Kadabra, Machoke, Graveler and Haunter are some of the most
common lines in the early regions. A player who levels a Kadabra hits "not yet" every time.

**Option b (the planned set plus every #140 item line).** Everything the Shop sells works at once, and 8b closes the
loop that #140 opened. It adds one more rule to build and test: spending items (E3 above), plus the branch pick for
lines where an item chooses the branch (D5). That is about a third more work than a: the same table and button, plus
the item check and the spend.

**What stays out either way:** stones (50, wait for #162), friendship (18) and every in-run flag (8c), time of day (#101,
parked), Shedinja (#142, see D7), Kingambit (#143), Alcremie (needs the circling flag, 8c), and the regional-form lines
(D8).

### D2. What the panel shows for a copy that cannot evolve yet

**What it decides.** Whether the player can see, before they spend candy or PokeCoins, what a copy needs to evolve.
This matters most for no-level evolutions (D8 ruling): candy does nothing for a Haunter, and only the panel can tell you
that.

**Where it lives.** The detail panel already keeps space for Evolve beside Moves (js/ui/menu-team-detail.js). The Team
menu has hover tooltips already (the grid uses them).

**Option a: no Evolve button until the copy can evolve.** The panel stays clean, and when the button appears it means
"ready". But nothing tells you what is missing. A player with a Kadabra at OOR 40 has no hint that it needs a Box Link,
or that candy will never do it.

**Option b: a greyed Evolve button, with a hover tooltip naming the next evolution and what is missing.** Example:
"Kadabra into Alakazam: needs a Pokemon Box Link (Shop)". Or "Bulbasaur into Ivysaur: OOR level 16 (now 11)". The
button is always in the same spot, so the panel never moves. The catch: hover tooltips are the weak spot already
tracked in #102 (they sit under the pause menu in places) and #158 (pinning). The tooltip is one more user of that
system.

**Option c: a short requirements line always shown in the panel, under or beside Evolve.** Example:
"Next: Ivysaur at OOR 16" or "Next: Alakazam, needs a Box Link". You can read it without hovering, on keyboard and
gamepad too. The cost is room: the panel is already full, and a branching line (Applin, three apples) needs one line
per branch, so the text can run to two or three lines. ShortPanel (the catch screen and keep-or-sell) could show the
same line, so a player can judge a catch by its evolution.

### D3. How you know a copy is ready

**What it decides.** How a ready copy gets noticed when the player is not looking at its panel. The main menu popup
("Runerigus is ready to evolve!") is the spec's answer for in-run flags, which 8c builds. In 8b a copy only becomes
ready because of something you just did in the Team menu (Level Up, candy, or buying an item in the Shop).

**Option a: only the Evolve button.** Nothing new is built. A player who uses Shift Level Up on a Bulbasaur sees the
button light up in the panel they are already looking at. The gap: buying a Box Link in the Shop changes nothing on screen
in the Team menu, so a Kadabra in the box (not on the team) is ready without anything telling you.

**Option b: a mark on the copy's slot and portrait (beside the favorite and lock marks).** Every ready copy is visible
at a glance, in the team row and in the box grid. This is the strongest signal and the one most games use (an arrow or
sparkle). The cost: a new mark in the library, and the slots are already crowded with favorite, lock and the XP bar.
8c's popup would point at the same mark later.

**Option c: a toast when an action makes a copy ready.** Example: Level Up takes Charmander to 16, and a toast says
"Charmander can evolve!". Cheap to build (G.UI.toast exists). But it only fires at the moment it becomes ready: copies
already ready from an earlier session, or made ready by a Shop purchase, never get one unless the Shop checks too.

Marks and toasts can also go together (b and c); say so if you want both.

### D4. The moment you press Evolve

**What it decides.** How permanent the button feels, and whether one misclick can cost something. Evolving cannot be
undone, and an item evolution spends up to 200,000 PokeCoins of items.

**What exists.** G.UI.ask is the shared confirm dialog (its restyle is #105, still to do). The Team menu can already draw
a species as a white silhouette (the Pokedex tab's uncaught species), and Level Up already plays starbursts.

**Option a: a confirm ("Evolve Kadabra into Alakazam? This uses a Pokemon Box Link."), then an instant swap with a
starburst.** Safe and quick, and the confirm lists the items it will spend. Least to build. Little ceremony: the
biggest moment in a copy's life looks like a level up.

**Option b: the same confirm, then a short evolve sequence.** The two sprites flash back and forth as white
silhouettes, speeding up for about 2 to 3 seconds, then the new species appears with a starburst and a line such as
"Kadabra evolved into Alakazam!". This is the mainline moment, and it is what makes evolving feel like a reward. It
takes a new little animation piece (built from the library so #126 can reuse it) and a test that the save is written
before the animation, so closing the game mid-sequence never loses the evolution.

**Option c: no confirm, the sequence only.** The sequence acts as the moment of choice: mainline lets you press B to
cancel during it. That keeps the flow to one press, but a cancel during the animation is one more thing to build, and a
misclick on an item evolution spends the items unless the cancel works.

### D5. Picking a branch

**What it decides.** What the player sees when a copy has more than one possible next species. The spec's rule:
the requirements decide the branch, using an item counts as choosing that branch, and only when two or more branches
qualify at once does the player pick.

**Which 8b cases this really touches** (assuming D1 b; with D1 a only Cosmoem and the copy-data lines remain):

| Copy | Branches | What decides it |
|---|---|---|
| Wurmple, Tyrogue, Burmy, Espurr, Lechonk, Combee | 2 or 3 | the copy's own data or the roll (D6): never a pick |
| Slowpoke | Slowbro at OOR 37, or Slowking with a Box Link and King's Rock | both can be open at once: a pick |
| Poliwhirl | Politoed with Box Link and King's Rock (Poliwrath is a stone, #162) | one branch in 8b |
| Scyther | Scizor with Box Link and Metal Coat, or Kleavor with Black Augurite | a pick when you own both |
| Clamperl | Huntail or Gorebyss, each with a Box Link and its Deep Sea item | a pick when you own both |
| Applin | Flapple, Appletun or Dipplin, each with its apple | a pick among the apples you own |
| Charcadet | Armarouge or Ceruledge, each with its armor | a pick when you own both |
| Cosmoem (a legendary, Loop 6) | Solgaleo or Lunala, both at 53 (Sun vs Moon in mainline) | always a pick |

**Option a: one Evolve button; when two or more branches are open it opens a popup with one portrait per branch.**
Each portrait shows the species and what it costs ("uses Box Link + King's Rock"), and you click one. The panel stays
the same size whatever the line. It is one more popup to build, but it is also where D4's confirm can live (the pick is
the confirm).

**Option b: one Evolve button per open branch, in the panel itself** ("Evolve into Slowbro" / "Evolve into Slowking").
You see every choice without opening anything. But Applin needs three buttons and the panel is already full, and the
buttons' labels get long. With D2 b or c the not-yet branches would also need showing, so the panel could hold several
greyed buttons for one copy.

### D6. Wurmple (the only random line that changes the species)

**What it decides.** Whether a Wurmple's branch is luck at the moment you press, or a fact about that copy.

**Mainline.** It is fixed per Pokemon: a hidden number set when it is caught (the encryption constant in pokeapi's
condition) decides Silcoon or Cascoon. Nothing the player does changes it.

**Option a: rolled when you press Evolve, 50/50.** Simple and surprising. Nothing to show beforehand. With a confirm
first, the roll happens after you commit, so there is no way to retry it (the save is written as it evolves).

**Option b: fixed per copy, taken from its uid.** Each Wurmple copy is always the same branch, as in mainline. The
panel could then name the branch before you evolve ("Next: Silcoon at OOR 7"), which works with D2 b or c. Owning
two Wurmple copies becomes the way to get both lines. A test checks that the uids spread about half and half.

### D7. Nincada before #142

**What it decides.** What a Nincada does in the window between 8b shipping and #142 (Shedinja and Wonder Guard).

**Mainline.** Nincada at 20 becomes Ninjask, and if there is room in the party and a Poke Ball in the bag, a Shedinja
also appears. The spec keeps that: the Shedinja uses a Poke Ball from stock, and a full box or no ball blocks the
evolution.

**Option a: Nincada evolves to Ninjask only for now.** The line is playable at once. The cost: a Nincada evolved before
#142 never gives its Shedinja, since the Shedinja comes only at the moment of evolving. That copy's Shedinja is lost for
good unless #142 also hands one out to past evolutions, which would be a new rule.

**Option b: Nincada cannot evolve until #142 lands.** It shows as "not yet" (with D2's text: "Ninjask and Shedinja come
with a later update"), and its candy is kept. No Shedinja is ever lost, and #142 is the next issue after 8b and 8c on
this branch anyway, so the wait is short.

### D8. The regional-form evolutions (new, found while checking the data)

**What it decides.** Ten evolutions in pokeapi happen only from a regional form, and this game has no regional forms:
Perrserker (Galarian Meowth), Obstagoon (Galarian Linoone), Cursola (Galarian Corsola), Sirfetch'd (Galarian
Farfetch'd), Mr. Rime (Galarian Mr. Mime), Runerigus (Galarian Yamask), Sneasler (Hisuian Sneasel), Overqwil (Hisuian
Qwilfish), Basculegion (White-Striped Basculin) and Clodsire (Paldean Wooper).

**The gap.** Spec section 1 lists only Perrserker and Clodsire as "no route (need regional forms)". It does not mention
the other eight, and section 6 uses Runerigus as its example of a ready copy. So the spec says two things at once.

**Option a: all ten get no route for now, like Perrserker and Clodsire.** The spec's section 1 list grows to ten, and
section 6's example changes to another species. Nothing new is invented, and a later forms slice can give them back.

**Option b: the plain form gets the regional route.** A plain Yamask could become Runerigus (as well as Cofagrigus), a
plain Linoone could become Obstagoon, a plain Sneasel could become Sneasler by day, and so on. All ten become
reachable, but it invents routes that do not exist in mainline, and it turns five plain species into branch points
(Meowth, Yamask, Sneasel, Wooper, Qwilfish), each needing its own requirement rule. That is its own grilling, not an
8b side job.

**Option c: decide case by case** (for example, keep Runerigus because the spec names it, and leave out the rest). Say
which.

Whichever you pick, none of the ten is built in 8b: Runerigus, Basculegion, Sirfetch'd and Overqwil need in-run feats
(8c), and the rest have no route yet.
