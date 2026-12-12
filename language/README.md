# PUDScript 2.0

PUDScript is the human-readable, domain-specific programming language for PUD games. Files keep the exact `.pud` extension and are compiled by the browser-based PUDScript compiler in `pudc.js`.

## Design goals
- Human-readable game declarations.
- Named entities, variables, event handlers and game commands.
- Deterministic compilation into a normalized scene plus event bytecode.
- No build tools or third-party dependencies required in the browser.
- Keep PUD v1 JSON projects readable and supported during migration.

## Example

```pud
game "Star Collector"
screen 960 540 "#101827"
let score = 0

player hero {
  at 80 420
  size 34 42
  speed 5
  jump 12
  color "#65e6b2"
}

platform ground {
  at 0 490
  size 960 50
  color "#263b5c"
}

collectible star {
  at 300 350
  radius 13
  color "#ffc45e"
}

goal exit {
  at 885 425
  size 42 65
  color "#ff865c"
}

on collect {
  add score 1
  message "Star collected!"
}

on win {
  message "Level complete!"
}
```

## Syntax reference

### Top-level declarations
- `game "Title"`
- `screen WIDTH HEIGHT "#RRGGBB"`
- `let variable = number-or-string`
- `player NAME { ... }`
- `platform NAME { ... }`
- `collectible NAME { ... }`
- `goal NAME { ... }`
- `on collect [ENTITY] { ... }`
- `on win { ... }`
- `on start { ... }`

### Entity properties
- `at X Y`
- `size WIDTH HEIGHT`
- `speed NUMBER` (player)
- `jump NUMBER` (player)
- `radius NUMBER` (collectible)
- `color "#RRGGBB"`

### Event commands
- `add variable NUMBER`
- `set variable VALUE`
- `message "Text"`
- `play SOUND_NAME`

### Comments
A line beginning with `##` is a comment. Strings use double quotes. Blocks open with `{` and close with `}`. Each statement occupies one line. Names are case-sensitive.

## Compiler API

`PUDScript.parse(source)` returns the parsed syntax tree.
`PUDScript.compile(source)` returns:
- `scene`: normalized PUD v1-compatible geometry.
- `variables`: initial variable values.
- `bytecode`: event handlers and actions.
- `ast`: the parsed syntax tree.

`PUDScript.fire(program, event, target, context)` executes supported event commands and returns updated variable, message and sound state.

## Current runtime support and boundaries
The compiler validates and compiles the language and the event helper executes the supported event commands. The initial visual preview runtime supports the scene geometry, keyboard movement, platform collision, collectibles, goal and completion state. The compiler's `jump` property is parsed as player metadata; full gravity/jump physics, audio playback, sprite animation, enemy AI, scene transitions, networking, and 3D rendering are planned runtime extensions, not claimed as implemented in this initial release.

## Compatibility
PUD v1 JSON files remain supported. PUDScript 2.0 is the new human-readable source format; the compiler emits a normalized scene compatible with the original scene model. Do not relabel an uncompiled PUDScript source file as PUD v1 JSON.
