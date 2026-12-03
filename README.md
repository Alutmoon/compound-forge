[![make.fun · u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Alutmoon/compound-forge/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/Alutmoon/compound-forge/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01?utm_source=github&utm_medium=readme&utm_campaign=u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# Compound Forge

**Fuse two words, forge a new one.** A small, complete, original word game
for desktop Chrome — no install, no network, keyboard + mouse.

## The wordplay

You hold 8 word-cards. Pick two and **FORGE** them: if the parts make a real
compound word — **SUN + FLOWER = SUNFLOWER** — it is forged into your vault
and scores; two fresh cards are dealt. A wrong pair is a **misfire**
(−5 seconds, chain broken). Your hand always holds a forgeable pair, so
there is always a move.

The twist is the scoring, not the matching:

- **Chain** — forge again within 8 seconds to raise the multiplier, ×2 up to ×5.
- **Theme** — each round has a theme (🌿 Nature, 🏠 Home, 🌊 Sky & Sea).
  Compounds of that theme score **double**.
- **Golden pair** — one hidden pair per round pays **×3**. Its cards glimmer.
- **Hint (H, −25 pts)** reveals a real pair; **Shuffle (Space)** is free but
  breaks your chain.

Three 90-second rounds, targets **300 → 450 → 600**. Clear all three and
earn a rank, from *Spark Keeper* to *Grand Wordsmith*. 150+ compound words,
and one card (SUN, HOUSE, BALL…) can serve several different compounds, so
every hand is a small puzzle of which partner to pick.

## Controls

| Input | Action |
| --- | --- |
| Click a card, or keys **1–8** | Pick / unpick a card |
| **Enter** or the FORGE button | Forge the two picked cards |
| **H** | Hint (−25 pts, 3 per round) |
| **Space** | Shuffle the hand (breaks chain) |
| **Esc** | Clear the pick |
| **N** | New game |
| **?** | How to play |

## Play it

```sh
node serve.ts        # serves game/ on http://localhost:8080
```

Or open `game/index.html` through any static server. No build step, no
libraries, no network requests — everything lives under `game/`.

Deterministic screenshots: `game/index.html?shot=title|play|nearwin|win&seed=7`
renders a fixed state with a frozen clock (used for `screenshots/`).

## Layout

```
main.ts            entrypoint: copies game/ + screenshots/ to /output, writes dossier.json
serve.ts           local static server (dev convenience)
game/
  index.html       page shell
  styles.css       the smithy look
  src/
    words.js       the 150+ compound-word list (parts, themes, lookup)
    random.js      seeded RNG + shuffle
    deck.js        deck building + the always-a-pair guarantee
    state.js       rounds, timer, scoring, chains, hints
    render.js      DOM rendering + all screens (title / how-to / round end / victory)
    input.js       mouse + keyboard input, overlay actions
    main.js        bootstrap, clock, screenshot presets, test hooks
vendor/
  makefun-game.ts  the kit's dossier library, unchanged
screenshots/      4 real renders of the game (title, mid-game, near-win, victory)
```

## License

MIT — see `LICENSE`.
