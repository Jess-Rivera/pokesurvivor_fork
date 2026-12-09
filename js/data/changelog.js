/* ============ changelog.js: the game's changes ============
 * The player-facing record of game changes and fixed bugs (nothing about servers or databases). No screen shows it
 * since the News screen went (#242); js/core/debug-run-trace.js reads the newest date as the build stamp.
 * The newest date, on top. In each date, by sections:
 *   new  what is new · chg  changes and tweaks · fix  fixed bugs
 * Each line in Spanish and English.
 */
G.CHANGELOG = [
  {
    d: '2026-12-09',
    title: ['The bond screen', 'The bond screen'],
    new: [
      [
        'You can now save a bond for later. Press B during a run, or pick the bond icon under your team in the pause menu, to use it.',
        'You can now save a bond for later. Press B during a run, or pick the bond icon under your team in the pause menu, to use it.',
      ],
      [
        'In the pause menu, Left moves to your team, where Up and Down change the Pokémon.',
        'In the pause menu, Left moves to your team, where Up and Down change the Pokémon.',
      ],
    ],
    chg: [
      [
        'The bond screen has a new look and asks before it bonds your moves. Anything that cannot bond tells you why when you pick it.',
        'The bond screen has a new look and asks before it bonds your moves. Anything that cannot bond tells you why when you pick it.',
      ],
      [
        'The bond screen now opens by itself only after you beat a gym. If a move you learn lets a Pokémon use a saved bond, a message tells you.',
        'The bond screen now opens by itself only after you beat a gym. If a move you learn lets a Pokémon use a saved bond, a message tells you.',
      ],
      [
        'A and D now move between the answers in every confirmation popup.',
        'A and D now move between the answers in every confirmation popup.',
      ],
    ],
  },
  {
    d: '2026-12-08',
    title: ['The level-up cards', 'The level-up cards'],
    chg: [
      [
        'The old Pokedex, News and Support screens are gone. The Pokedex tab in the Team menu replaces the old Pokedex, and Settings no longer has a Patch Notes row.',
        'The old Pokedex, News and Support screens are gone. The Pokedex tab in the Team menu replaces the old Pokedex, and Settings no longer has a Patch Notes row.',
      ],
      [
        'The level-up cards have a new look: three big cards in the same window as the run shops, each with its own icon and a colour for its family. Pick a Vitamin shows its stats as item cards in their stat colours.',
        'The level-up cards have a new look: three big cards in the same window as the run shops, each with its own icon and a colour for its family. Pick a Vitamin shows its stats as item cards in their stat colours.',
      ],
    ],
    fix: [
      [
        'The Reroll button on the level-up cards no longer disappears at 0 rerolls. Pressing it shows "No rerolls left", as in the run shops.',
        'The Reroll button on the level-up cards no longer disappears at 0 rerolls. Pressing it shows "No rerolls left", as in the run shops.',
      ],
    ],
  },
  {
    d: '2026-12-05',
    title: ['The run screen', 'The run screen'],
    new: [
      [
        'Settings > DPS Panel Position puts the DPS panel Below Roster, Next to Roster (the default), Below Weather Notice or Centered Right. The panel is also a little smaller.',
        'Settings > DPS Panel Position puts the DPS panel Below Roster, Next to Roster (the default), Below Weather Notice or Centered Right. The panel is also a little smaller.',
      ],
    ],
    chg: [
      [
        'The panel at the bottom centre has a new look. Your HP and EXP now share one bar above the moves, and the portrait no longer has an EXP ring. A Pokémon with two types shows both colours around its portrait.',
        'The panel at the bottom centre has a new look. Your HP and EXP now share one bar above the moves, and the portrait no longer has an EXP ring. A Pokémon with two types shows both colours around its portrait.',
      ],
      [
        'The moves you are not using are dimmed, so the active one stands out. Status and buff chips are smaller, and every chip and bar uses the new colours.',
        'The moves you are not using are dimmed, so the active one stands out. Status and buff chips are smaller, and every chip and bar uses the new colours.',
      ],
      [
        'When a hit takes HP off a bar, the lost piece now flashes white and falls away at once.',
        'When a hit takes HP off a bar, the lost piece now flashes white and falls away at once.',
      ],
      [
        'The team now sits in the top left of the run screen as a column of small circles, one per Pokémon in team order. Each shows its key, a short HP bar and any status, and the one on the field has the yellow ring.',
        'The team now sits in the top left of the run screen as a column of small circles, one per Pokémon in team order. Each shows its key, a short HP bar and any status, and the one on the field has the yellow ring.',
      ],
      [
        "A benched Pokémon's swap cooldown now clears off its circle clockwise, like a clock hand.",
        "A benched Pokémon's swap cooldown now clears off its circle clockwise, like a clock hand.",
      ],
      [
        'Both bags now sit in the bottom right, each as one row of icons: team items in the corner, berries above them. Their names and descriptions are in the pause menu.',
        'Both bags now sit in the bottom right, each as one row of icons: team items in the corner, berries above them. Their names and descriptions are in the pause menu.',
      ],
      [
        'The bottom left of the run screen is now free, so notices no longer cover your team.',
        'The bottom left of the run screen is now free, so notices no longer cover your team.',
      ],
    ],
  },
  {
    d: '2026-12-04',
    title: ['Toasts', 'Toasts'],
    chg: [
      [
        'Notices (toasts) are smaller, stay a little longer (5 s) and sit at the bottom left on every screen. Several can show at once: they stack with the newest in front, and none replaces another. Hover the stack to spread it out and keep it from going away. Click a toast to keep it open, press Escape to close it, or use its X.',
        'Notices (toasts) are smaller, stay a little longer (5 s) and sit at the bottom left on every screen. Several can show at once: they stack with the newest in front, and none replaces another. Hover the stack to spread it out and keep it from going away. Click a toast to keep it open, press Escape to close it, or use its X.',
      ],
      [
        'Pausing, the level-up cards and the other choice screens hold the toasts that were showing, and they carry on when the run resumes. A toast raised while you are paused still runs.',
        'Pausing, the level-up cards and the other choice screens hold the toasts that were showing, and they carry on when the run resumes. A toast raised while you are paused still runs.',
      ],
      [
        'A refusal such as Unable to Afford, an item a Pokemon cannot use or a key that cannot be bound now shows next to the button or Pokemon you pressed, for 1.5 s. Pressing it again restarts that one toast.',
        'A refusal such as Unable to Afford, an item a Pokemon cannot use or a key that cannot be bound now shows next to the button or Pokemon you pressed, for 1.5 s. Pressing it again restarts that one toast.',
      ],
      [
        'Back at the menu after a run, every "ready to evolve" notice shows at once, with the catch or keep-or-sell notice in front.',
        'Back at the menu after a run, every "ready to evolve" notice shows at once, with the catch or keep-or-sell notice in front.',
      ],
    ],
  },
  {
    d: '2026-11-30',
    title: ['The Items Bag', 'The Items Bag'],
    new: [
      [
        "Evolutions that need something in a run now work. Tangela, Yanma, Piloswine, Lickitung, Aipom and the other move evolutions need their move in the run's moveset (Sylveon: any Fairy-type move). Mantyke needs a Remoraid on the team and Pancham a Dark-type teammate (the bench counts). Sliggoo needs the rain, Pawmo 3 minutes of moving, Tandemaus a run at level 25 and Finizen a swap out and back in. Inkay now evolves at level 30. Hover a greyed Evolve to see what is needed. A Pokemon that becomes ready gets a toast when you return to the menu.",
        "Evolutions that need something in a run now work. Tangela, Yanma, Piloswine, Lickitung, Aipom and the other move evolutions need their move in the run's moveset (Sylveon: any Fairy-type move). Mantyke needs a Remoraid on the team and Pancham a Dark-type teammate (the bench counts). Sliggoo needs the rain, Pawmo 3 minutes of moving, Tandemaus a run at level 25 and Finizen a swap out and back in. Inkay now evolves at level 30. Hover a greyed Evolve to see what is needed. A Pokemon that becomes ready gets a toast when you return to the menu.",
      ],
      [
        "The Team menu now shows each Pokemon's friendship and fatigue. Friendship is the row of 8 hearts under the favorite and lock marks (hover it for the number), and fatigue is the grey bar right of Evolve, with a red tick at 80%. A Pokemon at 80% fatigue or more is exhausted, and a small down arrow marks its portrait everywhere it shows. The Bag button is now Bags.",
        "The Team menu now shows each Pokemon's friendship and fatigue. Friendship is the row of 8 hearts under the favorite and lock marks (hover it for the number), and fatigue is the grey bar right of Evolve, with a red tick at 80%. A Pokemon at 80% fatigue or more is exhausted, and a small down arrow marks its portrait everywhere it shows. The Bag button is now Bags.",
      ],
      [
        "The Team menu's EXP Bag button is now Bag: it opens the EXP Bag or the new Items Bag. The Items Bag holds what you buy in the Shop to use on a Pokemon. New fatigue items (Moomoo Milk, Lava Cookie and Old Gateau) sell in the Team Items tab and take 20, 30 or 50% off a Pokemon's fatigue: drag one onto a Pokemon (Shift: up to 10). Drop an evolution item on a Pokemon to evolve it with that item.",
        "The Team menu's EXP Bag button is now Bag: it opens the EXP Bag or the new Items Bag. The Items Bag holds what you buy in the Shop to use on a Pokemon. New fatigue items (Moomoo Milk, Lava Cookie and Old Gateau) sell in the Team Items tab and take 20, 30 or 50% off a Pokemon's fatigue: drag one onto a Pokemon (Shift: up to 10). Drop an evolution item on a Pokemon to evolve it with that item.",
      ],
    ],
  },
  {
    d: '2026-11-29',
    title: ['Evolution items and Evolve', 'Evolution items and Evolve'],
    new: [
      [
        'Pokemon can now evolve from the Team menu. The Evolve button beside Moves lights up when the selected Pokemon is ready; hover it while it is grey to see what is still missing. Most evolve by out-of-run level (Exp Candy), trade evolutions use a Pokemon Box Link (plus a held item for some), and the item evolutions use the items from the Shop. A green arrow marks every Pokemon that is ready, and a Pokemon with two ways to go lets you pick. Evolving keeps everything that Pokemon has: its IVs, EVs, nature, nickname, level and upgrades. Stone, friendship and other special evolutions come later.',
        'Pokemon can now evolve from the Team menu. The Evolve button beside Moves lights up when the selected Pokemon is ready; hover it while it is grey to see what is still missing. Most evolve by out-of-run level (Exp Candy), trade evolutions use a Pokemon Box Link (plus a held item for some), and the item evolutions use the items from the Shop. A green arrow marks every Pokemon that is ready, and a Pokemon with two ways to go lets you pick. Evolving keeps everything that Pokemon has: its IVs, EVs, nature, nickname, level and upgrades. Stone, friendship and other special evolutions come later.',
      ],
      [
        "The Shop's Team Items tab now sells evolution items: the Pokemon Box Link for trade evolutions, the held items some trades need (Metal Coat, King's Rock and the rest), and the items other Pokemon evolve with, such as the Sweets, the Apples, the Pots and the Teacups. Buy as many as you like; your Owned panel shows how many you have. They will be used by the Evolve button, coming soon.",
        "The Shop's Team Items tab now sells evolution items: the Pokemon Box Link for trade evolutions, the held items some trades need (Metal Coat, King's Rock and the rest), and the items other Pokemon evolve with, such as the Sweets, the Apples, the Pots and the Teacups. Buy as many as you like; your Owned panel shows how many you have. They will be used by the Evolve button, coming soon.",
      ],
    ],
    fix: [
      [
        "In the Team menu's Pokedex tab, selecting a Pokemon you have not caught no longer shows its picture; it stays a silhouette.",
        "In the Team menu's Pokedex tab, selecting a Pokemon you have not caught no longer shows its picture; it stays a silhouette.",
      ],
      [
        'A Shop card whose name takes two lines no longer draws it over its description.',
        'A Shop card whose name takes two lines no longer draws it over its description.',
      ],
    ],
  },
  {
    d: '2026-11-26',
    title: ['Pokemon upgrades', 'Pokemon upgrades'],
    new: [
      [
        "Each Pokemon you own can now be upgraded with PokeCoins: press Upgrade on a team slot. Raise any of its six base stats, its Critical Hit chance, its move cooldowns and its Regeneration (it heals on the field and on the bench), or buy a starting move choice. Hover a card to see what it gives. Prices follow the Pokemon's Base Stat Total, and more levels open as it levels up with candy. Upgrades stay with the Pokemon when it evolves.",
        "Each Pokemon you own can now be upgraded with PokeCoins: press Upgrade on a team slot. Raise any of its six base stats, its Critical Hit chance, its move cooldowns and its Regeneration (it heals on the field and on the bench), or buy a starting move choice. Hover a card to see what it gives. Prices follow the Pokemon's Base Stat Total, and more levels open as it levels up with candy. Upgrades stay with the Pokemon when it evolves.",
      ],
      [
        'In the upgrade window, the arrows beside the portrait (or Q and E, or the keys 1 to 6) switch to another Pokemon on your team.',
        'In the upgrade window, the arrows beside the portrait (or Q and E, or the keys 1 to 6) switch to another Pokemon on your team.',
      ],
    ],
    chg: [
      [
        'When the Pokemon you caught in a run do not all fit in your Pokebox, you now choose which to keep and which to sell. Make Room takes you to the Team menu to sell Pokemon from your boxes, then back to the list. If you close the game without choosing, they are sold.',
        'When the Pokemon you caught in a run do not all fit in your Pokebox, you now choose which to keep and which to sell. Make Room takes you to the Team menu to sell Pokemon from your boxes, then back to the list. If you close the game without choosing, they are sold.',
      ],
      [
        'The old upgrades (Vitality, Strength, Stride, Carapace, Wisdom, Fortune, Magnet, Card Reroll, Veto) no longer apply. Magnet, Card Reroll, Veto and a PokeCoin bonus will return as Character Upgrades.',
        'The old upgrades (Vitality, Strength, Stride, Carapace, Wisdom, Fortune, Magnet, Card Reroll, Veto) no longer apply. Magnet, Card Reroll, Veto and a PokeCoin bonus will return as Character Upgrades.',
      ],
    ],
  },
  {
    d: '2026-11-24',
    title: ['Give Exp Candy', 'Give Exp Candy'],
    new: [
      [
        "Exp Candy can be given in the Team menu. Level Up takes a Pokemon to its next level (Shift: 10 levels), and the EXP Bag's candy can be dragged onto any Pokemon you own (Shift: 10 at a time, Ctrl-click to gather a handful). An XP bar shows how far the next level is.",
        "Exp Candy can be given in the Team menu. Level Up takes a Pokemon to its next level (Shift: 10 levels), and the EXP Bag's candy can be dragged onto any Pokemon you own (Shift: 10 at a time, Ctrl-click to gather a handful). An XP bar shows how far the next level is.",
      ],
    ],
  },
  {
    d: '2026-11-23',
    title: ['New Team menu', 'New Team menu'],
    new: [
      [
        'A new Team menu: portraits in boxes, search, filters and many more sorts, a stat panel with IVs and EVs, and an animated background. Drag Pokemon, use 1 to 6, or lift and carry one with the keyboard. Team changes save at once; Back or Esc leaves, and Revert puts your team back as it was when you opened the menu.',
        'A new Team menu: portraits in boxes, search, filters and many more sorts, a stat panel with IVs and EVs, and an animated background. Drag Pokemon, use 1 to 6, or lift and carry one with the keyboard. Team changes save at once; Back or Esc leaves, and Revert puts your team back as it was when you opened the menu.',
      ],
      [
        'Two new settings: Team Menu Background (animated or static) and Level Up Starburst.',
        'Two new settings: Team Menu Background (animated or static) and Level Up Starburst.',
      ],
    ],
  },
  {
    d: '2026-11-22',
    title: ['Exp Candy drops', 'Exp Candy drops'],
    new: [
      [
        'Gym leaders, elites and UberElites now drop Exp Candy (XS, S, M, L and XL). It goes straight into your candy bag and stays there even if the run is lost. A message says what you got.',
        'Gym leaders, elites and UberElites now drop Exp Candy (XS, S, M, L and XL). It goes straight into your candy bag and stays there even if the run is lost. A message says what you got.',
      ],
    ],
    chg: [
      [
        'Elites and UberElites drop something different: coins, a Pokemon item, an Exp Candy, or a mix of them, with a small chance of a bigger candy. They no longer drop a guaranteed berry and ground item.',
        'Elites and UberElites drop something different: coins, a Pokemon item, an Exp Candy, or a mix of them, with a small chance of a bigger candy. They no longer drop a guaranteed berry and ground item.',
      ],
    ],
  },
  {
    d: '2026-11-21',
    title: [
      'A new look for the Poke Balls shop and the catch screen',
      'A new look for the Poke Balls shop and the catch screen',
    ],
    new: [
      [
        'Any Stage 1 Pokemon that can still evolve, from any region, can now be the Lost Pokemon, floating Pokemon included (like Gastly or Zubat). Floating ones follow you over rocks and walls, and on maps with water, swamp or ice they can wait for you or have their marker out on it.',
        'Any Stage 1 Pokemon that can still evolve, from any region, can now be the Lost Pokemon, floating Pokemon included (like Gastly or Zubat). Floating ones follow you over rocks and walls, and on maps with water, swamp or ice they can wait for you or have their marker out on it.',
      ],
      [
        "The catch screen has a new look: a clean window, the Pokemon's types on its frame (both, for a two-type Pokemon), belts like the Shop's and new buttons. Under the cursor a slot or a face shows a yellow ring.",
        "The catch screen has a new look: a clean window, the Pokemon's types on its frame (both, for a two-type Pokemon), belts like the Shop's and new buttons. Under the cursor a slot or a face shows a yellow ring.",
      ],
      [
        'The Poke Balls tab of the Shop has a new look: cleaner cards, new buttons, and belts with round slots for your balls. Under the cursor a slot shows a yellow ring.',
        'The Poke Balls tab of the Shop has a new look: cleaner cards, new buttons, and belts with round slots for your balls. Under the cursor a slot shows a yellow ring.',
      ],
    ],
    chg: [
      [
        'A Lost Pokemon\'s message now names its nature ("A Timid Eevee is lost!"), and all its messages are in English.',
        'A Lost Pokemon\'s message now names its nature ("A Timid Eevee is lost!"), and all its messages are in English.',
      ],
      [
        'Taking a Lost Pokemon home can now recruit it: 20% for a 1 star Pokemon, 12% for 2 star, 6% for 3 star. A recruit is held like a catch and joins your box when the run ends (kept when you fall, lost if you quit), with the nature its message named. It counts in Caught this run.',
        'Taking a Lost Pokemon home can now recruit it: 20% for a 1 star Pokemon, 12% for 2 star, 6% for 3 star. A recruit is held like a catch and joins your box when the run ends (kept when you fall, lost if you quit), with the nature its message named. It counts in Caught this run.',
      ],
      [
        'A throw now tells you how it went in a message at the bottom of the screen.',
        'A throw now tells you how it went in a message at the bottom of the screen.',
      ],
      [
        'Questions that would lose you something now start on the safe answer (Keep trying, Cancel), so a stray Enter loses nothing. Questions about buying start on Buy.',
        'Questions that would lose you something now start on the safe answer (Keep trying, Cancel), so a stray Enter loses nothing. Questions about buying start on Buy.',
      ],
      [
        'Questions and messages have a new clean look. With the mouse, a question shows no selected button; your first key press shows it.',
        'Questions and messages have a new clean look. With the mouse, a question shows no selected button; your first key press shows it.',
      ],
      [
        'In a run, a Pokemon with two types shows both colours on the frame of its team row.',
        'In a run, a Pokemon with two types shows both colours on the frame of its team row.',
      ],
      [
        'Unlocking a ball and buying a belt no longer ask first: like buying balls, they happen as soon as you press.',
        'Unlocking a ball and buying a belt no longer ask first: like buying balls, they happen as soon as you press.',
      ],
      [
        'A ball you cannot unlock yet keeps a bright button on its card, which tells you why when you press it.',
        'A ball you cannot unlock yet keeps a bright button on its card, which tells you why when you press it.',
      ],
      [
        'The Shop window has a thin clean frame and a new Exit button.',
        'The Shop window has a thin clean frame and a new Exit button.',
      ],
      [
        'Poke Balls now sit in the middle of their slots and cards, in the Shop and on the catch screen.',
        'Poke Balls now sit in the middle of their slots and cards, in the Shop and on the catch screen.',
      ],
      [
        'A move that raises every stat by the same amount now says so once: Ancient Power reads "10% team all stats +1".',
        'A move that raises every stat by the same amount now says so once: Ancient Power reads "10% team all stats +1".',
      ],
    ],
    fix: [
      [
        "The yellow ring's flicker as the cursor moves now passes behind the Poke Ball in its slot and behind a Pokemon's face.",
        "The yellow ring's flicker as the cursor moves now passes behind the Poke Ball in its slot and behind a Pokemon's face.",
      ],
      [
        'The ball no longer blinks out for a moment when you throw it.',
        'The ball no longer blinks out for a moment when you throw it.',
      ],
    ],
  },
  {
    d: '2026-11-18',
    title: ['Shorter Shop prices', 'Shorter Shop prices'],
    chg: [
      [
        'Shop buttons write prices of 1,000 and up short: Buy 9k, Unlock 15k, Buy 7.5k. The question before you buy still shows the whole price.',
        'Shop buttons write prices of 1,000 and up short: Buy 9k, Unlock 15k, Buy 7.5k. The question before you buy still shows the whole price.',
      ],
      [
        'The belt button on the Poke Balls tab now reads Belt 2 10k.',
        'The belt button on the Poke Balls tab now reads Belt 2 10k.',
      ],
      [
        "The EV screen's panel now has the same dark outline as the other windows.",
        "The EV screen's panel now has the same dark outline as the other windows.",
      ],
      [
        "Confirm windows now use the game's pixel-art look. Arrow keys pick the button, Enter or Space presses it, Esc cancels.",
        "Confirm windows now use the game's pixel-art look. Arrow keys pick the button, Enter or Space presses it, Esc cancels.",
      ],
    ],
    fix: [
      [
        'Poke Balls tab: the right column of ball cards is no longer cut off by the scroll bar.',
        'Poke Balls tab: the right column of ball cards is no longer cut off by the scroll bar.',
      ],
      [
        'TMs tab: the right column of TM cards is no longer cut off by the scroll bar.',
        'TMs tab: the right column of TM cards is no longer cut off by the scroll bar.',
      ],
    ],
  },
  {
    d: '2026-11-17',
    title: ['TMs for good', 'TMs for good'],
    new: [
      [
        'Poke Balls in the Shop: buy Poke Balls for your belt (Shift buys 10), unlock Great and Ultra Balls, and buy a second and third belt for six more balls each. A new ball goes into the first empty slot, and you can move your balls between slots by click, drag or Enter and Space. Balls you do not throw stay on your belt for the next run; runs no longer refill it for free. You can also sell a ball you hold back for half its price.',
        'Poke Balls in the Shop: buy Poke Balls for your belt (Shift buys 10), unlock Great and Ultra Balls, and buy a second and third belt for six more balls each. A new ball goes into the first empty slot, and you can move your balls between slots by click, drag or Enter and Space. Balls you do not throw stay on your belt for the next run; runs no longer refill it for free. You can also sell a ball you hold back for half its price.',
      ],
      [
        'TMs in the Shop: buy a TM with PokeCoins to teach one of your Pokemon a move for good. In every run after that, the Move Trainer can offer that move to it.',
        'TMs in the Shop: buy a TM with PokeCoins to teach one of your Pokemon a move for good. In every run after that, the Move Trainer can offer that move to it.',
      ],
    ],
    chg: [
      [
        'The TM Mart you find during a run is now the TR Shop. A move bought there is a TR and lasts that run only.',
        'The TM Mart you find during a run is now the TR Shop. A move bought there is a TR and lasts that run only.',
      ],
    ],
  },
  {
    d: '2026-11-16',
    title: ['A new catch screen', 'A new catch screen'],
    chg: [
      [
        'The catch screen has a new look. It shows a range for your catch chance instead of an exact number, and a ring around the Pokemon fills with every miss until it runs off. Your belt holds 6 Poke Balls, and two more belts are coming later. You can also see every one of that species you already own, with its IVs and EVs on hover. Arrow keys move a cursor, Enter selects or throws, and keys 1 to 6 throw from that slot.',
        'The catch screen has a new look. It shows a range for your catch chance instead of an exact number, and a ring around the Pokemon fills with every miss until it runs off. Your belt holds 6 Poke Balls, and two more belts are coming later. You can also see every one of that species you already own, with its IVs and EVs on hover. Arrow keys move a cursor, Enter selects or throws, and keys 1 to 6 throw from that slot.',
      ],
    ],
    fix: [
      [
        'Double-clicking a Poke Ball on the catch screen now throws it.',
        'Double-clicking a Poke Ball on the catch screen now throws it.',
      ],
    ],
  },
  {
    d: '2026-11-15',
    title: ['Speed and dodges', 'Speed and dodges'],
    new: [
      [
        'Catch Pokemon: beat the guard of a Pokemon that needs help, then walk up to it to open the catch screen. You start with 6 Poke Balls on your belt, refilled every run for now. Every throw uses a ball, and the more time you had left in the fight, the better your odds. Some natures run off after a single miss. Your catches join your Pokebox when the run ends, unless you end the run yourself.',
        'Catch Pokemon: beat the guard of a Pokemon that needs help, then walk up to it to open the catch screen. You start with 6 Poke Balls on your belt, refilled every run for now. Every throw uses a ball, and the more time you had left in the fight, the better your odds. Some natures run off after a single miss. Your catches join your Pokebox when the run ends, unless you end the run yourself.',
      ],
    ],
    chg: [
      [
        'The Pokemon gacha and its Pokeball and Master Ball tickets are gone. Everything that paid tickets now pays PokeCoins instead, and the Shop keeps its Team Items and Team Upgrades tabs. New saves also start fresh with this update, and your old save stays in this browser as a backup.',
        'The Pokemon gacha and its Pokeball and Master Ball tickets are gone. Everything that paid tickets now pays PokeCoins instead, and the Shop keeps its Team Items and Team Upgrades tabs. New saves also start fresh with this update, and your old save stays in this browser as a backup.',
      ],
      [
        "Silver is simpler: every Pokemon you defeat pays 1 Silver, and a run starts with none. Move prices no longer climb with your level or the clock. Instead each Pokemon's next move costs more the more slots it has filled, so filling out the whole team comes first: at the Move Trainer 60, 120, then 240, and 300 to replace a move. TMs cost more: 150, 300, 400, then 450.",
        "Silver is simpler: every Pokemon you defeat pays 1 Silver, and a run starts with none. Move prices no longer climb with your level or the clock. Instead each Pokemon's next move costs more the more slots it has filled, so filling out the whole team comes first: at the Move Trainer 60, 120, then 240, and 300 to replace a move. TMs cost more: 150, 300, 400, then 450.",
      ],
      [
        'Every Pokemon now moves at nearly the same speed, so slow starters like Turtwig and Bulbasaur can get away from early chasers. Speed now shows in your dodge instead: faster Pokemon get their dodge charges back sooner (about 6 s for the fastest, 9 s for the slowest).',
        'Every Pokemon now moves at nearly the same speed, so slow starters like Turtwig and Bulbasaur can get away from early chasers. Speed now shows in your dodge instead: faster Pokemon get their dodge charges back sooner (about 6 s for the fastest, 9 s for the slowest).',
      ],
      [
        'Each gym leader style now counts for more in what the leader chooses to do, so Brock and Misty play closer to their personalities.',
        'Each gym leader style now counts for more in what the leader chooses to do, so Brock and Misty play closer to their personalities.',
      ],
    ],
  },
  {
    d: '2026-11-14',
    title: ['Gym leader styles', 'Gym leader styles'],
    chg: [
      [
        'Brock and Misty now fight in their own styles. Brock stands his ground and throws rocks from range, hardens up early, rarely backs off or switches, and pushes harder for a moment when he drops to half health before digging back in. Misty presses the attack: she keeps firing, uses her speed to pick her angle and only backs off between shots, switches Pokemon more readily and reacts faster to your shots. Both get a little sharper every loop.',
        'Brock and Misty now fight in their own styles. Brock stands his ground and throws rocks from range, hardens up early, rarely backs off or switches, and pushes harder for a moment when he drops to half health before digging back in. Misty presses the attack: she keeps firing, uses her speed to pick her angle and only backs off between shots, switches Pokemon more readily and reacts faster to your shots. Both get a little sharper every loop.',
      ],
      [
        'Gym leaders no longer try to bait out your strongest move and punish its cooldown. That tactic is set aside until it is reworked.',
        'Gym leaders no longer try to bait out your strongest move and punish its cooldown. That tactic is set aside until it is reworked.',
      ],
      [
        'Brock and Misty now weigh their whole kit when they pick what to do: every rock or pulse of a spread shot, their upgrades and held items, their crits and their own defenses. They lean on their ranged moves more instead of walking in to tackle you.',
        'Brock and Misty now weigh their whole kit when they pick what to do: every rock or pulse of a spread shot, their upgrades and held items, their crits and their own defenses. They lean on their ranged moves more instead of walking in to tackle you.',
      ],
    ],
  },
  {
    d: '2026-11-13',
    title: ['EV screen', 'EV screen'],
    new: [
      [
        "New EV screen after Learn from the Loss, in the pause menu's style: your team's portraits across the top, every stat in its own row, each Pokemon's EVs in white and what you add in yellow. Click + for 1 EV, Shift-click for 10, or hold it to keep adding. Learn saves them; Go Home discards them.",
        "New EV screen after Learn from the Loss, in the pause menu's style: your team's portraits across the top, every stat in its own row, each Pokemon's EVs in white and what you add in yellow. Click + for 1 EV, Shift-click for 10, or hold it to keep adding. Learn saves them; Go Home discards them.",
      ],
    ],
    chg: [
      [
        "Messages that pop up at the bottom of the screen use the main menu's look now: a dark panel with the teal edge of the menu's top and bottom bars, red for bad news. After Learn, the EV screen says Lessons Learned, Returning Home for a moment before taking you back.",
        "Messages that pop up at the bottom of the screen use the main menu's look now: a dark panel with the teal edge of the menu's top and bottom bars, red for bad news. After Learn, the EV screen says Lessons Learned, Returning Home for a moment before taking you back.",
      ],
      [
        'Misty and Brock sometimes misjudge a plan now, and are a little less sure their own shots will land, so they play a touch more carefully.',
        'Misty and Brock sometimes misjudge a plan now, and are a little less sure their own shots will land, so they play a touch more carefully.',
      ],
    ],
    fix: [
      [
        'Pop-up messages no longer slide in from the right and jump to the middle: they appear centred.',
        'Pop-up messages no longer slide in from the right and jump to the middle: they appear centred.',
      ],
    ],
  },
  {
    d: '2026-11-12',
    title: ['Vignette setting', 'Vignette setting'],
    new: [
      [
        "New End Run screen: EXPEDITION OVER with Run Review and Learn from the Loss (or Return Home when there are no EVs to give). Run Review opens the pause menu one last time, read only: Run Info, every Pokemon's page and the team.",
        "New End Run screen: EXPEDITION OVER with Run Review and Learn from the Loss (or Return Home when there are no EVs to give). Run Review opens the pause menu one last time, read only: Run Info, every Pokemon's page and the team.",
      ],
      [
        'New Graphics setting: Vignette (on or off). It darkens the screen edges in a run and on the menu. It now starts off, which keeps the edges clear and can raise the frame rate on slower machines. Fog still dims the edges either way.',
        'New Graphics setting: Vignette (on or off). It darkens the screen edges in a run and on the menu. It now starts off, which keeps the edges clear and can raise the frame rate on slower machines. Fog still dims the edges either way.',
      ],
      [
        'New in the pause menu: the Run Info panel on the left. It shows your progress, combat numbers, faints, the statuses you inflicted, loot, EVs earned and your Region Best.',
        'New in the pause menu: the Run Info panel on the left. It shows your progress, combat numbers, faints, the statuses you inflicted, loot, EVs earned and your Region Best.',
      ],
      [
        'Region Best: your furthest run in each region is kept, and Run Info shows your pace against it, ahead or behind, gym by gym.',
        'Region Best: your furthest run in each region is kept, and Run Info shows your pace against it, ahead or behind, gym by gym.',
      ],
      [
        "New in the pause menu: each Pokemon's page has a Run Stats box with its kills, time on the field, damage and share of the team's, best hit, super effective share, damage taken and healed, faints, time fainted, statuses inflicted and burn or poison damage. Hover Statuses to see each kind.",
        "New in the pause menu: each Pokemon's page has a Run Stats box with its kills, time on the field, damage and share of the team's, best hit, super effective share, damage taken and healed, faints, time fainted, statuses inflicted and burn or poison damage. Hover Statuses to see each kind.",
      ],
      [
        'New in the pause menu: each Pokemon\'s page has a Cards Taken box listing the upgrade cards that work on that Pokemon and how many times you picked each. Hover a move to see exactly what your cards changed on it, for example "cd 1.2 s to 0.92 s", with (max) where a card has hit its limit. Hover Stat Climb Speed, Stat Change Duration or Bench Regeneration to see their real numbers.',
        'New in the pause menu: each Pokemon\'s page has a Cards Taken box listing the upgrade cards that work on that Pokemon and how many times you picked each. Hover a move to see exactly what your cards changed on it, for example "cd 1.2 s to 0.92 s", with (max) where a card has hit its limit. Hover Stat Climb Speed, Stat Change Duration or Bench Regeneration to see their real numbers.',
      ],
    ],
    chg: [
      [
        'Quitting a run (End Run in the pause menu) no longer gives EVs. Only a run that ends with your team down lets you Learn from the Loss.',
        'Quitting a run (End Run in the pause menu) no longer gives EVs. Only a run that ends with your team down lets you Learn from the Loss.',
      ],
      ['The vignette is cheaper to draw when it is on.', 'The vignette is cheaper to draw when it is on.'],
      ["The pause menu's scroll bars can now be dragged.", "The pause menu's scroll bars can now be dragged."],
      [
        "The pause menu's move tooltip is wider, so long lines wrap less.",
        "The pause menu's move tooltip is wider, so long lines wrap less.",
      ],
      [
        'The pause menu now holds the game still behind it, so it stays smooth on slower machines.',
        'The pause menu now holds the game still behind it, so it stays smooth on slower machines.',
      ],
      [
        "The pause menu's team panel is just the six cards now, with no box behind them.",
        "The pause menu's team panel is just the six cards now, with no box behind them.",
      ],
      [
        'Burn and poison damage on enemies now counts for the Pokemon that inflicted it: it shows in the DPS panel and in your team damage, so status teams read higher than before.',
        'Burn and poison damage on enemies now counts for the Pokemon that inflicted it: it shows in the DPS panel and in your team damage, so status teams read higher than before.',
      ],
    ],
    fix: [
      [
        "The pause menu's grids (the pockets and the team cards) show again.",
        "The pause menu's grids (the pockets and the team cards) show again.",
      ],
      [
        'Pause menu tooltips are always on top now: a move near the bottom of the list no longer shows its tooltip under the team cards.',
        'Pause menu tooltips are always on top now: a move near the bottom of the list no longer shows its tooltip under the team cards.',
      ],
    ],
  },
  {
    d: '2026-11-11',
    title: ['Buffs join your status chips', 'Buffs join your status chips'],
    chg: [
      [
        'Upgrade cards have clearer names, and each card now says what it does in one line. Cooldown Down is now Attack Speed Up, Gate Reduction is Stat Climb Speed Up and Delay Down is Impact Speed Up, so their numbers are exactly true. Other renames: Size Up, Width Up, Range Up, Lifetime Up, Projectile Count Up, Projectile Speed Up, Chain Hops Up, Bench Regeneration Up, Stat Change Duration Up, Recoil Reduction and Pick a Vitamin. Capped cards say how many times you can take them.',
        'Upgrade cards have clearer names, and each card now says what it does in one line. Cooldown Down is now Attack Speed Up, Gate Reduction is Stat Climb Speed Up and Delay Down is Impact Speed Up, so their numbers are exactly true. Other renames: Size Up, Width Up, Range Up, Lifetime Up, Projectile Count Up, Projectile Speed Up, Chain Hops Up, Bench Regeneration Up, Stat Change Duration Up, Recoil Reduction and Pick a Vitamin. Capped cards say how many times you can take them.',
      ],
      [
        'Damage Up is now All Damage Up at +5% per pick (was +10%). The type Damage cards stay at +15% and still add with it. Brock keeps the same damage as before.',
        'Damage Up is now All Damage Up at +5% per pick (was +10%). The type Damage cards stay at +15% and still add with it. Brock keeps the same damage as before.',
      ],
      [
        'The DPS panel now lists each upgrade card with how many times you picked it ("Attack Speed Up x3"), and Vitamins by name ("Protein x2").',
        'The DPS panel now lists each upgrade card with how many times you picked it ("Attack Speed Up x3"), and Vitamins by name ("Protein x2").',
      ],
      [
        'The coloured rings around your feet for team stat boosts are gone: the rising stat effect on your Pokémon and the new chips already show them, and regeneration shows as its REG chip.',
        'The coloured rings around your feet for team stat boosts are gone: the rising stat effect on your Pokémon and the new chips already show them, and regeneration shows as its REG chip.',
      ],
      [
        'Your status chips above the HP bar now show everything timed on your team in two bands. The lower band is what is hurting you: your status, then any lowered stats (ATK, DEF, SPA, SPD, SPE). The band above it is what is helping: raised stats, REG for regeneration, the berries by name (KEE, MAR, LAN, PIN, and one chip per type-guard berry in its type colour) and the altar power (FRY, THN, MAG, HST). Each has a timer bar. The Shake Off prompt moved up above them.',
        'Your status chips above the HP bar now show everything timed on your team in two bands. The lower band is what is hurting you: your status, then any lowered stats (ATK, DEF, SPA, SPD, SPE). The band above it is what is helping: raised stats, REG for regeneration, the berries by name (KEE, MAR, LAN, PIN, and one chip per type-guard berry in its type colour) and the altar power (FRY, THN, MAG, HST). Each has a timer bar. The Shake Off prompt moved up above them.',
      ],
    ],
  },
  {
    d: '2026-11-10',
    title: ['A new gym leader bar', 'A new gym leader bar'],
    new: [
      [
        'The arrows pointing you to the gym gate (blue) and the Move Trainer and TM Mart (orange) are now big chevrons that snap apart toward the target, strain to hold, and slide back together. Once the building is on screen, a name label over its roof replaces the bouncing arrow ("Gym Leader Brock").',
        'The arrows pointing you to the gym gate (blue) and the Move Trainer and TM Mart (orange) are now big chevrons that snap apart toward the target, strain to hold, and slide back together. Once the building is on screen, a name label over its roof replaces the bouncing arrow ("Gym Leader Brock").',
      ],
      [
        "Top left of the screen: a new DPS panel. It names the Pokémon on the field, shows your team's damage per second over the last 5 seconds, and draws a 30 second graph in each Pokémon's type colour, with a tick where you swapped. Below it, every upgrade card you have picked this run. Settings > DPS Panel turns it off, and DPS Panel Opacity makes it fainter or stronger.",
        "Top left of the screen: a new DPS panel. It names the Pokémon on the field, shows your team's damage per second over the last 5 seconds, and draws a 30 second graph in each Pokémon's type colour, with a tick where you swapped. Below it, every upgrade card you have picked this run. Settings > DPS Panel turns it off, and DPS Panel Opacity makes it fainter or stronger.",
      ],
      [
        'Top right of the screen: the World Level, your region and the map you are on. When weather rolls in, a card slides in with its icon and what it does, and a Clear Sky card follows when it passes. Your kill count sits at the top centre and hides during gym fights.',
        'Top right of the screen: the World Level, your region and the map you are on. When weather rolls in, a card slides in with its icon and what it does, and a Clear Sky card follows when it passes. Your kill count sits at the top centre and hides during gym fights.',
      ],
      [
        'Levelling up now rattles your level number while you keep playing; a moment later the upgrade cards pop up with a burst of confetti.',
        'Levelling up now rattles your level number while you keep playing; a moment later the upgrade cards pop up with a burst of confetti.',
      ],
      [
        "Gym fights have a new leader bar at the top: \"Brock's Geodude\" and its level above a Black 2 style HP bar, and the leader's team as portrait circles below it. The Pokémon on the field has a ring in the gym's colour.",
        "Gym fights have a new leader bar at the top: \"Brock's Geodude\" and its level above a Black 2 style HP bar, and the leader's team as portrait circles below it. The Pokémon on the field has a ring in the gym's colour.",
      ],
      [
        'Each hit cuts the lost HP off the bar: the piece hangs for a moment so you can see how much you took, then falls away. Heals grow the bar back.',
        'Each hit cuts the lost HP off the bar: the piece hangs for a moment so you can see how much you took, then falls away. Heals grow the bar back.',
      ],
      [
        "A new panel at the bottom of the screen: your Pokemon's portrait inside its experience ring, a Black 2 style HP bar with your HP, your level, your held item and your Silver.",
        "A new panel at the bottom of the screen: your Pokemon's portrait inside its experience ring, a Black 2 style HP bar with your HP, your level, your held item and your Silver.",
      ],
      [
        "Your four moves sit in Black 2 style move buttons with their type's colour, bonded moves side by side in one button; your status shows as a Black 2 tag, and the Shake Off prompt flashes above your HP bar.",
        "Your four moves sit in Black 2 style move buttons with their type's colour, bonded moves side by side in one button; your status shows as a Black 2 tag, and the Shake Off prompt flashes above your HP bar.",
      ],
    ],
  },
  {
    d: '2026-11-09',
    title: ['A new title font', 'A new title font'],
    chg: [
      [
        'The menu and login titles now use the Michroma font, which the game is free to share.',
        'The menu and login titles now use the Michroma font, which the game is free to share.',
      ],
    ],
  },
  {
    d: '2026-11-08',
    title: ['Leaders that think', 'Leaders that think'],
    new: [
      [
        'Misty and Brock now dodge your attacks, the same dodge you have: two charges, and a short moment to react, so they will not dodge everything. They dodge sideways, toward open floor.',
        'Misty and Brock now dodge your attacks, the same dodge you have: two charges, and a short moment to react, so they will not dodge everything. They dodge sideways, toward open floor.',
      ],
      [
        'From loop 2 they also switch Pokémon on their own, with your swap rules: when the matchup turns against them, when their Pokémon is asleep or frozen, or to save one at low health. Each Pokémon stays out at least 8 seconds first, and you see the ring and "Misty switches to Seel!".',
        'From loop 2 they also switch Pokémon on their own, with your swap rules: when the matchup turns against them, when their Pokémon is asleep or frozen, or to save one at low health. Each Pokémon stays out at least 8 seconds first, and you see the ring and "Misty switches to Seel!".',
      ],
      [
        'A leader Pokémon that faints on the bench (to a burn or poison) now counts as your kill.',
        'A leader Pokémon that faints on the bench (to a burn or poison) now counts as your kill.',
      ],
    ],
  },
  {
    d: '2026-11-07',
    title: ['Misty, rebuilt', 'Misty, rebuilt'],
    chg: [
      [
        'Brock now fights the way Misty does: one move at a time, his own team from loop 2, and the same rules for sleep and freeze. Touching him no longer hurts you, and he no longer enrages. His health is tuned to about the same fight length as before.',
        'Brock now fights the way Misty does: one move at a time, his own team from loop 2, and the same rules for sleep and freeze. Touching him no longer hurts you, and he no longer enrages. His health is tuned to about the same fight length as before.',
      ],
      [
        'Misty now uses one move at a time, like you, and switches between them as the fight goes. You can see each switch by the colored ring around her. While she has a close-range move like Tackle selected she takes a little less damage, the same as you, and a flinch now resets her selected move.',
        'Misty now uses one move at a time, like you, and switches between them as the fight goes. You can see each switch by the colored ring around her. While she has a close-range move like Tackle selected she takes a little less damage, the same as you, and a flinch now resets her selected move.',
      ],
      [
        'Misty now builds her team the way you build yours. She carries a Zinc, so your special attacks hit her a little softer, and she has a bit less HP to make up for it. She no longer enrages: no countdown, and her hits stay the same strength for the whole fight.',
        'Misty now builds her team the way you build yours. She carries a Zinc, so your special attacks hit her a little softer, and she has a bit less HP to make up for it. She no longer enrages: no countdown, and her hits stay the same strength for the whole fight.',
      ],
      [
        'Beating a gym now says "Gym Leader Misty Defeated!" (or Brock, and so on) instead of naming one of their Pokémon.',
        'Beating a gym now says "Gym Leader Misty Defeated!" (or Brock, and so on) instead of naming one of their Pokémon.',
      ],
    ],
    new: [
      [
        'Misty can now send out a team, one Pokémon at a time, with a pip for each above her health bar. Only from loop 2, which is not in the game yet.',
        'Misty can now send out a team, one Pokémon at a time, with a pip for each above her health bar. Only from loop 2, which is not in the game yet.',
      ],
    ],
    fix: [
      [
        'Misty no longer catches on the arena edge or a pillar. When she gets stuck she steps around it, toward the side with room.',
        'Misty no longer catches on the arena edge or a pillar. When she gets stuck she steps around it, toward the side with room.',
      ],
    ],
  },
  {
    d: '2026-11-06',
    title: ['Type matchups', 'Type matchups'],
    chg: [
      [
        'Misty now fights by the same rules as you. Touching her no longer hurts, and your status moves hold her differently: sleep and freeze last longer than before, but she shakes them off, and Trap no longer roots her. Other gyms follow later.',
        'Misty now fights by the same rules as you. Touching her no longer hurts, and your status moves hold her differently: sleep and freeze last longer than before, but she shakes them off, and Trap no longer roots her. Other gyms follow later.',
      ],
      [
        'Type matchups now follow the main games: super effective hits do x2, not very effective x0.5, and a type that is immune takes no damage at all (a grey Immune shows). Two weaknesses stack to x4.',
        'Type matchups now follow the main games: super effective hits do x2, not very effective x0.5, and a type that is immune takes no damage at all (a grey Immune shows). Two weaknesses stack to x4.',
      ],
      [
        'The same-type attack bonus (x1.5) now applies to everyone: wild Pokemon and gym leaders get it too. Wild attacks were lowered to match, so wild hits land about as hard as before.',
        'The same-type attack bonus (x1.5) now applies to everyone: wild Pokemon and gym leaders get it too. Wild attacks were lowered to match, so wild hits land about as hard as before.',
      ],
      [
        'Dragon Rage, Night Shade and Fissure now miss Pokemon immune to their type (Fairy, Normal and Flying).',
        'Dragon Rage, Night Shade and Fissure now miss Pokemon immune to their type (Fairy, Normal and Flying).',
      ],
    ],
  },
  {
    d: '2026-11-05',
    title: ['PokeSwarm login', 'PokeSwarm login'],
    new: [
      [
        'New players now pick a region and start with its three starters (Grass leads, then Fire and Water). The personality quiz is gone from the first screens.',
        'New players now pick a region and start with its three starters (Grass leads, then Fire and Water). The personality quiz is gone from the first screens.',
      ],
    ],
    chg: [
      [
        "The login screen now says PokeSwarm, in the main menu's title font. The old subtitle and the old official-site line are gone.",
        "The login screen now says PokeSwarm, in the main menu's title font. The old subtitle and the old official-site line are gone.",
      ],
    ],
    fix: [
      [
        'Tab now moves between the name and password fields. Space and the arrow keys also work normally in every text field.',
        'Tab now moves between the name and password fields. Space and the arrow keys also work normally in every text field.',
      ],
    ],
  },
  {
    d: '2026-11-05',
    title: ['Moves from shops', 'Moves from shops'],
    chg: [
      [
        'Level-ups no longer offer New Move cards. New moves now come from the Move Trainer and TM Mart.',
        'Level-ups no longer offer New Move cards. New moves now come from the Move Trainer and TM Mart.',
      ],
    ],
  },
  {
    d: '2026-11-05',
    title: ['Shop rerolls', 'Shop rerolls'],
    new: [
      [
        'Each Move Trainer and TM Mart now has a free Reroll (R): new moves for the Pokemon you are shopping for, or 4 new TMs.',
        'Each Move Trainer and TM Mart now has a free Reroll (R): new moves for the Pokemon you are shopping for, or 4 new TMs.',
      ],
    ],
    chg: [
      [
        'Move bans from the old Ban upgrade no longer apply. On the Upgrades screen, Card Banish is now Shop Rerolls.',
        'Move bans from the old Ban upgrade no longer apply. On the Upgrades screen, Card Banish is now Shop Rerolls.',
      ],
    ],
  },
  {
    d: '2026-11-05',
    title: ['Move Trainer and TM Mart open', 'Move Trainer and TM Mart open'],
    new: [
      [
        'Walk into a Move Trainer to buy moves your Pokemon can learn, or into a TM Mart to buy TMs, with Silver. Pick any Pokemon on your team to shop for. Every purchase asks you to confirm first. With all slots full you choose a move to forget, or cancel. Bonded moves are fixed and cannot be forgotten.',
        'Walk into a Move Trainer to buy moves your Pokemon can learn, or into a TM Mart to buy TMs, with Silver. Pick any Pokemon on your team to shop for. Every purchase asks you to confirm first. With all slots full you choose a move to forget, or cancel. Bonded moves are fixed and cannot be forgotten.',
      ],
    ],
  },
  {
    d: '2026-11-05',
    title: ['Shops on the map', 'Shops on the map'],
    new: [
      [
        'A Move Trainer and a TM Mart now appear on the map at 2:00, and again 90 seconds after each gym. They stay for one minute, and red arrows show the way. Their shop screens are coming soon.',
        'A Move Trainer and a TM Mart now appear on the map at 2:00, and again 90 seconds after each gym. They stay for one minute, and red arrows show the way. Their shop screens are coming soon.',
      ],
    ],
    chg: [
      [
        'The arrow to an open gym now floats next to your Pokemon instead of sitting at the edge of the screen.',
        'The arrow to an open gym now floats next to your Pokemon instead of sitting at the edge of the screen.',
      ],
    ],
  },
  {
    d: '2026-11-05',
    title: ['Silver', 'Silver'],
    new: [
      [
        'Silver: a new coin for the current run, shown in the top-left corner. Every run starts with 100 and each defeated enemy adds more, a little more the longer the run goes. It is saved for the coming Move Shop and does not change the PokeCoins you earn.',
        'Silver: a new coin for the current run, shown in the top-left corner. Every run starts with 100 and each defeated enemy adds more, a little more the longer the run goes. It is saved for the coming Move Shop and does not change the PokeCoins you earn.',
      ],
    ],
  },
  {
    d: '2026-11-04',
    title: ['Over 100 new moves', 'Over 100 new moves'],
    new: [
      [
        'Every imported move can now reach your team. Each Pokemon learns the moves it learns in the main games, from any game, instead of a pool based on its type.',
        'Every imported move can now reach your team. Each Pokemon learns the moves it learns in the main games, from any game, instead of a pool based on its type.',
      ],
    ],
    chg: [
      [
        'Searching a move on the Pokedex and Team screens now finds the Pokemon that really learn it.',
        'Searching a move on the Pokedex and Team screens now finds the Pokemon that really learn it.',
      ],
    ],
  },
  {
    d: '2026-11-04',
    title: ['Playtest balance', 'Playtest balance'],
    chg: [
      [
        'Hyper Voice, Earthquake, Dark Pulse, Bulldoze, Growl, Leer, Tail Whip and Flamethrower now reach less far.',
        'Hyper Voice, Earthquake, Dark Pulse, Bulldoze, Growl, Leer, Tail Whip and Flamethrower now reach less far.',
      ],
      [
        'Area Up now adds the same share of covered area to every move, so round moves no longer gain far more than beams. Melee moves gain less reach from it too.',
        'Area Up now adds the same share of covered area to every move, so round moves no longer gain far more than beams. Melee moves gain less reach from it too.',
      ],
      [
        'Wild Pokemon drop items, Berries, magnets and especially bombs less often.',
        'Wild Pokemon drop items, Berries, magnets and especially bombs less often.',
      ],
    ],
  },
  {
    d: '2026-11-04',
    title: ['Sell many at once', 'Sell many at once'],
    new: [
      [
        'On the Team screen, press Select in a box to tick Pokemon and sell them together. Select repeats ticks every extra copy of a species in that box and keeps the best one (on your team, locked, favorite, best IVs, then the oldest). Team, locked and favorite Pokemon are never sold in a batch.',
        'On the Team screen, press Select in a box to tick Pokemon and sell them together. Select repeats ticks every extra copy of a species in that box and keeps the best one (on your team, locked, favorite, best IVs, then the oldest). Team, locked and favorite Pokemon are never sold in a batch.',
      ],
      [
        'After a pull, Sell repeats sells every 1 to 3 star repeat that is not shiny in one click.',
        'After a pull, Sell repeats sells every 1 to 3 star repeat that is not shiny in one click.',
      ],
      [
        'Your Pokemon now earn EVs. Every enemy you defeat adds a little to six EV banks, one per stat, by its species (gym Pokemon give the most, elites more than wild ones, shinies double). At the end of a run you give the whole EVs to your team, up to 252 in a stat and 510 per Pokemon. EVs raise stats for good; whatever you do not give is lost.',
        'Your Pokemon now earn EVs. Every enemy you defeat adds a little to six EV banks, one per stat, by its species (gym Pokemon give the most, elites more than wild ones, shinies double). At the end of a run you give the whole EVs to your team, up to 252 in a stat and 510 per Pokemon. EVs raise stats for good; whatever you do not give is lost.',
      ],
      [
        "The Team screen shows each Pokemon's EVs under Weight, and selling a Pokemon with EVs warns you first.",
        "The Team screen shows each Pokemon's EVs under Weight, and selling a Pokemon with EVs warns you first.",
      ],
    ],
    chg: [
      [
        "Every Pokemon's IVs and nature now change its stats in a run, like the main games. Each IV adds to its stat as you level up, and a nature raises one stat by 10% and lowers another by 10% (never HP). Speed IVs and nature change how fast you move.",
        "Every Pokemon's IVs and nature now change its stats in a run, like the main games. Each IV adds to its stat as you level up, and a nature raises one stat by 10% and lowers another by 10% (never HP). Speed IVs and nature change how fast you move.",
      ],
    ],
  },
  {
    d: '2026-11-04',
    title: ['Nicknames and box filters', 'Nicknames and box filters'],
    new: [
      [
        'Give a Pokemon in your box a nickname: click its name (or the pencil) on the Team screen, type up to 16 letters, press Enter. Esc cancels; an empty name goes back to the species name.',
        'Give a Pokemon in your box a nickname: click its name (or the pencil) on the Team screen, type up to 16 letters, press Enter. Esc cancels; an empty name goes back to the species name.',
      ],
      [
        'Two new filters after BST on the Team screen: show only your favorites, or only your locked Pokemon (both on shows either).',
        'Two new filters after BST on the Team screen: show only your favorites, or only your locked Pokemon (both on shows either).',
      ],
    ],
  },
  {
    d: '2026-11-04',
    title: ['Lock and favorite your Pokemon', 'Lock and favorite your Pokemon'],
    new: [
      [
        'Lock a Pokemon in your box and it can never be sold; you can still move it and put it on your team. Mark a favorite with the heart. Both show on the box cell.',
        'Lock a Pokemon in your box and it can never be sold; you can still move it and put it on your team. Mark a favorite with the heart. Both show on the box cell.',
      ],
    ],
  },
  {
    d: '2026-11-04',
    title: ['Full boxes', 'Full boxes'],
    new: [
      [
        'If your boxes do not have room for a whole pull, the Shop warns you first. You can still pull: whatever does not fit is sold right away at its sell price, and still counts in your Pokedex.',
        'If your boxes do not have room for a whole pull, the Shop warns you first. You can still pull: whatever does not fit is sold right away at its sell price, and still counts in your Pokedex.',
      ],
      [
        'When a pull does not fit, new Pokemon get the free places first, then shinies, then the rarest.',
        'When a pull does not fit, new Pokemon get the free places first, then shinies, then the rarest.',
      ],
      [
        'A Pokemon you rescue or catch as a shiny while your boxes are full is sold right away too, and the PokéCoins are yours.',
        'A Pokemon you rescue or catch as a shiny while your boxes are full is sold right away too, and the PokéCoins are yours.',
      ],
    ],
  },
  {
    d: '2026-11-04',
    title: ['Sell your Pokemon', 'Sell your Pokemon'],
    new: [
      [
        'Sell a Pokemon from your box on the Team screen (pick it, then Sell under its moves), or sell a repeat straight from its card after a pull. Prices by rarity: 15, 30, 60, 120 and 300 PokéCoins, three times that for a shiny.',
        'Sell a Pokemon from your box on the Team screen (pick it, then Sell under its moves), or sell a repeat straight from its card after a pull. Prices by rarity: 15, 30, 60, 120 and 300 PokéCoins, three times that for a shiny.',
      ],
      [
        'A Pokemon on your team cannot be sold. Selling your last one of a species keeps it in your Pokedex.',
        'A Pokemon on your team cannot be sold. Selling your last one of a species keeps it in your Pokedex.',
      ],
    ],
  },
  {
    d: '2026-11-04',
    title: ['Every Pokemon you get is kept', 'Every Pokemon you get is kept'],
    chg: [
      [
        'Every Pokemon you pull, rescue or defeat as a shiny now goes into your box as its own Pokemon, repeats included. Repeats no longer turn into PokéCoins (that includes the +150 for a rescue and +300 for a wild shiny you already had).',
        'Every Pokemon you pull, rescue or defeat as a shiny now goes into your box as its own Pokemon, repeats included. Repeats no longer turn into PokéCoins (that includes the +150 for a rescue and +300 for a wild shiny you already had).',
      ],
      [
        'A repeat shiny from the Shop now stays a shiny and goes into your box, instead of turning into a different Pokemon.',
        'A repeat shiny from the Shop now stays a shiny and goes into your box, instead of turning into a different Pokemon.',
      ],
      [
        'A shiny of a species you did not have now gives you just the shiny, not a normal one as well. Your Pokedex still counts the species.',
        'A shiny of a species you did not have now gives you just the shiny, not a normal one as well. Your Pokedex still counts the species.',
      ],
    ],
    fix: [
      [
        'The PokéCoins in the top bar now update right away when you earn or spend them, and read like 12,000.',
        'The PokéCoins in the top bar now update right away when you earn or spend them, and read like 12,000.',
      ],
      [
        'Box prices on the Team screen and the Buy and Pull buttons in the Shop now update right away when your PokéCoins or Pokeballs change.',
        'Box prices on the Team screen and the Buy and Pull buttons in the Shop now update right away when your PokéCoins or Pokeballs change.',
      ],
    ],
  },
  {
    d: '2026-11-04',
    title: ['Buy more boxes', 'Buy more boxes'],
    new: [
      [
        'You can buy Box 3, 4 and 5 from the price tabs at the end of the box tabs on the Team screen, for 10,000, 25,000 and 60,000 PokéCoins, in order.',
        'You can buy Box 3, 4 and 5 from the price tabs at the end of the box tabs on the Team screen, for 10,000, 25,000 and 60,000 PokéCoins, in order.',
      ],
    ],
  },
  {
    d: '2026-11-03',
    title: ['A new game font', 'A new game font'],
    chg: [
      [
        'The main font across the game is now Silver, by Poppy Works.',
        'The main font across the game is now Silver, by Poppy Works.',
      ],
    ],
  },
  {
    d: '2026-11-03',
    title: ['Pokemon boxes', 'Pokemon boxes'],
    new: [
      [
        'The Team screen now has tabs: the Pokedex and your boxes. Pick a specific Pokemon from a box for your team, and drag it onto a box tab to move it. You can field the same species more than once.',
        'The Team screen now has tabs: the Pokedex and your boxes. Pick a specific Pokemon from a box for your team, and drag it onto a box tab to move it. You can field the same species more than once.',
      ],
      [
        'Every Pokemon now shows its own gender, nature, ability, height, weight and IVs. Nature, ability and IVs do not change anything in battle yet.',
        'Every Pokemon now shows its own gender, nature, ability, height, weight and IVs. Nature, ability and IVs do not change anything in battle yet.',
      ],
    ],
  },
  {
    d: '2026-11-03',
    title: ['Your save starts fresh', 'Your save starts fresh'],
    chg: [
      [
        'Every Pokemon is becoming its own individual, so this update needs a clean save. Your old save is kept in this browser as a backup.',
        'Every Pokemon is becoming its own individual, so this update needs a clean save. Your old save is kept in this browser as a backup.',
      ],
    ],
  },
  {
    d: '2026-11-03',
    title: ['Dropped items show their real sprite', 'Dropped items show their real sprite'],
    fix: [
      [
        'Held items on the ground now show the same sprite as in your held slot, and they are larger. Most of them were showing a plain star.',
        'Held items on the ground now show the same sprite as in your held slot, and they are larger. Most of them were showing a plain star.',
      ],
    ],
  },
  {
    d: '2026-11-03',
    title: [
      'Items take more walking, and Pinap Berries calm down',
      'Items take more walking, and Pinap Berries calm down',
    ],
    chg: [
      [
        'Pickup range is now split. XP orbs keep the long range and the Magnet upgrade only boosts XP (it now says "+20% XP pickup"). Coins, berries, items and everything else use a shorter fixed range, so you have to walk to them. The magnet pickup and the Magnet altar still work on everything.',
        'Pickup range is now split. XP orbs keep the long range and the Magnet upgrade only boosts XP (it now says "+20% XP pickup"). Coins, berries, items and everything else use a shorter fixed range, so you have to walk to them. The magnet pickup and the Magnet altar still work on everything.',
      ],
      [
        'Pinap Berries are much weaker: Pinap +0.5% for 20 s, Silver +1% for 10 s, Golden +2% for 5 s. They were +1%, +5% and +10% for 60 s.',
        'Pinap Berries are much weaker: Pinap +0.5% for 20 s, Silver +1% for 10 s, Golden +2% for 5 s. They were +1%, +5% and +10% for 60 s.',
      ],
    ],
  },
  {
    d: '2026-11-03',
    title: ['Pickups tell you what they did, and four new items', 'Pickups tell you what they did, and four new items'],
    new: [
      [
        'Berries and other items used up on pickup now show what they did, like "Oran Berry: heal 30% HP".',
        'Berries and other items used up on pickup now show what they did, like "Oran Berry: heal 30% HP".',
      ],
      [
        'Four new held items: Eviolite (much tougher while your Pokemon can still evolve), Metal Powder, Quick Powder and Bright Powder (shorter dodge cooldown).',
        'Four new held items: Eviolite (much tougher while your Pokemon can still evolve), Metal Powder, Quick Powder and Bright Powder (shorter dodge cooldown).',
      ],
    ],
  },
  {
    d: '2026-11-03',
    title: ['New held items, and easier rocks and chests', 'New held items, and easier rocks and chests'],
    new: [
      [
        'Five new held items: Choice Specs, Thick Club, Light Ball, Lucky Punch and Leek. All of them work on any Pokemon.',
        'Five new held items: Choice Specs, Thick Club, Light Ball, Lucky Punch and Leek. All of them work on any Pokemon.',
      ],
    ],
    chg: [
      [
        'Choice Band and Muscle Band now boost physical moves only, and Wise Glasses boosts special moves only.',
        'Choice Band and Muscle Band now boost physical moves only, and Wise Glasses boosts special moves only.',
      ],
      [
        'Rocks and small chests break much faster: about 3 hits of a basic move at the start of a run.',
        'Rocks and small chests break much faster: about 3 hits of a basic move at the start of a run.',
      ],
      [
        'Gym leaders now drop one item instead of two, and grass, rocks and chests drop Oran Berries instead of the old heal pickup.',
        'Gym leaders now drop one item instead of two, and grass, rocks and chests drop Oran Berries instead of the old heal pickup.',
      ],
    ],
  },
  {
    d: '2026-11-03',
    title: ['Space no longer restarts your run', 'Space no longer restarts your run'],
    fix: [
      [
        'After picking a region, pressing Space or Enter during the run started a new run. Space dodges again.',
        'After picking a region, pressing Space or Enter during the run started a new run. Space dodges again.',
      ],
    ],
  },
  {
    d: '2026-11-03',
    title: ['New settings screen', 'New settings screen'],
    chg: [
      [
        'Settings is now a full screen in the same style as the main menu, with Graphics, Controls, Sound, Account and About on the left. Changes apply right away. The language switch is gone: the game is in English.',
        'Settings is now a full screen in the same style as the main menu, with Graphics, Controls, Sound, Account and About on the left. Changes apply right away. The language switch is gone: the game is in English.',
      ],
    ],
  },
  {
    d: '2026-11-03',
    title: ['New region select', 'New region select'],
    chg: [
      [
        'Pressing Play now slides the regions out over a dimmed map. Only Kanto is open for now; click anywhere else, or press Esc, to go back.',
        'Pressing Play now slides the regions out over a dimmed map. Only Kanto is open for now; click anywhere else, or press Esc, to go back.',
      ],
    ],
  },
  {
    d: '2026-11-03',
    title: ['New coin and XP gems', 'New coin and XP gems'],
    chg: [
      [
        'Coins on the ground are now spinning gold coins, and the small experience orbs are light blue gems, drawn in pixel art.',
        'Coins on the ground are now spinning gold coins, and the small experience orbs are light blue gems, drawn in pixel art.',
      ],
    ],
  },
  {
    d: '2026-11-02',
    title: ['Dodge', 'Dodge'],
    new: [
      [
        'Press Space to dodge: a quick 150 px dash in the direction you move. You have two dodges, each with its own 7 second recharge (shown as two rings next to your Pokemon). For a moment your body gets much smaller, so shots miss more and you can slip through narrow gaps. A dodge that ends on ice keeps its speed until you leave the ice.',
        'Press Space to dodge: a quick 150 px dash in the direction you move. You have two dodges, each with its own 7 second recharge (shown as two rings next to your Pokemon). For a moment your body gets much smaller, so shots miss more and you can slip through narrow gaps. A dodge that ends on ice keeps its speed until you leave the ice.',
      ],
    ],
  },
  {
    d: '2026-11-02',
    title: ['A new main menu: welcome to PokeSwarm', 'A new main menu: welcome to PokeSwarm'],
    new: [
      [
        'The main menu has a new look, in the style of Pokemon Black and White. Move through it with the mouse or the arrow keys and Enter.',
        'The main menu has a new look, in the style of Pokemon Black and White. Move through it with the mouse or the arrow keys and Enter.',
      ],
    ],
    chg: [
      [
        'Sound, fullscreen and sign out now live in Settings, and the patch notes are in Settings, About.',
        'Sound, fullscreen and sign out now live in Settings, and the patch notes are in Settings, About.',
      ],
      [
        'Pickups reach you from farther away: the base pickup range is up by about half, and the Magnet upgrade now gives +20% per level instead of +12%.',
        'Pickups reach you from farther away: the base pickup range is up by about half, and the Magnet upgrade now gives +20% per level instead of +12%.',
      ],
    ],
  },
  {
    d: '2026-11-02',
    title: ['Gym leaders use their real moves', 'Gym leaders use their real moves'],
    chg: [
      [
        "In each gym's first loop, the leader's first Pokemon now uses its moves from the main games: Brock's Geodude (Tackle, Defense Curl, Rock Throw), Misty's Staryu (Tackle, Harden, Water Pulse, Recover), Lt. Surge's Pikachu (Thunder Shock, Growl, Thunder Wave, Quick Attack), Erika's Weepinbell (Acid, Stun Spore, Sleep Powder), Koga's Koffing (Sludge), Sabrina's Kadabra (Confusion, Calm Mind), Blaine's Growlithe (Bite, Fire Blast, Take Down) and Giovanni's Rhyhorn (Earthquake, Body Slam). More of their moves arrive as they are added.",
        "In each gym's first loop, the leader's first Pokemon now uses its moves from the main games: Brock's Geodude (Tackle, Defense Curl, Rock Throw), Misty's Staryu (Tackle, Harden, Water Pulse, Recover), Lt. Surge's Pikachu (Thunder Shock, Growl, Thunder Wave, Quick Attack), Erika's Weepinbell (Acid, Stun Spore, Sleep Powder), Koga's Koffing (Sludge), Sabrina's Kadabra (Confusion, Calm Mind), Blaine's Growlithe (Bite, Fire Blast, Take Down) and Giovanni's Rhyhorn (Earthquake, Body Slam). More of their moves arrive as they are added.",
      ],
      [
        "A gym leader's Pokemon now pays recoil on moves like Take Down, as yours does, and can heal itself with Recover. A leader's Quick Attack shows a warning line first, then dashes to where you stood, strikes and dashes back; it cannot be hit mid-dash.",
        "A gym leader's Pokemon now pays recoil on moves like Take Down, as yours does, and can heal itself with Recover. A leader's Quick Attack shows a warning line first, then dashes to where you stood, strikes and dashes back; it cannot be hit mid-dash.",
      ],
    ],
  },
  {
    d: '2026-11-01',
    title: ['The new move system is live', 'The new move system is live'],
    fix: [
      [
        'Walking into a gym (or back out) with an orbiting move like Fire Spin or Leaf Storm no longer freezes the game.',
        'Walking into a gym (or back out) with an orbiting move like Fire Spin or Leaf Storm no longer freezes the game.',
      ],
      [
        'Gym leaders only fire a shot when it can actually reach you, and a leader with a short-range shot like Psychic now steps in to use it instead of wasting it from afar.',
        'Gym leaders only fire a shot when it can actually reach you, and a leader with a short-range shot like Psychic now steps in to use it instead of wasting it from afar.',
      ],
    ],
    chg: [
      [
        'Every move now runs on the new move system for everyone, not only in dev builds: the moves behave as they did there, and level-ups offer the team-wide upgrade cards (each one works for your whole team for the rest of the run) instead of the old per-move cards.',
        'Every move now runs on the new move system for everyone, not only in dev builds: the moves behave as they did there, and level-ups offer the team-wide upgrade cards (each one works for your whole team for the rest of the run) instead of the old per-move cards.',
      ],
      [
        'Bubble and Hail are retired for now: no Pokemon learns them. Piplup and Popplio start with Water Gun instead of Bubble, and a move shortcut you had set on Bubble or Hail now points at Water Gun.',
        'Bubble and Hail are retired for now: no Pokemon learns them. Piplup and Popplio start with Water Gun instead of Bubble, and a move shortcut you had set on Bubble or Hail now points at Water Gun.',
      ],
    ],
  },
  {
    d: '2026-10-31',
    title: ['Stat stages climb over time', 'Stat stages climb over time'],
    new: [
      [
        'On the new move system (dev builds only), the groundwork for team-wide upgrade cards is in: one set of card bonuses per run, shared by your whole team, that every new-path move reads (including moves you learn later). The level-up screen does not offer these cards yet.',
        'On the new move system (dev builds only), the groundwork for team-wide upgrade cards is in: one set of card bonuses per run, shared by your whole team, that every new-path move reads (including moves you learn later). The level-up screen does not offer these cards yet.',
      ],
      [
        'On the new move system (dev builds only), level-ups now offer team-wide cards: each card you pick works for your whole team for the rest of the run, including moves and Pokemon you get later, and a card is only offered when one of your moves can use it. New cards: Gate Reduction and Duration Increase (stat changes your team causes climb sooner and last longer, your own drops included), HP Regen (benched Pokemon slowly heal) and Vitamins (pick one of three stat bonuses). The team sheet has a new Run Cards tab listing what you took.',
        'On the new move system (dev builds only), level-ups now offer team-wide cards: each card you pick works for your whole team for the rest of the run, including moves and Pokemon you get later, and a card is only offered when one of your moves can use it. New cards: Gate Reduction and Duration Increase (stat changes your team causes climb sooner and last longer, your own drops included), HP Regen (benched Pokemon slowly heal) and Vitamins (pick one of three stat bonuses). The team sheet has a new Run Cards tab listing what you took.',
      ],
      [
        "On the new move system (dev builds only), a new developer check, G.Debug.movechecker('move-id', ...): up to 6 moves in your slots, one dummy that stands still and never fights back, range rings every 50 px out to 600 around you, and each move's data printed in the console. G.Debug.movechecker() turns it off.",
        "On the new move system (dev builds only), a new developer check, G.Debug.movechecker('move-id', ...): up to 6 moves in your slots, one dummy that stands still and never fights back, range rings every 50 px out to 600 around you, and each move's data printed in the console. G.Debug.movechecker() turns it off.",
      ],
    ],
    chg: [
      [
        'New-move cards on level-up now describe each move from what it actually does (its shape, then its effects, for example "Shot: damage, 10% burn."), and some move icons show a different family badge to match how the move plays now.',
        'New-move cards on level-up now describe each move from what it actually does (its shape, then its effects, for example "Shot: damage, 10% burn."), and some move icons show a different family badge to match how the move plays now.',
      ],
      [
        'Small fight tweaks from the same cleanup: Quick Attack, Powder Snow, Aerial Ace and Psycho Cut now count as close-range moves (25% less damage taken while one is active); Psychic, Mud Shot, Meteor Mash and Hex aim at a nearby gym leader first, like other shots; Life Orb no longer costs HP for always-on Aqua Ring, Bug Buzz and Night Shade but now does for Gust; Substitute counts as a support move for the two-support limit on cards.',
        'Small fight tweaks from the same cleanup: Quick Attack, Powder Snow, Aerial Ace and Psycho Cut now count as close-range moves (25% less damage taken while one is active); Psychic, Mud Shot, Meteor Mash and Hex aim at a nearby gym leader first, like other shots; Life Orb no longer costs HP for always-on Aqua Ring, Bug Buzz and Night Shade but now does for Gust; Substitute counts as a support move for the two-support limit on cards.',
      ],
      [
        "On the new move system (dev builds only), the team sheet now shows each move's real numbers after your run cards (power, cooldown, size, reach, speed) and its effects.",
        "On the new move system (dev builds only), the team sheet now shows each move's real numbers after your run cards (power, cooldown, size, reach, speed) and its effects.",
      ],
      [
        "Brock's Geodude now fights like you do: it is your size, uses the same Tackle, Rock Throw and Harden you would, each on its own cooldown, and carries its own upgrade cards (stronger hits, three faster and bigger rocks, a longer Tackle). Every attack still flashes a warning first and is aimed where you stood when the warning started, so stepping aside dodges it. Harden builds its Defense up over time (up to +6 after about 30 s), and touching Geodude always hurts like a Tackle.",
        "Brock's Geodude now fights like you do: it is your size, uses the same Tackle, Rock Throw and Harden you would, each on its own cooldown, and carries its own upgrade cards (stronger hits, three faster and bigger rocks, a longer Tackle). Every attack still flashes a warning first and is aimed where you stood when the warning started, so stepping aside dodges it. Harden builds its Defense up over time (up to +6 after about 30 s), and touching Geodude always hurts like a Tackle.",
      ],
      [
        'Gyms are now the only boss fights: the random portal fights against legendary Pokemon and the Arceus minute-30 event (both were already switched off) are gone from the game, together with their achievements and the weekly portal mission. Gym gates and the gym arena work as before. Legendary Pokemon are still in the gacha.',
        'Gyms are now the only boss fights: the random portal fights against legendary Pokemon and the Arceus minute-30 event (both were already switched off) are gone from the game, together with their achievements and the weekly portal mission. Gym gates and the gym arena work as before. Legendary Pokemon are still in the gacha.',
      ],
      [
        "On the new move system (dev builds only), Fairy Wind's three shots now do slow, wide loop-de-loops as they drift away from you: the first loop goes round you, then a second one further out, reaching about 280 px, instead of a gentle curve.",
        "On the new move system (dev builds only), Fairy Wind's three shots now do slow, wide loop-de-loops as they drift away from you: the first loop goes round you, then a second one further out, reaching about 280 px, instead of a gentle curve.",
      ],
      [
        "On the new move system (dev builds only), String Shot's two strands and Bubble Beam's seven bubbles now leave one after another on the aim line (about 35 px and 25 px apart) instead of on top of each other, and Bubble Beam's wobble is gentler (10 px, slower) so it no longer outruns the bubbles.",
        "On the new move system (dev builds only), String Shot's two strands and Bubble Beam's seven bubbles now leave one after another on the aim line (about 35 px and 25 px apart) instead of on top of each other, and Bubble Beam's wobble is gentler (10 px, slower) so it no longer outruns the bubbles.",
      ],
      [
        "On the new move system (dev builds only), Tackle reaches a little farther (54 px, was 48), Discharge's two rings are half the size (110 px), Gust fires a bit slower (every 0.7 s, was 0.5), and Toxic Spikes bursts once when the mine ends instead of pulsing every 0.25 s.",
        "On the new move system (dev builds only), Tackle reaches a little farther (54 px, was 48), Discharge's two rings are half the size (110 px), Gust fires a bit slower (every 0.7 s, was 0.5), and Toxic Spikes bursts once when the mine ends instead of pulsing every 0.25 s.",
      ],
      [
        'On the new move system (dev builds only), the Count Up card now also adds a strand to String Shot and a bubble to Bubble Beam; Reach Up no longer applies to either.',
        'On the new move system (dev builds only), the Count Up card now also adds a strand to String Shot and a bubble to Bubble Beam; Reach Up no longer applies to either.',
      ],
      [
        'On the new move system (dev builds only), Aqua Ring is now an aura: it heals 1/16 of your max HP every 2 s for as long as it is your active move (half its old rate), and switching moves, being stunned or fainting ends it. It no longer has a cooldown.',
        'On the new move system (dev builds only), Aqua Ring is now an aura: it heals 1/16 of your max HP every 2 s for as long as it is your active move (half its old rate), and switching moves, being stunned or fainting ends it. It no longer has a cooldown.',
      ],
      [
        "On the new move system (dev builds only), stat changes now build up over time instead of stacking on every hit. Each Pokemon's move gets its own stage counter: the first success applies the move's stages, every success keeps them up for another 6.1 s, and at most once every 6 s a success adds the stages again, up to +6 or -6. Swords Dance reaches +6 in 12 s and Harden in 30 s, a stat drop on an enemy you keep hitting grows by one step every 6 s, and Leaf Storm's own Sp. Atk drop grows every 12 s.",
        "On the new move system (dev builds only), stat changes now build up over time instead of stacking on every hit. Each Pokemon's move gets its own stage counter: the first success applies the move's stages, every success keeps them up for another 6.1 s, and at most once every 6 s a success adds the stages again, up to +6 or -6. Swords Dance reaches +6 in 12 s and Harden in 30 s, a stat drop on an enemy you keep hitting grows by one step every 6 s, and Leaf Storm's own Sp. Atk drop grows every 12 s.",
      ],
      [
        'On the new move system (dev builds only), Swords Dance, Agility, Harden and Dragon Dance no longer have a cooldown: they cast whenever their stage is ready to grow, but only while they are your active move. Switch to another move and the boost stays up for 6.1 s.',
        'On the new move system (dev builds only), Swords Dance, Agility, Harden and Dragon Dance no longer have a cooldown: they cast whenever their stage is ready to grow, but only while they are your active move. Switch to another move and the boost stays up for 6.1 s.',
      ],
    ],
  },
  {
    d: '2026-10-30',
    title: ['Emitters, mines and trails', 'Emitters, mines and trails'],
    new: [
      [
        'On the new move system (dev builds only), nine more moves now run: Discharge, Gust, Fairy Wind, Toxic, Flame Wheel, Toxic Spikes, Will-O-Wisp, Meteor Mash and Spikes. Gust fires its three gusts at once in a fan, Spikes, Toxic Spikes and Will-O-Wisp are placed at your feet, Will-O-Wisp shoots enemies within 300 px, and you can keep at most 8 Spikes down (a new one replaces the oldest).',
        'On the new move system (dev builds only), nine more moves now run: Discharge, Gust, Fairy Wind, Toxic, Flame Wheel, Toxic Spikes, Will-O-Wisp, Meteor Mash and Spikes. Gust fires its three gusts at once in a fan, Spikes, Toxic Spikes and Will-O-Wisp are placed at your feet, Will-O-Wisp shoots enemies within 300 px, and you can keep at most 8 Spikes down (a new one replaces the oldest).',
      ],
    ],
  },
  {
    d: '2026-10-29',
    title: ['String Shot cooldown restored', 'String Shot cooldown restored'],
    chg: [
      [
        'String Shot on the new move system (dev builds only) now waits 1.1 s between casts, the same as the regular game. It had been firing every 0.5 s by mistake.',
        'String Shot on the new move system (dev builds only) now waits 1.1 s between casts, the same as the regular game. It had been firing every 0.5 s by mistake.',
      ],
      [
        'On the new move system (dev builds only), stat drops on enemies now stack all the way to -6 unless a move has its own limit (Ice Beam and Bug Buzz stay at -1), and Metal Claw and Meteor Mash raise Attack by at most +1 each.',
        'On the new move system (dev builds only), stat drops on enemies now stack all the way to -6 unless a move has its own limit (Ice Beam and Bug Buzz stay at -1), and Metal Claw and Meteor Mash raise Attack by at most +1 each.',
      ],
      [
        'On the new move system (dev builds only), Fire Spin, Leaf Storm and Night Shade now run: their orbs and aura stay up while the move is your active one and vanish the moment you switch away, are frozen or asleep, or faint.',
        'On the new move system (dev builds only), Fire Spin, Leaf Storm and Night Shade now run: their orbs and aura stay up while the move is your active one and vanish the moment you switch away, are frozen or asleep, or faint.',
      ],
      [
        'On the new move system (dev builds only), Razor Leaf, Bonemerang, Quick Attack and Aerial Ace now run: the leaves and bones fly out, come back to you and can hit on both trips (Bonemerang pushes enemies out and pulls them back, never past you), Quick Attack dashes to the nearest enemy, strikes it and dashes back with you untouchable the whole way, and Aerial Ace teleports onto its target.',
        'On the new move system (dev builds only), Razor Leaf, Bonemerang, Quick Attack and Aerial Ace now run: the leaves and bones fly out, come back to you and can hit on both trips (Bonemerang pushes enemies out and pulls them back, never past you), Quick Attack dashes to the nearest enemy, strikes it and dashes back with you untouchable the whole way, and Aerial Ace teleports onto its target.',
      ],
    ],
    fix: [
      [
        'On the new move system (dev builds only), an orbit or aura no longer stays on screen after its move is taken out of your move list.',
        'On the new move system (dev builds only), an orbit or aura no longer stays on screen after its move is taken out of your move list.',
      ],
      [
        'On the new move system (dev builds only), Quick Attack can no longer leave you stuck mid-dash: after 3 s at most you are free to move again.',
        'On the new move system (dev builds only), Quick Attack can no longer leave you stuck mid-dash: after 3 s at most you are free to move again.',
      ],
    ],
  },
  {
    d: '2026-10-22',
    title: ['Re-Do resumes on the right Pokemon', 'Re-Do resumes on the right Pokemon'],
    new: [
      [
        'Gym gates now have a timer. You have a short grace period to enter; if you ignore the gate, the Gym Leader and the wild Pokemon on the map keep getting stronger (and stronger, with no limit) until you go in. Clear the gym and the world returns to normal.',
        'Gym gates now have a timer. You have a short grace period to enter; if you ignore the gate, the Gym Leader and the wild Pokemon on the map keep getting stronger (and stronger, with no limit) until you go in. Clear the gym and the world returns to normal.',
      ],
    ],
    fix: [
      [
        'Re-Do now brings you back as the Pokemon that just fainted, instead of always switching you to the first team slot.',
        'Re-Do now brings you back as the Pokemon that just fainted, instead of always switching you to the first team slot.',
      ],
    ],
    chg: [
      [
        'Team item slots are now wider and show what each item is doing: the icon on the left, then the name and a live readout (for example Snowball Badge shows the HP collected and the damage bonus so far). On phones the slots stay as compact icons.',
        'Team item slots are now wider and show what each item is doing: the icon on the left, then the name and a live readout (for example Snowball Badge shows the HP collected and the damage bonus so far). On phones the slots stay as compact icons.',
      ],
    ],
  },
  {
    d: '2026-10-21',
    title: ['The Shop', 'The Shop'],
    new: [
      [
        'The Gacha is now the Shop, with three tabs: Pokemon (the gacha, regions now down the left side), Team Items (buy any team item you have not found for 100,000 PokéCoins) and Team Upgrades (buy team item slots 2, 3 and 4 for 9,000, 23,000 and 60,000 PokéCoins, in order).',
        'The Gacha is now the Shop, with three tabs: Pokemon (the gacha, regions now down the left side), Team Items (buy any team item you have not found for 100,000 PokéCoins) and Team Upgrades (buy team item slots 2, 3 and 4 for 9,000, 23,000 and 60,000 PokéCoins, in order).',
      ],
    ],
  },
  {
    d: '2026-10-21',
    title: ['Inventory and a simpler menu', 'Inventory and a simpler menu'],
    new: [
      [
        'New Inventory screen on the main menu: pick the team items you start every run with (you begin with Lucky Egg and Amulet Coin). Find more by picking up team items dropped by gym leaders and bosses: each one you pick up is unlocked for good.',
        'New Inventory screen on the main menu: pick the team items you start every run with (you begin with Lucky Egg and Amulet Coin). Find more by picking up team items dropped by gym leaders and bosses: each one you pick up is unlocked for good.',
      ],
    ],
    chg: [
      [
        'The separate Pokémon entry is gone from the main menu (the Team screen already has the full Pokédex). Under Team you now see how many Pokémon you own and how many are shiny.',
        'The separate Pokémon entry is gone from the main menu (the Team screen already has the full Pokédex). Under Team you now see how many Pokémon you own and how many are shiny.',
      ],
    ],
  },
  {
    d: '2026-10-21',
    title: ['Team item slots and chooser', 'Team item slots and chooser'],
    chg: [
      [
        'Team items now live in a column in the bottom-right corner (only the slots you have unlocked show). When your slots are full, or you find a second Stone, a new chooser shows the NEW item on top and your held items below: click the one to replace and press Confirm, or Leave it. The held-item chooser for Pokemon uses the same layout.',
        'Team items now live in a column in the bottom-right corner (only the slots you have unlocked show). When your slots are full, or you find a second Stone, a new chooser shows the NEW item on top and your held items below: click the one to replace and press Confirm, or Leave it. The held-item chooser for Pokemon uses the same layout.',
      ],
    ],
  },
  {
    d: '2026-10-21',
    title: ['Type-boosting held items', 'Type-boosting held items'],
    new: [
      [
        'A held item for every type that gives +20% damage to that type: Silk Scarf (Normal), Charcoal (Fire), Mystic Water (Water), Magnet (Electric), Miracle Seed (Grass), Never-Melt Ice (Ice), Black Belt (Fighting), Poison Barb (Poison), Soft Sand (Ground), Sharp Beak (Flying), Twisted Spoon (Psychic), Silver Powder (Bug), Hard Stone (Rock), Spell Tag (Ghost), Dragon Fang (Dragon), Black Glasses (Dark), Metal Coat (Steel) and Pixie Plate (Fairy).',
        'A held item for every type that gives +20% damage to that type: Silk Scarf (Normal), Charcoal (Fire), Mystic Water (Water), Magnet (Electric), Miracle Seed (Grass), Never-Melt Ice (Ice), Black Belt (Fighting), Poison Barb (Poison), Soft Sand (Ground), Sharp Beak (Flying), Twisted Spoon (Psychic), Silver Powder (Bug), Hard Stone (Rock), Spell Tag (Ghost), Dragon Fang (Dragon), Black Glasses (Dark), Metal Coat (Steel) and Pixie Plate (Fairy).',
      ],
    ],
  },
  {
    d: '2026-10-21',
    title: ['Cleaner move cards', 'Cleaner move cards'],
    chg: [
      [
        'Move cards in the team and pause sheets are simpler now: name, the upgrades you have taken, and a one-line summary (how hard it hits, that it heals, or what it does). Hover a move (or tap it on a touch screen) to see the full breakdown.',
        'Move cards in the team and pause sheets are simpler now: name, the upgrades you have taken, and a one-line summary (how hard it hits, that it heals, or what it does). Hover a move (or tap it on a touch screen) to see the full breakdown.',
      ],
      [
        'The detailed view shows how a held item changes a move: the base number first, then the value with your item in parentheses (cooldown for Quick Claw, damage for the damage items, area and arc for the lenses).',
        'The detailed view shows how a held item changes a move: the base number first, then the value with your item in parentheses (cooldown for Quick Claw, damage for the damage items, area and arc for the lenses).',
      ],
    ],
  },
  {
    d: '2026-10-21',
    title: ['Lens held items', 'Lens held items'],
    new: [
      [
        'Two more held items: Wide Lens (+15% area on all your moves) and Zoom Lens (-50% area but +20% damage, so your attacks hit a smaller spot harder).',
        'Two more held items: Wide Lens (+15% area on all your moves) and Zoom Lens (-50% area but +20% damage, so your attacks hit a smaller spot harder).',
      ],
    ],
  },
  {
    d: '2026-10-21',
    title: ['New held items', 'New held items'],
    new: [
      [
        'Seven new Pokemon held items: Muscle Band and Wise Glasses (+10% damage), Scope Lens and Razor Claw (+5% critical hit chance), Expert Belt (+20% damage on super effective hits), Big Root (+30% HP recovered from draining moves), and Black Sludge (Poison types slowly heal, others slowly chip).',
        'Seven new Pokemon held items: Muscle Band and Wise Glasses (+10% damage), Scope Lens and Razor Claw (+5% critical hit chance), Expert Belt (+20% damage on super effective hits), Big Root (+30% HP recovered from draining moves), and Black Sludge (Poison types slowly heal, others slowly chip).',
      ],
    ],
  },
  {
    d: '2026-10-20',
    title: ['Status effects hit you', 'Status effects hit you'],
    new: [
      [
        'Status enemies now use their status on you: slow, daze (your movement jitters), drowsy (sleep gets more likely), paralysis, confusion, poison, sleep, freeze, trap (you cannot swap Pokémon for a while) and haste (they speed up the enemies around them). Only two of them attack at once.',
        'Status enemies now use their status on you: slow, daze (your movement jitters), drowsy (sleep gets more likely), paralysis, confusion, poison, sleep, freeze, trap (you cannot swap Pokémon for a while) and haste (they speed up the enemies around them). Only two of them attack at once.',
      ],
      [
        'Shake off: tap H (Num+ on the full-keyboard layout, or the yellow button on a touch screen) fast to cut short sleep, freeze, paralysis, confusion, daze and trap.',
        'Shake off: tap H (Num+ on the full-keyboard layout, or the yellow button on a touch screen) fast to cut short sleep, freeze, paralysis, confusion, daze and trap.',
      ],
      [
        'Your statuses show in the lower-left stack with a timer bar.',
        'Your statuses show in the lower-left stack with a timer bar.',
      ],
      [
        'Auto shake off: Settings > Controls > Accessibility. When it is on, the game taps Shake off for you, 3 taps per second, so you never have to mash.',
        'Auto shake off: Settings > Controls > Accessibility. When it is on, the game taps Shake off for you, 3 taps per second, so you never have to mash.',
      ],
      [
        'Statuses, poison and burn, and stat drops keep ticking on benched Pokémon. A benched Pokémon can faint to poison or burn, and you get a red message when it does.',
        'Statuses, poison and burn, and stat drops keep ticking on benched Pokémon. A benched Pokémon can faint to poison or burn, and you get a red message when it does.',
      ],
    ],
    chg: [
      [
        'Ground items: berries and battle items now drop and apply the moment you touch them. X Attack, X Defense, X Sp. Atk, X Sp. Def and X Speed give your whole team +1 stage for 30 s. Oran and Sitrus Berries heal 30% and 50%. Type-guard berries (Occa, Passho and friends, Chilan for Normal) halve hits of their type for 10 s. Liechi, Ganlon, Salac, Petaya and Apicot give +1 to a stat for 10 s, Starf gives +2 to a random stat, and Lansat adds crit chance. Kee and Maranga add 10% Defense / Sp. Def for 10 s. Pinap Berries raise the ground drop chance for 60 s.',
        'Ground items: berries and battle items now drop and apply the moment you touch them. X Attack, X Defense, X Sp. Atk, X Sp. Def and X Speed give your whole team +1 stage for 30 s. Oran and Sitrus Berries heal 30% and 50%. Type-guard berries (Occa, Passho and friends, Chilan for Normal) halve hits of their type for 10 s. Liechi, Ganlon, Salac, Petaya and Apicot give +1 to a stat for 10 s, Starf gives +2 to a random stat, and Lansat adds crit chance. Kee and Maranga add 10% Defense / Sp. Def for 10 s. Pinap Berries raise the ground drop chance for 60 s.',
      ],
      [
        'Status berries: Cheri, Chesto, Pecha, Rawst, Aspear and Persim Berries now drop and go into a team berry bag (shown above your team list). When a matching status would hit anyone on your team, the berry is used up and blocks it. Lum Berry, very rare, blocks any of the six main statuses.',
        'Status berries: Cheri, Chesto, Pecha, Rawst, Aspear and Persim Berries now drop and go into a team berry bag (shown above your team list). When a matching status would hit anyone on your team, the berry is used up and blocks it. Lum Berry, very rare, blocks any of the six main statuses.',
      ],
      [
        'Wild enemies have a 1% extra chance to drop a ground item. Small chests always hold a Sitrus Berry, big chests always hold a ground item, and elites drop an Oran Berry plus one ground roll. Active berry effects show as chips in the lower-left buff stack.',
        'Wild enemies have a 1% extra chance to drop a ground item. Small chests always hold a Sitrus Berry, big chests always hold a ground item, and elites drop an Oran Berry plus one ground roll. Active berry effects show as chips in the lower-left buff stack.',
      ],
      [
        'You can now move a held item to another Pokémon: open the pause menu, pick the Pokémon, press Move item and click a teammate (they swap if it holds one). The Focus Sash cooldown moves with the item.',
        'You can now move a held item to another Pokémon: open the pause menu, pick the Pokémon, press Move item and click a teammate (they swap if it holds one). The Focus Sash cooldown moves with the item.',
      ],
      [
        'Items now have three tiers. Pokémon items (Leftovers, Choice Band, Quick Claw, Focus Sash, Shell Bell, Life Orb, Choice Scarf, Rocky Helmet, Assault Vest) are held one per Pokémon and only work while that Pokémon is on the field. A new item goes to the Pokémon on the field, and you choose if it already holds one.',
        'Items now have three tiers. Pokémon items (Leftovers, Choice Band, Quick Claw, Focus Sash, Shell Bell, Life Orb, Choice Scarf, Rocky Helmet, Assault Vest) are held one per Pokémon and only work while that Pokémon is on the field. A new item goes to the Pokémon on the field, and you choose if it already holds one.',
      ],
      [
        'Team items are very rare and help the whole team for the whole run. Lucky Egg and Amulet Coin are now team items (they no longer drop from chests). You start with one team item slot. Gym leaders now always drop an item, and bosses and gym leaders have a small chance to drop a team item instead (placeholder rate). Item names and messages are now in English.',
        'Team items are very rare and help the whole team for the whole run. Lucky Egg and Amulet Coin are now team items (they no longer drop from chests). You start with one team item slot. Gym leaders now always drop an item, and bosses and gym leaders have a small chance to drop a team item instead (placeholder rate). Item names and messages are now in English.',
      ],
      [
        "Leaf Storm now lowers its user's Sp. Atk by 2 stages while it keeps hitting (only that Pokémon). Metal Claw and Meteor Mash can raise the whole team's Attack by 1 stage.",
        "Leaf Storm now lowers its user's Sp. Atk by 2 stages while it keeps hitting (only that Pokémon). Metal Claw and Meteor Mash can raise the whole team's Attack by 1 stage.",
      ],
      [
        'Frozen or asleep, your orbiting attacks drop and your trail patches stop pulsing until you recover.',
        'Frozen or asleep, your orbiting attacks drop and your trail patches stop pulsing until you recover.',
      ],
      [
        'Fainting and reviving clear every status and stat drop on a Pokémon. A revive brings it back at full HP.',
        'Fainting and reviving clear every status and stat drop on a Pokémon. A revive brings it back at full HP.',
      ],
      [
        'New default controls: WASD to move, I J K L for your attacks, 1-6 to pick a team slot, Z and C to cycle the team. A full-keyboard layout (Num1-4 attacks) is in Settings > Controls. Press Reset keys once to get the new keys.',
        'New default controls: WASD to move, I J K L for your attacks, 1-6 to pick a team slot, Z and C to cycle the team. A full-keyboard layout (Num1-4 attacks) is in Settings > Controls. Press Reset keys once to get the new keys.',
      ],
      [
        'Fire Spin now strips all stat boosts from the target and burns it for a short time. It no longer traps.',
        'Fire Spin now strips all stat boosts from the target and burns it for a short time. It no longer traps.',
      ],
      [
        'Buff moves are now team stat stages. Swords Dance (+2 Attack, physical moves), Agility (+2 Speed, about x1.5 movement), Harden (+1 Defense) and Dragon Dance (+1 Attack and +1 Speed) raise your whole team, and the boost stays when you swap. Each cast lasts 8 s and recasts every 8 s, which holds exactly the stages one cast gives; Recharge and Duration cards overlap casts to go higher (up to +6). The Buff Stacks card is gone.',
        'Buff moves are now team stat stages. Swords Dance (+2 Attack, physical moves), Agility (+2 Speed, about x1.5 movement), Harden (+1 Defense) and Dragon Dance (+1 Attack and +1 Speed) raise your whole team, and the boost stays when you swap. Each cast lasts 8 s and recasts every 8 s, which holds exactly the stages one cast gives; Recharge and Duration cards overlap casts to go higher (up to +6). The Buff Stacks card is gone.',
      ],
    ],
  },
  {
    d: '2026-10-19',
    title: ['Giga Drain', 'Giga Drain'],
    new: [
      [
        "Giga Drain is now a single shot that heals you for half of the damage it deals. It can't gain extra projectiles or pierce from upgrades.",
        "Giga Drain is now a single shot that heals you for half of the damage it deals. It can't gain extra projectiles or pierce from upgrades.",
      ],
    ],
    fix: [
      [
        'Your melee attacks now reach as far as enemy melee does, so a close enemy can no longer hit you before you can hit it.',
        'Your melee attacks now reach as far as enemy melee does, so a close enemy can no longer hit you before you can hit it.',
      ],
    ],
  },
  {
    d: '2026-10-19',
    title: ['Menus and action bar', 'Menus and action bar'],
    new: [
      [
        'The search box in the Pokédex and the Team screen also searches moves: type a move name (or part of a word, like "pulse") and you get every Pokémon that can learn it.',
        'The search box in the Pokédex and the Team screen also searches moves: type a move name (or part of a word, like "pulse") and you get every Pokémon that can learn it.',
      ],
    ],
    chg: [
      [
        'The action bar shows each move as a bare, larger icon. The cooldown shades the icon itself and the active move has a yellow outline. Bonded moves keep their pink box.',
        'The action bar shows each move as a bare, larger icon. The cooldown shades the icon itself and the active move has a yellow outline. Bonded moves keep their pink box.',
      ],
    ],
    fix: [
      [
        'Team screen: a search with only one result no longer stretches that Pokémon into a tall column.',
        'Team screen: a search with only one result no longer stretches that Pokémon into a tall column.',
      ],
    ],
  },
  {
    d: '2026-10-19',
    title: ['Flinch', 'Flinch'],
    new: [
      [
        'Rock Slide, Bite and Dark Pulse can now make enemies flinch. A flinched Pokémon loses the attack it was about to make, and if it was moving it is knocked back a little and stops for a moment. Bosses, elites and gym leaders flinch too.',
        'Rock Slide, Bite and Dark Pulse can now make enemies flinch. A flinched Pokémon loses the attack it was about to make, and if it was moving it is knocked back a little and stops for a moment. Bosses, elites and gym leaders flinch too.',
      ],
    ],
  },
  {
    d: '2026-10-19',
    title: ['Stat drops', 'Stat drops'],
    new: [
      [
        'Some moves now lower an enemy stat for 6 seconds: Bubble, Bubble Beam, Mud Shot and Bulldoze slow enemies down, and Psychic, Bug Buzz, Shadow Ball and Flash Cannon lower their Special Defense so you hit them harder. Effects stack up to six stages, each one wearing off on its own timer.',
        'Some moves now lower an enemy stat for 6 seconds: Bubble, Bubble Beam, Mud Shot and Bulldoze slow enemies down, and Psychic, Bug Buzz, Shadow Ball and Flash Cannon lower their Special Defense so you hit them harder. Effects stack up to six stages, each one wearing off on its own timer.',
      ],
    ],
    chg: [
      [
        'Gym leaders now use Harden as a proper stat stage: each cast raises their Defense by one stage for a few seconds instead of a flat damage cut.',
        'Gym leaders now use Harden as a proper stat stage: each cast raises their Defense by one stage for a few seconds instead of a flat damage cut.',
      ],
    ],
  },
  {
    d: '2026-10-19',
    title: ['Team screen', 'Team screen'],
    new: [
      [
        'The home screen has a new Team button under Play, replacing the six team cards. It opens a fullscreen team editor with your six slots on the left, the Pokédex filters and list in the middle, and the selected Pokémon on the right (stat hexagon, ability line and its moves).',
        'The home screen has a new Team button under Play, replacing the six team cards. It opens a fullscreen team editor with your six slots on the left, the Pokédex filters and list in the middle, and the selected Pokémon on the right (stat hexagon, ability line and its moves).',
      ],
      [
        'Put a Pokémon in the highlighted slot with the button, a double-click, or by dragging it onto any slot; dragging one team card onto another swaps them. Nothing is saved until you press Commit Team, and Back discards your changes.',
        'Put a Pokémon in the highlighted slot with the button, a double-click, or by dragging it onto any slot; dragging one team card onto another swaps them. Nothing is saved until you press Commit Team, and Back discards your changes.',
      ],
    ],
    chg: [
      [
        'The Pokémon button is now a browse-only Pokédex: picking a team slot from there is gone.',
        'The Pokémon button is now a browse-only Pokédex: picking a team slot from there is gone.',
      ],
    ],
  },
  {
    d: '2026-10-19',
    title: ['Control statuses', 'Control statuses'],
    new: [
      [
        'Paralysis, freeze, sleep, confusion and trap are in. Paralysis halves speed and makes a quarter of attacks fizzle; frozen and sleeping Pokémon cannot move or attack; confused ones wander and half their attacks fizzle; trapped ones take damage over time and crawl.',
        'Paralysis, freeze, sleep, confusion and trap are in. Paralysis halves speed and makes a quarter of attacks fizzle; frozen and sleeping Pokémon cannot move or attack; confused ones wander and half their attacks fizzle; trapped ones take damage over time and crawl.',
      ],
      [
        'Elites, gym leaders and your own Pokémon are hit by the same statuses. Freeze and sleep last only a quarter as long on them, then they cannot be frozen or put to sleep again for 10 seconds.',
        'Elites, gym leaders and your own Pokémon are hit by the same statuses. Freeze and sleep last only a quarter as long on them, then they cannot be frozen or put to sleep again for 10 seconds.',
      ],
      [
        'Only one of burn, poison, paralysis, sleep and freeze can be on a Pokémon at a time. Electric types resist paralysis, Ice types resist freeze, Ghost types resist trap, and a Fire hit thaws ice.',
        'Only one of burn, poison, paralysis, sleep and freeze can be on a Pokémon at a time. Electric types resist paralysis, Ice types resist freeze, Ghost types resist trap, and a Fire hit thaws ice.',
      ],
      [
        'The Ailment Chance card now works on moves that paralyze, freeze or confuse, and your active status shows above your health bar.',
        'The Ailment Chance card now works on moves that paralyze, freeze or confuse, and your active status shows above your health bar.',
      ],
    ],
    chg: [
      [
        'Fire Spin now traps instead of burning, and Lick paralyzes for real instead of just slowing.',
        'Fire Spin now traps instead of burning, and Lick paralyzes for real instead of just slowing.',
      ],
    ],
  },
  {
    d: '2026-10-19',
    title: ['Gym 1: Brock', 'Gym 1: Brock'],
    new: [
      [
        "A gym gate now opens at 4:00. Walk in to face Brock's Geodude in a rock arena, using real moves: Tackle, Rock Throw and Harden.",
        "A gym gate now opens at 4:00. Walk in to face Brock's Geodude in a rock arena, using real moves: Tackle, Rock Throw and Harden.",
      ],
      [
        'Beat the gym to earn the Boulder Badge: +10% Attack for your whole team for the rest of the run, a guaranteed item, a free level, a Bond and a full revive. The leader drops no XP.',
        'Beat the gym to earn the Boulder Badge: +10% Attack for your whole team for the rest of the run, a guaranteed item, a free level, a Bond and a full revive. The leader drops no XP.',
      ],
      [
        'Lose a gym fight and the run is over. After 2 minutes of fighting, the leader enrages and hits harder and harder.',
        'Lose a gym fight and the run is over. After 2 minutes of fighting, the leader enrages and hits harder and harder.',
      ],
    ],
    chg: [
      [
        'The random legendary rifts are gone for now; gyms take their place.',
        'The random legendary rifts are gone for now; gyms take their place.',
      ],
    ],
  },
  {
    d: '2026-10-19',
    title: ['Elites replace bosses', 'Elites replace bosses'],
    new: [
      [
        'Elite Pokémon now roam the map: bigger, tougher, and one tier stronger than the wild ones. The first shows up at 2:00, then one every 6 minutes.',
        'Elite Pokémon now roam the map: bigger, tougher, and one tier stronger than the wild ones. The first shows up at 2:00, then one every 6 minutes.',
      ],
      [
        'Hit an elite and a 60 second clock starts; after that it enrages and hits harder and harder. Beat it for a pile of XP, a Berry and maybe an item.',
        'Hit an elite and a 60 second clock starts; after that it enrages and hits harder and harder. Beat it for a pile of XP, a Berry and maybe an item.',
      ],
      [
        'While an elite is around, fewer wild Pokémon appear, and the extras walk off screen.',
        'While an elite is around, fewer wild Pokémon appear, and the extras walk off screen.',
      ],
    ],
    chg: [
      [
        "The old timed bosses and Arceus's Judgment at 30:00 are gone for now; gyms and the Elite Four are coming to replace them.",
        "The old timed bosses and Arceus's Judgment at 30:00 are gone for now; gyms and the Elite Four are coming to replace them.",
      ],
      [
        'The crowd bonus is now the Density Bonus: a crowded screen only pays more XP, it no longer makes enemies hit harder.',
        'The crowd bonus is now the Density Bonus: a crowded screen only pays more XP, it no longer makes enemies hit harder.',
      ],
    ],
  },
  {
    d: '2026-10-19',
    title: ['A gentler opening', 'A gentler opening'],
    chg: [
      [
        'Enemies are weaker at the start of a run and ramp up to full strength over the first 3 minutes, so the opening is less of a grind.',
        'Enemies are weaker at the start of a run and ramp up to full strength over the first 3 minutes, so the opening is less of a grind.',
      ],
      [
        'More melee and fewer ranged enemies now show up, so fewer shooters pile up out of your reach.',
        'More melee and fewer ranged enemies now show up, so fewer shooters pile up out of your reach.',
      ],
      [
        'Fewer ranged enemies can crowd the screen at once, and status Pokémon now run at you instead of hanging back.',
        'Fewer ranged enemies can crowd the screen at once, and status Pokémon now run at you instead of hanging back.',
      ],
      [
        'Ranged enemies now spread out around you instead of lining up in a ring.',
        'Ranged enemies now spread out around you instead of lining up in a ring.',
      ],
      [
        'Ranged enemies now hold their ground a moment before backing away, and panic (and shoot less) when you are cutting down the ones around them.',
        'Ranged enemies now hold their ground a moment before backing away, and panic (and shoot less) when you are cutting down the ones around them.',
      ],
    ],
  },
  {
    d: '2026-10-18',
    title: ['A faster start', 'A faster start'],
    new: [
      [
        'Every run now starts with a 3 Min XP boost: wild enemies give double XP until the first boss shows up, so your first level-ups come sooner.',
        'Every run now starts with a 3 Min XP boost: wild enemies give double XP until the first boss shows up, so your first level-ups come sooner.',
      ],
    ],
    chg: [
      [
        'Elite enemies no longer appear until the first boss has shown up. Your moves also hit about twice as hard.',
        'Elite enemies no longer appear until the first boss has shown up. Your moves also hit about twice as hard.',
      ],
    ],
  },
  {
    d: '2026-10-18',
    title: ['Ailment Chance cards', 'Ailment Chance cards'],
    new: [
      [
        'New level-up card: Ailment Chance. It adds 10 points to the burn or poison chance of one move (Ember goes from 10% to 20%, up to 100%). Burn and poison now also get stronger with your damage cards (Increased Effect and the Fire, Poison and kind damage cards), and the team summary shows each burn or poison move with its chance and how much of the max HP of the enemy it takes.',
        'New level-up card: Ailment Chance. It adds 10 points to the burn or poison chance of one move (Ember goes from 10% to 20%, up to 100%). Burn and poison now also get stronger with your damage cards (Increased Effect and the Fire, Poison and kind damage cards), and the team summary shows each burn or poison move with its chance and how much of the max HP of the enemy it takes.',
      ],
    ],
  },
  {
    d: '2026-10-18',
    title: ['Burn and poison reworked', 'Burn and poison reworked'],
    chg: [
      [
        'Burn and poison now work like the main games. They only land with the real chance of the move (Ember burns 10% of the time, Sludge and Poison Sting poison 30%), they take a fraction of the max HP of the enemy each turn (burn 1/16, poison 1/8), and they no longer stack. Toxic builds up more damage every turn. Fire types cannot be burned, and Poison and Steel types cannot be poisoned.',
        'Burn and poison now work like the main games. They only land with the real chance of the move (Ember burns 10% of the time, Sludge and Poison Sting poison 30%), they take a fraction of the max HP of the enemy each turn (burn 1/16, poison 1/8), and they no longer stack. Toxic builds up more damage every turn. Fire types cannot be burned, and Poison and Steel types cannot be poisoned.',
      ],
    ],
  },
  {
    d: '2026-10-18',
    title: ['Choose upgrades on the team summary', 'Choose upgrades on the team summary'],
    new: [
      [
        'Picking a move upgrade or a stat card now opens the team summary in Apply mode: choose the Pokémon in the strip and the move in the block, see the change before and after (including how hard one hit lands and a dashed outline on the hexagon for stat cards), then Confirm, double-click a move or press Enter. Back (Backspace) returns to the same cards without spending a reroll. The level-up screen is now in English.',
        'Picking a move upgrade or a stat card now opens the team summary in Apply mode: choose the Pokémon in the strip and the move in the block, see the change before and after (including how hard one hit lands and a dashed outline on the hexagon for stat cards), then Confirm, double-click a move or press Enter. Back (Backspace) returns to the same cards without spending a reroll. The level-up screen is now in English.',
      ],
    ],
  },
  {
    d: '2026-10-18',
    title: ['Team summary screen', 'Team summary screen'],
    new: [
      [
        'The pause screen is now a team summary. Pick any Pokémon in the strip to see its moves with their upgrades and current numbers (including how hard one hit lands), its stat hexagon with the bonuses from stat cards in yellow, and its held item. The end-of-run screen has a Team summary button that shows the same sheet for your whole team. Pause, results and the Continue / Settings / Quit buttons are now in English.',
        'The pause screen is now a team summary. Pick any Pokémon in the strip to see its moves with their upgrades and current numbers (including how hard one hit lands), its stat hexagon with the bonuses from stat cards in yellow, and its held item. The end-of-run screen has a Team summary button that shows the same sheet for your whole team. Pause, results and the Continue / Settings / Quit buttons are now in English.',
      ],
    ],
  },
  {
    d: '2026-10-18',
    title: ['Stat cards and type damage cards', 'Stat cards and type damage cards'],
    new: [
      [
        'Two new kinds of level-up card. Stat cards (HP Up, Protein, Iron, Calcium, Zinc, Carbos) give one Pokémon +5% to a stat; you choose the Pokémon. Damage cards for a type or a kind (+15% Fire Damage, +15% Projectile Damage) go on one move and stack with Increased Effect. Protein only helps physical moves and Calcium only special ones. The run summary lists the stat cards each Pokémon took.',
        'Two new kinds of level-up card. Stat cards (HP Up, Protein, Iron, Calcium, Zinc, Carbos) give one Pokémon +5% to a stat; you choose the Pokémon. Damage cards for a type or a kind (+15% Fire Damage, +15% Projectile Damage) go on one move and stack with Increased Effect. Protein only helps physical moves and Calcium only special ones. The run summary lists the stat cards each Pokémon took.',
      ],
    ],
  },
  {
    d: '2026-10-18',
    title: ['Upgrades you aim at a move', 'Upgrades you aim at a move'],
    new: [
      [
        'Level-up cards are now upgrades you aim: pick a card (+1 Projectile, +15% Recharge Speed, +15% Area and more), then a Pokémon, then one of its moves. Moves no longer have levels. Pokémon or moves that cannot take a card are dimmed, and a single choice is picked for you after a short flash. Moves show how many upgrades they have as +N.',
        'Level-up cards are now upgrades you aim: pick a card (+1 Projectile, +15% Recharge Speed, +15% Area and more), then a Pokémon, then one of its moves. Moves no longer have levels. Pokémon or moves that cannot take a card are dimmed, and a single choice is picked for you after a short flash. Moves show how many upgrades they have as +N.',
      ],
    ],
  },
  {
    d: '2026-10-18',
    title: ['Move evolutions and stat cards removed', 'Move evolutions and stat cards removed'],
    chg: [
      [
        'Move evolutions and the old stat cards (Power, Sprint, Armor, Vigor and the rest) are gone while the upgrade system is rebuilt. Level-ups now offer new moves and move upgrades only. The evolution achievements and missions were removed.',
        'Move evolutions and the old stat cards (Power, Sprint, Armor, Vigor and the rest) are gone while the upgrade system is rebuilt. Level-ups now offer new moves and move upgrades only. The evolution achievements and missions were removed.',
      ],
    ],
  },
  {
    d: '2026-10-18',
    title: ['Independent move cooldowns', 'Independent move cooldowns'],
    chg: [
      [
        'Every move you carry now recharges on its own, even while you use another one, and a ready move fires the moment you switch to it. After switching you must wait a moment before switching again.',
        'Every move you carry now recharges on its own, even while you use another one, and a ready move fires the moment you switch to it. After switching you must wait a moment before switching again.',
      ],
    ],
  },
  {
    d: '2026-10-18',
    title: ['Move cooldowns follow PP', 'Move cooldowns follow PP'],
    chg: [
      [
        "Attack cooldowns now come from each move's PP, like the main games: strong low-PP moves (Hydro Pump, Giga Drain, Bug Buzz) fire much slower, high-PP basics stay quick. Orbiting orbs and trails split their damage across their hits.",
        "Attack cooldowns now come from each move's PP, like the main games: strong low-PP moves (Hydro Pump, Giga Drain, Bug Buzz) fire much slower, high-PP basics stay quick. Orbiting orbs and trails split their damage across their hits.",
      ],
    ],
  },
  {
    d: '2026-10-18',
    title: ['Move balance pass', 'Move balance pass'],
    chg: [
      [
        "Sprays and boomerangs now split one attack's damage across their pellets or passes (Flamethrower, Bubble Beam, Razor Leaf, Psycho Cut), and moves that can miss in the games (Hydro Pump, Heat Wave, Leaf Storm and others) now hit a bit softer.",
        "Sprays and boomerangs now split one attack's damage across their pellets or passes (Flamethrower, Bubble Beam, Razor Leaf, Psycho Cut), and moves that can miss in the games (Hydro Pump, Heat Wave, Leaf Storm and others) now hit a bit softer.",
      ],
    ],
  },
  {
    d: '2026-10-18',
    title: ['Fairer enemy defense', 'Fairer enemy defense'],
    fix: [
      [
        "Enemy defense now scales with the enemy's own level instead of yours, so early hits are a little weaker and damage is no longer rounded up on small hits.",
        "Enemy defense now scales with the enemy's own level instead of yours, so early hits are a little weaker and damage is no longer rounded up on small hits.",
      ],
    ],
  },
  {
    d: '2026-10-18',
    title: ['Mainline XP and leveling', 'Mainline XP and leveling'],
    chg: [
      [
        'Leveling now follows the main games: each level costs more than the last (the classic Medium Fast curve), and every kill pays XP based on the enemy species and level compared with yours. Strong species are worth more, and kills are worth less as you outlevel the wave. Boss XP is unchanged. XP orbs now show as big when they are worth a good share of your next level, and breaking a rock gives 1% of your next level.',
        'Leveling now follows the main games: each level costs more than the last (the classic Medium Fast curve), and every kill pays XP based on the enemy species and level compared with yours. Strong species are worth more, and kills are worth less as you outlevel the wave. Boss XP is unchanged. XP orbs now show as big when they are worth a good share of your next level, and breaking a rock gives 1% of your next level.',
      ],
    ],
  },
  {
    d: '2026-10-18',
    title: ['More even enemy mix', 'More even enemy mix'],
    chg: [
      [
        'Each stage now spawns a steady share of melee, ranged and support enemies, so a shooter-heavy roll no longer fills the screen with shooters.',
        'Each stage now spawns a steady share of melee, ranged and support enemies, so a shooter-heavy roll no longer fills the screen with shooters.',
      ],
    ],
  },
  {
    d: '2026-10-18',
    title: ['Flankers, crowd-seeking support, tighter melee', 'Flankers, crowd-seeking support, tighter melee'],
    chg: [
      [
        "Runners are now Flankers: a couple of the fastest plain and shooter enemies circle round to the emptiest side of you, strike once, then run to the screen edge and come back from a new side. Shielders and healers now stand with the biggest group of their allies and fight back weakly. Melee enemies stop just short of overlapping you, and plain shooters' shots now travel twice as far.",
        "Runners are now Flankers: a couple of the fastest plain and shooter enemies circle round to the emptiest side of you, strike once, then run to the screen edge and come back from a new side. Shielders and healers now stand with the biggest group of their allies and fight back weakly. Melee enemies stop just short of overlapping you, and plain shooters' shots now travel twice as far.",
      ],
    ],
  },
  {
    d: '2026-10-18',
    title: ['Enemies keep their distance by role', 'Enemies keep their distance by role'],
    chg: [
      [
        'Ranged and support enemies now stand at a distance that matches their role instead of one shared range: fans stay close, beamers a step back, healers, summoners and zoners further out, shooters at the edge of the screen. Shielders no longer walk into you. Units back away at 80% speed so you can still chase them down, and they no longer freeze in place or jam against walls.',
        'Ranged and support enemies now stand at a distance that matches their role instead of one shared range: fans stay close, beamers a step back, healers, summoners and zoners further out, shooters at the edge of the screen. Shielders no longer walk into you. Units back away at 80% speed so you can still chase them down, and they no longer freeze in place or jam against walls.',
      ],
    ],
  },
  {
    d: '2026-10-18',
    title: ['Enemy roles rebuilt', 'Enemy roles rebuilt'],
    chg: [
      [
        'Every enemy species now has a fixed role chosen from its real stats and moves: melee fighters, ranged attackers or support units. Each stage now draws 9 species instead of 7, always with a mix of melee, ranged and support. Runners and bombers no longer get a speed bonus, and Tank is now a trait any enemy can have (tougher and worth more XP).',
        'Every enemy species now has a fixed role chosen from its real stats and moves: melee fighters, ranged attackers or support units. Each stage now draws 9 species instead of 7, always with a mix of melee, ranged and support. Runners and bombers no longer get a speed bonus, and Tank is now a trait any enemy can have (tougher and worth more XP).',
      ],
    ],
    new: [
      [
        'Chargers now show a red warning line on the ground before they dash, so you can sidestep it.',
        'Chargers now show a red warning line on the ground before they dash, so you can sidestep it.',
      ],
    ],
  },
  {
    d: '2026-10-17',
    title: ['Random region option', 'Random region option'],
    new: [
      [
        'Added a Random option to the region select: it rolls a region for you, and the end-of-run screen tells you which one you got.',
        'Added a Random option to the region select: it rolls a region for you, and the end-of-run screen tells you which one you got.',
      ],
    ],
  },
  {
    d: '2026-10-17',
    title: ['Pick your region before a run', 'Pick your region before a run'],
    new: [
      [
        'When you start a solo run you now choose a region first. Only Pokemon from that region and the regions before it will show up as enemies and bosses, so you can run a pure Kanto game, a Johto-and-earlier game, and so on, up to Paldea for the full roster.',
        'When you start a solo run you now choose a region first. Only Pokemon from that region and the regions before it will show up as enemies and bosses, so you can run a pure Kanto game, a Johto-and-earlier game, and so on, up to Paldea for the full roster.',
      ],
    ],
  },
  {
    d: '2026-10-17',
    title: ['Enemy attacks use real stats', 'Enemy attacks use real stats'],
    chg: [
      [
        'Enemy damage to you now runs through the same stat-based formula your own attacks use: an enemy hits with its real Attack or Special Attack (whichever is higher for that species), and your Defense or Special Defense now actually reduces it, so a bulky Pokemon survives noticeably longer than a frail one. The opening is gentler and the threat grows as the horde thickens rather than from any single hit. Bosses are unchanged for now.',
        'Enemy damage to you now runs through the same stat-based formula your own attacks use: an enemy hits with its real Attack or Special Attack (whichever is higher for that species), and your Defense or Special Defense now actually reduces it, so a bulky Pokemon survives noticeably longer than a frail one. The opening is gentler and the threat grows as the horde thickens rather than from any single hit. Bosses are unchanged for now.',
      ],
    ],
  },
  {
    d: '2026-10-17',
    title: ['Moves rebuilt on canonical data', 'Moves rebuilt on canonical data'],
    chg: [
      [
        'Every move now uses its real mainline base power, English name, and an English effect description. This rebalances attacks toward the official games: utility moves hit a bit softer and signature attacks (Flamethrower, Psychic, Bug Buzz and the like) hit much harder, so move choice matters more. Overall damage was re-centered so early fights still take a few hits. Status effects play the same as before for now.',
        'Every move now uses its real mainline base power, English name, and an English effect description. This rebalances attacks toward the official games: utility moves hit a bit softer and signature attacks (Flamethrower, Psychic, Bug Buzz and the like) hit much harder, so move choice matters more. Overall damage was re-centered so early fights still take a few hits. Status effects play the same as before for now.',
      ],
    ],
  },
  {
    d: '2026-10-17',
    title: ['Pokedex search and filters', 'Pokedex search and filters'],
    new: [
      [
        'The Pokedex now has a search bar (by name or number), plus Region, Ownership and Sort-by dropdowns and multi-select Type, Rarity and BST filters, so you can find and compare Pokemon across every region at once instead of flipping through one region at a time. Sorting by a stat sinks Pokemon you do not own to the bottom.',
        'The Pokedex now has a search bar (by name or number), plus Region, Ownership and Sort-by dropdowns and multi-select Type, Rarity and BST filters, so you can find and compare Pokemon across every region at once instead of flipping through one region at a time. Sorting by a stat sinks Pokemon you do not own to the bottom.',
      ],
    ],
  },
  {
    d: '2026-10-17',
    title: ['Move damage rebuilt on the real stat formula', 'Move damage rebuilt on the real stat formula'],
    chg: [
      [
        "Your attacks now use the mainline damage formula: a move's damage scales with your Attack or Special Attack (depending on the move) against each enemy's matching Defense or Special Defense, and grows as you level up during a run. Same-type moves get a damage bonus (STAB). Early hits feel modest on purpose, your upgrades and criticals are what turn the ramp into a power fantasy.",
        "Your attacks now use the mainline damage formula: a move's damage scales with your Attack or Special Attack (depending on the move) against each enemy's matching Defense or Special Defense, and grows as you level up during a run. Same-type moves get a damage bonus (STAB). Early hits feel modest on purpose, your upgrades and criticals are what turn the ramp into a power fantasy.",
      ],
    ],
  },
  {
    d: '2026-10-17',
    title: ['Enemy speed from base Speed', 'Enemy speed from base Speed'],
    chg: [
      [
        "Enemy movement speed now comes from each Pokemon's real base Speed stat, the same way your own does, so fast Pokemon are genuinely fast and slow ones slow. Enemies no longer simply speed up as the run goes on.",
        "Enemy movement speed now comes from each Pokemon's real base Speed stat, the same way your own does, so fast Pokemon are genuinely fast and slow ones slow. Enemies no longer simply speed up as the run goes on.",
      ],
    ],
  },
  {
    d: '2026-10-17',
    title: ['Enemy level shown on the HUD', 'Enemy level shown on the HUD'],
    new: [
      [
        'The current enemy level now shows in the top-right corner during a run, next to the run timer, so you can see how the difficulty is scaling.',
        'The current enemy level now shows in the top-right corner during a run, next to the run timer, so you can see how the difficulty is scaling.',
      ],
    ],
  },
  {
    d: '2026-10-17',
    title: ['Enemy HP rebuilt on base stats', 'Enemy HP rebuilt on base stats'],
    chg: [
      [
        "Wild enemy HP now comes from each Pokemon's real base HP stat and scales with how far into the run you are, the same way your own HP works. This is an early pass: enemies are much less spongy than before while the rest of the combat stats are rebuilt, so expect them to feel easy for now.",
        "Wild enemy HP now comes from each Pokemon's real base HP stat and scales with how far into the run you are, the same way your own HP works. This is an early pass: enemies are much less spongy than before while the rest of the combat stats are rebuilt, so expect them to feel easy for now.",
      ],
    ],
  },
  {
    d: '2026-10-17',
    title: ['HP scales with your base stat and level', 'HP scales with your base stat and level'],
    chg: [
      [
        "Your Pokemon's HP now comes from its real base HP stat and grows as you level up during a run, instead of a fixed value. High-HP Pokemon are tankier and low-HP ones are frailer, and leveling up raises your max HP (and tops you up a little). Early runs are leaner on purpose while the rest of the combat stats are built out.",
        "Your Pokemon's HP now comes from its real base HP stat and grows as you level up during a run, instead of a fixed value. High-HP Pokemon are tankier and low-HP ones are frailer, and leveling up raises your max HP (and tops you up a little). Early runs are leaner on purpose while the rest of the combat stats are built out.",
      ],
    ],
  },
  {
    d: '2026-10-17',
    title: ['Movement reflects base Speed', 'Movement reflects base Speed'],
    chg: [
      [
        "Movement speed now comes from each Pokemon's real base Speed stat. Fast Pokemon are noticeably quicker and slow ones slower, instead of everyone moving at nearly the same pace. Your Pokemon's Speed is a fixed trait for the run; items, upgrades and buffs still change it.",
        "Movement speed now comes from each Pokemon's real base Speed stat. Fast Pokemon are noticeably quicker and slow ones slower, instead of everyone moving at nearly the same pace. Your Pokemon's Speed is a fixed trait for the run; items, upgrades and buffs still change it.",
      ],
    ],
  },
  {
    d: '2026-10-16',
    title: ['Teams, controls and balance', 'Teams, controls and balance'],
    new: [
      [
        'Rebindable keyboard controls: in Settings > Controls, click any control (move, attacks, cycle, pause) and press a new key. Your attack keys also pick level-up cards, and the on-screen key labels follow whatever you bind.',
        'Rebindable keyboard controls: in Settings > Controls, click any control (move, attacks, cycle, pause) and press a new key. Your attack keys also pick level-up cards, and the on-screen key labels follow whatever you bind.',
      ],
      [
        'Developer sandbox (open the game with ?dev): press Shift+D to unlock every Pokemon and shiny, max coins and tickets, and max every upgrade. Debug runs never count toward the ranking.',
        'Developer sandbox (open the game with ?dev): press Shift+D to unlock every Pokemon and shiny, max coins and tickets, and max every upgrade. Debug runs never count toward the ranking.',
      ],
      [
        "Teams: build a team of up to 6 Pokemon in fixed slots. On the main menu, click a roster card, choose a Pokemon in the Pokedex and press Commit to Roster. During a run, swap with Z / C (previous / next) or jump straight to a slot with H J K L ; and ' (all rebindable in Settings). Swapping is instant, brings a short invulnerability window, and has a 5 second lockout.",
        "Teams: build a team of up to 6 Pokemon in fixed slots. On the main menu, click a roster card, choose a Pokemon in the Pokedex and press Commit to Roster. During a run, swap with Z / C (previous / next) or jump straight to a slot with H J K L ; and ' (all rebindable in Settings). Swapping is instant, brings a short invulnerability window, and has a 5 second lockout.",
      ],
      [
        'Buffs (Swords Dance, Agility, Harden, Aqua Ring) now belong to the whole team: they stay active after you swap, until their own timer runs out, so a teammate can be your buffer.',
        'Buffs (Swords Dance, Agility, Harden, Aqua Ring) now belong to the whole team: they stay active after you swap, until their own timer runs out, so a teammate can be your buffer.',
      ],
    ],
    chg: [
      [
        'When your active Pokemon faints, the living teammate with the lowest slot number takes its place. The run only ends when the whole team is down.',
        'When your active Pokemon faints, the living teammate with the lowest slot number takes its place. The run only ends when the whole team is down.',
      ],
      [
        "New in-run layout: your Pokemon's name, health bar and level now sit in a strip at the bottom center, and the attack bar moves up to make room. Active buffs and altar powers are bigger, stack up from the bottom left (beside the team), and show a small timer bar for how long they have left.",
        "New in-run layout: your Pokemon's name, health bar and level now sit in a strip at the bottom center, and the attack bar moves up to make room. Active buffs and altar powers are bigger, stack up from the bottom left (beside the team), and show a small timer bar for how long they have left.",
      ],
      [
        'The Pokedex now rates each Pokemon you own on a 7-star scale from its Base Stat Total, next to its rarity: each star is 100 BST and a half star is 50. Hover the stars to see the exact number.',
        'The Pokedex now rates each Pokemon you own on a 7-star scale from its Base Stat Total, next to its rarity: each star is 100 BST and a half star is 50. Hover the stars to see the exact number.',
      ],
      [
        "The Pokedex now shows each Pokemon's six base stats (HP, Attack, Defense, Speed, Sp. Def, Sp. Atk) as a hexagon, like the main games.",
        "The Pokedex now shows each Pokemon's six base stats (HP, Attack, Defense, Speed, Sp. Def, Sp. Atk) as a hexagon, like the main games.",
      ],
      [
        'The Pokedex button on the main menu is now browse-only; teams are changed from the roster cards. Pokemon already on your roster show their slot.',
        'The Pokedex button on the main menu is now browse-only; teams are changed from the roster cards. Pokemon already on your roster show their slot.',
      ],
      [
        'Healers reworked so a cluster of them can no longer make a mob unkillable: each healer now heals at most the 3 most-wounded allies in range, never other healers. Below 35% health a healer panics and heals only itself that turn.',
        'Healers reworked so a cluster of them can no longer make a mob unkillable: each healer now heals at most the 3 most-wounded allies in range, never other healers. Below 35% health a healer panics and heals only itself that turn.',
      ],
    ],
  },
  {
    d: '2026-10-14',
    title: ['Recupera tu cuenta con Gmail', 'Recover your account with Gmail'],
    new: [
      [
        'Si juegas con nombre y contraseña, puedes vincular tu Gmail: si un día olvidas la contraseña, entras con Google y es tu misma cuenta. Te lo ofrecemos al entrar.',
        'If you play with a name and password, you can link your Gmail: if you ever forget your password, sign in with Google and it is the same account. We offer it when you sign in.',
      ],
      [
        'Móvil: ya puedes colocar los botones donde quieras. En Ajustes > Controles > Colocar los botones arrastras los ataques (con el objeto), la pausa y el joystick, que ahora también puede ser fijo en vez de aparecer donde pones el dedo.',
        'Mobile: you can now place the buttons wherever you want. In Settings > Controls > Place the buttons, drag the attacks (with the item), the pause button and the joystick, which can now also be fixed instead of appearing where you put your finger.',
      ],
    ],
    chg: [
      [
        'Las tablas de la semana y del mes del ranking empiezan de cero, como el histórico: ahora sólo cuentan partidas con la Sentencia de Arceus y todas las tablas cuadran entre sí.',
        'The weekly and monthly leaderboards start from scratch, like the all-time one: now only runs with the Judgment of Arceus count, and all boards match each other.',
      ],
      [
        'Aviso importante: la única web oficial de PokéSurvivor es pokesurvivor.com. El juego es y será gratis: si alguna otra web te pide pagar (por tickets, monedas o lo que sea), no somos nosotros. Lo verás también al entrar y en el Aviso legal.',
        'Important: the only official PokéSurvivor website is pokesurvivor.com. The game is and always will be free: if any other website asks you to pay (for tickets, coins or anything else), it isn’t us. You will also see this when signing in and in the Legal notice.',
      ],
      [
        'El código del juego pasa a una licencia no comercial (PolyForm Noncommercial 1.0.0): se puede seguir estudiando y modificando, pero nadie puede cobrar por él.',
        'The game’s code moves to a non-commercial license (PolyForm Noncommercial 1.0.0): you can still study and modify it, but nobody may charge for it.',
      ],
    ],
    fix: [
      [
        'Cooperativo: la partida ya no se queda parada con cada uno esperando a que el otro elija. Un objeto y las cartas de nivel ya no se tapan, y si la conexión pierde un aviso se arregla solo.',
        'Co-op: the game no longer freezes with each player waiting for the other to choose. An item and the level-up cards no longer cover each other, and if the connection drops a message it fixes itself.',
      ],
      [
        'Cooperativo: al volver de una grieta, quien no era el anfitrión ya ve a todos los enemigos (antes algunos eran invisibles y sólo se veían sus ataques).',
        'Co-op: after coming back from a rift, players who are not the host can see every enemy again (some used to be invisible, with only their attacks showing).',
      ],
      [
        'Amigos: si tu móvil u ordenador tiene la hora (o la zona horaria) mal puesta, tus amigos ya no salen siempre desconectados y sus invitaciones te llegan.',
        'Friends: if your phone or computer has the wrong time (or time zone), your friends no longer always show as offline and their invitations reach you.',
      ],
      [
        'Los avisos grandes de la partida (un Gholdengo cerca, una marea...) ya salen siempre centrados.',
        'Big in-game announcements (a nearby Gholdengo, a swarm...) are always centered now.',
      ],
    ],
  },
  {
    d: '2026-10-13',
    title: ['La Sentencia de Arceus', 'The Judgment of Arceus'],
    new: [
      [
        'La Sentencia de Arceus: al llegar al minuto 30, Arceus baja del cielo y te lleva a las Ruinas del Juicio. Es invencible, te persigue cada vez más deprisa y lanza pilares de luz, rayos y ondas; si te toca, te quita casi media vida. Cada 5 segundos acude un legendario con el doble de vida y de daño que el anterior. ¿Cuánto aguantarás?',
        'The Judgment of Arceus: at minute 30, Arceus descends from the sky and takes you to the Ruins of Judgment. It is invincible, chases you faster and faster and casts pillars of light, beams and shockwaves; if it touches you, you lose almost half your HP. Every 5 seconds a legendary joins, each with twice the HP and damage of the previous one. How long can you last?',
      ],
      [
        'Tres logros nuevos: La Sentencia (llega al minuto 30), Ante el Creador (aguanta 1 minuto ante Arceus) y Desafío divino (derrota a 3 legendarios ante Arceus en una partida).',
        'Three new achievements: The Judgment (reach minute 30), Before the Creator (survive 1 minute against Arceus) and Divine challenge (defeat 3 legendaries against Arceus in a single run).',
      ],
      ['Música nueva para la pelea contra Arceus.', 'New music for the fight against Arceus.'],
      [
        'Botón para reportar marcas sospechosas en el ranking (la banderita de cada fila).',
        'A button to report suspicious records on the leaderboard (the little flag on each row).',
      ],
    ],
    chg: [
      [
        'El ranking histórico empieza de cero: ahora que las partidas acaban ante Arceus, las marcas de antes ya no se podrían alcanzar. Las tablas de hoy, de la semana y del mes siguen igual.',
        'The all-time leaderboard starts from scratch: now that runs end against Arceus, older records could no longer be reached. The daily, weekly and monthly boards are unchanged.',
      ],
      [
        'Se quita el tiempo extra del minuto 60 (ya no se llega hasta ahí).',
        'Overtime from minute 60 is removed (runs no longer get that far).',
      ],
      [
        'Desde el minuto 28 ya no se abren grietas, para que la Sentencia no te pille dentro de una.',
        'Rifts no longer open from minute 28 on, so the Judgment does not catch you inside one.',
      ],
      [
        'Ranking protegido contra trampas: el servidor comprueba que cada marca se ha jugado de verdad. Nunca se pierde nada de lo que ganas jugando.',
        'Leaderboard protected against cheating: the server checks that every record was really played. You never lose anything you earn by playing.',
      ],
      [
        'Se han quitado del ranking las marcas de más de 35 minutos: con la Sentencia de Arceus ya no son posibles.',
        'Records over 35 minutes have been removed from the leaderboard: with the Judgment of Arceus they are no longer possible.',
      ],
    ],
    fix: [
      [
        'Las tiradas del gacha, los Pokémon nuevos y los premios se guardan en la nube al momento. Si abriste el juego en otro aparato o navegador y te faltaba algo, vuelve a abrirlo donde lo conseguiste: se recupera solo.',
        'Gacha pulls, new Pokémon and rewards are saved to the cloud right away. If you opened the game on another device or browser and something was missing, open it again where you got it: it comes back on its own.',
      ],
    ],
  },
  {
    d: '2026-10-12',
    title: ['Tiempo extra y grietas con menos azar', 'Overtime and less random rifts'],
    new: [
      [
        'Tiempo extra: desde el minuto 60 los Pokémon salvajes se vuelven cada vez más fuertes (más vida y más daño), y cada vez más deprisa. Antes, con las mejoras al máximo, algunas partidas no acababan nunca; ahora las mejores rondarán la hora y media.',
        'Overtime: from minute 60 on, wild Pokémon keep getting stronger (more HP and more damage), faster and faster. Before, with maxed upgrades, some runs never ended; now the best ones will last about an hour and a half.',
      ],
      [
        'El juego se actualiza solo cuando sale una versión nueva: si estás en el menú, a los 5 segundos; si estás jugando, al acabar la partida (sin perder nada).',
        'The game now updates itself when a new version is out: within 5 seconds if you are in the menu, or after your run if you are playing (without losing anything).',
      ],
      [
        'Botón de Novedades (esta ventana) con todos los cambios del juego.',
        'A "What\'s new" button (this window) with every change to the game.',
      ],
      [
        'Números más fáciles de leer: el 2, el 5 y el 8 ya no se confunden.',
        'Easier to read numbers: 2, 5 and 8 no longer look alike.',
      ],
      [
        'Elige la versión normal o shiny de tu compañero desde el menú principal, debajo de él.',
        'Pick the normal or shiny version of your partner right from the main menu, under it.',
      ],
      [
        'Mejoras nuevas para cada Pokémon: Golpe Crítico (+3 % de críticos por nivel, que hacen x1,5 de daño), Cambio de cartas (+1 cambio de las cartas de nivel por run) y Veto (bloquea movimientos para que no te salgan en las cartas; se eligen en Mejoras).',
        'New upgrades for each Pokémon: Critical Hit (+3% critical chance per level, crits deal x1.5 damage), Card reroll (+1 level-up card reroll per run) and Ban (block moves so they never show up in your cards; pick them in Upgrades).',
      ],
      [
        'Atajos de movimientos (en Mejoras, para cada Pokémon): elige qué movimiento va siempre en cada hueco, por ejemplo Confusión siempre en el 1, para la memoria muscular.',
        'Move shortcuts (in Upgrades, for each Pokémon): choose which move always goes in each slot, for example Confusion always on 1, for muscle memory.',
      ],
    ],
    chg: [
      [
        'Avalancha hace menos daño (21 en vez de 26): derrotaba casi el doble que la media de los movimientos.',
        'Rock Slide deals less damage (21 instead of 26): it defeated almost twice as many as the average move.',
      ],
      [
        'Los cambios de cartas de nivel ya no se ganan venciendo jefes: tienes 1 gratis por run y el resto se compra en Mejoras.',
        'Level-up card rerolls are no longer earned by defeating bosses: you get 1 free per run and can buy more in Upgrades.',
      ],
      [
        'Los legendarios de grieta ya no dan siempre tickets x10: dan uno la mitad de las veces (antes daban 2 siempre y salían demasiados).',
        'Rift legendaries no longer always drop x10 tickets: they drop one half of the time (they used to always drop 2, which was too many).',
      ],
      [
        'Cooperativo: si vuestras redes no consiguen conectar entre sí, la sala lo avisa y lo reintenta sola, en vez de jugar a tirones por un servidor lento.',
        'Co-op: if your networks cannot connect to each other, the room says so and keeps retrying, instead of playing laggy through a slow server.',
      ],
      [
        'Hemos cambiado de servidores para que el juego siga siendo gratis: puede que tengas que volver a iniciar sesión (con la misma cuenta y contraseña, o con Google). Tu partida y tus Pokémon siguen igual.',
        'We moved to new servers so the game can stay free: you may need to sign in again (with the same account and password, or with Google). Your save and your Pokémon are unchanged.',
      ],
      [
        'Gacha: los shiny ya no salen repetidos. Si te toca uno que ya tienes, sale otro de la misma rareza que te falte.',
        'Gacha: shinies no longer come out as duplicates. If you roll one you already have, you get another of the same rarity that you are missing.',
      ],
      [
        'Grietas con menos azar: cada vez que no sale una, la siguiente es más probable (como mucho 2,5 minutos sin grieta).',
        'Less random rifts: every time one does not show up, the next one is more likely (at most 2.5 minutes without a rift).',
      ],
      [
        'Los legendarios que aún no has vencido salen 4 veces más en las grietas.',
        'Legendaries you have not beaten yet show up 4 times as often in rifts.',
      ],
      [
        'Los curanderos curan más cuanto más fuerte pegas, pero cada vez menos y con un tope (como mucho el 2,5x).',
        'Healers heal more the harder you hit, but with diminishing returns and a cap (2.5x at most).',
      ],
      [
        'Ataques cuerpo a cuerpo más fuertes: mientras llevas uno activo recibes un 25 % menos de daño, llegan un 25 % más lejos y hacen un 20 % más de daño.',
        'Stronger melee attacks: while one is active you take 25% less damage, and they reach 25% further and deal 20% more damage.',
      ],
      [
        'Cooperativo: al elegir con qué objeto quedarte, la partida se para para todos (antes seguía y te pegaban mientras elegías).',
        'Co-op: choosing which held item to keep now pauses the run for everyone (it used to keep going and you got hit while choosing).',
      ],
      [
        'Cooperativo: mientras alguien elige una fusión, la partida se para para todos.',
        'Co-op: while someone is choosing a fusion, the run pauses for everyone.',
      ],
      [
        'Cooperativo: si el anfitrión cambia de pestaña o se le para el juego, la partida se pausa para todos hasta que vuelva.',
        'Co-op: if the host switches tabs or their game stalls, the run pauses for everyone until they are back.',
      ],
      [
        'Las runs de menos de 1 minuto ya no cuentan para el ranking.',
        'Runs shorter than 1 minute no longer count for the leaderboard.',
      ],
    ],
    fix: [
      [
        'Quitadas del ranking las marcas rotas por el fallo del minuto 84 (el reloj seguía corriendo con el juego parado) y alguna imposible. Si tenías una, tu próxima partida vuelve a contar.',
        'Removed broken records from the leaderboard caused by the minute 84 bug (the clock kept running while the game was frozen) and a few impossible ones. If you had one, your next run counts again.',
      ],
      [
        'iPhone (Safari y Chrome): a veces no se podía cambiar de movimiento tocando los iconos, sobre todo con el otro dedo en el joystick. Además los botones quedan por encima de la barra de inicio.',
        'iPhone (Safari and Chrome): sometimes you could not switch moves by tapping the icons, especially with your other finger on the joystick. Buttons also sit above the home bar now.',
      ],
      [
        'En las partidas de más de 84 minutos la pantalla se quedaba en negro, el juego se paraba o empezabas a subir de nivel sin fin. Ya puedes jugar todo lo que aguantes.',
        'In runs longer than 84 minutes the screen went black, the game froze or you kept levelling up forever. Now you can play for as long as you survive.',
      ],
      [
        'Si el juego fallara, la partida se cierra sola y se guarda (tiempo, derrotados, récords y ranking) en vez de perderse.',
        'If the game ever crashes, the run ends by itself and is saved (time, defeated, records and leaderboard) instead of being lost.',
      ],
      [
        'Las partidas muy largas a veces se tomaban por trampas y no contaban para el ranking.',
        'Very long runs were sometimes flagged as cheating and did not count for the leaderboard.',
      ],
      [
        'Cooperativo: si el anfitrión cambiaba de pestaña, los enemigos se quedaban quietos y los demás jugaban con ventaja.',
        'Co-op: if the host switched tabs, enemies stood still and everyone else got a free advantage.',
      ],
      [
        'iPhone: mantener el dedo en el joystick sacaba "Copiar / Seleccionar todo".',
        'iPhone: holding your finger on the joystick brought up "Copy / Select all".',
      ],
      [
        'iPhone: a veces no salía la pantalla completa. Ahora el botón explica cómo tenerla (Compartir y "Añadir a pantalla de inicio").',
        'iPhone: fullscreen sometimes did not show up. Now the button explains how to get it (Share and "Add to Home Screen").',
      ],
    ],
  },
  {
    d: '2026-10-11',
    title: ['Vínculos', 'Bonds'],
    new: [
      [
        'Vínculos: al vencer a un legendario fusionas movimientos que se lanzan a la vez desde un solo hueco (hasta 4).',
        'Bonds: defeating a legendary lets you fuse moves that fire at the same time from a single slot (up to 4).',
      ],
      ['Botón para cambiar las cartas de subir de nivel.', 'A button to reroll the level-up cards.'],
    ],
    chg: [
      ['Más grietas.', 'More rifts.'],
      ['Movimientos psíquicos y curanderos más flojos.', 'Weaker psychic moves and healers.'],
      [
        'Las mejoras de las cartas de nivel (velocidad, recarga, experiencia, imán, coraza y potencia) tienen un tope de veces.',
        'Level-up card upgrades (speed, cooldown, experience, magnet, armor and power) can only be taken a limited number of times.',
      ],
      [
        'En el móvil, la ficha del Pokémon sale al lado; entrar es más rápido y el gacha x10 se puede cerrar.',
        'On mobile, the Pokémon details show alongside; logging in is faster and the x10 gacha can be closed.',
      ],
    ],
    fix: [
      [
        'Pantalla negra en partidas de más de una hora por llenarse la memoria de imágenes.',
        'Black screen in runs longer than an hour because image memory filled up.',
      ],
      [
        'Los tickets se perdían si se cerraba la pestaña antes de acabar la partida: ahora se guardan al cogerlos.',
        'Tickets were lost if the tab closed before the run ended: now they are saved as soon as you pick them up.',
      ],
      [
        'Una mejora comprada justo después de guardar se cobraba y no se apuntaba.',
        'An upgrade bought right after saving was charged but not applied.',
      ],
      [
        'El juego se quedaba congelado para siempre si algo fallaba a mitad de partida.',
        'The game froze forever if something went wrong mid-run.',
      ],
    ],
  },
  {
    d: '2026-10-10',
    title: ['Más reto', 'More challenge'],
    new: [
      [
        'Jefes y legendarios con 4 ataques avisados que se enfurecen a media vida.',
        'Bosses and legendaries with 4 telegraphed attacks that get enraged at half health.',
      ],
      [
        '12 movimientos nuevos y 8 formas de atacar nuevas: bumerán, cadena, minas, meteoros, torreta, embestida, rastro y abanico.',
        '12 new moves and 8 new ways to attack: boomerang, chain, mines, meteors, turret, dash, trail and spray.',
      ],
      [
        'Eventos a mitad de partida (hordas de un tipo, hora dorada, Pokémon perdidos) y Meowth y Gholdengo que huyen cargados de monedas.',
        'Mid-run events (single-type hordes, golden hour, lost Pokémon) and Meowth and Gholdengo running away loaded with coins.',
      ],
      ['Estatuas para los Pokémon grandes.', 'Statues for big Pokémon.'],
    ],
    chg: [
      ['Más difícil: menos enemigos pero más duros.', 'Harder: fewer but tougher enemies.'],
      [
        'Subir de nivel es más lento, los tickets son más raros y los jefes dan ticket x10 una de cada tres veces.',
        'Levelling up is slower, tickets are rarer and bosses drop a x10 ticket one time in three.',
      ],
      ['Carga más rápida.', 'Faster loading.'],
    ],
    fix: [
      [
        'Los enemigos rezagados desaparecían delante de ti: ahora sólo fuera de la vista.',
        'Straggling enemies vanished in front of you: now only off-screen.',
      ],
      ['Los menús y pantallas se montaban encima de la barra de arriba.', 'Menus and screens overlapped the top bar.'],
    ],
  },
  {
    d: '2026-10-09',
    title: ['Móvil e inglés', 'Mobile and English'],
    new: [
      [
        'Se puede jugar en móvil y tablet con joystick táctil, e instalar como app.',
        'Play on phones and tablets with a touch joystick, and install it as an app.',
      ],
      ['El juego, en español y en inglés.', 'The game in English and Spanish.'],
      ['Pantalla de ajustes con calidad gráfica automática.', 'Settings screen with automatic graphics quality.'],
    ],
    chg: [
      ['Menos enemigos en pantalla pero más fuertes.', 'Fewer but stronger enemies on screen.'],
      ['Gigadrenado pasa a ser Hierba Lazo (ya no cura).', 'Giga Drain becomes Grass Knot (no more healing).'],
    ],
  },
  {
    d: '2026-10-08',
    title: ['Misiones, grietas y cooperativo', 'Missions, rifts and co-op'],
    new: [
      [
        'Misiones diarias y semanales, logros con medallas y títulos, y perfil público.',
        'Daily and weekly missions, achievements with medals and titles, and a public profile.',
      ],
      [
        'Objetos equipables, evoluciones de movimientos y enemigos que curan, protegen, invocan o explotan.',
        'Held items, move evolutions and enemies that heal, shield, summon or explode.',
      ],
      [
        'Grietas que llevan a 18 arenas legendarias, una por tipo, y clima que cambia la batalla.',
        'Rifts leading to 18 legendary arenas, one per type, and weather that changes the fight.',
      ],
      ['Cooperativo con tu lista de amigos y ranking.', 'Co-op with your friends list and leaderboards.'],
      [
        'Mejoras para cada Pokémon, gacha tragaperras con tickets y tabla de tipos.',
        'Upgrades for each Pokémon, a slot-machine ticket gacha and a type chart.',
      ],
    ],
    chg: [
      [
        'Cámara más lejos y enemigos que rodean los obstáculos.',
        'Camera further out and enemies that walk around obstacles.',
      ],
    ],
  },
  {
    d: '2026-10-07',
    title: ['Primera versión', 'First version'],
    new: [['Primera versión pública de PokéSurvivor.', 'First public version of PokéSurvivor.']],
  },
];
