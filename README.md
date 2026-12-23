# Brick-Breaker: Programming Paradigms Project 46 (Group 46)

A browser brick-breaker in plain JavaScript and HTML5 Canvas.
Primary paradigm: event-driven. Secondary paradigm: object-oriented,
compared with a procedural (non-OO) entity update.

## Run the game

Levels load with `fetch`, so serve the project folder instead of opening the file:

```
npx serve .
```

Then open http://localhost:3000/src/ (keep the slash at the end).

## Run the tests

```
npm test
npm run coverage
```

Name test files `*.test.js` inside `tests/`.

## Who owns what

| Area | Owner | Files |
| --- | --- | --- |
| Engine and integration (leader) | Kelvin Ampaw Darko | `src/main.js`, `src/engine.js`, `src/game.js`, `src/config.js`, `src/index.html` |
| Input and pause | Sintim Richard Darko | `src/input.js` |
| Collision and ball physics | Deseree Dzigbordi Horgle | `src/collision.js`, `src/entities/Ball.js` |
| Entity classes and bricks | Nora Asiedu Boateng | `src/entities/Entity.js`, `Paddle.js`, `Brick.js`, `BrickGrid.js` |
| Power-ups | Konadu Emmanuel | `src/powerups.js`, `src/entities/PowerUp.js` |
| Levels and validation | Abu-Bonsra Forson Benedictus | `src/levels.js`, `samples/levels/`, `samples/invalid/` |
| HUD, scoring, high scores | Josephine Enyonam Kpotosu | `src/hud.js`, `src/menu.js`, `src/score.js`, `src/highscores.js` |
| Audio and level editor | Adomako Alfred | `src/audio.js`, `src/editor.js` |
| Non-OO comparison | Jeffrey Obour Ankamah | `src/procedural/update.js` |
| Testing and performance | Franklove Boateng Mintah | `tests/` set-up, `src/perf.js`, `tests/TEST_RESULTS.md` |
| Report and submission | Kelvin Kwadwo Ayisi | `report/`, `README.md`, `DECLARATION.md`, `screenshots/`, `git-log.txt` |

Each owner also writes the tests for their own module (`tests/<module>.test.js`).

## Working together

- Only edit files you own. Need a change in someone else's file? Ask them.
- Agree the interfaces in `docs/INTERFACES.md` in week 1, before writing code.
- Pull before you start, commit small, push at least twice a week, under your own name.
- Add JSDoc comments to your own functions.
- Record any AI tools or outside code you use in `DECLARATION.md`.

## Known limitations

To be filled in before submission.
