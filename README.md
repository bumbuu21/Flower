# 🌸 Bloom & Bouquet

A cute flower-shop time-management game. Read the customer's order, build the
bouquet, pick the wrapping and ribbon, and serve before their patience runs out.
Every perfect bouquet buys you a few seconds back on the clock.

React + Vite + TypeScript. No backend — the high score lives in `localStorage`.

## Run it

```bash
npm install
npm run dev      # opens http://localhost:5173
```

Other scripts:

| Command | What it does |
| --- | --- |
| `npm run build` | Typecheck and build to `dist/` |
| `npm run preview` | Serve the production build |
| `npm run typecheck` | Types only |
| `npm run simulate` | Headless bots play full games against the real reducer |

## How it plays

- **60 seconds** on the clock, capped at 60 — a perfect order gives `+3s`, a
  near-miss `+1.5s`, a wrong bouquet nothing.
- **Perfect** = right flowers, right wrapping, right ribbon → base + 50 bonus +
  a speed bonus, all multiplied by your combo.
- **Combo** grows on every perfect order and resets when you get one wrong or
  let a customer walk out. Multiplier ramps x1 → 1.2 → 1.5 → 2, capped at 3.
- **Harder bouquets unlock as you score**: 0 / 500 / 1200 / 2500. Customers also
  arrive faster, and their patience keeps tightening the longer your shift runs.

## Layout

```
src/
  components/   Header, Customer, OrderCard, FlowerSelector, BouquetPreview,
                WrappingSelector, RibbonSelector, ScorePopup, MainMenu,
                Tutorial, GameOver, GameScreen
  data/         flowers.ts, recipes.ts, customers.ts, config.ts
  game/         reducer.ts — all the rules, no React
  hooks/        useGameState.ts (React glue), useGameTimer.ts (one rAF loop)
  utils/        scoring.ts, recipeMatcher.ts, audio.ts, storage.ts
  styles/       index.css (tokens), screens.css, game.css
scripts/
  simulate.ts   headless game-loop test
```

Game rules live in `src/game/reducer.ts` and are pure, which is what lets
`npm run simulate` play thousands of ticks in Node with no DOM.

## Adding a bouquet

Append to `RECIPES` in `src/data/recipes.ts` — the matcher, order card,
difficulty unlocks and preview all read from it:

```ts
{
  id: 'wildflower-wish',
  name: 'Wildflower Wish',
  flowers: { daisy: 2, lavender: 2, babysBreath: 1 },
  ribbon: 'purple',
  wrapping: 'kraft',
  difficulty: 2,
  baseScore: 150,
}
```

Every other number worth tuning (timer, bonuses, patience, pacing) is in
`src/data/config.ts`.
