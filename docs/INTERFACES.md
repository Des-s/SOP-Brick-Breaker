# Interfaces to agree in week 1

Draft for discussion. Once the group agrees, changes go through the owner of the
file concerned and the leader.

## 1. Game events (event bus in `engine.js`)

`bus.emit(name, detail)` and `bus.on(name, handler)`; the handler receives `detail`.

| Event | Sent by | `detail` | Listeners |
| --- | --- | --- | --- |
| `paddleHit` | Ball | `{ hitPos }` from -1 (left edge) to 1 (right edge) | audio |
| `wallHit` | Ball | `{ side }` | audio |
| `brickHit` | Brick (hit, not broken) | `{ brick }` | audio |
| `brickDestroyed` | Brick | `{ type, row, col, x, y, points }` | score, audio, powerups |
| `explosion` | ExplosiveBrick | `{ row, col, x, y, destroyed, points: 250 }` | score, audio |
| `powerUpCollected` | PowerUp | `{ kind }` | powerups, score, audio |
| `powerUpExpired` | powerups | `{ kind }` | hud |
| `lifeLost` | game | `{ livesLeft }` | powerups, audio, hud |
| `levelComplete` | game | `{ level, score }` | score, audio |
| `gameOver` | game | `{ score, won }` | highscores, audio |
| `pauseChanged` | game | `{ paused, reason }` | hud, audio |

## 2. Collision functions (`collision.js`, used by Ball, Brick, PowerUp)

Rectangles are `{ x, y, w, h }` in game pixels.

- `circleRect(cx, cy, r, rect)` returns `true` if the circle overlaps the rectangle.
- `collisionSide(cx, cy, r, rect)` returns `{ axis: 'x' | 'y', push }` or `null`.
- `paddleBounce(ballX, paddleRect, speed, maxAngle)` returns `{ vx, vy, hit }`.
- `rectsOverlap(a, b)` returns `true` if two rectangles overlap.

## 3. Entities (`entities/`)

Every entity extends `Entity` and has `update(dt)`, `draw(ctx)` and `active`.
Bricks also have `rect`, `row`, `col`, `hits`, `points`, `breakable` and `hit(bus, grid)`.

## 4. Level file format (`samples/levels/*.json`)

```json
{
  "name": "Level 1: Warm-up",
  "cols": 12,
  "rows": 4,
  "grid": ["SSSSSSSSSSSS", "NNNNNNNNNNNN", "NNNNNNNNNNNN", "NNNNNNNNNNNN"]
}
```

Letters: `N` normal, `S` strong, `U` unbreakable, `E` explosive, `.` empty.
At most 13 columns and 10 rows; at least one breakable brick.

## 5. Shared constants (`config.js`)

Canvas 800 x 600 game pixels; fixed step 1/120 s; ball radius 7 px, speed 320 px/s
rising 20 per level to a 600 px/s cap; paddle 100 x 14 px; bricks 54 x 20 px with
4 px gaps; points: normal 10, strong 30, explosion 250, power-up 50.
