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
- The broader game starts with wealth, not superhero competence. The main experience now starts as CEO at the fictional hillside estate and requires its assembly station. Explicit development scenes give the player a working flight suit to evaluate its feel.
- First-person is the baseline. An external debug camera may help development but does not replace the playable perspective.
- The user wants a simple flight foundation now, not all brainstormed features at once.

## End-of-session handoff

Record completed milestone, changed modules, exact run/build commands, tested browser/device, observed performance and test results, known limitations, and the next concrete task. Keep proposed and verified behavior distinguishable.

## Current execution note

Itch.io is a target, not a ceiling. Document any hosting/browser limits and continue useful development beyond them. The root README and docs/IMPLEMENTATION_REPORT.md record the runnable first increment and remaining work.

Build 0.7 implements bounded living-design slices 01–07. The user explicitly authorized proceeding through the end of 07 after accepting 03; this supersedes the kickoff's early no-weapons/business stop for the small later probe. Read `plans/004-through-007.md` and the latest implementation report. The main world streams 484 km² at real distances; the 51.1 km estate/company journey and the local incident/board/debrief/upgrade loop have automated evidence. Both stations work. The equipment loop has human acceptance; new 04–07 human feel review remains open. Preserve original design material as historical context, not current status. No publication is authorized or performed. Continue from the documented next work, not from a fresh scaffold.

Build 0.8 implements plan 008 through 08.9: continuous calendar/day-night lighting, needs/activities, agenda, accounts, staff work, reputation, a persistent week and explicit debug time controls in L → Save & testing. The default Bay Area uses this mode; ?life=0 retains the prior session-only incident probe. Read the latest implementation report and plan 008 before continuing; human day-pacing/night-readability review is still pending.


## October 1 continuation — Monday / build 0.8.1

User feedback: Foundry arrival at 07:40 and survey roofs offered no clear next action. The user authorized building the revised Monday within plan 008. The current follow-up adds semantic daily guidance, a CEO phone/suit presentation, ordinary preparation skips, an explicit Downtown Oakland inspection, incident travel before encounter activation, visible project results and day recap. Preserve the separate simulation/input/rendering design and real-scale flight. See the top of `docs/IMPLEMENTATION_REPORT.md` for actual evidence and the corrected reload-test timing; do not confuse a test runner failure with a failed gameplay day. Gate E (distant LOD and temporary sky) remains planned. Human first-day clarity/pacing is the next acceptance review. No new release archive or upload is implied by this development build.

## Visual continuation — build 0.8.2

User authorized the visual LOD/sky gate. The regional world now optionally loads a 1.54 MB source-derived distant layer, with the same 484-cell coverage, bounded resources, 25 km fog horizon, and a clock-driven temporary sky. Detailed collision remains capped at 36 cells, with a 250 m retention band to reduce boundary churn. `?distant=0` selects the old nearby range for comparison, retaining the same sky. Read the latest implementation report for the actual route comparison and visual evidence; historical 0.8.1 statements that E was planned refer to the earlier build. Preserve the established Monday and flight behavior.

## Live-room continuation — build 0.8.3

The phone now leaves simulation running. Due reviews have contextual UI; Foundry has an elevator, boardroom, research studio and dining lounge with live activities and seat/stand interaction. Oakland is scenery-only; North Beach replaces its optional inspection. C alone descends. Read the top of the implementation report and plan 008 before relying on historical paused-menu or instant-meeting instructions. Concept studies and UI assets are in docs/ART_DIRECTION.md.

## Graphic industrial continuation — build 0.8.4

The user selected graphic industrial and authorized implementing the penthouse/estate look and phone. Original instanced interior details and warm materials now dress both bases. The live phone has distinct Today, Agenda, Messages, Company, Personal and Settings pages; debug time and saves are under Settings. Read the latest report for actual tests and screenshots. Keep the working live calendar, room attendance, movement and equipment rules. Human art/readability/pacing review remains open.
