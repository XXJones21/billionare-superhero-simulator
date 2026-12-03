> **Current status, build 0.7:** the bounded flight, regional loading, real-distance estate/company route, audio and local distribution work is implemented; see the latest implementation report for tests and limits. User acceptance covers movement and 03; new regional/gameplay feel review remains pending. Later explicit user authorization extended work through living slice 07's small incident/business/upgrade probe, documented in `004-through-007.md`. Historical unchecked planning boxes below are not a claim that the current implementation is absent.

# Plan 001: Build the first playable powered-flight journey

> Executor: read this plan fully, inspect the current workspace, then work through the steps in order. Keep each completed step runnable. Record actual commands and outcomes in the implementation report and update `plans/README.md`. Do not mark browser behavior or flight feel verified from code inspection alone.

## Status and baseline

- Priority: P1. Category: direction / first implementation.
- Effort: L, multiple implementation and playtest sessions; no calendar estimate is a commitment.
- Risk: medium/high; high-speed collision, first-person flight feel, geographic data quality, and regional loading are the main uncertainties.
- Dependencies: none.
- Planned at: September 30, 2026, America/Los_Angeles. Commit: unavailable; the directory is not a Git repository.
- Workspace: `D:\Tools\BillionaireSuperheroSim`.
- Status: IN PROGRESS. Steps 1–2 implemented; early step 3–4 behavior exists. See `docs/IMPLEMENTATION_REPORT.md` for verified results, pending acceptance, and exact current scope.

Drift check: run `Get-ChildItem -Force` and `rg --files --hidden -g '!node_modules' -g '!.venv' -g '!.git'` at the workspace root. The planning baseline contained only `CODEX_START_HERE.md` and `billionaire-superhero-design/`; this session adds `plans/` and, at the user's request, a Python `.venv/`. If application files now exist, inspect and reconcile them before scaffolding. Preserve unrelated work. Once Git exists, record the actual baseline commit and inspect subsequent diffs normally.

## October 1 movement and HUD revision

User feedback: flight is acceptable for this stage; add traditional ground movement, an Ace Combat-inspired HUD, and deliberate aerial rolls. The current increment uses Space for a normal jump on foot, F to engage/disengage powered flight, Q/E for roll, and Z for leveling. This supersedes the earlier hold-Space launch and mandatory level-horizon defaults. Walking off ledges invokes gravity, not automatic flight. Roll remains in the camera layer with world-relative assisted thrust. The HUD uses original aviation symbology driven by real simulation values; combat remains out of scope. See `../docs/IMPLEMENTATION_REPORT.md` for current verification.

## October 1 suit-up and SF continuation

The user accepted the revised movement and authorized progression to the SF milestone plus a living HTML design document. CEO/Hero identity must have an explicit equipment transition; a robot-assisted tech bay and a vigilante gear station are proposals. The old already-equipped assumption remains only a labeled development convenience until the equipment slice is implemented. Landing changes locomotion, never identity.

The bounded SF sample uses DataSF's historical footprints, active street centerlines, and shoreline instead of the previously proposed Overture baseline, with USGS elevation. This gives an inspectable municipal-height sample; modern skyline completeness is not claimed. Local source snapshots are checksummed because the upstream services are mutable. Steps 5A and bounded 5B conversion are implemented; 5C streaming/rebasing and 5D peninsula coverage remain unimplemented. See `../docs/billionaire-superhero.html` and `../docs/MAP_DATA.md`.

## October 1: SF accepted and downtown base direction

The user successfully explored the 2 × 2 km SF slice and described its flight as “Flies like a dream.” Finish the bounded slice’s geometry and performance review, then build living-design milestone 03 in a fictional Market Street skyscraper penthouse. The proposed Spear Tower adaptation, original workshop/terrace, and equipment loop are in `003-tower-suit-up.md`. This is a new first local base; the larger peninsula estate journey below remains future regional work. See `../docs/SF_SLICE_REVIEW.md` for the review evidence. Historical M3 below means presentation; living-document 03 means equipment interaction.

## October 1: milestone 03 implementation

All six steps in `003-tower-suit-up.md` are implemented. The source-linked penthouse, equipment state machine, cancellable station, full terrace loop and original robot/audio presentation are in build 0.4. Current evidence and remaining human review are recorded in `../docs/IMPLEMENTATION_REPORT.md`. Next planned implementation is living-design 04, safe regional loading; it is not part of this turn.

## Product outcome

A new desktop player can walk from a fictional billionaire's workshop onto a terrace, launch, hover, accelerate through a Bay Area built from real geographic data at real-world distances, brake and land on the company tower, then return home. San Francisco is the first geographic build area; playable regional coverage expands in stages. Completion leaves free flight available within the released coverage. Flying and landing must remain controllable with camera effects and sound disabled.

### Confirmed revision: real geography and Anthem movement reference

The user requested real San Francisco/Bay Area map data and selected **real-world distances, staged regional coverage**. The user also named **Anthem** as the reference for Iron Man-inspired movement. These decisions supersede the original design package's compressed 5 x 6.5 km map, invented route coordinates, hand-authored street layout, and assumption that regional loading can wait indefinitely. Procedural modeling still supplies original geometry/materials, driven by geographic features.

Keep first-person play, fictional home/company, and the movement-first sequence. Keep the original design files as historical context during planning; the implementation executor must reconcile their affected sections (01, 03, 04, 06, 07, 10, README, and AGENTS) with this revision before relying on their old map assumptions. The original 5–10 minute first journey becomes a local onboarding target, not a forced duration for the full peninsula commute.

Build 0.4 now starts the main experience in the Foundry office as CEO. Its complete equipment/station/flight loop implements living-design milestone 03; human review remains pending. Development flight scenes retain explicitly equipped starts. There is no separate in-fiction training simulator, forced humiliation, random suit failure, combat, business economy, or campaign progression. Wealth enables the eventual fantasy; it does not replace player skill.

### Confirmed product direction: one world, three hero approaches

The user wants to establish what Three.js can deliver before considering a larger game engine, with itch.io as the intended distribution platform. The first prototype represents the **technology archetype**, inspired by Iron Man and technology-CEO ambition. Zuckerberg and Musk are reference points for that ambition/personality, not a requirement to portray either individual as the playable character. Keep original characters, companies, suits, and weapons.

The Bay Area map is universal across the following approaches. These are approaches the player can develop, not a new commitment to mutually exclusive classes; the existing possibility of hybrids remains open.

| Approach | Confirmed reference | Proposed future play emphasis; details not yet locked |
|---|---|---|
| Technology | Iron Man-inspired powered suit; CEO-funded engineering | Powered flight, sensors, engineered weapons, suit development; first technical benchmark |
| Experimental enhancement | Ultimate Norman Osborn-inspired path | Transformation/physical power and its consequences; exact form, powers, traversal, and costs remain to be designed |
| Trained vigilante | Batman-inspired path | Training, investigation, stealth, gadgets; grapple/glide are candidates, not confirmed requirements |

