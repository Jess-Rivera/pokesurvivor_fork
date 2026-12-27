# 140 - Evolution Items Build Plan (S9 of #128, 2026-11-29, BUILT 2026-11-29, awaiting Jess's feel test)

Opening agreed 2026-11-29 (goal, done, test on the issue). Rulings: decision
2026-11-29-140-pokemon-box-link-replaces-link-cable and decision 2026-11-29-140-evolution-items-shop-rulings. No code in
this plan. Principles: .claude/skills/coding-principles. Pre-run held items are #176.

## In one paragraph
A new account bag holds evolution items as counts on the save, the same shape as the Exp Candy bag. The Team Items tab
gains its own block of evolution item cards after the team items; Buy takes 100,000 PokeCoins and adds one, as often as
you like. Owned counts show on the owned panel's squares. Nothing spends them yet: #139 8b's Evolve button does, and
every one is used up there. Metal Coat and Razor Claw keep their run item ids, so #176 can share the stock later.

```mermaid
flowchart LR
  T["Evolution item table<br/>39 items: id, name, sprite, line"] --> Shop["Team Items tab<br/>own block of cards, Buy 100k"]
  Shop -->|"Buy: price off, +1"| Bag["Evolution item bag on the save<br/>id to count, absent = 0"]
  Bag --> Owned["Owned panel squares<br/>with the count"]
  Bag --> Evo["#139 8b Evolve<br/>uses up the Box Link and the item"]
  Bag -.->|"later, #176"| Held["pre-run held items<br/>(same ids for Metal Coat, Razor Claw)"]
```

## The items (39)

| Group | Items | Sprite |
|---|---|---|
| Trade | Pokemon Box Link | key-item.pokemon-box-link |
| Trade held | Metal Coat, Dragon Scale, King's Rock, Up-Grade, Dubious Disc, Prism Scale, Deep Sea Tooth, Deep Sea Scale, Protector, Electirizer, Magmarizer, Reaper Cloth, Whipped Dream | each item's own evo-item cell |
| Hold and level | Oval Stone, Razor Claw, Razor Fang | own evo-item cell |
| One-off | Shed Shell (Karrablast to Accelgor) | hold-item.shed-shell |
| Alcremie Sweets (7) | Strawberry, Berry, Love, Star, Clover, Flower, Ribbon Sweet | own evo-item cell |
| Use-items with a sprite | Tart Apple, Sweet Apple, Chipped Pot, Cracked Pot | own evo-item cell |
| Use-items with no sprite (10) | see the mail table | a mail cell |

Mail stand-ins (Jess asked for pairings by colour or name, 2026-11-29):

| Item | Mail | Why |
|---|---|---|
| Black Augurite | mail.bead-mail | dark slate with speckles, a black glassy mineral |
| Syrupy Apple | mail.glitter-mail | golden amber with a shine, like syrup |
| Auspicious Armor | mail.flame-mail | red, orange and gold, Armarouge |
| Malicious Armor | mail.space-mail | deep purple, Ceruledge's ghostly flames |
| Unremarkable Teacup | mail.thanks-mail | plain white with a little green |
| Masterpiece Teacup | mail.tropic-mail | green with ornate trim |
| Peat Block | mail.brick-mail | a brown earthy block |
| Metal Alloy | mail.steel-mail | grey metal, the name matches |
| Scroll of Darkness | mail.shadow-mail | dark, "shadow" for darkness |
| Scroll of Waters | mail.wave-mail | blue waves, the name matches |

Each card's line names what it evolves, for example "Onix into Steelix, Scyther into Scizor (with a Pokemon Box Link)".
Written by hand in English. Items that lead to the same Pokemon here (no alternate forms: the two Teacups, the two Pots,
the two Scrolls, the 7 Sweets) are all sold, and any one of a set works; the line says so.

Skipped on purpose: Sachet (Aromatisse is not in our dex); Galarica Cuff and Wreath (they start from Galarian Slowpoke, a
regional form the game does not have).

## Parts

