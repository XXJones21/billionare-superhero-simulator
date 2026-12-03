# Platform limits and decisions

User direction: build with itch.io in mind, but continue beyond any hosting or browser limit and document the evidence. An itch.io packaging failure does not automatically fail the gameplay milestone or require an engine migration.

Record future findings with: build/date, hardware/browser, repeatable scenario, observed metric/error, root cause if established, attempted changes, selected workaround, and what remains unverified. Distinguish hosting policy, browser APIs, GPU capacity, physics, rendering, and development-tool constraints.

## Initial observations

- The local build emits a large-chunk advisory: about 4.89 MB of JavaScript (about 1.81 MB gzip), including Three.js and the Rapier compatibility package's inlined WASM. Startup succeeds in the tested browser. This is a bundler advisory, not a measured itch.io wall. Profile cold loading and consider deferred physics loading or separate assets when warranted; no artificial size reduction has been applied.
- Two package-manager runtimes behave differently in this machine's environment. Installation succeeded with pnpm 10.21.0; the sandbox's bundled launcher reports 11.25.0 and attempted a dependency-layout rewrite. Script execution now disables that automatic rewrite. The local launcher bypasses package-manager dispatch for running Vite. Global tools were left unchanged.
- Headless Edge testing verifies browser integration, not player enjoyment or representative desktop GPU performance. A human playtest and hardware frame-time report remain outstanding.

No actual itch.io upload or hosted compatibility test has occurred.

## October 1 movement increment

The walking/roll/HUD increment found a local collision-precision issue with a single 1,800 m floor cuboid. Smaller finite floor colliders resolved the tested distant-ground snags; the visual floor remains one mesh. This was a physics representation issue, not an itch.io hosting limit or a reason to change engines. Real geographic terrain still needs its own chunk/collision tests. The production bundle remains approximately 4.89 MB JavaScript (1.81 MB gzip), with the existing Vite large-chunk advisory.

## October 1 SF sample

The geographic scene is a bounded preloaded 2 km square (1.80 MB scene JSON), with 3,488 building parts merged into eight material meshes. Build size is approximately 9.38 MB including the living documentation. The large JavaScript bundle warning persists; no itch.io hosting limit was encountered. Streaming, origin rebasing, and representative city performance profiling remain unverified. A production nested-URL smoke passed with only local asset requests; actual host/iframe testing is still pending.

## October 1 SF review baseline

Three production loops on headless Edge 154 / RTX 4080 at 1920 × 1080 completed without recovery. Frame p95: 8.6–8.7 ms. First pass had four >50 ms stalls (max 299.8 ms, 0.458 s dropped simulation catch-up); subsequent passes maxed at 23.7 / 25.9 ms, with no catch-up loss. Root cause of the isolated first-pass stalls is not established. No sustained 33 ms failure or measured engine/host wall occurred.

JS heap varied from 43.17–73.57 MiB. Endpoints rose, but per-pass minima stayed about 43 MiB and region/collider/render-resource counts stayed constant. This does not prove leak freedom or measure full WASM/VRAM/process memory. A longer soak and lower-end device remain future checks. See [the reproducible review](SF_SLICE_REVIEW.md) and raw evidence for method, machine, startup figures, limits and exact scene identity. Continue with the bounded penthouse slice; do not infer whole-region streaming capacity or itch-hosted compatibility from this sample.

## October 1 Foundry Tower / build 0.4

A rotated 50 × 32 m floor cuboid initially slowed walking at the tower location. Collision built from the same transformed floor triangles fixed the tested traversal. This is another local physics-representation finding, not a host or engine ceiling.

## Tower performance comparison

The same production SF route was repeated once before robot presentation and once after: headless Edge 154.0.4258.37, 1920 × 1080, balanced pixel ratio 1, RTX 4080 / i7-13700KF / approximately 32 GiB. Each pass traversed about 3.23 km with three safe roof/street touchdowns and walking checks. No browser test suite ran concurrently with either measured pass. Ordinary desktop/document work was not isolated away. The five tower cycles were a separate behavioral run, not a frame-time benchmark of assembly.

| Version | Duration | Median / p95 / p99 frame | Worst | JS heap end / peak | Geometry / colliders / max calls |
|---|---|---|---|---|---|
| Penthouse before robots | 247.4 s | 8.4 / 8.7 / 8.8 ms | 91.6 ms | 61.40 / 74.34 MiB | 64 / 49 / 64 |
| With robots and gauntlets | 247.3 s | 6.9 / 7.1 / 7.3 ms | 119.4 ms | 45.29 / 75.18 MiB | 95 / 53 / 95 |

The final measured pass had 4 frames over 33.34 ms and 3 over 50 ms, 0.0668 s dropped simulation catch-up, zero recoveries and no page errors, failed requests or remote requests. App CPU p95 was 0.9 ms; this measures JS simulation/render submission, not GPU execution. Renderer counts reached 5 textures and 274,934 submitted triangles. One region remained preloaded. Local readiness was 627 ms, without network throttling.

The before-robot pass had two >50 ms frames (91.6 ms worst) and 0.0234 s dropped catch-up. The prior build 0.3 baseline had p95 8.6–8.7 ms over three passes. This small comparison is not a controlled benchmark or a memory-leak proof. JS heap excludes full WASM/browser/VRAM usage; lower-end devices, longer sessions and streaming remain unmeasured. No sustained frame-budget failure or itch.io/engine wall was demonstrated.

