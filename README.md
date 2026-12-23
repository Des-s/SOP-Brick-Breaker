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

Every file and deliverable has exactly one owner. Only the owner edits it; anyone
who needs a change asks them. Roles follow the Group 46 work-division sheet.

### Members

| # | Member | Area | Code | Tests | Other deliverables | Report section |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | Kelvin Ampaw Darko (leader) | Engine and integration | `src/engine.js`, `src/game.js`, `src/main.js`, `src/config.js`, `src/index.html` | `tests/engine.test.js`, `tests/game.test.js` | Repository and folder structure, local server, merging, weekly check-ins, supervisor sign-offs, module diagram | 4: system design and architecture diagram |
| 2 | Sintim Richard Darko | Input and pause | `src/input.js` | `tests/input.test.js` | Pause on P and on hidden tab; the overlay *Paused – press P to continue* (Scenario 2) | 1 and 2: introduction and objectives |
| 3 | Deseree Dzigbordi Horgle | Collision and ball physics | `src/collision.js`, `src/entities/Ball.js` | `tests/collision.test.js`, `tests/ball.test.js` | Swept collision (no tunnelling); 60° paddle bounce (Scenario 1) | 4: algorithms and their complexity |
| 4 | Nora Asiedu Boateng | Entity classes and bricks | `src/entities/Entity.js`, `src/entities/Paddle.js`, `src/entities/Brick.js`, `src/entities/BrickGrid.js` | `tests/bricks.test.js` | Four brick types; explosive brick +250 (Scenario 1); class diagram | 3: paradigms explanation |
| 5 | Konadu Emmanuel | Power-ups | `src/powerups.js`, `src/entities/PowerUp.js` | `tests/powerups.test.js` | Wide paddle, multi-ball, slow ball, extra life, each with a timer | 5: implementation details with code excerpts |
| 6 | Abu-Bonsra Forson Benedictus | Levels and validation | `src/levels.js` | `tests/levels.test.js` | At least 5 levels in `samples/levels/`; broken files in `samples/invalid/`; level progression; JSON format agreed with Adomako in week 1 | 9: challenges and solutions (at least 3, collected from the team) |
| 7 | Josephine Enyonam Kpotosu | HUD, scoring and high scores | `src/hud.js`, `src/menu.js`, `src/score.js`, `src/highscores.js` | `tests/score.test.js`, `tests/highscores.test.js` | Lives, score and level display; game-over screen; high-score table with name entry | 6: sample program runs with screenshots |
| 8 | Adomako Alfred | Audio and level editor | `src/audio.js`, `src/editor.js` | `tests/audio.test.js`, `tests/editor.test.js` | Mute button; editor that writes level JSON; the event table (`docs/INTERFACES.md`, section 1) | 10: conclusion and references |
| 9 | Jeffrey Obour Ankamah | Non-OO comparison | `src/procedural/update.js` | `tests/procedural.test.js` | Both versions run on the same input with matching results; code-size and speed measurements | 8: comparison of paradigms |
| 10 | Franklove Boateng Mintah | Testing and performance | `src/perf.js` | `tests/smoke.test.js`, edge-case tests, `tests/TEST_RESULTS.md` | Test runner set-up; 60 fps with 3 balls and 120 bricks; no tunnelling at top speed | 7: testing and results |
| 11 | Kelvin Kwadwo Ayisi | Report and submission | none | none | `report/report.pdf` (8–12 pages, assembled and edited); `README.md`; `DECLARATION.md`; at least 5 annotated screenshots in `screenshots/`; gameplay recording; `git-log.txt`; the ZIP; demo rehearsal | Whole report |

Each owner writes JSDoc comments and tests for their own module, and must be able to
explain their code line by line at the defence.

### Shared and set-up files

| File | Owner | Notes |
| --- | --- | --- |
| `docs/INTERFACES.md` | Kelvin Ampaw Darko | Agreed by the whole group in week 1; event table section maintained by Adomako |
| `package.json`, `.gitignore`, `.gitattributes` | Kelvin Ampaw Darko | Project set-up |
| `config.js` values | Kelvin Ampaw Darko | Anyone may propose a change; Kelvin merges it |
| `README.md`, `DECLARATION.md` | Kelvin Kwadwo Ayisi | Every member adds their own rows to `DECLARATION.md` |

### Section F scenarios

| Scenario | Owners |
| --- | --- |
| 1: left paddle edge sends the ball about 60° left; explosive brick clears neighbours, score +250 | Deseree (angle), Nora (explosion), Josephine (score) |
| 2: switching tab pauses; overlay *Paused – press P to continue* | Sintim (pause), Josephine (overlay drawing) |

### Report

Send your section to Kelvin Kwadwo Ayisi by the end of week 5; update it in week 6 if needed.

## Working together

- Only edit files you own. Need a change in someone else's file? Ask them.
- Agree the interfaces in `docs/INTERFACES.md` in week 1, before writing code.
- Pull before you start, commit small, push at least twice a week, under your own name.
- Add JSDoc comments to your own functions.
- Record any AI tools or outside code you use in `DECLARATION.md`.

## Known limitations

To be filled in before submission.
