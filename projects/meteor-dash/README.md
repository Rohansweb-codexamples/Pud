# Meteor Dash

A fast, touch-friendly platform challenge built as a PUDScript 2.0 project with a standalone browser build.

## Objective
Collect all three energy crystals, dodge falling meteors, and reach the portal.

## Controls
- Move: A/D or Left/Right arrows
- Jump: Space, W, or Up arrow
- Restart: R
- Touch: on-screen direction and jump controls

## Run
Open `index.html` in a modern browser. No build step or external dependencies are required.

## PUD Studio
Open the repository's PUD Studio at https://github.com/Rohansweb-codexamples/Pud and load `index.pud` to inspect the PUDScript 2.0 scene and event source.

## Files
- `index.pud` — editable PUDScript 2.0 source
- `index.html` — standalone playable browser build

## Runtime note
The browser build implements jumping, gravity, meteor hazards, touch controls and local best-score storage itself. Those advanced mechanics are not represented as supported PUDScript runtime features; the .pud file contains the supported scene declarations and collect/win events.
