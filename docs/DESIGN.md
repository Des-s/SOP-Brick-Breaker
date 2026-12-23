# Group 46 Brick-Breaker: Design Note

Group 46 · Week 1 

## Overview

A brick-breaker in JavaScript on an HTML5 Canvas, with no game engine or physics library. **Event-driven** (primary): collisions and game changes are announced as events, and score, audio, HUD and power-ups react. **Object-oriented** (secondary): everything on screen extends `Entity`, and brick types differ by overriding methods. A **procedural** version of the entity update is written for comparison. Both section F scenarios must run: (1) the left paddle edge sends the ball about 60° left, and an explosive brick clears its neighbours for +250; (2) switching tab pauses the game with “Paused – press P to continue”.

Repository: [github.com/Des-s/SOP-Brick-Breaker](https://github.com/Des-s/SOP-Brick-Breaker). Interfaces: `docs/INTERFACES.md`.

## Test plan

Each owner tests their own module with Node’s built-in runner (`npm test`), no browser needed; Franklove records results in `tests/TEST_RESULTS.md`.

| Area | What is tested | Owner |
| --- | --- | --- |
| Collision, Ball | 60° bounce (Scenario 1); no tunnelling | Deseree |
| Entities, bricks | Each brick type; explosion +250 | Nora |
| Input, pause | P and hidden tab pause (Scenario 2) | Sintim |
| Power-ups | Each effect ends on its timer | Konadu |
| Levels | 5 levels load; bad files rejected | Abu-Bonsra |
| Score, high scores | Points per event; table saved | Josephine |
| Audio, editor | Mute; editor output loads | Adomako |
| Non-OO comparison | Same results as the OO version | Jeffrey |
| Engine, states | Fixed step count; legal state changes | Kelvin AD |
| Performance | 60 fps, 3 balls, 120 bricks | Franklove |

## Architecture

The engine drives `game.js` at a fixed step; `game.js` updates and draws the entities; the entities announce what happened on the event bus, and score, HUD, audio, power-ups and high scores react to it. The level editor (Adomako), procedural version (Jeffrey) and frame-rate meter (Franklove) sit outside the main loop.

![Module diagram: every module and its owner](module-diagram.png)
