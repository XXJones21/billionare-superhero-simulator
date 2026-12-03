# Billionaire Superhero Simulator

A first-person powered-suit prototype built with Three.js, TypeScript, and Rapier. Start at an original hillside estate in **394 km² of playable SF / estate-corridor coverage, within 484 km² of source scenery**, with source-driven buildings, roads, water and USGS terrain at real-world distances. Build 0.8.4 combines the playable Monday, local saves and debug time controls with a temporary clock-driven sky and coarse regional scenery toward a 25 km fog horizon. Nearby collision and the 700 km/h boost retain their existing rules.

Walk, sprint, jump, engage flight with F, hover, roll, boost, brake, and land. The separate synthetic playground has a nearby rooftop, towers and a thin wall for motion/collision checks. The opening menu includes controls and comfort settings.

## Play and design

- [Play Monday in the Bay Area](http://127.0.0.1:5173/?world=bay) — default experience
- [Regional Foundry start](http://127.0.0.1:5173/?world=bay&start=foundry) — development shortcut
- [Nearby scenery comparison](http://127.0.0.1:5173/?world=bay&start=foundry&distant=0) — distant scenery off, same sky
- [Original Foundry slice](http://127.0.0.1:5173/?world=tower)
- [Equipped San Francisco survey scene](http://127.0.0.1:5173/?world=sf)
- [Movement playground](http://127.0.0.1:5173/?world=playground)
- [Living design document](http://127.0.0.1:5173/docs/billionaire-superhero.html): roadmap, CEO/Hero equipment loop, implementation status, screenshots, and source notes. Local file: `docs/billionaire-superhero.html` with sibling stylesheet/images. It also ships in `dist/docs/`.
- [Map data and rebuild instructions](docs/MAP_DATA.md)
- [SF slice review and repeatable performance route](docs/SF_SLICE_REVIEW.md)
- [Implemented: Market Street penthouse and suit-up slice](plans/003-tower-suit-up.md)

The main experience starts in CEO Mode. Walk straight to the workshop ring and press V to suit up (3.2 seconds). B, jumping, or moving away cancels. Return grounded to the ring and press V to remove the suit (2.4 seconds). Pause freezes assembly. Survey/playground scenes start equipped as development shortcuts. Landing keeps the suit on while restoring ordinary walking. The main world streams one-kilometer chunks, prepares geometry in a worker, commits collision with rendering, and shifts the local origin as you travel. N cycles exploration roofs; J restores the daily objective (the home/company journey in legacy mode). T retries a failed area. Missing data holds movement safely. The original SF sample remains preloaded as a regression scene.

## One playable Monday — 008 follow-up

Press **L** for your CEO phone or suit interface. Six separate pages organize Today, Agenda, Messages, Company, Personal and Settings. The graphic industrial art pass gives the estate and penthouse warm walnut/ivory surfaces, graphite furnishings and mint workshop details. Read the Monday briefing, then join the 09:00 review in the Foundry boardroom or remotely from your home office, or delegate. On early arrival, remove the suit and use **Prepare until next event** at the office. Commission Capacitor II or retain the budget. Accept the North Beach inspection, land at its marker in your suit, and explicitly scan through L. Other survey roofs remain exploration destinations.

Staff deliver the capacitor after six engineering work hours (pulse damage 1 → 2). Preparation at either office advances to meetings, delivery, the 17:00 response opportunity or bedtime. Containment travel has a calendar deadline; the 150-second encounter starts within 600 m in your suit. Dispatching specialists is valid. After 17:00, review the day, return home, eat, prepare until 23:00, and walk to the rest area to sleep. The objective and hunger/fatigue remain visible during play. **N** explores; **J** restores the objective. Saves carry decisions into Tuesday.

The normal-input Monday acceptance runner is `node tools/qa/monday-review.mjs` against a production preview at port 5182 (override `MONDAY_REVIEW_URL`). It uses actual flight, walking and UI actions, with no debug time or position/state injection. Results are recorded in `docs/evidence/monday-playthrough.json`. Human pacing remains a separate review. Build 0.8.2 adds the separately authorized distant-scenery and sky work. Run `node tools/qa/scenery-review.mjs off` and then `node tools/qa/scenery-review.mjs on` against the same production preview for isolated rendering comparisons (override `SCENERY_REVIEW_URL`). These visual runs intentionally use debug lighting presets; they do not replace the debug-free Monday acceptance.

## Life and business week — build 0.8

The Bay Area now runs a continuous Monday–Sunday calendar with an authored day/night cycle. **L** opens a live CEO phone or suit interface. The world continues while movement input is released; closing captures the mouse again. Escape or focus loss still pauses. Start Monday 07:00 at 12 game seconds per active real second. Escape, focus loss and loading holds freeze automatic time. Flight remains real-scale with 700 km/h boost.

On foot as CEO, use the dining marker at either base for a meal, the rest marker in the estate's back-left room for sleep, and the office for work/appointments/business. Review duration and conflicts before confirming. A time advance can stop at a commitment or new request; continue or cancel the remaining activity before resuming movement. Spent time stays spent. Fatigue changes personal work duration, never flight controls.

The agenda supports attendance, qualified delegation, one offered reschedule and decline. Thursday's public presentation requires Foundry; the other weekday meetings allow either office. Company and personal cash, lab authority and net worth are separate. Commission two prototype projects: engineering follows weekday 09:00–17:00 hours, while fabrication runs overnight. Capacitor II doubles pulse damage on delivery. Reputation separates ego, CEO opinion, hero opinion and board confidence with causal history.

Three authored local containment opportunities arrive Tuesday 15:00, Thursday 16:00 and Saturday 12:00. Respond through L or dispatch specialists. The physical encounter timer remains 150 seconds regardless of calendar rate. LMB pulse and G guided use the existing real collision/lock rules. The anonymous Saturday event gives no automatic hero publicity.

Progress saves locally after decisions, safe boundaries, pauses and periodically during play. Reload preserves time/outcomes and restores CEO Mode at the last supported office; interrupted encounters are secured by specialists rather than restored in the air. There is no offline progress. Storage problems leave the current session playable and warn visibly; unreadable saves are preserved until explicitly replaced with New Week. Saves belong to this browser/origin, not a backend.

### Debug time controls

Open **L → Save & testing → Enable debug time controls**. Set calendar rate to 0, 1, 12, 60 or 360, then resume to run it. Advance by one hour, eight hours, a day or a week; dawn/noon/dusk/night buttons advance to the next occurrence. Turn off “Stop at commitments and new requests” for uninterrupted calendar stress tests. Every jump uses the normal scheduler, including needs, expenses, staff work and missed promises. Active encounters must finish or be dispatched before large jumps. No rewind or duplicate reward reset; the save is labeled debug-altered. The debug rate resets to 12 on reload.

This is a bounded first-week prototype: simple activity markers and authored decisions, not a detailed stock market, social simulation or campaign. Human pacing/night-readability acceptance remains pending. See the living document and implementation report for measured evidence.

## Legacy 07 responsibility loop

Use `?world=bay&life=0` to run the original session-only probe below, without the new calendar or life saves.

At the estate or company office in CEO Mode, **1** accepts a local drone incident immediately; **2** briefs the board first and spends 45 seconds. Suit up, follow the marker, and contain three unmanned drones within 150 simulated seconds. **LMB** fires pulses; hold aim on a visible drone to lock and press **G** for a guided shot. Terrain and buildings block weapons and locks.

Return home, land, remove the suit, walk to the office, and press **H** to brief/debrief. Success grants 3 credits; **U** spends 2 on a capacitor that doubles pulse damage. **K** begins another day. The board call is due at 180 seconds; missing it reduces trust. Recovery fails an active incident and charges repair/trust. Progress is session-only. Pause and loading holds freeze time. The full commute is independent and remains optional during this local incident.

## Run locally

On this Windows machine, dependencies are already installed. Run `start-local.cmd` (or `./start-local.cmd` from PowerShell), then open **http://127.0.0.1:5173/**. Leave the terminal running; Ctrl+C stops it. If the port is already occupied by this prototype, use the existing page. The launcher uses the available bundled Node runtime, falling back to `node` elsewhere.

For a fresh checkout, use **Node 24 LTS** and **pnpm 10.21.0**, then run:

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

Use the URL printed by the development server. To test a production build:

```powershell
pnpm typecheck
pnpm test
pnpm build
pnpm preview
```

`pnpm test:e2e` runs browser checks in locally installed Microsoft Edge. The tests use port 5173, reusing the development server if available. Captured images are written under ignored `artifacts/`.

Machine note: the default system Node is 23.6.1 and its npm launcher is broken. No global installation or persistent PATH was changed. If using the bundled tools from PowerShell, prepend the supported runtime for that shell:

```powershell
$env:PATH = "$env:USERPROFILE\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin;" + $env:PATH
pnpm dev
```

The bundled pnpm launcher reports 11.25.0 while the successful installation used pnpm 10.21.0. Project settings disable automatic dependency rewrites during script execution. For installs use pnpm 10.21.0; do not purge a working dependency folder merely to switch launchers. See the implementation report for exact verified versions.

## Controls

| Input | Action |
|---|---|
| Click Enter penthouse / Begin first flight | Capture mouse and enter play |
| Mouse | Look; steer forward thrust in air |
| WASD | Walk / forward, reverse, and lateral thrust |
| Space | Jump on foot; ascend in powered flight |
| V / B | Use workshop station / cancel assembly |
| F | While equipped: engage flight / disengage thrusters and fall |
| C | Descend |
| Shift + W | Boost forward; Shift on ground sprints |
| X | Brake toward a stationary hover |
| Q / E | Roll left / right during powered flight; release holds bank |
| Z | Hold to level the flight view |
| Escape | Pause and release mouse |
| R | Restart: CEO office in main scene; equipped pad in development scenes |

In Hero Mode, the green aviation HUD shows speed in km/h, height above the surface below in meters, compass heading, pitch ladder, bank, vertical speed, velocity direction, and projected rooftop guidance. The playground uses synthetic north; SF follows projected grid north.

Ground contact automatically restores normal WASD walking, sprinting, and jumping, even if descend is still held. Touchdown clears flight momentum; F is only needed to take off again, not to enable walking. Jumping and walking off ledges use gravity; they never engage flight automatically. In the synthetic playground, three terrace steps provide an on-foot route off and onto its launch pad. Rolls rotate the view; thrust axes remain assisted and world-relative.

Release thrust to damp toward hover. Braking is stronger. Descend gently for a safe landing; fast impacts are reported as hard landings. In the synthetic playground, the rooftop is 28 m high and roughly 160 m ahead of its initial position. Leaving the playground bounds returns to the launch pad.

Mouse sensitivity, invert-Y, the speed FOV effect, render quality, suit/environment sound, and assembly motion are in the pause menu. Speed FOV changes are disabled by default. Deliberate Q/E roll remains available; walking, falling, and landing restore an upright view. Settings remain local to the browser and fall back safely if storage is unavailable.

## Python environment

The project-local `.venv` uses Python 3.12.6 for geographic preprocessing, independently of Node dependencies. Pinned projection, geometry, and elevation libraries are installed; see `tools/geo/requirements.txt`.

```powershell
.\.venv\Scripts\Activate.ps1
# Or invoke without activation:
.\.venv\Scripts\python.exe --version
```

## Status and limits

- User accepted SF flight and the 03 equipment loop. Automated evidence now covers streaming, the 51.1 km commute, both stations, safe landings, weapon occlusion and the repeated responsibility loop. New human review of 04–07 remains pending.
- Geography remains a blockout: simple roofs, estimated heights, coarse terrain, no elevated highway / Bay Bridge decks. The released cells do not cover the entire Bay Area. See [map provenance](docs/MAP_DATA.md) and [credits](docs/CREDITS.html).
- The broader economy, other archetypes, NPC population, save system and campaign remain future work. The first original unmanned-drone incident proves only a bounded gameplay loop.
- Itch.io is a target, not a ceiling. See [measured limits](docs/PLATFORM_LIMITS.md). No upload or publishing occurred.

`pnpm package` builds the production directory and creates `artifacts/release/billionaire-superhero-0.7.zip`, with inventory, hashes, geographic database and notices. Serve extracted files through HTTP; opening index.html directly as a file is unsupported. [Implementation evidence and next work](docs/IMPLEMENTATION_REPORT.md) · [04–07 execution plan](plans/004-through-007.md).

## Live room visit · 0.8.3

At Foundry, walk to the marked elevator beside the office desk and press V. Choose Boardroom, Research studio or Dining lounge. Each has a real collision floor and a chair (V sits/stands; B also stands). L joins the due review and offers a discussion choice. The meeting runs until its calendar end; leaving interrupts attendance. At 12×, a full game hour takes five real minutes. Research and meals in the upper rooms also run live. Home meals/sleep and explicit preparation remain optional time skips. Reload interrupts a room visit and returns you to a safe office; decisions remain recorded.

Oakland is scenery-only. Its detailed tiles and destinations are excluded from play; SF neighborhoods and the established peninsula estate corridor remain available. The optional inspection is now North Beach; existing inspection save IDs are preserved.

**C is the only descent key.** Ctrl/Command chords are ignored by the movement input. The browser still owns its reserved shortcuts; the game does not claim to disable Ctrl+W.

See the [art-direction studies](docs/ART_DIRECTION.md) and [living design](docs/billionaire-superhero.html#live-rooms) for the graphic-industrial phone/HUD direction and prototype room screenshots. Generated images are concepts, not screenshots.
