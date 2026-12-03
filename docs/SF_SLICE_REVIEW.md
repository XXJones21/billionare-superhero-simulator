# SF slice review — October 1, 2026

This closes the two review tasks in living-design milestone 02: street/roof/source inspection and a recorded repeated-flight performance baseline. It does not complete the larger regional loading or peninsula journey milestones. The user reported that flying around the 2 × 2 km sample “Flies like a dream.” That is the human flight observation; automated inspection and route measurements below are separate evidence.

## Geometry findings and fixes

- **Foundations:** sampling only footprint corners missed terrain dips along long walls. The perimeter audit found 45 buildings with visible gaps over 2 cm; the largest was 1.351 m. The importer now considers all footprint/DEM-edge intersections and enclosed DEM vertices, including courtyard boundaries. This supplies extrema for the shared render/collision extrusion. The follow-up audit checks all 3,488 buildings at perimeter spacing of at most 1 m and finds zero gaps above 2 cm. Both survey pads remain contained with a 1 m perimeter margin and rest exactly on their source roofs.
- **Roads:** the original ribbons copied centerline elevation across their entire width. Of 41,084 sampled edge positions, 4,689 differed from terrain by more than 30 cm; extremes were −2.885 m and +3.130 m. Runtime geometry now clips each ribbon to terrain triangles and lifts it 2.5 cm for visibility. Its whole face follows the same surface used by collision. Road widths are still authored estimates; this does not introduce sidewalks or physical road decks.
- **Landmark:** the likely Spear Tower part (`201006.0001309:0`) has a source median height of 172.41 m, consistent at coarse scale with the published 172 m architectural height. Different definitions prevent treating this as exact roof validation. The proposed fictional tower adaptation is specified in [milestone 03](../plans/003-tower-suit-up.md).
- **Alignment:** re-project the cached source footprints independently and compare them with processed geometry. This checks coordinate conversion and simplification, not the absolute accuracy or present-day completeness of the original municipal dataset. Raw-to-processed maximum discrete Hausdorff difference is 0.352 m; the 0.2 m simplification setting is not a measured final-error guarantee. After applying the declared simplification, maximum conversion/quantization difference is 0.704 mm. Part matching uses overlap because a courtyard centroid can lie inside a separate building part. See [machine-readable audit](evidence/sf-geometry-audit.json) and [pre-fix audit](evidence/sf-geometry-before.json).

## Repeatable route

The review drives the actual application’s input handler and real controller/collision, with real pointer lock and fixed-step simulation. It does not teleport, edit positions, bypass collisions, or force garbage collection. The pilot script is automation, not a human controls test.

Each cycle walks on the launch roof; ascends to 280 m; boosts to the second survey roof; brakes, lands and walks; ascends and descends to central Market Street; flies low between two street points; lands and walks on the street; ascends, returns, and lands on the home roof. Three cycles run continuously without a reload or reset. The first pass follows 120 warm-up frames; initial load time is recorded separately. Scene and all assets are served locally from the production build. Screenshots are taken between measured cycles, not during the timing window.

At each frame, opt-in diagnostics record frame interval and application CPU duration (simulation, HUD and render submission). CPU duration is not GPU execution time. Heap observations occur every 60 recorded frames; this is Chromium JS heap, excluding full browser, WASM and GPU allocations. Resident region count, colliders, render geometries and textures provide additional resource evidence. Arrays cap at 36,000 active frames per recording. Ordinary play has diagnostics disabled.

Results and environment: [flight profile JSON](evidence/sf-flight-profile.json), [machine information](evidence/test-machine.json). Three successful cycles cover 9,710.9 m in 742.8 s without recovery. Each cycle includes three safe touchdowns and three walking checks. Median frame intervals were 7.0 / 8.4 / 8.4 ms; p95 8.6 / 8.7 / 8.7 ms. The first pass had four >50 ms intervals (maximum 299.8 ms) and 0.458 s dropped simulation catch-up; the next two maxima were 23.7 / 25.9 ms, with no dropped simulation time. CPU submission p95 was 0.8 ms on each pass. No sustained 33 ms failure appeared. The isolated stalls have no established root cause; do not claim them fixed.

Headless Microsoft Edge 154.0.4258.37 used the RTX 4080 through ANGLE/D3D11, not a software renderer. Machine: i7-13700KF, 24 logical processors, 34,064,695,296 bytes installed physical memory (~32 GiB). Balanced quality at 1920 × 1080, device/render ratio 1, default FOV effects off. The browser reached the ready state in 613.9 ms from navigation; local world load/geometry took 298.7 ms and physics 165.9 ms. These are local unthrottled timings, not a 20 Mbps cold-load test.

One preloaded region, 15 render geometries, 12 colliders, at most 15 draw calls / 273,190 submitted triangles, and one renderer-counted texture remained constant. Observed JS heap ranged 43.17–73.57 MiB. Endpoints were 43.96 / 49.77 / 60.99 MiB, while per-pass minima were 43.96 / 43.17 / 43.38 MiB. Rising endpoints alone cannot diagnose a leak across garbage-collection cycles; flat resource counts and similar minima are encouraging but not a long-session proof. The script's input automation and recorder also allocate memory. Full WASM/GPU/browser memory is unmeasured. No page errors, failed requests or remote asset requests occurred.

The measured production bundle was `assets/index-Ddfjx_MU.js`, using scene SHA-256 `2f62b0c0d15ae1c3e1f218ab502c997308a5062820d284812e7ca3b01d574e0f`. No other browser suite ran during these measurements. Normal host activity and this documentation work were not isolated away.

## Reproduce

From the project root, using the project venv and supported Node/pnpm:

```powershell
.venv/Scripts/python.exe tools/geo/pipeline.py build
.venv/Scripts/python.exe tools/geo/audit_slice.py
pnpm typecheck
pnpm test
pnpm build
pnpm preview --port 5180
```

In a second terminal:

```powershell
$env:SF_REVIEW_URL='http://127.0.0.1:5180'
node tools/qa/sf-review.mjs
```

The script defaults to three cycles and fails on missed checkpoints, unexpected recovery, failed walking, browser errors, failed asset requests or remote requests. `SF_REVIEW_CYCLES` can shorten debugging runs; only the recorded three-pass run is acceptance evidence. Timing values are observations, not brittle pass/fail thresholds. Do not run another browser test suite or rebuild the served production folder during profiling. The optional `?diagnostics=1` API is read-only apart from starting/stopping the recorder.

## Remaining limits

The city is still historical, coarse, and preloaded. Absolute elevation alignment, complete contemporary silhouettes, street furniture, bridge/tunnel decks, interiors, streaming/rebasing, broader-region memory, slower devices, network-throttled cold loading and actual itch.io hosting remain unverified. A short stable memory trace cannot prove absence of all leaks. This review creates a baseline for the penthouse slice, not a finished city or a survey-grade map.