Raw evidence: `docs/evidence/tower-before-assembly-profile.json` (pre-robot bundle `index-DuDfNd2e.js`) and `docs/evidence/sf-flight-profile-0.4.json` (robot bundle `index-JWN45Afh.js`). The final application additionally corrects two CEO status strings; movement, render geometry, audio and equipment logic are unchanged from the measured robot build. Both builds use the same checksummed geographic snapshot. Reproduce the current route with `SF_REVIEW_CYCLES=1`, `SF_REVIEW_URL` pointing to the production preview, and `node tools/qa/sf-review.mjs`. Reproduce the full tower loop with `TOWER_REVIEW_URL` and `node tools/qa/tower-review.mjs` (five cycles by default).


## Regional build 0.7 — measured limits and selected changes

**Geometry preparation:** the first 31.38 km SF–Oakland–Mission–Foundry run reached 127 ms for a synchronous chunk commit, with 28 frame intervals over 50 ms (worst 131.9 ms). It overlapped geographic processing and another functional test. Geometry preparation was then moved to a module worker; the main thread only restores buffers and adds Rapier collision together. Full parsed building/road data are released after commit; resident metadata retains land classification. A comparable 373.98-second route on production `index-HdJeL9fC.js` passed with 175 loads, 153 evictions, 11 rebases, 23 peak residents (cap 36), no loading holds, no recovery and no page/request errors.

The worker run had median/p95/p99 frame intervals **6.9 / 7.1 / 7.3 ms**, worst **97.2 ms**, 14 intervals over 33.34 ms and **2 over 50 ms**. Maximum main-thread commit was **52.1 ms**; dropped bounded catch-up was **0.0241 s**. App CPU submission p95 was 1.3 ms. This run excluded screenshot capture, other browser tests and geographic processing; ordinary document work continued. The earlier baseline was not isolated, so this is directional evidence, not a controlled causal benchmark.

Environment: headless Edge 154.0.4258.48, 1920 × 1080, balanced pixel ratio 1, i7-13700KF / RTX 4080 / approximately 32 GiB. Peak resources: 214 draw calls, 1,437,493 submitted triangles, 347 geometries; ending 224 colliders and 22 residents. Main JS heap end/peak: 124.87 / 258.08 MiB. These snapshots **exclude worker heap**, full WASM, browser process and GPU memory. They neither prove a leak nor prove leak freedom. GPU upload, physics insertion and garbage collection still need longer/lower-end profiling. Raw evidence: `evidence/regional-worker-profile.json`.

**Distribution:** the runtime region is 129.15 MB of JSON across 484 cells. Moving the peninsula intermediate export outside `public/` avoided shipping an unnecessary second 81 MB copy; geographic scale and runtime detail were not reduced. The JavaScript bundle remains about 4.99 MB (1.84 MB gzip), with a separate 182 KB geometry worker. Vite's large-chunk advisory persists. No sustained frame-budget failure, hosting rejection or engine migration threshold was established.

[Itch.io's HTML5 requirements](https://itch.io/docs/creators/html5), checked October 1, 2026, specify a root index.html, relative paths and default maxima of 1,000 files, 500 MB extracted total, 200 MB per file and 240-character paths. The local archive is approximately 49 MB compressed / 143 MB extracted / roughly 550 files, below those documented defaults. Exact final inventory, hash and counts are in `artifacts/release/package-report.json`. A strict local server serving extracted ZIP files passed nested-URL and sandboxed-iframe pointer-lock/pause/office checks; no remote requests. Missing packaged manifest correctly blocked startup. **No itch-hosted test or upload occurred.** A future larger region can use another downloadable/hosted arrangement instead of compressing world distances.

**Functional-test timing:** `gameplay-loop-initial.json` includes a 1.20 s screenshot readback stall; the final `gameplay-loop.json` recheck includes a 1.12 s capture stall. Treat that run as behavior evidence, not the game's isolated frame-time result. New target brackets, optional-commute wording, source-validation/timeouts and estate sign/ring corrections followed the worker profile; movement, city geometry, worker construction and weapon simulation are unchanged on successful covered routes.

## October 1 life-week build 0.8

The life/calendar/day-night increment retains the existing regional renderer and 700 km/h movement. Final JavaScript is approximately 5.03 MB (1.86 MB gzip), with the existing large-bundle advisory. The local 0.8 ZIP is about 51 MB; exact counts and hash are in artifacts/release/package-report-0.8.0.json. All 484 regional chunk checksums remain verified. No geographic rebuild or hosting upload occurred.

The extracted package supports nested paths, iframe pointer lock, a real company purchase, local save/reload, frozen planning time and explicit missing-data failure. Local storage denial is covered by unit/browser checks and leaves a labeled unsaved session. Saves are origin/browser-local, with no cloud sync or offline advancement.

The 51.1 km night route passed with two safe landings and no recovery; lighting handles followed 24 origin shifts. Night time was frozen with explicit debug controls. Concurrent QA and screenshots make its frame-time record functional evidence, not an isolated performance comparison. Human night readability, typical-day length and lower-end/long-session performance remain next review items.
