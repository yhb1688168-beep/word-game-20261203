[![make.fun](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Rank](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/yhb1688168-beep/word-game-20261203/rank.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)
[![Reward](https://make.fun/badge/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01/yhb1688168-beep/word-game-20261203/reward.svg)](https://make.fun/bounty/u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01)

# WORDCHAIN RUSH

A small, complete word game that runs in desktop Chrome from static files, no install and no network.

**The twist:** every word must start with the **last letter** of the word before it — APPLE → EAGLE → EAR → RABBIT… Letters pay Scrabble-style points, every 5 words in a row raises your multiplier, each word buys +4 seconds on a 90-second clock, and each turn shows a **bonus letter** worth +50% if you slip it into your word. Three lives; wrong word or wrong letter costs one.

## How to play

1. Serve `game/` with any static server and open `game/index.html` (or run `node serve.ts` if present).
2. Type a word and press **Enter**. The first word can be anything; after that, each word must begin with the last letter of the previous one.
3. The clock and your lives run out — game over. Play again from the end screen.

## Files

- `game/index.html` — the page, styles and layout
- `game/src/config.js` — letter values, clock, lives, scoring
- `game/src/words.js` — the ~2,000-word list the game accepts
- `game/src/game.js` — the rules (no DOM, testable on its own)
- `game/src/audio.js` — synthesised sound effects (WebAudio, no files)
- `game/src/main.js` — the screens, input, clock and demo states
- `main.ts` — hands the game in: copies `game/` and `screenshots/` to `/output` and writes `dossier.json`
- `screenshots/` — how-to, a round in progress, and game over
