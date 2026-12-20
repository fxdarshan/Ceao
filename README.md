# Ceao

A small, private social app for close friends. Posts say ciao after a day, unless friends wave to keep them.

**[Try the sketches](https://fxdarshan.github.io/Ceao/)**: pretend friends, and nothing is saved.

## Start Ceao on your computer
You only need [Node.js](https://nodejs.org) 26 or newer.

```
npm start
```

Then open http://localhost:3000. Your data stays in the `.data` folder. The app is still empty: this is Phase 1 of the [plan](implementation-plan.md).

## For building
| Command | What it does |
|---|---|
| `npm run dev` | Restarts by itself when a file changes. Open http://localhost:5173 |
| `npm test` | Tests the rules, database and jobs |
| `npm run check` | Everything: types, tests, build and browser checks. Uses Microsoft Edge |

More: [problem statement](problem-statement.md), [architecture](architecture.md), [edge cases](edge-case.md), [checks](eval.md), [daily questions](daily-questions.md).
