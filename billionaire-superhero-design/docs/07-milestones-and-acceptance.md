# 07 — Build sequence and acceptance

Current execution status is in root `plans/README.md` and `docs/IMPLEMENTATION_REPORT.md`. M2 now requires real geographic data at real-world distances with staged coverage; a synthetic playground does not satisfy that gate. Itch.io-specific limits must be recorded independently of gameplay acceptance and must not block continued development.

No time estimate is a commitment. Complete in small playable increments, keeping the app runnable.

## M0 — Runnable scene

Deliver development/build scripts, a simple ground plane, first-person view, input capture, pause, resize, and useful startup errors. Pass when a new developer can follow the recorded commands and move/look without console-breaking errors.

## M1 — Flight playground

Deliver walking, launch, hover, thrust, boost, braking, and landing in a simple scene with a pad, wall, and a few towers. Tune here before worldbuilding. Pass when a player can repeatedly launch, stop in air, descend, and land without reset being the normal landing method.

## M2 — Connected Bay Area route

Deliver mansion, terrain/coastline, downtown, company tower, and destination markers. Add home-to-office-to-home objective. Pass when the entire journey is continuous and both destinations can be reached and landed on through normal control.

## M3 — Feel and presentation

Deliver speed/altitude HUD, strong landmark visibility, basic sound, sensible atmospheric depth, and comfort controls. Pass when speed and braking read clearly with cosmetic effects enabled or disabled.

## M4 — Handoff candidate

Complete critical checks below, fix progression blockers, document actual performance and limitations, and provide a runnable build. Optional scenic details do not outrank collision or input failures.

## Functional checks

| Check | Required observation |
|---|---|
| Fresh load | Controls are clear; clicking enters play; no invisible input prerequisite |
| Ground traversal | Walk around both destinations without falling through surfaces |
| Launch | Clears the pad consistently without oscillating grounded/airborne state |
| Hover | Releasing input predictably settles; no unexplained fall |
| Boost and brake | Clear acceleration, bounded speed, readable stopping distance |
| Steering | Diagonal input is bounded; vertical look does not corrupt ground movement |
| Landing | Slow touchdown works; fast collision does not count as a clean objective landing |
| Thin wall at boost | Character does not tunnel through a building at nominal or reduced frame rate |
| Surface collision | Walls/roof edges stop or slide movement without embedding the character |
| Round trip | Home → company → home completes and free flight remains available |
| Recovery | Water, bounds, and reset return to a safe pad without repeated death/reset loops |
| Focus loss | Escape/tab switch clears held input, pauses, and resumes without a huge physics jump |
| Display changes | Resize and quality changes do not break aim, HUD, or controls |
| Comfort | Reduced motion retains all gameplay feedback needed to land |
| Unsupported platform | Helpful message instead of a blank screen or inaccessible controls |

## Focused automated checks where practical

Check time-step consistency over equal simulated time; braking cannot accelerate or reverse velocity; input combinations do not bypass acceleration limits; swept collision catches a thin obstacle at boost speed; objective landing requires support and safe speed. Use deterministic setup and tolerances. Do not write snapshot tests for every decorative mesh.

## Short human playtest

Ask someone to take off, fly to the tower, land, and return using only on-screen help. Observe where they lose orientation, overshoot, or need an explanation. Then ask: would they voluntarily fly the route again; did mistakes feel understandable; which part felt most like controlling a powered suit?

First-trip ease and long-term mastery are different measurements. Simplify confusing controls before adding more tutorial text.

## Performance check

Record a repeatable round trip on the actual available device, including downtown low flight and both landings. Record frame timing and visible stalls. If no browser/device test can be run, mark those checks unverified. A successful build is not proof of enjoyable controls or adequate frame rate.

## Done means

A new player can complete the round trip, intentionally hover and land, recover from a mistake, and continue exploring. Source and run instructions are available, important checks have recorded outcomes, and known limitations are explicit. Combat and the business simulator are not required for this milestone.