| Part | Where | What changes | Reuses |
|---|---|---|---|
| A. Mail sprites in the index | tools/gen_pokesprite_index.py (its category list), then a regenerate of js/data/pokesprite-index.js | The mail category joins the categories the index keeps, so the 10 stand-ins can be drawn through the usual ps: icon names. Generated file, nothing hand-edited. | The existing generator and G.Icons |
| B. Item table and bag | new js/systems/evo-items.js (G.EvoItems), registered in dev.html right after candy.js | The 39 items (id, name, sprite, line) and one price constant, 100,000, named as the placeholder until the economy pass. The bag: owned count of an id; buy (refuses an unknown id or too few PokeCoins, else takes the price and adds one); a clean step for the save. An item's id is its pokeapi name without the hyphens, which gives Metal Coat and Razor Claw their run ids (metalcoat, razorclaw) for free. | G.Candy's bag shape and clean step; the PokeCoin check G.Items.buyTeamItem uses |
| C. Save field | js/core/db.js new save and migrate | A new evolution item bag, empty on a new save. An old save gets an empty one; clean drops unknown ids and anything not a whole number of 0 or more. No save version bump. | The candy field's pattern (newSave default, clean in migrate) |
| D. Team Items tab | js/ui/gacha-ui.js, the Team Items pane | After the team item cards, a small "Evolution Items" heading and the 39 cards in the same 3-column grid; their Buy stays after a purchase. The owned panel lists owned evolution items after the team items, each square with its count. The search bar finds both; its placeholder becomes "Search items". The empty-line text covers both kinds. A purchase asks first (the shared confirm), then saves and redraws, as team items do. The new Buys and squares join the cursor's list; an owned evolution square has its own cursor id so it never reads as a team item. | ItemCard, ownedSlots, the cursor, tooltips, buyItem's save and redraw, shortPrice, the "Unable to Afford" refusal |
| E. Changelog | js/data/changelog.js | One line: evolution items in the Team Items tab. | |

## Tests (written first, then the build)

| Test | Checks (relations, not copied numbers) |
|---|---|
| New docs/proposals/evo-items-harness.js (Node; a new system, so its own harness) | Every pokeapi evolution row whose result is in our dex, that needs an item (used or held) or a trade, and does not start from a regional form or need a classic stone, names an item the table sells; any trade row means the Box Link is sold. Every item in the table has a sprite cell in the index. Buy with enough coins takes exactly the price and adds exactly one; with too few it changes nothing; an unknown id changes nothing. An old save (no bag) migrates to an empty bag; a hand-edited bag loses unknown ids and bad counts; a round trip keeps the counts. |
| tools/smoke-ui.js, its Shop section (updated in place) | The Team Items tab shows an Evolution Items block with a card for every table item; two Buys add two and cost twice the price, and the card stays; the owned panel shows that item's square with its count; the stored save (localStorage) holds the count, so a reload keeps it (a real reload mid-section would break the checks after it; the harness round trip covers the load). The existing team item checks now count team item cards and squares only. |
| node tools/check.js, npm run format | As always. |

## Not built
Spending the items and the Evolve button (#139 8b). Pre-run held items (#176). Real prices (economy pass, #166 feeds it).
A new Shop tab or its icon (next Shop rework). Stones as gym drops (#162). Selling items back.

## Size and risk
gacha-ui.js grows from about 640 lines (stays under 1000). One new file (dev.html entry; the built bundle picks it up on
the next build). Risks: the owned panel's squares and the new Buys must join the cursor's list or keys skip them (the
smoke clicks; I check arrows in the headless run). 39 cards at 100,000 each make the left grid long; it already scrolls.

## As built (2026-11-29)
| Differs from the plan | Why |
|---|---|
| VerticalCard (panel.js) and ItemCard (menu-window-kit.js) take an optional className | the smoke tells the evolution cards apart by .shop-evo-card; attrs spread after class, so no other hook existed |
| Evolution Buys and squares have their own cursor ids (evo-sale-, evo-own-) | Metal Coat and Razor Claw share their ids with team items |
| The confirm and toast say "one Metal Coat", not "a" | no article helper exists ("a Electirizer"); a helper is the "A Adamant Eevee" small issue |
| The empty line now reads "No item matches."; "You own every team item." shows above the Evolution Items heading | the evolution items are always for sale |
| smoke-ui's "stored save" check reads the JSON copy commit writes | the smoke plays as a guest, whose save is never written to localStorage; the harness covers the load |
| smoke-ui empties the evolution bag after its #140 checks, and checks the arrows reach an owned evolution square | the older team item checks assume the first owned square is a team item |

Known: "Unremarkable Teacup" wraps to two lines on its card and overlaps the description (the only name that does).
