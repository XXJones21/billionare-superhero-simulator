# Billionaire Superhero Simulator — design and Codex handoff

Original package version 0.1 · October 1, 2026 · Updated by implementation decisions below

The root project now contains a runnable synthetic movement playground; see `../README.md` and `../docs/IMPLEMENTATION_REPORT.md`. Confirmed changes: real Bay Area map data at real-world distances with staged coverage; Anthem-inspired technology archetype first; a shared map for enhancement/vigilante approaches; itch.io as a target whose limits are documented rather than treated as a development ceiling. The full geographic route remains future implementation.

## Start here

Build a first-person powered-flight playground in Three.js, then a real-scale route: leave a fictional billionaire's peninsula mansion, launch into the sky, fly through the San Francisco Bay Area, land at the company tower near Market Street, and fly home.

Make that journey fun before adding the broader billionaire simulator. The user intends to create a new development project and use this package to onboard its Codex session. This package does not prescribe hosting or create a website.

## How to use this package

1. Extract the archive and put this folder in the new project, or upload the Markdown files as project context.
2. Read `CODEX_START_HERE.md`. It contains a ready-to-use kickoff prompt.
3. If creating a fresh repository, place the included `AGENTS.md` at its root. In an existing repository, reconcile it with existing instructions; do not overwrite them blindly.
4. Build the flight prototype in milestones. Keep the remaining simulator design as context and a future backlog.

## Reading order

| File | Purpose |
|---|---|
| [CODEX_START_HERE.md](CODEX_START_HERE.md) | First session instructions and kickoff prompt |
| [AGENTS.md](AGENTS.md) | Repository guidance for implementation |
| [01-vision-and-decisions.md](docs/01-vision-and-decisions.md) | User intent, tone, confirmed choices, proposed defaults |
| [02-flight-prototype.md](docs/02-flight-prototype.md) | Exact scope and playable loop |
| [03-flight-and-controls.md](docs/03-flight-and-controls.md) | Movement, collision, camera, initial tuning |
| [04-bay-area-world.md](docs/04-bay-area-world.md) | Compressed geography, landmarks, traversable spaces |
| [05-art-audio-and-interface.md](docs/05-art-audio-and-interface.md) | Visual identity, sound, HUD, comfort |
| [06-technical-plan.md](docs/06-technical-plan.md) | Suggested implementation boundaries and performance |
| [07-milestones-and-acceptance.md](docs/07-milestones-and-acceptance.md) | Build order, tests, definition of done |
| [08-future-simulator.md](docs/08-future-simulator.md) | Daily life, businesses, hero development, crime, month finale |
| [09-characters-and-humor.md](docs/09-characters-and-humor.md) | Executive, player, enemies, comedy principles |
| [10-backlog-and-open-questions.md](docs/10-backlog-and-open-questions.md) | Priorities, unresolved choices, change log |

## Scope in one sentence

The current deliverable is a flight prototype; the later one-month campaign is a separate, much larger vertical slice. Do not confuse the two.

All numerical tuning, coordinates, architectural suggestions, and unconfirmed details in this package are proposed starting points. No engine capability or performance result has been demonstrated by these documents.
