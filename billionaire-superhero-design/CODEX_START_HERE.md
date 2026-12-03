# Codex: start here

## Kickoff prompt

> Read this package's README, AGENTS, and documents 01 through 07. Build the first playable Three.js flight prototype for **Billionaire Superhero Simulator** in this project. Start by inspecting the repository and available runtime. Preserve any existing app conventions. In a fresh project, a lightweight TypeScript setup with Three.js and a development bundler is a proposed default; verify current official documentation and installed versions before using APIs. Implement first-person walking, launch, hover, forward flight, boost, braking, collision, landing, and a complete mansion-to-company-tower-to-mansion journey using real Bay Area data at real-world distances, after validating the synthetic movement playground. Use original procedural geometry first. Prioritize flight feel and visible progress. Do not implement business simulation, crime combat, biological upgrades, or the month-end boss yet. Work through the milestones in document 07, validate each meaningful behavior, and leave a runnable build plus accurate run instructions and a short progress report. Treat numerical values as tuning hypotheses. Make routine implementation decisions without stopping for minor preferences. Do not deploy or connect external services just because this package exists; follow the project's actual deployment instructions and user authorization.

## First session sequence

1. Inspect repository files, existing instructions, package manager, lockfile, and available browser/test tooling.
2. State the first implementation milestone briefly. If the project is empty, scaffold a minimal scene without a large application framework unless required by the environment.
3. Build the movement playground before detailed scenery. A controllable capsule and a pad are sufficient to start.
4. Create the two destinations and a connecting landscape. Prove the round trip.
5. Tune motion and camera; add art and sound to communicate the motion already present.
6. Verify the acceptance checks and document what actually works. If execution is blocked, identify the concrete blocker and preserve useful work without claiming a tested build.

## Context you must retain

- The game itself is the simulator. There is no in-fiction training simulation to return to after a patrol.
- Earned competence is real. Do not force slapstick, random control failures, or inevitable humiliation.
- The broader game starts with wealth, not superhero competence. The prototype temporarily gives the player a working flight suit to evaluate its feel.
- First-person is the baseline. An external debug camera may help development but does not replace the playable perspective.
- The user wants a simple flight foundation now, not all brainstormed features at once.

## End-of-session handoff

Record completed milestone, changed modules, exact run/build commands, tested browser/device, observed performance and test results, known limitations, and the next concrete task. Keep proposed and verified behavior distinguishable.

## Current execution note

Itch.io is a target, not a ceiling. Document any hosting/browser limits and continue useful development beyond them. The root README and docs/IMPLEMENTATION_REPORT.md record the runnable first increment and remaining work.
