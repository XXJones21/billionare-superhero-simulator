# Current implementation status — October 2, build 0.8.4

Graphic industrial is selected and implemented as an initial estate/penthouse material and geometry pass. The live phone has six real pages, native icons, keyboard navigation, contextual events, live needs and retained debug choices. The latest report records automated checks and remaining human art/pacing review. Staff presence and a mid-review beat remain next work.

---

# Current implementation status — October 1, build 0.8.3

**Latest continuation:** live phone and review choices, Foundry elevator/rooms and seat interaction, Oakland scenery-only, North Beach inspection, C-only descent, and initial art studies. See the top of plan 008 and the implementation report; prior route timings below describe their original builds.

**Latest human playtest: 008 needs a clearer single day.** The user reached Foundry at 07:40 and explored survey roofs without finding an obvious activity. [008's playtest revision](008-business-and-life-week.md#october-1-playtest-revision-make-one-day-understandable) records the verified gaps and proposed follow-up: daily guidance/early arrival → contextual CEO phone and suit HUD → one purposeful roof task and fair incident travel → visible project result/day recap → bounded distant LOD and temporary sky → ordinary-input Monday acceptance. The user then authorized building Monday: A–D are now implemented; F passed the actual Monday route and final reload in 689.354 seconds, with no debug time, recoveries or loading holds. E (distant LOD/sky) is now built in 0.8.2 following separate user authorization; the implementation report records its rendering checks. See the implementation report for current evidence. Expanding the week waits for human single-day clarity review.

The living-design sequence 01–08 now has bounded playable implementations; all nine 08 gates are implemented with automated evidence and pending human pacing review. See [04–07 execution scope](004-through-007.md), the [living HTML](../docs/billionaire-superhero.html), and [implementation evidence](../docs/IMPLEMENTATION_REPORT.md). The original plan below is historical planning context; its older TODO rows do not describe the current build.

- 04: 484 source-driven one-kilometer cells, checksums, bounded residency, background geometry, safe holds/retry, coordinated origin shifts; regional flight and seam tests.
- 05: original estate plus Foundry company, both stations, ordered safe landing/return/removal journey; 51.1 km actual round trip with no recovery.
- 06: original flight/wind/landing sound, navigation cues, production profiling and local package with inventory/source credits; nested/iframe evidence in the report. No upload.
- 07: direct/guided weapon probes, time-cost office choice, one local drone incident, repair/trust consequence, one capacitor upgrade and repeatable session-only day.

User accepted movement and 03. Automated acceptance of 04–07 is distinct from pending new human feel review; do not claim full human release approval or other-archetype/campaign completion.

## Implemented bounded phase — business and life

[008 — Live one connected week as CEO and hero](008-business-and-life-week.md) is integrated into [living design 008](../docs/billionaire-superhero.html#life-week). All nine gates have bounded build 0.8 implementations; human pacing/readability acceptance remains pending. The user selected a day/night cycle and timer as the first step. Pacing and numerical tuning remain provisional; the cycle, shared scheduler and debug time controls are now implemented.

| Gate | Playable handoff | Depends on | Status |
|---|---|---|---|
| 08.1 | Day/night cycle and clock | Existing 0.7 flight and regional world | BUILT · bounded prototype |
| 08.2 | Consistent time advances and safe saves | 08.1 | BUILT · bounded prototype |
| 08.3 | Sleep, food and personal energy | 08.2 | BUILT · bounded prototype |
| 08.4 | Daily agenda and appointments | 08.2 and 08.3 | BUILT · bounded prototype |
| 08.5 | Business accounts, budget and net worth | 08.2 and 08.4 | BUILT · bounded prototype |
| 08.6 | Delegation and projects during absence | 08.4 and 08.5 | BUILT · bounded prototype |
| 08.7 | Ego, reputation and visible consequences | 08.4 through 08.6 | BUILT · bounded prototype |
| 08.8 | Author and play a seven-day week | 08.1 through 08.7 | BUILT · bounded prototype |
| 08.9 | Polish, evidence and local release handoff | 08.8 | BUILT · bounded prototype |

Each gate includes concrete work and acceptance checks in the detailed plan and living HTML. Keep the 0.7 incident probe available for regression. The full market, detailed taxes, extra bodily needs, other archetypes and month-long campaign remain deferred. This is a focused design/integration review, not a broad security, dependency or engine audit.

---

# Implementation plans

Prepared September 30, 2026 (America/Los_Angeles) using the improve planning workflow. This folder contains plans, not a playable build.

## Execution order and status

| Plan | Deliverable | Priority | Effort | Depends on | Status |
|---|---|---|---|---|---|
| [001](001-first-playable-flight.md) | First-person Three.js flight prototype, mansion-to-company-to-home | P1 | L: multiple implementation and playtest sessions | None | IN PROGRESS — foundation/playground runnable |

The plan is one self-contained handoff with nine sequential steps. Implement one step at a time and record its verification before proceeding. The final scope is the flight prototype, not the future life/business simulator.

Confirmed revision: real San Francisco/Bay Area map data at **real-world distances**, with **staged regional coverage**, and **Anthem** as the flight-mechanics reference. The plan supersedes the original design package's compressed map defaults. First-person play and fictional home/company remain. Step 5 now has four independently verified substeps: source sample, geographic conversion, safe chunk loading, and the connected SF/peninsula route. This adds substantial map-processing and runtime work.

Further confirmed direction: test Three.js as a potential release foundation for **itch.io**, starting with the **technology archetype**. The same Bay Area map will support an **Ultimate Norman Osborn-inspired enhancement path** and a **Batman-inspired trained-vigilante path**. Their detailed powers remain open. The flight milestone now includes an itch-ready local package; tech weapons are the proposed next bounded feasibility probe, before expanding into the life/business simulation. Engine migration depends on measured constraints, not a preset deadline.

| Step | Visible result | Design milestone | Status |
|---|---|---|---|
| 1 | Working local toolchain and project foundation | M0 preparation | DONE — pinned dependencies, typecheck/build |
| 2 | Runnable first-person scene with pause/resume | M0 | DONE — Edge automation; human feel review remains |
| 3 | Walk and Anthem-inspired launch, cruise, hover, brake, land | M1 | IN PROGRESS — walking/jump/gravity, automatic ground handoff, flight toggle, manual rolls; human tuning remains |
| 4 | Reliable collisions and recovery at full speed | M1 gate | IN PROGRESS — initial thin-wall, slide, landing tests pass |
| 5 | Real SF data -> processed chunks -> connected peninsula route | M2 environment | IN PROGRESS — bounded SF sample playable; streaming/rebasing/peninsula remain |
| 6 | Verified company landing and return-home objective | M2 complete | TODO |
| 7 | Readable HUD, flight sound, visual identity, comfort | M3 | IN PROGRESS — aviation HUD added by user request; sound/route cues remain |
| 8 | Playtest-driven flight and route tuning | M3 gate | TODO |
| 9 | Tested production build, itch.io ZIP, and feasibility report | M4 | TODO |

## Dependency notes

Latest direction: itch.io is a target, not a ceiling. Document platform limits and continue development beyond them. Hosting budget failures must not silently block gameplay progress. Current evidence is in `../docs/IMPLEMENTATION_REPORT.md` and `../docs/PLATFORM_LIMITS.md`.

- Steps 3–4 establish the movement and collision foundation before step 5 adds scenery.
- A minimal Rapier integration begins in step 2; step 4 hardens it, rather than replacing temporary collision code.
- Step 6 must use step 4's pre-impact landing evidence, not velocity after collision resolution.
- Step 7 improves cues already present in the playable route. Step 8 tests whether those cues help actual players.
- Step 9 requires recorded outcomes, including explicit unverified items where tooling is unavailable.
- Real scale requires map preprocessing, safe chunk loading, and synchronized origin rebasing in step 5. First prove the SF sample, then expand to the estate route; an SF sample alone does not complete M2.
- East Bay, Marin, and further South Bay coverage follow as geographic expansion stages. Completion of the first route does not imply the entire region is playable.
- The world/data pipeline is shared across archetypes. Only tech traversal is implemented in this plan; weapon and alternative-archetype probes follow evidence from the flight/browser gates.
- Local itch.io packaging and embed checks precede a future requested upload. An actual hosted test is distinct from local approximation.

## Considered and deferred

- Babylon.js: credible alternative with more integrated engine systems; no present requirement justifies switching away from the documented Three.js direction.
- Bespoke continuous-collision engine: avoid making collision research a prerequisite; first validate Rapier against this prototype's test scenes.
- React, an entity-component framework, backend, live third-party map services, and multiplayer: no current requirement. A bounded local chunk loader is now required for regional coverage.
- Combat, businesses, calendar, research, upgrades, and the final boss: outside this prototype. Reconsider only after repeatable flight is enjoyable.

## Planning evidence

- Read both kickoff guides, the package README and AGENTS, and design documents 01–10.
- No app source, package manifest, lockfile, existing tests, or Git repository was present.
- Default Node reported v23.6.1; default npm failed with MODULE_NOT_FOUND.
- A process-local alternative was verified: bundled Node v24.19.0 and pnpm v11.25.0.
- Official engine/tool documentation was consulted. No dependencies were installed and no game behavior was tested during planning.
- At the user's subsequent request, created `.venv/` at the project root using installed Python 3.12.6. Verified the environment interpreter is isolated from its base installation and pip runs. No third-party Python packages were installed. This environment is for Python helper tools; Node dependencies remain separate.
- Reviewed official Overture/OSM data and attribution guidance, USGS elevation sources, and EA's Anthem controls/settings. The venv now has a planned purpose: offline map preprocessing. No map data or game assets have been downloaded; no Anthem video was frame-analyzed or game session played.
- Checked official itch.io HTML5 packaging guidance and Vite relative-base documentation. No package has been built or uploaded; these are implementation requirements.

October 1 continuation: movement accepted for geographic progression. A living HTML design document now tracks the SF sample, the proposed next CEO/Hero equipment slice, and remaining regional work. See `../docs/billionaire-superhero.html`.

## Living-design milestone 03: downtown base

The user accepted the SF sample flight and requested a landmark skyscraper on Market Street as a fictional penthouse workshop/base. [003-tower-suit-up.md](003-tower-suit-up.md) specifies the proposed Spear Tower site and CEO/Hero loop. Its number refers to the living document, not the historical M3 presentation milestone. The peninsula estate remains later regional work. See the [SF review](../docs/SF_SLICE_REVIEW.md) for the two final bounded-slice review tasks.

October 1, build 0.4: all six living-design 03 steps are implemented at Foundry Tower. Main entry starts CEO; equipped survey/playground links remain. The station and terrace round trip have automated evidence in the implementation report; user review of room proportions and assembly feel remains pending. Living-design 04 is the next implementation milestone; regional scale remains unchanged.
