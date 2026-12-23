# Entity class diagram

```mermaid
classDiagram
    class Entity {
        <<abstract>>
        +number x
        +number y
        +boolean active
        +update(dt) void
        +draw(ctx) void
    }
    class Ball {
        +update(dt) void
        +draw(ctx) void
    }
    class PowerUp {
        +update(dt) void
        +draw(ctx) void
    }
    class Paddle {
        +number w
        +number h
        +number speed
        +number worldWidth
        +number direction
        +rect
        +update(dt) void
        +moveTo(centreX) void
        +keepInside() void
        +draw(ctx) void
    }
    class Brick {
        <<abstract>>
        +string type
        +number w
        +number h
        +number row
        +number col
        +number hits
        +number points
        +boolean breakable
        +string color
        +rect
        +hit(bus, grid) void
        +destroy(bus, grid) void
        +blowUp(bus, grid) void
        +draw(ctx) void
    }
    class NormalBrick
    class StrongBrick {
        +hit(bus, grid) void
    }
    class UnbreakableBrick {
        +hit(bus, grid) void
        +blowUp(bus, grid) void
        +draw(ctx) void
    }
    class ExplosiveBrick {
        +destroy(bus, grid) void
        +blowUp(bus, grid) void
        +draw(ctx) void
    }
    class BrickGrid {
        +Map cells
        +add(brick) void
        +get(row, col) Brick
        +activeBricks() Brick[]
        +neighbours(row, col) Brick[]
        +isCleared() boolean
    }

    Entity <|-- Ball
    Entity <|-- PowerUp
    Entity <|-- Paddle
    Entity <|-- Brick
    Brick <|-- NormalBrick
    Brick <|-- StrongBrick
    Brick <|-- UnbreakableBrick
    Brick <|-- ExplosiveBrick
    BrickGrid o-- Brick : stores
    ExplosiveBrick ..> BrickGrid : finds neighbours
```

A subclass lists a method only where it overrides or adds one. "Abstract" is a
convention here: JavaScript has no such keyword, and the game never creates a
plain `Entity` or `Brick`. `Ball` (Deseree) and `PowerUp` (Emmanuel) show only
the methods agreed in `INTERFACES.md`; their owners can add the rest.
