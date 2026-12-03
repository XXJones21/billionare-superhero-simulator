# 03 — Tower workshop and CEO ↔ Hero interaction

Status: IMPLEMENTED in build 0.4; user acceptance received: suit up, fly around, return and remove the suit all work. All six steps below are built. User direction October 1, 2026: finish the two SF review tasks, then use a landmark skyscraper on Market Street as the fictional company's penthouse workshop/base; subsequently proceed through all of 03. This slice precedes the larger peninsula estate journey.

## Site and original fiction

Implemented reference: **One Market Plaza / Spear Tower**, at the waterfront end of Market Street. The user accepted the proposed direction and requested all six implementation steps. **Foundry Tower** remains a working fictional name. No real tenant or actual penthouse layout is depicted.

- Source footprint: `201006.0001309:0` in the current SF snapshot, approximately 1,877 m².
- Footprint centroid: local X 658.604 m, Z −148.588 m; approximately longitude −122.39450915, latitude 37.79330097. These are derived from the imported footprint, not a surveyed control point.
- Source median height: 172.41 m. [Council on Vertical Urbanism / Skyscraper Center](https://www.skyscrapercenter.com/building/spear-tower/2625) lists Spear Tower at 172 m and 1 Market Street. These are different height definitions; agreement only rules out a gross height error.
- [Property brochure](https://1marketplaza.com/pdf/OneMarketPlaza_Brochure_10.2025.pdf) identifies the tower's position in the Market/Spear/Mission block and its waterfront setting. Use as geographic context; build an original interior and silhouette treatment.
- Preserve the real street grid and distances. Use a named authored overlay linked to the source building ID; retain the raw geographic snapshot and replacement provenance.

## Implemented increments

1. **Tower destination:** registered Foundry home terrace, original crown and approach markings; original source part ID and raw snapshot retained. Survey roofs and playground remain explicit development scenes.
2. **Walkable penthouse:** original office/lounge, workshop, and open terrace fit the footprint. Shared floor triangles and matching rotated solid walls/rails/furniture replace the top volume without blocking the interior. Wide doorways and takeoff headroom are tested.
3. **Equipment separate from locomotion:** CEO, equipping, Hero and unequipping states live in the player layer. CEO keeps walking/jumping; powered flight, rolls and suit instruments require equipment. Landing preserves equipment.
4. **Useful station:** V starts a grounded nearby interaction; visible progress, atomic completion, repeated-input suppression, pause freeze, cancellation and safe restart are implemented.
5. **Complete tower loop:** office → station → equip → terrace → launch → city → terrace landing → station → unequip → office. Remote/midair unequip is blocked; recovery returns to a civilian office spawn.
6. **Physical presentation:** original robot arms, armor silhouettes, gauntlets, servo and completion cues. Independent sound/motion preferences preserve the state flow. Neutral facility/station coordinates support later gear implementations; enhancement remains separately designed.

## Implemented interaction

The default page and `?world=tower` start in the CEO office. Walk straight through the doorway to the assembly ring. V starts a 3.2-second equip or 2.4-second removal; B, jumping, moving 0.6 m from the starting position, or leaving the grounded station cancels to the previous stable equipment state. Pause freezes progress and mutes audio. Repeated V does not queue or reverse a sequence. Completion grants/removes equipment atomically. F launches only in Hero Mode; landing keeps Hero Mode. R/recovery returns to the office as CEO. Explicit `?world=sf` and `?world=playground` remain equipped development starts.

The footprint-linked overlay has a 50 × 32 m floor, office/lounge, workshop and open terrace. Floor triangles are shared with collision; rotated walls, rails, glazing, furniture and fixed robot mounts have corresponding solid boxes. Robot arms and armor are cosmetic procedural animation. First-person gauntlets and the aviation HUD communicate Hero Mode. Sound and assembly motion can be disabled independently without changing the state rules. The map exposes neutral facility/station coordinates for future equipment types; only the technology station is implemented.

## Acceptance checklist and evidence

- Five complete tower cycles without reset, with separate automated and user observations.
- No CEO flight or aerial rolls; walking/jumping and pause still work. Hero landing never unequips.
- No flight ability before the transition completes; no midair/remote unequip. Cancellation, repeated input, pause/resume and restart cannot leave contradictory equipment/HUD states.
- Roof/terrace support, doorways and interior walls match rendered geometry; no inherited solid tower blocks the interior. No walkable opening falls through an unloaded floor.
- Both equipped and civilian safe spawns; no reset loop. Clear feedback when a station is unavailable.
- Repeat the SF performance route with the tower overlay; record geometry/collider and memory changes before adding robot polish.
- Update living design screenshots, status and evidence together. Run typecheck, simulation tests, build, relevant browser checks. No combat, economy, backend, publishing or wider-region work in this slice.

## Recorded result — October 1, 2026

- Five complete browser cycles passed without reset/recovery, with five safe terrace touchdowns and no page errors; `docs/evidence/tower-cycles.json` retains 40 checkpoints and final CEO state. Normal keyboard/mouse input and actual physics were used; no teleports.
- Typecheck, 62 simulation/unit tests, production build, and all 13 browser tests pass. A nested-path production smoke covers both default CEO entry and equipped survey flight plus packaged documentation.
- Before robot presentation, a production SF route with the overlay passed: 247.4 seconds / 3.23 km, p95 frame 8.7 ms, 49 colliders and 64 renderer geometries. Before/after presentation measurements are recorded in the implementation report.
- Actual office, assembly and terrace screenshots inspected and included in living design revision 004. The user subsequently confirmed the complete loop works well; detailed art/sound tuning remains open.

## Scope kept separate

The peninsula estate remains a later real-distance destination. The downtown penthouse is the initial workshop/base for the equipment loop, not a reason to compress or silently cancel regional coverage. Street access/elevators, fully furnished offices, portable suit delivery, save games and vigilante implementation can follow after the small loop works.
