# 06 — Technical implementation plan

Current stack is Three.js + TypeScript + Vite + Rapier, using pnpm. The project-local Python venv is reserved for geographic preprocessing. The first runnable scene uses original synthetic geometry; real map data and staged chunk loading follow. Itch.io compatibility is a target, but measured platform limits are documented and do not stop useful development. See root README and implementation report for actual commands/versions.

This is a proposed architecture, not tested code or current API documentation. Inspect the actual repository and verify version-sensitive details in official documentation when building.

## Minimal stack

Three.js for the 3D scene, TypeScript for implementation clarity, and a lightweight development/build tool if the repository has none. Preserve an existing package manager and lockfile. Do not introduce a large UI framework solely to render a HUD. No backend is needed.

Use the renderer supported by the chosen Three.js version and target browsers; do not make experimental rendering features or WebGPU mandatory for the prototype. Build with local/procedural assets so the core route does not depend on a mapping service, API key, or remote asset request.

## Suggested responsibilities

| Module | Responsibility |
|---|---|
| App/bootstrap | Renderer, resize, lifecycle, errors, pause |
| Input | Keyboard/mouse state, pointer lock, settings, clearing stuck keys |
| PlayerController | Fixed-step movement state, velocity, thrust, launch/landing |
| CollisionWorld | Spatial queries, swept contacts, terrain support, recovery bounds |
| CameraRig | Eye position, look, optional cosmetic effects |
| WorldBuilder | Deterministic terrain, coastline, buildings, destination geometry |
| RouteObjectives | Home/company arrival conditions and completion |
| HUD | Read-only display of player/objective data and menus |
| Audio | User-gesture initialization and motion-driven sound |
| Tuning | Movement and world parameters in one discoverable location |

These can be small files or functions. Do not implement an entity-component framework, plugin architecture, or global event bus unless an actual need appears.

## Simulation loop

Maintain authoritative simulation position/velocity. Proposed fixed timestep: 1/60 second with bounded catch-up steps; interpolate render positions if useful. Clamp elapsed time on resume, clear input on blur, and avoid replaying seconds of simulation after a hidden tab. If overloaded, preserve responsiveness and report the condition rather than creating an unbounded catch-up loop.

Use time-based damping rather than per-frame multiplication. Movement and collision should behave similarly at different rendering rates. Maintain consistent coordinate systems for rendering, collision, and waypoint distances.

## Collision scope

Static terrain and simplified building colliders are enough. Use a spatial grid or similarly simple broad phase, then swept queries for high-speed movement. Prefer a proven compatible collision/physics library if implementing robust sweeps would dominate the project; verify its APIs and cost before adoption. Do not run complex per-triangle tests against every decorative object every frame.

## Performance strategy

Instance repeated buildings/trees where practical; share geometry/materials; limit transparent layers; use modest shadow coverage near the player; cap rendering resolution; keep distant detail simple. Keep temporary allocations out of the movement hot path. Real-scale regional coverage requires bounded chunk residency and safe collision prefetch before the connected route. Avoid a general-purpose streaming framework; implement the specific loading and origin-rebase behavior verified by the root plan.

Provisional target: responsive 60 fps on the declared desktop test machine at about 1080p. This is a target, not a claim about every laptop or phone. Record actual device/browser, resolution, pixel ratio, and median/p95 frame time over the same flight route. Investigate sustained frames above 33 ms, visible hitches, or growing memory before adding scenery. Tune quality downward before hiding the issue with a faster test machine.

## Persistence and extensibility

Persist user settings locally if straightforward. Route progression can be session-only. Future saved games need a separate versioned design; do not build that now. Keep flight tuning and world destinations data-driven enough to change, but do not prebuild the future economy, AI scheduler, or research system.

## Build record

Provide actual install/dev/build commands matching the selected toolchain, asset/license notes, controls, current limitations, and a concise test report. Keep these distinct from this design package's proposed choices.
