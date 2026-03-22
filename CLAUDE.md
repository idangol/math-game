# Math Game — CLAUDE.md

## Project Overview

A single-file kids' educational game (`index.html`) titled **"Learn & Play!"**. No build system, no dependencies — open directly in a browser.

## Architecture

Everything lives in `index.html`:
- **CSS** — inline `<style>` block (top of file)
- **HTML** — multiple screen `<div>`s, one shown at a time via `display` toggling
- **JavaScript** — inline `<script>` block (bottom of file)

## Screens / Screens Flow

```
name-screen → mode-screen → math-level-screen OR abc-screen OR question-screen
                                                         ↓
                                               end-screen / break-modal / switch-modal
                                                         ↓
                                               parking-screen (break mini-game)
```

## Game Modes

| Mode | Description |
|------|-------------|
| **Math** | Arithmetic questions (add/subtract/etc.), 10 per round, typed answer input |
| **ABC**  | Letter-recognition, shows emoji + word, player picks starting letter from 2 choices |

## Key JS State Variables

- `playerName`, `currentMode` (`'math'` | `'abc'`), `score`
- `rewardBox[]`, `collectIndex` — treasure box collectibles
- `currentQ`, `answer`, `currentA`, `currentB`, `currentOp` — math state
- `abcQueue[]`, `abcCurrentQ`, `abcChoices[]`, `abcCorrectIdx` — ABC state
- `roundsCurrentType` — tracks rounds for break/switch suggestions

## Constants

- `TOTAL_QUESTIONS = 10` per round
- `BOX_UNLOCK_AT = 5` correct answers to unlock treasure box

## Notable Features

- **Levels** — math has multiple difficulty levels with a lock/unlock progression (saved via `localStorage`)
- **Treasure Box** — collectible emojis earned every 5 correct answers
- **Hint Modal** — visual emoji-based hint for math (e.g., show 3 apples + 2 apples)
- **Break Modal** — after each round, offers a mini parking-car game as a break
- **Switch Modal** — suggests switching modes after multiple rounds of the same type
- **Stars Canvas** — animated starfield background (`#stars-canvas`, fixed layer)
- **Float Layer** — emoji floats upward on correct answers (`#float-layer`)
- **Speech** — `abcSayWord()` uses Web Speech API to speak the word aloud

## Styling Notes

- Font: `'Comic Sans MS'` / `'Chalkboard SE'` (kid-friendly cursive)
- Dark space background (`#05050f`) with animated stars
- Card/game panel: white, rounded (`border-radius: 32px`), centered
- Color palette: coral `#ff6b6b`, orange `#ffa500`, purple `#6c63ff`, green `#06d6a0`, red `#ef476f`
- Animations: `popIn`, `shake`, `bigBounce`, `gentleRise`, `boxPulse`

## Modifying the Game

- **Add a math level**: extend the levels array in JS and add a `.level-card` tile in HTML
- **Add ABC words**: push to `abcWords[]` array (fields: `letter`, `word`, `emoji`)
- **Add collectibles**: push emoji strings to `collectibles[]` array
- **Change round length**: update `TOTAL_QUESTIONS`
- **Change box unlock threshold**: update `BOX_UNLOCK_AT`
