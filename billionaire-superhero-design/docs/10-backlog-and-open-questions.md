# 10 — Backlog, open questions, and change log

Latest confirmed decisions override older temporary answers: real Bay Area geographic data and real distances, staged coverage, Anthem-inspired technology path first, and one shared map for future enhancement/vigilante approaches. After reliable flight, a bounded tech-weapons probe is the next proposed technical experiment. Itch.io is a target rather than a ceiling; document limits and continue. The first implementation increment is the synthetic movement playground in the root project.

## Priority 0: first playable

- Input, first-person movement, launch, hover, cruise, boost, brake, land.
- Solid collision and safe reset.
- Mansion terrace/workshop, company rooftop, connected compressed landscape.
- Destination HUD and round-trip objective.
- Pause, focus handling, comfort controls, run instructions, verification.

## Priority 1: polish after the route works

- Better sound and suit embodiment.
- Terrain and skyline refinement; clearer visual approach cues.
- Optional flight challenge and a few additional landable roofs.
- Measured quality settings and performance improvements.
- Very limited contextual executive dialogue.

## Later experiments, chosen with the user

- Gamepad or touch controls; third-person option.
- One office obligation versus one hero activity.
- One small crime encounter.
- One meaningful upgrade and a maintenance/recovery consequence.
- More detailed interiors or regional landmarks.

## Deferred full-game systems

Businesses, staffing, schedules, sleep/recovery, research, physical training, biotech, crime generation, investigation, secrecy, reactive antagonists, damage cleanup, month-long campaign, boss combat. No multiplayer plan has been requested.

## Questions that should not block the first build

| Question | Temporary working answer |
|---|---|
| Exact mansion location? | Fictional peninsula hills near Palo Alto |
| Geographic accuracy? | Confirmed real-world distances and geographic source data, with staged coverage and disclosed approximations |
| How realistic is flight? | Assisted control with momentum and readable stopping distance |
| Mobile support? | Desktop first; confirm mobile priority before designing touch input |
| What does the suit look like? | Original minimal placeholder design |
| Exact art style? | Stylized forms, warm/cool contrast, atmospheric depth |
| Which company's name or CEO? | Fictional placeholders; naming later |
| Does the executive know the AI secret? | Undecided; irrelevant to initial flight |
| Can ordinary firearms remain lethal late-game? | Undecided; belongs to combat design |
| Actual day length and failure rules? | Undecided; test daily loop before locking them |

## Risks and responses

**Scope inflation:** Use the route as the gate. A new feature must help flight, orientation, landing, or verification to enter the first milestone.

**Empty scale:** Compress travel and make destinations legible before adding more land.

**Floaty or nauseating controls:** Tune acceleration/braking and stabilize camera before adding postprocessing.

**High-speed collision bugs:** Build the thin-wall test early, not after the city is decorated.

**A generic city instead of the Bay:** Prioritize shoreline, peninsula-to-downtown transition, hills, skyline, and Market-inspired corridor over sheer building count.

**Mistaking a desktop demo for broad browser support:** Record the actual test device and leave unsupported platforms explicit.

## Change log

2026-10-01 — Initial design package compiled from the workshop conversation. Latest user direction prioritizes a simple Three.js powered-flight prototype connecting a Bay Area mansion and Market Street company building. Full simulator retained as future context. Numerical tuning and world layout supplied as provisional implementation defaults.

## Suggested implementation status record

After each milestone, add: date; milestone; working behaviors; actual test evidence; unresolved issues; changed design assumptions; next concrete task. Do not mark a behavior complete solely because a function exists for it.
