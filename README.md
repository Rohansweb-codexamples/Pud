# PUD Studio

PUD Studio is the browser-based game editor and language playground for the PUD game project format.

## Try it
- Open the PUD v1 editor from the repository's GitHub Pages site.
- Open the [PUDScript 2.0 Playground](./language/) to write human-readable game code, compile it, and preview the supported scene features.
- Download your source as `index.pud`.

## PUD v1 compatibility
PUD v1 is the original JSON-based declarative game format. A v1 project begins with `"pud": 1` and defines a title, screen, player, platforms, collectibles and goal. The original editor remains available for these projects.

## PUDScript 2.0
PUDScript 2.0 is the human-readable game programming language for new projects. It adds named entities, variables, event handlers and commands, and compiles into a normalized scene plus event bytecode.

- Language specification: [language/README.md](./language/README.md)
- Compiler: [language/pudc.js](./language/pudc.js)
- Playground: [language/index.html](./language/index.html)
- Example: [examples/star-collector.pud](./examples/star-collector.pud)
- Automated tests: [tests/pudscript.test.cjs](./tests/pudscript.test.cjs)

PUDScript's first runtime supports scene geometry, keyboard movement, platforms, collectibles, goal detection and the documented event commands. Gravity/jump physics, audio playback, sprite animation, enemy AI, scene transitions, networking and 3D rendering are future extensions, not features claimed as complete in this release.

## Tests
Run `node tests/pudscript.test.cjs`. GitHub Actions runs this test suite on pushes and pull requests to `main`.

## Project storage
Each game should be saved in its own folder under `projects/<game-slug>/`, with its `index.pud`, browser build and README. Do not overwrite existing projects without permission.


## AI assistant connection

PUD Studio includes an embedded **Ask PUD AI** panel in the main editor. Its secure server endpoint is `api/assistant.js`; setup and deployment instructions are in [AI-CONNECTION.md](./AI-CONNECTION.md).

The Game Maker AI plugin is the ChatGPT-side connection to this same repository. In ChatGPT, it can retrieve and update PUD Studio files and game projects through the connected GitHub integration. Both sides use this repository as their shared project source.
