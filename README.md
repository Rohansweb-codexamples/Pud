# PUD Studio

PUD Studio is the browser-based starter editor for the PUD game project format.

## Try it
Open the GitHub Pages site after Pages is enabled for this repository. The editor loads the root `index.pud`, lets you edit the project, previews it in a canvas runtime, saves a local browser copy, and downloads the source as `index.pud`.

## PUD v1
PUD v1 is a JSON-based declarative game format. A project is stored in a file named `index.pud` and begins with `"pud": 1`.

Supported properties:
- `title`: game title.
- `screen`: canvas width, height and background colour.
- `player`: x/y position, width, height, speed and colour.
- `platforms`: solid rectangular platforms.
- `collectibles`: collectible circular items.
- `goal`: rectangular exit. The player wins after collecting every item and touching the goal.

Controls: Arrow keys or WASD.

## Important
This repository was empty when the starter was added. PUD v1 is therefore the initial format definition for this project, not an existing compiler or established language specification. Future versions can add sprites, scenes, audio, physics, events, enemies and asset references while keeping the `.pud` project file as the source of truth.