The tech path is the user's expected most demanding traversal/weapons case and is the first development priority. Other paths may expose different constraints, particularly close-range animation, AI, and detailed street-level spaces. Proving flight does not by itself prove those systems.

Build one geographic dataset, terrain/collision representation, landmark layout, and destination identity system. Flight-specific acceleration, abilities, effects, and equipment belong to the player layer. Do not put suit assumptions inside terrain loading or create a separate city for each archetype. Useful surface metadata can be added when needed (support, material, collision category); do not pre-label every roof as a grapple anchor before that mechanic exists. Preserve existing physical dimensions and walkable destination spaces so other movement can later use them. Future archetypes may need more local detail, but must not silently change regional scale or fork the map.

### Three.js feasibility gates

Three.js is the chosen rendering foundation for a potential shipped prototype, not a throwaway demonstration with a predetermined engine migration. Custom simulation, physics integration, world loading, game rules, and authoring tools remain project work. No performance result has yet been demonstrated.

| Gate | Evidence needed | What it establishes |
|---|---|---|
| Flight playground | Stable launch/hover/brake/landing; thin-wall tests; recorded first-person control observations | The movement foundation works |
| Geographic route | Real data, reliable chunk transitions/rebasing, bounded memory, measured frame times | The shared world works at the selected coverage and detail |
| Browser distribution | Subdirectory/iframe input and asset checks, controlled loading, package budget | The prototype is a credible itch.io HTML5 candidate |
| Subsequent tech weapons probe | Aiming while moving, one direct-fire test, one guided-projectile test, bounded effect/projectile load | Traversal and weapons can coexist; this is separate work after flight acceptance |
| Subsequent second-archetype probe | A small alternative movement/interaction exercise in the same map | Shared-world architecture works beyond the suit |

At each gate record build version, test hardware/browser, scenario, frame-time distribution, memory/resident chunks, load times, and known limitations. Reconsider tools only for a measured constraint that survives focused fixes: rendering cost, collision robustness, animation/AI authoring effort, content workflow, or browser distribution limits. Profile first and identify which layer is responsible. A native engine could improve particular workflows; its web export may retain the same browser constraints. A downloadable itch.io release is also a separate distribution choice, not automatically evidence that the renderer must change.

## itch.io browser build target

**Latest user direction:** itch.io is a target, not a hard ceiling. If a hosting or browser constraint is reached, record its reproducible cause and continue development. Preserve a runnable build and evaluate alternative packaging, a downloadable release, or a different runtime based on evidence. An itch-specific validation failure is a distribution finding, not an automatic gameplay blocker. Record findings in `docs/PLATFORM_LIMITS.md`.

