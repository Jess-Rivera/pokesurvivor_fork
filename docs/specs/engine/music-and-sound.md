# Music and sound

The themes and effects, and how they are made. Tags (`[Approved]`, `[Open]`...) are defined in CLAUDE.md. Lines labelled "current behavior" describe what the code does
today and carry no tag; "placeholder behavior" is live but due to be redesigned.

Current behavior. Composed for the game and played by a Web Audio synthesizer (flute, marimba,
plucked guitar, bass, pad, lead and drums, with reverb). Zero files.

| Theme | Where | Style |
|---|---|---|
| Village | Menus | F major, 100 bpm with swing, flute and marimba |
| Forest | Run (forest) | Adventurous D minor, 122 bpm |
| Cave | Run (cave) | Mysterious A minor, 92 bpm, little bells |
| Volcano | Run (volcano) | Tense E phrygian, 132 bpm |
| Boss | Boss fight | Intense E minor, 150 bpm |

- Effects for buttons, each attack family (with a tone by type),
  hits, downs, experience (rises in pitch on a streak), coins, level, boss,
  shiny, breaks.
- Music and effects volume and a mute button in the top bar; it is remembered in the browser.
- Measured: the 5 themes on par (RMS 0.075-0.09), no clipping even with boss + combat.
