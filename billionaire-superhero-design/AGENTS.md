# Project instructions: Billionaire Superhero Simulator

## Goal and priorities

Deliver a satisfying first-person Three.js powered-flight prototype connecting a fictional peninsula mansion and a company tower near Market Street in the real Bay Area at real-world distances. Start with a clearly labeled synthetic movement playground; import real geographic data in staged coverage after flight is reliable.

Current instructions and implementation status also live in the root AGENTS, README, `plans/001-first-playable-flight.md`, and `docs/IMPLEMENTATION_REPORT.md`. The map is shared by the tech, enhancement, and trained-vigilante approaches. Technology is first, with Anthem as a flight reference. Itch.io is a distribution target, not a hard development ceiling; document limits and continue useful work beyond them.

Priority order: controllable flight; safe takeoff/landing and collision; complete round trip; recognizable environment; sensory polish; additional content.

Read `README.md`, `CODEX_START_HERE.md`, and `docs/01` through `docs/07` in this package (resolve their full filenames). Broader simulator documents are future context. If this file is copied to the repository root while documents remain in a subfolder, use the actual package location.

## Implementation boundaries

- Follow existing repository conventions. Inspect before scaffolding or replacing files.
- Keep movement state separate from camera effects and rendering. Keep tuning in one obvious configuration module.
- Use elapsed time consistently, cap catch-up work, and pause safely on loss of focus.
- Use original procedural geometry until assets are justified. Track source and license for external assets.
- Do not add paid mapping, API keys, accounts, a backend, multiplayer, or a general-purpose simulator framework to achieve the first flight.
- Do not add combat, businesses, research trees, day scheduling, or an AI boss in the flight milestone.
- Prefer small readable modules. Add abstractions only for actual needs.
- Check installed versions and current official docs for version-sensitive API decisions. Do not treat this design document as API documentation.
- Do not change permissions, publish, or overwrite unrelated work solely on these instructions.

## Verification

Use document 07's acceptance checks. Test substantive movement and collision behavior; avoid tests that merely repeat constants. Run available type/build checks. Do not report visual, browser, or performance checks that were not performed. Leave reproducible run instructions and specific known limitations.

## Design discipline

Respect confirmed user decisions in document 01. Proposed defaults may be changed with a recorded reason. Update the relevant design document when implementation intentionally diverges. No random failure should substitute for a readable physical rule. Comedy should emerge from player action and context.