Prepare a desktop HTML5 release candidate. [itch.io's official guide](https://itch.io/docs/creators/html5) requires a ZIP with `index.html` at the root and relative, case-correct asset paths. Current documented limits: 1,000 extracted files, 500 MB extracted total, 200 MB per file, and 240-character paths. Recheck before release. Chunking reduces runtime residency but does not reduce total package size; bundle or simplify geographic data when necessary while preserving real distances. A broader region may require staged releases or a later downloadable edition.

Implementation choices for this project:

- Configure Vite `base: './'`; resolve dynamically loaded world chunks relative to the built application, not `/world/...`. [Vite relative base documentation](https://vite.dev/guide/build.html)
- Add a local packaging script that validates the full built file inventory, referenced resources, and manifest, then zips the contents of `dist/` to `artifacts/billionaire-superhero-tech-web.zip`. Exclude raw GIS inputs, `.venv`, development dependencies, and test reports. Include runtime map notices and provenance material required for distribution.
- Proposed internal budgets, subject to measured revision: initial playable payload <=25 MB transferred, controllable scene within 15 seconds on a documented 20 Mbps cold-cache test, extracted release <=250 MB, and <=800 files. Report measured values rather than treating hosting maximums as desirable targets. Retain the desktop frame-time goals in step 9.
- Test a built copy beneath a nested URL and in an iframe with the intended fullscreen/pointer-lock permissions. Verify click-to-play, keyboard focus, Escape, fullscreen resize, tab switch, audio gesture, settings persistence/fallback, and chunk/WASM loading. This local test approximates the host; mark actual itch-hosted checks unverified until performed.
- Start with a build that does not require SharedArrayBuffer/cross-origin isolation. If later threading needs them, verify the host configuration before making them mandatory. Ordinary workers for decoding can be considered independently.
- Keep upload/publication separate from build preparation. The stated distribution intent does not itself require publishing during this implementation plan. Once upload is requested, test the actual itch embed and record the result before calling it a verified hosted release.

## Current state and governing documents

No source code, package manifest, lockfile, assets, build scripts, tests, or existing application conventions were found. There is no code exemplar to imitate. Use strict TypeScript, ES modules, small named modules, explicit data flow, and colocated behavior tests as the initial conventions.

Read the existing `billionaire-superhero-design/AGENTS.md`, README, and documents 01–07 before implementation. Documents 08–10 explain future ambition and scope boundaries. These excerpts anchor the plan:

- `docs/02-flight-prototype.md:25`: "The roof landing completes only when grounded inside its marked area below the safe landing threshold."
- `docs/03-flight-and-controls.md:23`: "The player is a body with position and velocity, not a camera moved directly to a destination."
- `docs/07-milestones-and-acceptance.md:11`: the flight playground passes when players can repeatedly launch, stop, descend, and land without reset being their normal landing method.
- `docs/08-future-simulator.md:51`: the first expansion gate adds one meaningful home/office interaction and one time tradeoff after flight is fun.

Numerical values are tuning hypotheses. Record intentional changes and their observed reason in the corresponding design document; keep the original intent intact.

## Technology decision

| Area | Proposed choice | Reason and condition |
|---|---|---|
| Rendering | Three.js, `WebGLRenderer` | Original procedural geometry driven by geographic data. Current renderer requires WebGL 2; show a useful fallback message. |
| Language/build | TypeScript with strict checks, Vite, pnpm | Small local application; no UI framework needed for the HUD. |
| Collision | Rapier 3D, initially `@dimforge/rapier3d-compat` | Use its collision queries/controller behind a small adapter, subject to the step 4 spike. Flight acceleration remains game-owned. |
| Player body | Upright capsule, kinematic movement | Predictable assisted flight without a tumbling rigid body. |
| Interface | HTML/CSS overlay | Readable controls, settings, and objectives with ordinary browser UI. |
| Sound | Web Audio, initially synthesized | Original thruster/wind cues without asset acquisition blocking flight. |
| Tests | Vitest; Playwright for browser lifecycle smoke tests | Separate simulation correctness from browser integration and human feel. |
| Initial platform | Windows desktop, keyboard/mouse, a declared Chrome or Edge version | Test the actual machine before making broader compatibility claims. |
| Geographic preprocessing | Python in the existing `.venv`; Overture/OSM vectors and USGS elevation | Fetch bounded source snapshots during development, then build local runtime chunks. |
| Geographic runtime | Projected meter coordinates, chunk-local meshes, nearby colliders, floating origin | Preserve distance while bounding active rendering/physics work. |

Three.js documents package-based development with Vite. Rapier supplies a kinematic character controller using collision queries to correct proposed movement; its suitability for this flight model must be demonstrated, not assumed. Babylon.js offers integrated audio, GUI, collisions, and Havok support, making it the comparison option if broader engine facilities become a real requirement. The recommendation to stay with Three.js is a project-specific judgment, not a performance benchmark.

Official references checked during planning:

- [Three.js installation](https://threejs.org/manual/pages/installation.html)
- [Three.js WebGLRenderer](https://threejs.org/docs/pages/WebGLRenderer.html)
- [Vite getting started](https://vite.dev/guide/)
- [Node release support](https://nodejs.org/en/about/previous-releases)
- [Rapier JavaScript setup](https://rapier.rs/docs/user_guides/javascript/getting_started_js/)
- [Rapier character controller](https://rapier.rs/docs/user_guides/javascript/character_controller/)
- [Rapier contact reporting](https://rapier.rs/docs/user_guides/javascript/character_controller_collisions/)
- [Babylon.js capabilities](https://www.babylonjs.com/specifications/)
- [Vitest](https://vitest.dev/guide/)
- [Playwright local web server](https://playwright.dev/docs/test-webserver)

Resolve compatible stable package versions when implementation begins, check package engine requirements and APIs, and save exact dependency versions plus `pnpm-lock.yaml`. Do not embed an unverified "latest" version number in instructions.

## Map data and regional coverage

### Sources and provenance

| Layer | Initial source | Runtime use |
|---|---|---|
| Roads, water/land boundaries, land use | Bounded Overture base/transportation extract; direct OSM extract as a fallback | Actual Market Street alignment, shoreline, park areas, and road corridors |
| Buildings and parts | Overture buildings; inspect coverage before committing to a release | Footprint-driven extrusions, available heights, stable feature identifiers |
| Terrain | USGS 3DEP DEM tiles clipped to coverage | Hills and terrain colliders from one shared height source |
| Mansion, company tower, landmark detail | Original authored overlays registered to geographic locations | Fictional playable destinations and selected recognizable silhouettes |

[Overture's Python client](https://docs.overturemaps.org/getting-data/overturemaps-py/) supports bounded geographic downloads. Its [building model](https://docs.overturemaps.org/guides/buildings/) supports footprints and parts for extrusion. Coverage and useful height attributes in the selected SF extract have **not** yet been inspected. Missing heights must receive deterministic, labeled estimates rather than being presented as measured geometry.

[USGS 3DEP](https://www.usgs.gov/3d-elevation-program) provides unrestricted elevation products; begin with roughly 10 m terrain data where available, resampled for each level of detail. Exact source tile resolution, CRS, vertical datum, nodata values, and units must be recorded. A bare-earth DEM does not supply bridge decks or roof heights.

Overture's base, buildings, and transportation themes are listed under ODbL, with upstream notices; do not assume all Overture themes use one permissive license. Preserve source IDs, release, retrieval date, license/attribution, checksums, and transformation settings. Include in-game credits and packaged data notices. Before distributing derived geographic data, document the applicable ODbL share-alike/source-availability requirements and how the deliverable satisfies them. Keep authored assets and map provenance distinguishable without assuming file separation alone determines licensing. Sources: [Overture attribution](https://docs.overturemaps.org/attribution/), [OSM copyright](https://www.openstreetmap.org/copyright).

Download data during the build workflow and serve processed assets from the local app. The game must not query public OSM tile servers or require a live third-party map API during flight. Pin the data release explicitly; a client that automatically follows the latest release is unsuitable for reproducible rebuilds without a resolved source manifest. No regional data has been downloaded in this planning revision.

### Coverage stages

1. **SF sample:** a bounded Market Street/downtown/waterfront patch with hills, buildings, and a test rooftop. This proves the map import, visual alignment, and collision. It is not completion of the mansion commute.
2. **First route release:** expand contiguous usable coverage across SF and the peninsula to a fictional estate; include terrain/water coverage and detailed chunks around destinations and flight paths. Select exact home and tower coordinates from the imported map and record them as authored placements. Both destinations must be connected through collision-ready terrain.
3. **Regional expansion:** add East Bay and Marin, then additional South Bay coverage, each with its own tested coverage manifest. A distant skyline or terrain silhouette is not a claim that the area is already playable. Name the included areas in the release report rather than claiming all nine Bay Area counties are complete.

Step 5 of this plan delivers stages 1–2. Stage 3 is a subsequent geographic expansion after the first playable route passes, independent of adding business/combat systems. Each release exposes its playable coverage boundary clearly; never let a player enter missing collision data.

### Distances and coordinates

- Retain source longitude/latitude (WGS84) and transform to a suitable local meter projection, initially WGS84 / UTM zone 10N (EPSG:32610). Use explicit longitude/latitude order with `always_xy=True`; verify against known control points. [pyproj transformation documentation](https://pyproj4.github.io/pyproj/stable/api/transformer.html)
- One gameplay meter represents one projected meter, with no deliberate map compression. Document projection distortion and DEM vertical datum choices. Preserve real street/water relationships; geographic accuracy does not imply a surveyed digital twin.
- Store projected world coordinates in double-precision application data and local coordinates in meshes/physics. Local X = easting offset, local Z = negative northing offset, local Y = elevation relative to the agreed vertical reference.
- Begin with 1 km chunks as a tuning hypothesis. Rebase nearby physics/render coordinates at fixed-step boundaries before floating-point error becomes visible; an initial 2 km rebase threshold can be tested. Rebase the player, colliders, camera interpolation endpoints, lights, particles, and cached contacts together. Keep velocity and global route coordinates unchanged.
- Real scale changes travel time. For an illustrative 50 km route, uninterrupted one-way travel is about 5.95 minutes at 140 m/s or 12.82 minutes at 65 m/s, before approaches. These are calculations, not measured SF route distances. Keep the actual route distance visible; do not secretly compress terrain to meet the original timing target.

## Anthem reference translated into this game's flight

EA's [javelin controls](https://www.ea.com/able/news/javelin-controls-ps4) distinguish flight and hover and describe steering/throttle controls. Its [PC settings](https://www.ea.com/able/resources/anthem/pc/features) document hold/toggle flight, separate flight inversion, and aim-directed takeoff. These establish useful control references, not the underlying acceleration equations.

| Reference focus | Proposed adaptation | Prototype check |
|---|---|---|
| Launch into forward flight | Clear the ground with a short lift, then blend thrust toward aim without pulling the camera | Launch from a pad and a roof edge without a state flicker or floor collision |
| Forward travel versus hover | Distinct response profiles inside AIRBORNE: precise low-speed hover and sustained cruise | Cruise -> brake -> hover -> cruise feels continuous and readable |
| Steering and throttle | Aim-directed guidance with bounded lateral acceleration, speed-aware turning, and adjustable flight sensitivity | A slalom and 90-degree turn remain controllable; record turn radius and overshoot |
| Flight input preference | Keep hold-to-thrust baseline; add an optional explicit cruise toggle preset | Toggle is canceled by braking, landing, recovery, or pause; no hidden cruise on resume |
| Suit embodiment | Original thruster sound, airflow, small forearm cues, and optional modest FOV response | Motion still reads in first person with camera roll/shake disabled |
| Airborne agility | Consider a short lateral burst only after core controls pass | Optional later experiment, not a dependency of the first route |

These are our design proposals inspired by the reference. Exact Anthem turn rates, acceleration curves, and transition timings have not been measured. Planning research read official control/settings material and located EA's [official gameplay media collection](https://www.ea.com/en-gb/games/anthem/media-hub/media/anthem-official-2018-game-awards-trailer-gb); it did not frame-analyze video or run Anthem. During movement tuning, inspect the official gameplay reveal/full demo or developer footage and record clip/time references for launch, turn, hover, and landing observations. Do not describe an unviewed clip as observed evidence.

Preserve the first-person stable horizon. Do not require third-person banking, combat controls, heat/fuel limits, underwater travel, or forced cooling stops to establish the movement reference. Unlimited basic flight and water recovery remain the baseline. If heat or glide mechanics are proposed later, evaluate them as separate gameplay choices.

## Scope and project organization

Create the application at the workspace root. Keep the supplied design folder in place. Add a short root `AGENTS.md` carrying the package's implementation rules and pointing to the actual design paths. Do not replace the root kickoff guide or move/delete the design package.

Expected files, created only as needed:

```text
package.json, pnpm-lock.yaml, index.html
tsconfig.json, vite.config.ts, vitest.config.ts, playwright.config.ts
.gitignore, AGENTS.md, README.md
src/main.ts                         bootstrap and startup errors
src/app/App.ts                      lifecycle and composition
src/app/FixedStepLoop.ts            elapsed time, pause, bounded catch-up
src/config/tuning.ts                movement/collision/camera parameters
src/input/InputManager.ts           key/mouse state and focus handling
src/player/PlayerController.ts      authoritative movement and mode
src/player/flightMath.ts            bounded thrust and damping
src/player/landing.ts               landing evidence and eligibility
src/physics/CollisionWorld.ts       Rapier initialization and queries
src/physics/Recovery.ts             pads, water, bounds, reset
src/camera/CameraRig.ts             look and cosmetic offsets
src/world/playground.ts             persistent movement test scene
src/world/worldData.ts              coordinates, destinations, building data
src/world/terrain.ts                shared terrain mesh/collision data
src/world/buildWorld.ts             scene and collider assembly
src/world/GeoReference.ts           global/local coordinate conversion
src/world/ChunkManager.ts           staged loading, residency, and coverage
src/world/WorldOrigin.ts            synchronized simulation/render rebase
src/objectives/RouteObjectives.ts   company then home progression
src/ui/HUD.ts, src/ui/styles.css    controls, HUD, pause/settings
src/audio/FlightAudio.ts            motion-driven audio
src/debug/FlightTelemetry.ts        route timing and diagnostics
src/**/*.test.ts                    deterministic behavior tests
tests/e2e/*.spec.ts                 browser smoke/lifecycle checks
docs/IMPLEMENTATION_REPORT.md       versions, checks, limitations, next work
docs/PLAYTEST.md                    observations and tuning decisions
docs/PERFORMANCE.md                 machine and measured route results
docs/ASSETS.md                      generated/external asset provenance
docs/MAP_DATA.md                    sources, license notices, coverage, accuracy
docs/FLIGHT_REFERENCE.md            Anthem observations and adaptation results
docs/ITCH_BUILD.md                  package inventory, budgets, embed test results
docs/TECH_FEASIBILITY.md            measured renderer/physics/browser/tooling gates
tools/package-itch.mjs              build inventory checks and portable ZIP packaging
artifacts/                         ignored local release archives
requirements-geo.txt                pinned Python map-processing dependencies
tools/geo/pipeline.py               fetch/build/validate command entry point
tools/geo/tests/                    preprocessing/projection regression tests
data/regions/*.json                 bounding polygons and source manifests
data/raw/                          ignored, reproducibly retrievable inputs
public/world/                      versioned processed chunks and coverage manifest
public/                            optional original assets and attribution notices
```

These files and targeted updates to affected design documents are in scope for the future executor. Planning artifacts live only in `plans/`; the user additionally requested and received a project-local Python `.venv/`. Preparing an itch.io ZIP is in scope; deployment, account creation, paid maps, backend, mobile controls, multiplayer, destruction, business systems, combat, research, or boss implementation is not. The enhancement/vigilante archetypes and tech weapons are recorded follow-up direction, not additions to the first flight milestone. Do not prebuild a general game framework.

There are no existing Git/commit conventions. A local repository may be initialized during implementation if still absent; never initialize one inside the design package. Publishing, remote creation, pushes, and PRs are outside this plan.

## Toolchain and command contract

### Project-local Python environment (created)

The user requested a virtual environment at the project root. `.venv/` was created with `C:\Python312\python.exe -m venv D:\Tools\BillionaireSuperheroSim\.venv` and verified with its own interpreter and pip. Python reports 3.12.6; `sys.prefix` points to this project's `.venv`, distinct from `sys.base_prefix`. No third-party Python packages have been installed.

Use this environment for the planned geographic preprocessing tools. It does not isolate Node.js or install Three.js. Browser dependencies belong in project-local `node_modules/`, managed by pnpm and its lockfile. Do not add a Python backend merely because a venv exists.

From the project root in PowerShell:

```powershell
.\.venv\Scripts\Activate.ps1
python --version
deactivate
```

Activation is optional. Direct execution avoids changing shell execution policies:

```powershell
.\.venv\Scripts\python.exe --version
.\.venv\Scripts\python.exe -m pip --version
```

Ignore `.venv/` and `__pycache__/` when Git is initialized. Recreate the venv locally after moving/cloning the project; do not copy or commit the environment. In step 5, add pinned `requirements-geo.txt` for compatible Overture access, projection, polygon, and raster libraries (initial candidates: overturemaps, pyproj, shapely, rasterio). Verify Windows wheels and actual CLI/API versions before selecting exact pins; those packages are not yet installed.

### Node.js environment

Observed: default `node --version` returned `v23.6.1`; `npm --version` failed because its npm CLI module could not be found. Node 23 is EOL according to the official release table. No system installation was repaired during planning.

The following process-local alternative was verified to report Node `v24.19.0` and pnpm `11.25.0`. Reconfirm the paths because application-managed runtimes may move:

```powershell
Set-Location -LiteralPath 'D:\Tools\BillionaireSuperheroSim'
$env:PATH = 'C:\Users\josh2\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin;' + $env:PATH
node --version
pnpm --version
```

This alters only the current shell process. Use a supported Node LTS installation and a working pnpm if the bundled runtime is unavailable. Do not silently repair global installations or persistent PATH. The final README must provide portable prerequisites as well as any machine-specific workaround.

No application commands currently exist. Step 1 creates the following proposed script contract; the executor must record which commands actually pass:

| Purpose | Proposed command | Script / expected result |
|---|---|---|
| Install from lockfile | `pnpm install --frozen-lockfile` | Dependency install succeeds after lockfile creation |
| Develop | `pnpm dev` | `vite --host 127.0.0.1`; use displayed local URL |
| Typecheck | `pnpm typecheck` | `tsc --noEmit`; exits 0 |
| Unit/integration tests | `pnpm test` | `vitest run`; all collected behavior tests pass |
| Production build | `pnpm build` | `tsc --noEmit && vite build`; emits `dist/` |
| Local built preview | `pnpm preview` | `vite preview --host 127.0.0.1` |
| Browser checks | `pnpm test:e2e` | `playwright test`; no failed lifecycle tests |
| itch.io package (step 9) | `pnpm package:itch` | `pnpm build && node tools/package-itch.mjs`; validates inventory and creates the release ZIP |

Use independent commands in PowerShell. Configure Vitest to include `src/**/*.test.ts` and exclude Playwright tests. Configure Playwright's webServer to start a local server with a fixed port and strict-port handling. Prefer a verified installed Edge/Chrome channel; if unavailable, document and install the matching Playwright browser through the normal authorized workflow. A mocked pointer-lock API is not proof that real pointer lock works.

## Architecture rules

Input -> controller -> desired displacement -> collision resolution -> authoritative state -> objectives -> render/HUD/audio. Rendering must never become the source of physical position.

- Simulate at a proposed 1/60-second fixed step, with at most five catch-up steps per rendered frame. Drop excess accumulated time and record overload. On pause/resume clear accumulated time, held keys, and mouse deltas. Interpolate rendering only; never interpolate objective decisions.
- Use meters and seconds; Y is up, +X east, -Z north. Store capsule center explicitly and derive feet/eye positions from configured dimensions.
- Separate grounded/airborne locomotion from application pause so pausing preserves the last locomotion state. Grounded movement uses yaw; airborne forward thrust uses look direction, strafe stays horizontal, ascent uses world up.
- A single configuration module owns tunable values. Keep physics tests independent of rendering and browser APIs.
- Initialize Rapier once before enabling play, use static environment colliders, and encapsulate version-specific calls. Query data must reflect newly created/moved colliders before use. Do not add a second spatial grid unless profiling shows the existing query system is insufficient.
- Ground support detection must work at rest, not only during downward movement. Disable stair/ground-snap assistance in airborne mode. Separate actual contacts from sensors and decorative geometry.
- Preserve incoming velocity/contact normal before collision resolution. Safe-landing eligibility uses this evidence; zero velocity after an impact must not create a clean landing.
- UI consumes state snapshots; it does not edit physics directly. Reset is an explicit controller command. Camera offsets cannot alter thrust axes or objective location.
- Regional loading has its own chunk index; Rapier still handles nearby collision queries. Prefetch in the direction of flight, keep a safety halo of collision-ready chunks, and retain destination/recovery dependencies. Loading a chunk means its colliders are ready before the player can enter it.
- Size the safe lookahead from maximum speed, measured worst-case chunk load time, braking distance, and a margin. Bound I/O/decode concurrency and GPU uploads. If data cannot become ready in time, visibly pause at a safe point and retry; do not let missing chunks become empty air or ocean. Resume only with valid support/collision and cleared input.

## Step 1 — Establish a reproducible foundation

1. Recheck workspace contents and instructions, reconcile the design package with the confirmed real-map/Anthem revision, and record changed design assumptions. Select the working Node/pnpm pair described above and record actual versions.
2. Create a minimal Vite/TypeScript application manually in this nonempty folder, preserving existing documents. Add strict TypeScript settings and the script contract. Do not run a scaffold that empties the directory.
   Configure the relative production base for itch.io from the start; all future runtime chunk URLs must follow it.
3. Resolve and install `three` and `@dimforge/rapier3d-compat`; add compatible `typescript`, `vite`, Three.js types if required by the chosen release, `vitest`, and `@playwright/test` as development dependencies. Check official docs/package metadata first. Save exact resolved versions, a packageManager value, and one pnpm lockfile.
4. Preserve the existing `.venv/`. Ignore `.venv/`, `__pycache__/`, `node_modules/`, `dist/`, `artifacts/`, `data/raw/`, test reports, coverage, and local temporary output. Keep source manifests and reproducible asset-build instructions under version control. Add root instructions and initial README/report, including Python activation/direct-execution instructions and the distinction from Node dependencies. Document that application behavior is not yet validated.

**Verify:** `node --version`, `pnpm --version`, `pnpm list --depth 0`, `pnpm typecheck`, and `pnpm build` succeed. `pnpm dev` serves the initial canvas shell. Tests are not a gate until real behavior tests are introduced in step 2; do not add meaningless tests or pretend an empty suite passed.

## Step 2 — Build the runnable movement playground (M0)

1. Implement `App`, `FixedStepLoop`, `InputManager`, `CameraRig`, and basic HUD. Show controls and a click-to-play button before capturing the mouse. Handle resize, startup errors, unsupported WebGL 2, and unsupported desktop input honestly.
2. Build `playground.ts`: floor, generous pad, wall, elevated platform, and several box towers. Initialize `CollisionWorld` and a capsule with simple grounded walking, gravity when unsupported, and support detection. A stationary player must remain supported.
3. Add yaw/pitch look, pitch clamp, sensitivity, and invert-Y. Escape, pointer-lock loss, window blur, and hidden tab all pause. Resume requires an intentional click. Menu fields never send gameplay keys.
4. Add fixed-loop tests and browser startup/pause/resize checks. Record a real browser pointer-lock smoke check separately.

**Verify:** `pnpm test -- src/app/FixedStepLoop.test.ts`, `pnpm typecheck`, and `pnpm build` pass. `pnpm test:e2e` passes the implemented lifecycle checks. Manually walk and look, press Escape, switch tabs while holding W, and return: no stuck movement or catch-up jump. Startup failure produces readable UI.

## Step 3 — Implement assisted powered flight (M1)

1. Implement `PlayerController`, `flightMath`, and initial `landing`. Controls: WASD movement; brief Space hold to launch; Space/C or Ctrl to ascend/descend; Shift+W boost; X brake; Escape pause; R labeled reset. Launch briefly suppresses regrounding to prevent flicker.
2. Begin with walking 4.5 m/s, fast walk 7, ordinary flight cap 65, boost cap 140, acceleration 24, boosted forward acceleration 40, explicit vertical-input limit 18, braking 60 m/s², and passive damping with a 1.5-second half-life when no movement input is held. Launch hold begins at 0.2 seconds, subject to tuning.
3. Bound combined thrust so diagonal controls do not exceed the active acceleration budget. Boost benefits forward input; reverse and strafe do not inherit unlimited boost acceleration. Define opposing input cancellation explicitly.
4. Compensate gravity in powered flight. No-input damping approaches hover smoothly. Braking reduces speed toward zero without reversal. Ramp boost acceleration and the allowed speed smoothly; do not instantaneously clamp 140 m/s down to 65 on release.
5. Make the vertical-input limit apply to the dedicated ascent/descent control; pitched forward flight may exceed 18 m/s vertically within the total flight cap. Record this interpretation of the provisional design values.
6. Return from flight to ground on supporting contact with clear impact feedback. A clean landing starts below 4 m/s downward and 6 m/s horizontal. Fast impact may settle physically but stays ineligible as a clean touchdown until a fresh safe approach; step 4 finalizes that rule.
7. Implement the Anthem-reference response profiles described above. Begin with hold-to-thrust, then A/B test an optional F-to-toggle sustained cruise preset. X cancels cruise and brakes toward hover; S cancels cruise before reverse thrust. Preserve a single acceleration budget and smooth transitions. Add separate flight sensitivity/inversion if testing warrants it. Record guidance behavior and observed reference clips in `docs/FLIGHT_REFERENCE.md`; do not claim to reproduce Anthem's hidden physics.

**Verify:** `pnpm test -- src/player` passes cases for equal-time motion at 30/60/144 render Hz, bounded combined input, opposing inputs, boost transitions, braking with no sign reversal, passive hover, ground movement independent of pitch, and launch hysteresis. Add cruise-toggle tests for cancel-on-brake, reverse, landing, impact, recovery, and pause; resuming requires fresh flight intent. Use the same fixed-step input sequence and compare positions within a documented tolerance (initially 0.05 m over 10 seconds). `pnpm typecheck` and `pnpm build` pass. In the playground, complete five launch/hover/land cycles without reset.

## Step 4 — Prove collision, landing, and recovery (M1 gate)

1. Exercise the Rapier adapter against a 0.1 m thin wall at 140 m/s, oblique walls, roof edges, floor/ceiling, corners, and slopes. Use swept movement/controller queries, not endpoint overlap or a camera-center ray as the complete solution.
2. Correct physical velocity from contact normals, preserving tangential slide and pre-contact velocity. Confirm controller results do not retain thrust into a wall after input release. Use bounded contact handling; if the built-in controller cannot meet the cases, investigate a bounded shape-cast/slide adapter within `CollisionWorld` before considering an engine change.
3. Implement resting support, slope limits, capsule clearance, and safe touchdown evidence. After unsafe impact, latch touchdown eligibility off until the player has actually left support and made a fresh approach. Walking onto a pad or waiting for speed to become zero cannot launder a crash into a route landing.
4. Implement recovery using validated pad IDs and explicit spawn transforms. Initial safe pad is home; company becomes safe only after its valid landing. Manual reset, submersion, and leaving world bounds clear velocity and held input, synchronize physics/render state, and return to a clear supported pad. Recovery must not fire an objective landing event.
5. Test pause and resume at boost speed. Rendering stalls must not turn into a single giant physics step. Add a collider debug view for diagnosis.

**Verify:** `pnpm test -- src/physics src/player/landing.test.ts` passes actual Rapier integration cases, including thin wall at 30/60/144 render Hz plus an injected 250 ms hitch, corner slide, rest support, unsafe landing rejection, and repeated recovery. No penetration through the far side of the wall; no repeated reset loop. `pnpm typecheck` and `pnpm build` pass. Manually inspect contact behavior. This is a go/no-go gate for worldbuilding; record limitations instead of hiding them behind scenery.

## Step 5 — Import real SF geography and connect the peninsula route (M2)

This step is larger than the original procedural-map milestone. Complete each substep as a runnable increment, keeping the synthetic playground available.

### 5A — Prove a small geographic sample

1. Define `data/regions/sf-sample.json` with an inspected downtown/Market Street/waterfront bounding polygon, source release IDs, URLs, CRS, expected layers, download budgets, and attribution. Do not fetch an entire state or an unbounded feature type by default.
2. Implement `tools/geo/pipeline.py` with `fetch`, `build`, and `validate` subcommands. Install pinned geographic dependencies into `.venv`. The fetch stage resolves and records immutable source versions, checksums, and actual feature counts. Raw inputs stay in `data/raw/`; rebuilds can run against that cache without the network.
3. Inspect source quality: available height coverage, road alignment, shoreline continuity, terrain nodata, multipart footprints, holes, duplicates, and bridge/tunnel metadata. Report missing fields and estimated heights. Retain rejected-feature counts and reasons; do not silently replace an entire failed import with random buildings.

**Verify (commands to implement):** `.\.venv\Scripts\python.exe -m pip check` exits 0; `.\.venv\Scripts\python.exe tools/geo/pipeline.py fetch --region data/regions/sf-sample.json` exits 0 with a bounded download and pinned manifest. The importer must fail clearly on an unknown license, required empty layer, invalid bounds, or checksum mismatch. `docs/MAP_DATA.md` records the inspected sample and attribution.

### 5B — Convert data into game-ready chunks

1. Project vectors and DEM into the shared meter frame. Use the same sampled terrain for rendered surfaces and collision. Normalize vertical units/datums and define water level; report any uncertain offsets.
2. Clip and simplify geometry in meter units while preserving topology. Handle holes/multipolygons and duplicate building parts correctly. Use available height first, levels-derived estimates second, and a deterministic documented fallback last. Keep provenance flags with generated geometry.
3. Export chunk-local terrain, simplified roads, water polygons, buildings, and collider descriptions. A manifest records schema version, geographic bounds, chunk origins, checksums, LODs, source IDs, and feature counts. Batch unique footprints by chunk/material; instance only genuinely repeated shapes. Use colliders that preserve important street gaps and roofs instead of a single oversized bounding box for every irregular footprint.
4. Bridges require explicit elevated deck geometry and clearance; do not drape every road onto bare-earth terrain. Initially author simplified decks on source-aligned paths where reliable elevations are missing and label their heights approximate. Fictional mansion/tower overlays may replace conflicting map features in a recorded patch area, never create overlapping solid buildings.
5. Report runtime file count and byte estimates for the sample and projected first-route coverage against the itch.io package budget. Use modest-size bundles of neighboring chunks where individual file counts would exceed the target; retain bounded decoding and load granularity. Do not create one enormous regional JSON file that must be decoded before play.

**Verify (commands to implement):** `.\.venv\Scripts\python.exe tools/geo/pipeline.py build --region data/regions/sf-sample.json`; `.\.venv\Scripts\python.exe tools/geo/pipeline.py validate --region data/regions/sf-sample.json`; `.\.venv\Scripts\python.exe -m unittest discover -s tools/geo/tests` all exit 0. Test known geographic control points and projected distances, seam vertex agreement, nodata rejection, holes, duplicate parts, deterministic output checksums, and shared terrain/collision elevations. Render the sample and compare it with its source map before expansion.

### 5C — Load and fly the geographic chunks safely

1. Implement `GeoReference`, `ChunkManager`, and `WorldOrigin`. Use chunk-local geometry, bounded resident chunks, distant low-detail terrain, nearby colliders, and directional prefetch. Dispose evicted geometry/material resources and physics colliders. Do not evict the chunk supporting the player.
2. Validate synchronized origin rebasing while walking, boosting, landing, pausing, and resetting. Objectives and distances remain in stable world coordinates; render interpolation and contact caches cannot retain pre-rebase positions.
3. Keep terrain at chunk boundaries watertight and collision-consistent across LOD/residency changes. Pin appropriate collision detail for nearby landing surfaces. Handle delayed, failed, or corrupt chunks with a visible safe pause and retry, never a surprise fall or silent progress credit.

**Verify:** `pnpm test -- src/world src/physics` covers chunk seams, eviction, delayed/failed assets, atomic rebase, global/local round trips, and recovery into an unloaded pad chunk. Force at least three chunk boundaries and a rebase at boost speed in a real browser. No positional jump, route-distance discontinuity, false landing event, or collision hole. `pnpm typecheck` and `pnpm build` pass.

### 5D — Expand to the first playable route

1. Define `data/regions/first-route.json` for connected SF/peninsula coverage. Extend the verified pipeline in bounded batches. Keep all terrain/water within the released playable polygon valid, with detailed buildings near destinations and explorable areas; record simplified zones.
2. Select the fictional peninsula estate and Market Street-area tower locations from the real map. Store geographic coordinates and explicit local placement overrides. Give home its workshop/terrace and roughly 24 x 24 m pad; give the company a distinctive tower and roughly 30 x 30 m pad. The provisional 180 m tower height remains fictional and adjustable.
3. Place source-driven roads, shoreline, parks, terrain, and buildings. Add selected original landmark geometry after checking geographic positions. Keep optional gaps voluntary and low-altitude approaches readable. No authored coordinate shortcut may compress the distance between locations.
4. Add destination markers and coverage warnings. Measure actual route length and cruise/boost duration. Preserve enough approach space for braking, including approximately 163 m ideal stopping distance at the initial boost/brake values plus reaction margin.

**Verify:** repeat the pipeline build/validate commands with `data/regions/first-route.json`, then `pnpm test -- src/world src/physics`, `pnpm typecheck`, and `pnpm build`. Fly a continuous home -> company -> home route through ready chunks without teleportation or routine loading pauses; fault-injected delays must recover safely. Record geographic coordinates, released coverage, route length, duration, memory, and scenery limitations. An SF-only sample does not pass the full-route gate.

## Step 6 — Make the journey a complete objective (M2 complete)

1. Implement `RouteObjectives` with waiting-for-launch -> company-bound -> home-bound -> complete. Keep locomotion and objective state separate. Initially show a short launch instruction.
2. Advance only on an eligible touchdown event from the controller, on the expected supporting pad collider and inside its marked area. Require the capsule footprint to fit within the pad, not merely cross its center. Passing above, colliding with the tower side, hard landing, or reset cannot count.
3. At the company, update the safe recovery pad and select home. At home, acknowledge completion once and retain free flight. Progress lives for the page session; reset/recovery preserves completed stages but never advances them. Explicit restart-route in the menu may clear progress.
4. Show destination distance, direction (including when off-screen), and route instruction. Avoid an icon that disappears whenever the destination is behind the camera.

**Verify:** `pnpm test -- src/objectives src/player/landing.test.ts src/physics/Recovery.test.ts` covers correct order, wrong pad, high-speed pass, unsafe contact, waiting after crash, capsule outside pad, reset, pause, duplicate events, and free flight after completion. `pnpm typecheck` and `pnpm build` pass. Complete a round trip using normal controls and record both accepted landings.

## Step 7 — Add readable presentation and comfort (M3)

1. Complete HUD: speed units, height above the surface below, grounded/airborne state, boost, destinations, route instruction, help, pause, and reset. Downward surface query excludes the player and sensors; above water use the water surface explicitly. Keep altitude convention clear.
2. Establish warm mansion/woodland materials, cooler downtown, late-afternoon lighting, restrained atmospheric depth, and a distinct tower/pad treatment. Preserve visibility of landing surfaces and both route landmarks.
3. Add user-gesture initialized `FlightAudio`: ignition, thrust, boost, wind, braking, touchdown, and impact. Smooth gain changes; pause/suspend appropriately; provide mute/volume and silent fallback.
4. Add sensitivity, invert-Y, quality, and reduced-motion settings. Stable horizon is baseline. Optional speed FOV begins at 75 degrees with at most 8 added; reduced motion disables dynamic FOV, roll, and shake. Small original suit cues may be added only if they preserve landing visibility.
5. Persist validated settings locally if possible; invalid storage and denied storage access fall back to defaults. Avoid fake health, fuel, money, or heat meters. Executive dialogue is optional and sparse.

**Verify:** `pnpm test`, `pnpm typecheck`, `pnpm build`, and `pnpm test:e2e` pass. Browser checks exercise settings, resize, menu key isolation, and fallback UI. Manually complete an approach muted and with reduced motion; verify audio starts only after gesture and does not pile up across pause/resume. Record any unautomated checks explicitly.

## Step 8 — Tune through repeatable playtests (M3 gate)

1. Add `FlightTelemetry` with a bounded sample buffer and optional development display: speed, velocity components, support, last impact speed, frame time, and route stage. Expose only the small diagnostic state needed for tests; no production global that can arbitrarily mutate the game.
2. Run a standard exercise: walk out, launch, hover five seconds, boost toward an approach, brake, land at company, walk on the roof, return and land at home. Include downtown low flight and one recovery case.
3. Change one coherent group of tuning values at a time. Record old/new values, observed problem, and observed effect in `docs/PLAYTEST.md`. Re-run affected behavioral tests whenever tuning or physics changes.
4. Ask a new player to attempt the journey using only on-screen help. Record orientation problems, overshoots, explanations needed, and whether another flight is appealing. If no participant is available, retain this as an unverified human acceptance item; automated flight is not a substitute.
5. Add local approach cues and tune cruise guidance if the route feels empty. Preserve real-world distance. A shorter onboarding exercise may use nearby rooftops; a later faster travel mode requires new collision/loading tests. Keep optional gaps voluntary. Do not add combat, timed rings, or economic rewards to compensate for unproven flight.
6. Compare hold-thrust and cruise-toggle presets using launch -> slalom -> climb -> descent -> brake/hover -> precise landing. Record control preference, turn radius, stopping distance, and how smoothly each transition reads. A pause, collision, or recovery must never accidentally retain cruise intent.

**Verify:** `pnpm test`, `pnpm typecheck`, and `pnpm build` pass after tuning. `Test-Path docs/PLAYTEST.md` returns True and the report records specific attempts, settings, and unresolved issues. A skilled tester completes three consecutive normal round trips without reset. Human first-use success and repeat-flight interest are recorded separately, not inferred from those runs.

## Step 9 — Validate and hand off the playable build (M4)

1. Run every functional check in design document 07. Map each to automated evidence, a named manual observation, or UNVERIFIED with the concrete reason. Correct blockers before optional scenery.
2. Build and launch the production preview. Verify startup, local Rapier/WASM loading, route completion, audio gesture behavior, and recovery in the built application, not only the development server. Check for missing resources and console errors.
3. Measure a repeatable full route on the actual desktop browser: record CPU/GPU if discoverable, browser/version, viewport, pixel ratio, quality settings, median and p95 frame time, visible stalls, and warm-up procedure. Compare repeated laps for growing resource use. Target responsive 60 fps around 1080p; investigate sustained frames over 33 ms. Do not label software-rendered/headless timing as hardware game performance.
4. If measured performance needs improvement, reduce pixel ratio/shadow cost, repeated draw calls, or excessive nearby colliders based on evidence. Record chunk load/decode/upload times, resident counts, and repeated-route memory behavior. Retest the changed area and the route. Keep the required chunk loader small; avoid unrelated engine infrastructure.
5. Finish root README with prerequisites, install/dev/build/preview commands, controls, support statement, asset notes, and known limitations. Finish implementation, performance, and playtest reports. Keep `dist/` reproducible; do not publish it.
6. Implement `tools/package-itch.mjs` and `pnpm package:itch`. Validate root entry point, path safety/case, complete world manifest references, host file/byte limits, and required map notices. Reuse an existing compatible ZIP library if present, otherwise pin a small dependency or use a documented local packaging tool. Inspect the resulting archive inventory; do not simply zip the parent `dist` folder.
7. Test the packaged build beneath a nested URL and in the local iframe harness. Record cold-cache time-to-control and transfer size, as well as pointer lock, focus, fullscreen, and audio behavior. Re-run a route from the unpacked archive. `docs/ITCH_BUILD.md` states local versus actual-host verification; `docs/TECH_FEASIBILITY.md` states what the tested scope establishes about Three.js and what remains unproven.

**Verify:** `pnpm install --frozen-lockfile`, `pnpm typecheck`, `pnpm test`, `pnpm build`, and `pnpm test:e2e` exit successfully. `.\.venv\Scripts\python.exe -m unittest discover -s tools/geo/tests` and `.\.venv\Scripts\python.exe tools/geo/pipeline.py validate --region data/regions/first-route.json` also exit 0. `Test-Path dist/index.html` returns True. `pnpm preview` serves a manually tested production build including packaged world chunks; confirm no flight-time requests to third-party geographic services. If browser automation is unavailable, record the blocker and manual results rather than reporting the automated gate passed. Update the plan index only to the completion level the evidence supports.

## Completion checklist

- [ ] Locked, reproducible dependencies and supported runtime instructions.
- [ ] Typecheck, behavioral tests, production build, and browser-check results recorded.
- [ ] Walking, launch, hover, flight, boost, brake, collision, landing, and recovery demonstrated.
- [ ] Thin-wall and unsafe-landing regressions covered by actual collision tests.
- [ ] Real SF data sample and full first-route geography validated against source coordinates, with real-world distances retained.
- [ ] Pinned map sources, reproducible preprocessing, attribution, height-estimation notes, and playable coverage manifest included.
- [ ] Chunk loading, eviction, origin rebasing, and unavailable-data recovery tested at maximum flight speed.
- [ ] Anthem-inspired flight/hover transitions evaluated; verified reference observations distinguished from our tuning choices.
- [ ] Normal company landing then home landing completes the route; free flight continues.
- [ ] Escape/focus loss clears input and resumes safely; settings do not steer the player.
- [ ] Complete route tested with reduced motion; no information depends only on audio or color.
- [ ] Production preview tested and actual device performance reported.
- [ ] Release ZIP inventory and unpacked nested-path/iframe checks are recorded. `pnpm package:itch` passes or its host-specific limitation is documented with a usable local/alternative artifact; development continues beyond the limit.
- [ ] Shared-map boundaries and tech-archetype scope documented; feasibility report does not equate flight success with validated combat or other archetypes.
- [ ] Human playtest evidence exists, or remaining human acceptance is explicitly outstanding.
- [ ] README, reports, asset provenance, limitations, and next task match the built behavior.
- [ ] Plan index is accurate and all original design material remains present.

Automated pass status establishes behavior, not enjoyment. Do not declare full M4 acceptance while a critical real-browser or human acceptance check remains unverified; distinguish a runnable handoff candidate from accepted completion.

## Stop and reassess conditions

- New application code conflicts with the empty-project baseline: inspect it and adapt the plan before overwriting anything.
- No supported runtime/package manager can be used locally: report exact command/error and preserve work; do not silently alter system installations.
- Rapier cannot meet the thin-wall, corner, or landing cases after focused diagnosis: keep the failing minimal scene and tests, document the failure, and reassess the collision adapter before building the city. An engine switch requires revising the plan, not an unrecorded rewrite.
- A phase repeatedly fails its gate after reasonable fixes: preserve the runnable prior state and report the concrete blocker; do not weaken tests to advance status.
- A required map layer has unusable coverage, unclear redistribution rights, or unacceptable alignment errors: retain the sample and report the issue before regional expansion; use another documented open source if it meets the same requirements.
- Work would require runtime external services, publication, or a major gameplay scope change: leave that outside this prototype. Bounded downloads from the selected public geographic data sources are part of the planned build workflow.

Routine implementation and tuning choices do not need to wait for minor preferences. Missing testing hardware/tools limits claims; it does not prevent useful implementation of independent work.

## Maintenance and later expansion

Keep the playground and regression scenes after scenery arrives. Future speed/capsule changes must rerun collision, landing, and chunk-prefetch tests. Terrain edits must update collision from the same source. Camera polish must not feed back into thrust axes. Preserve reports when replacing tuning hypotheses with measured choices. Pin geographic releases; data refreshes require rechecking destinations, geometry repair, attribution, and chunk manifests rather than silently rebuilding against latest.

The user's latest priority makes a **bounded tech-weapons feasibility probe** the proposed next technical experiment after accepted flight: aim from hover and cruise at inert test targets, then test one direct-fire weapon and one guided projectile with finite lifetime, bounded counts, collision sweeps, and readable effects. Reuse the same world and physics queries; avoid detailed enemy AI, damage economies, destruction, and weapon trees. Do not start it as part of this flight plan. Write its implementation plan after the flight and browser gates provide real performance evidence.

After the tech benchmark, propose small probes for the Ultimate Norman Osborn-inspired enhancement path and Batman-inspired trained-vigilante path using the same map. Exact powers and traversal choices require design work. Add a reusable ability interface only when a second implemented behavior demonstrates what should be shared; data/world separation is sufficient preparation now.

One meaningful office/home interaction and one time tradeoff remain the later simulator experiment, followed by a single incident and recovery consequence. The business simulation and month-long boss campaign need separate scope. Geographic coverage expansion can proceed independently when its package/performance budget allows it.
