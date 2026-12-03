## Current continuation · 0.8.4 · selected art and paged phone

The user selected graphic industrial and authorized implementing it in the penthouse, estate and phone. The first geometry/material pass and six real phone pages are implemented. L remains live, contextual events open on Today, and saves/time controls are under Settings. Native icons, keyboard tab navigation, bounded scrolling and live need meters replace the long scrolling interface. See the latest implementation report for verification. Next human review: interior readability, phone clarity and first-review pacing; staff presence and a mid-meeting beat remain future work.

---

## Current continuation · 0.8.3 · live rooms

The latest user feedback supersedes the paused-phone and instant-meeting assumptions below. Implemented: L captures UI without pausing the world; a due-event card and immediate choice section; Foundry elevator to boardroom, studio and dining lounge; collision floors and seat/stand interaction; live meeting attendance with a once-only decision; live room study/meals; interruption on departure/reload. Escape/focus loss and loading holds retain safe pauses. C alone descends. Oakland is scenery-only; North Beach receives the optional survey, preserving semantic save IDs. SF and the established estate corridor remain playable.

Art studies and initial phone/HUD components are in the living document and `docs/ART_DIRECTION.md`. Human style choice and meeting pacing remain open. No NPC/voice scene or physically moving elevator shaft is claimed. Actual checks are in the top of `docs/IMPLEMENTATION_REPORT.md`.

Next: human walkthrough of 09:00 attendance and five-real-minute review; choose a style; add one meaningful mid-meeting beat and staff presence before expanding the week. Existing preparation skips remain explicit; do not reinstate an implicit pause merely to make UI tests deterministic.

---

# Plan 008: Live one connected week as CEO and hero

## Status and intent

- Status: SINGLE-DAY FOLLOW-UP IMPLEMENTED — build 0.8.1; ordinary-input Monday and reload passed; human clarity/pacing pending. All nine original gates have bounded implementations. October 1 human feedback found unclear work arrival and inactive survey destinations; the next acceptance gate is one understandable Monday, specified below. Automated evidence does not establish that experience. Numeric tuning and night readability remain provisional.
- Priority: P1. Effort: L, delivered in the small stages below. Change risk: medium; clock migration and save consistency are the main risks.
- Category: direction / next playable life-and-business slice.
- Planned October 1, 2026 against local build 0.7.0. No Git repository is present (`git rev-parse --short HEAD` fails); use the source SHA-256 baseline at the end for drift detection.
- Depends on the existing 04–07 world, two facilities, equipment, journey and bounded incident loop. Its new human acceptance is still pending; preserve that playable version during implementation.
- User request: discuss a seven-day business/life schedule inside 24-hour days, including tiredness, hunger, net worth, ego and public opinion. The latest request integrates this plan into the living document and makes a day/night cycle and clock the first implementation step. The user subsequently authorized implementation through 08.9 and debug time manipulation. Build 0.8 implements that bounded scope while retaining 700 km/h boost and the legacy 07 mode at ?life=0.

The intended result is a fictional founder with one continuous body and calendar. Sleep, meals, executive commitments, discretionary engineering and hero activity consume the same finite time. Capable staff provide credible alternatives to personal attendance. The week should create consequential choices without making every meal or meeting a repetitive task.

## October 1 playtest revision: make one day understandable

**Original planning review; subsequent implementation status is recorded below.** This revision takes priority over expanding the authored week. Keep the weekly simulation underneath, but teach and validate one Monday before adding more weekly content. The user requested contextual needs/actions, a CEO phone and suited HUD, clearer daily purpose, longer views with basic LOD, and a temporary sky. Specific story beats and distance bands below are proposed defaults, not implemented features or user-approved tuning.

### Verified gaps in build 0.8

- At 07:40 the 09:00 appointment is unavailable (`src/simulation/Schedule.ts`, `Simulation.preview`). At 12× that leaves 6 minutes 40 seconds of real time with no ordinary prepare/wait-until action. `JourneyController.step` changes to RETURN_HOME after a safe Foundry landing, and `HUD.update` follows that route phase, competing with the business day.
- `LifePanel.update` exposes a clock, while hunger, fatigue, commitments and most decisions live inside one large modal. Activity markers are floor labels. The interface does not clearly guide landing → suit removal → office interaction or explain the nearest useful action before attempting it.
- `HUD.nextDestination` changes only a waypoint. Survey roofs have no visit/scan/result state. They are exploration destinations today, not functioning missions.
- `Simulation.ensureWeek` first offers an incident on Tuesday at 15:00. `respond()` starts the 150 physical-second encounter immediately; `App` positions drones near the estate. Accepting from Foundry spends the encounter allowance traveling about 25 km.
- Capacitor II has a real weapon effect. Preventive maintenance currently only spends money; rescue sensors currently change valuation/board confidence without granting a sensor mechanic. These should not lead the introduction as though their names already describe working abilities.
- Regional camera distance is **4,500 m**, set by `App.ts`; the 1,800 m value in `CameraRig` is overridden. Fog is 1,100–3,200 m; detailed streaming targets 2,000 m with at most 36 resident cells (`RegionStreamer`). Increasing the camera distance alone cannot show unloaded cities. `DayNightCycle` changes a flat background color, fog and lighting; no skybox is present.

An independent read-only subagent confirmed the gameplay gaps. Root review corrected its initial 1,800 m camera finding using the regional override. This was a focused gameplay/presentation review, not a security, dependency or measured performance audit. Existing tests check state correctness and debug advances, not an ordinary-input, coherent first day.

### Proposed Monday: one visible cause-and-effect loop

| Window / trigger | What the player does | What makes it worthwhile |
|---|---|---|
| 07:00, estate | Read a short phone briefing, eat if desired, select today's priority | Understand the 09:00 review, one project opportunity and the next physical destination |
| Early Foundry arrival, including 07:40 | Land, remove suit, follow the office cue; review the proposal or choose “Prepare until 09:00” | Arriving early produces a useful choice instead of an empty wait or return-home instruction |
| 09:00 strategy review | Attend or delegate; choose whether to commission the existing capacitor project | See the named lead, $350k company/lab cost, six engineering work hours and promised weapon effect; keep allocation distinct from an already-approved budget |
| Late morning, flexible | Accept one Oakland roof inspection; fly, land, explicitly scan/check and receive a short report | A selected destination becomes a task with an observable result. The base suit can perform it; it is not gated behind an afternoon upgrade |
| Midday / afternoon | Eat or use a purposeful preparation block; staff work continues while away | Clock and needs matter without requiring several minutes of empty real-time waiting |
| Project ready, approximately 16:00 if commissioned at 10:00 | Receive a delivery notice, inspect the upgrade, optionally run a bounded field test | The business decision changes something the player can actually use |
| A clearly announced Monday response opportunity | Respond personally or send specialists; travel before the local encounter timer begins | Exercise a real time/priority choice. Do not require success or personal response to finish the day |
| Evening | Read a short debrief, choose whether to share credit, return home, eat/rest and sleep | Explain commitments, discoveries, project output, money, needs and audience reactions; carry outcomes into Tuesday |

These are flexible beats, not mandatory hourly rails. Avoid stacking the rooftop task and combat outing into a compulsory checklist. Delegation, refusal, late arrival and failure must each yield a clear next step. If the player declines the upgrade, retain a usable base suit and a valid day conclusion. Keep the current 30–45 minute day target provisional and measure actual play; do not stretch the day with forced waiting to hit a number.

### Ordered follow-up gates within 008

Current implementation: **A–D built in 0.8.1; F automated Monday/reload acceptance passed, human clarity/pacing pending; E built in 0.8.2, with the isolated rendering review recorded in the implementation report.** The directions below describe the acceptance contract. The user separately authorized visual gate E after the Monday build.

**A — Daily guidance and useful early arrival (P1, M effort, medium risk).** Add a small persistent day-progress model, separate from the optional commute challenge. Track semantic outcomes rather than UI clicks. Show one current objective, why it matters, its destination and the next commitment. A safe Foundry landing should lead to the assembly bay, then office, not automatically redirect the day's waypoint home. Add “prepare until appointment” through the shared chronological resolver, with finish time, needs/conflict preview, interruptions and cancellation semantics. If already late or delegated, offer the corresponding next action. Preserve free exploration and explicitly opt into the old commute challenge.

Implementation touchpoints: `src/simulation/Simulation.ts`, `Schedule.ts`, `SaveGame.ts`, `LifeRuntime.ts`, `src/objectives/JourneyController.ts`, `src/ui/HUD.ts`. Use stable completion IDs like the existing `once`/ledger patterns. Validate and migrate added save fields without resetting existing progress; an older midweek save should get relevant guidance, not be forced back through Monday.

Acceptance: arrive at 07:40 with ordinary flight input, read the next action, remove suit, walk to the office, prepare and attend at 09:00 without debug time. Repeat with delegation and late arrival; no dead end, duplicate reward, automatic departure instruction or swallowed interruption. Add deterministic boundary/save tests and a browser route test.

**B — Contextual actions, CEO phone and suit interface (P1, M effort, medium risk).** Reuse one semantic view of activities, eligibility, agenda and outcomes for both presentations. CEO mode opens a simple readable phone with Today, Messages, Company and Personal pages. Hero mode presents those same relevant data as suit panels alongside flight instruments. Always expose a compact clock, next commitment/current objective and restrained hunger/fatigue indicators; surface threshold changes without repeatedly interrupting flight. Keep net worth and reputation details in the phone/panels, with concise causal notices when they change. Near dining, bed, office or equipment station, show the useful action and time cost; show a plain reason when unavailable. Remote UI access must not bypass physical action requirements. Keep existing movement bindings and avoid conflicts with roll controls. Settings/debug remain separate from everyday tasks. A flat phone-shaped UI is sufficient initially; a modeled hand/phone is not required.

Acceptance: normal-input interactions at every activity anchor in each equipment state; contextual prompts match actual eligibility. Switching modes preserves current objective/selection and never settles an action twice. Verify narrow layouts, keyboard access, pointer lock, focus-loss pause, panel dismissal and readable needs during flight.

**C — One meaningful roof task and fair response travel (P1, M effort, medium risk).** Add exactly one authored Oakland inspection with offered/accepted/in-progress/completed/declined state, explicit interaction and a report useful to the afternoon briefing/field-test choice. Label other survey points “Exploration destination” until content exists. Display the task boundary and completion feedback; do not reward an accidental fly-by. Keep mission rules separate from geographic destination data. Add a Monday response opportunity using existing drone mechanics, with offered → traveling → encounter → result phases. Show a calendar response deadline and destination before acceptance. Start the 150 physical-second encounter at a defined local activation boundary, not when accepting remotely. Latch activation so leaving/reentering cannot reset it; define late arrival, abandonment, delegation and reload behavior. Response timing must account for real distances and the current calendar rate.

Acceptance: scan only at the correct roof in the required landed state; leaving interrupts explicitly; completion/report survives reload and cannot be farmed. Accept a response at Foundry, fly the actual route, then receive the full encounter allowance on entry. Check late arrival, repeated boundary crossings, success, failure, delegation and reload without duplicate outcomes. Verify travel skips cannot bypass location eligibility.

**D — Visible project payoff and a day conclusion (P1, S–M effort, low/medium risk).** Lead Monday with Capacitor II, which already changes gameplay. Keep its real staff calendar and spending rules. Notify delivery and explain the actual effect with an optional repeatable test; clearly distinguish “ready,” “installed” and “tested” if installation is introduced. Do not silently add research trees or durability systems. Defer maintenance/sensor actions from the introductory flow until useful consequences exist, or label their current effects accurately. Build a day recap from recorded events: attended/delegated/missed commitments, inspection result, project output, company spending, needs and separately informed audiences. Sleep carries these outcomes forward rather than resetting a scorecard. Add concrete work-block purpose or use explicit preparation; avoid presenting the current ego-only research action as technology progress.

Acceptance: commission → leave → staff complete → inspect visible effect → recap → sleep → reload, with exactly one cost and delivery. Also finish a day with delegated meetings, declined project and unsuccessful/declined response. No objective requires unavailable content or success to permit recovery.

**E — Longer regional views and temporary sky (P2, M–L effort, medium risk).** Prototype three presentation bands: existing detailed/collidable near world at roughly 0–2 km; simplified building masses/terrain at roughly 2–8 km; coarse coastline, hills and recognizable skyline silhouettes toward a provisional 20–30 km visual horizon. These are experiment ranges, not a coverage or performance guarantee. Generate coarse geometry from available geographic data, label missing/placeholder landmarks honestly, and preserve attribution. Do not load all full-detail cells farther away. Far representations are visual-only, bounded and integrated with the shared origin shift; approaching them must still load real collision through existing guards. Hide/transition proxies when detailed cells replace them and use hysteresis to avoid repeated switching. Retune fog and camera clipping together after the coarse layer works. Record any actual Three.js/hosting limit before changing intended scope.

Use a temporary gradient sky dome with sun/moon cues and restrained cloud shapes, driven by the existing day/night clock; a static daytime panorama would conflict with night. Keep it presentation-only and camera-relative, with readable landing contrast. Files likely include `RegionStreamer.ts`, a new coarse-world presentation module/data-generation helper, `App.ts`, `DayNightCycle.ts` and regional tests. Keep physical streaming safety and flight tuning unchanged; do not expand geographic coverage in this task.

Acceptance: same-viewpoint captures toward Oakland/SF in daylight and night; near/far handoffs during 700 km/h travel and origin shifts; missing coarse data degrades to the existing safe near world. Compare repeatable isolated routes with LOD on/off for frame-time median/p95/max, draw calls, triangles, loading holds and peak/steady resident resources. Near resident cells remain capped at 36; far memory must stop growing on repeated routes. Record chosen budgets and measured results before accepting distance ranges. Do not claim measured performance from visual inspection alone.

**F — Ordinary-input Monday acceptance (P1, follows A–D; include E in visual handoff).** Extend `tests/e2e/life.spec.ts` or a dedicated first-day spec, using the existing normal-input regional route helpers. Complete wake/brief → early office arrival → business choice → meaningful outing → return/debrief → sleep using player actions and ordinary activity skips, without debug rates, direct state injection or teleportation in the acceptance run. Separate deterministic edge-case fixtures from this end-to-end evidence. Record real play minutes, travel, menus, time skips and purposeless waiting; seek human confirmation that the player can tell what to do, why and what changed. Passing state tests alone does not close this gate.

### Verification, scope and handoff

Future implementation must run `pnpm typecheck`, `pnpm test`, `pnpm build` and relevant browser specs after each gate (exit 0). Run `pnpm test:e2e` for the complete handoff. Follow `src/simulation/Simulation.test.ts` for deterministic chronology/ledger tests and existing Playwright tests for actual input; preserve legacy `?life=0` and earlier flight scenes. Update the living HTML and `docs/IMPLEMENTATION_REPORT.md` with implemented vs. planned status and actual evidence during that implementation. Packaging is only required for a new release handoff; no upload is authorized here.

This planning session changes only this plan and its index; no new browser playtest, performance measurement or test pass is claimed. No Git baseline exists; inspect the named symbols and current build 0.8 source before implementing. The A–F follow-up overrides the historical restriction on visual-distance work only for E's bounded LOD/sky probe. Preserve real-world distances, fixed physics, 700 km/h boost, separate simulation/input/rendering/tuning, existing saves and `.venv`. Do not add more weekday content, audiences, currencies, enemy types, city coverage or needs until the single day is readable and its decisions have tangible outcomes.

## Source direction and CEO references

`billionaire-superhero-design/docs/08-future-simulator.md` explicitly proposes 24-hour days, seven days per week, consistent advancement during sleep, staff working during absence, useful delegation and a daily loop before a month-long campaign. `docs/09-characters-and-humor.md` in that package establishes a fictional ego-driven founder, a capable accommodating executive, and comedy from decisions rather than forced incompetence. `docs/01-vision-and-decisions.md` preserves earned mastery and a shared world.

The package uses real tech moguls as satirical references; the inspected files do not contain verified individual weekly diaries. Musk and Zuckerberg are references named by the user in the conversation. The following are fictional composite management styles, NOT claims about any real individual's psychology, schedule, finances or health:

- Founder-engineer: favors engineering reviews, prototype demonstrations and ambitious technical promises; temptation is personally taking over every decision.
- Platform builder: favors product strategy, user/community sentiment and public positioning; temptation is treating reputation as a number to optimize.
- Delegating operator: favors capital allocation, hiring capable leads and reviewing results; tension is accepting less personal credit and relinquishing control.

These are calendar emphasis and player-expression options, not locked classes. Start with one composite protagonist and company. Named real-CEO biographies/research and additional playable executives are outside this slice.

## Core player loop

Wake and review the day → eat/prepare → attend, delegate or renegotiate business commitments → allocate staff and money → train, build or fly → respond to an incident or keep a prior promise → handle public/business consequences → eat, recover and plan → sleep into the next day.

The estate supports bed, kitchen and private briefing/engineering decisions. Foundry supports executive review, staff/project decisions and public/company obligations. Use simple walk-up interactions in the existing rooms; cinematic interiors and elaborate meeting minigames are not prerequisites. Remote calls are valid where an appointment permits them. In-person presence matters only for appointments that explicitly require it. Do not force the 25 km commute every day.

## Time model and pacing hypothesis

Target a typical day at approximately 30–45 real minutes after routine activity skips, subject to the user's pacing preference. Proposed initial calendar rate: **12 game seconds per real simulation second**, or one game hour per five real minutes. A completely unskipped 24-hour day would take 120 real minutes; eight hours of sleep plus nine hours of routine meetings/meals/planning leave seven hours of direct play (35 real minutes), plus decision-interface time. This is a budget example, not an invariant day length. A player spending every waking hour flying can have a longer session.

- Geographic meters, movement acceleration, collision, suit assembly seconds and projectile lifetimes remain at existing physical speed. Scale the calendar, never Rapier dt or the flight controller. A three-minute flight spends roughly 36 calendar minutes at this setting; appointment estimates must use that conversion.
- The calendar advances whenever active world simulation runs, even when no incident has been accepted. Midnight does not reset needs, ownership, incidents, promises or project work.
- Escape, focus loss and streaming safety holds freeze all simulation clocks. Do not punish network or hardware stalls. Closing the app does not advance the world offline in this slice.
- Bed, meals and routine work request explicit time advances through the same chronological event resolver. No independent `clock += hours` shortcuts. Settle work, deadlines, hunger, fatigue, events and expenses consistently during these skips.
- Show action duration, destination, resource costs and known overlapping commitments before confirming a time-consuming action. Safe planning screens may pause; waiting for a genuine in-world activity advances time.
- Stop a skip at an opted-in interruption or consequential decision; show the event and remaining duration. Do not replay hundreds of overdue notifications after sleep. Routine news gets an end-of-block summary.
- Appointment time is expressed in calendar minutes; combat seconds stay physical. Convert the existing demo's 150-second incident / 180-second board countdowns into deliberately authored calendar windows rather than blindly multiplying or mixing units. A discrete incident can retain a physical encounter countdown while the surrounding calendar continues, but that clock must be labeled and paused consistently. Keep the legacy 0.7 probe available for regression.

## A complete example weekday (24 hours)

| Game time | Hours | Typical activity | Player decision |
|---|---:|---|---|
| 23:00–07:00 | 8 | Sleep | Full rest, shorter sleep or a late patrol with tomorrow's cost visible |
| 07:00–08:00 | 1 | Breakfast, personal preparation, executive briefing | Set priorities; automatic breakfast may be combined with briefing |
| 08:00–09:00 | 1 | Commute or remote preparation | Travel, take a permitted remote call, or delegate |
| 09:00–12:00 | 3 | Main executive block | Make one substantial product, staffing or funding decision |
| 12:00–13:00 | 1 | Lunch / working lunch | Eat, meet a lead or preserve an uninterrupted project block |
| 13:00–15:00 | 2 | Follow-through and team review | Confirm authority, budget and deliverables; staff continue independently |
| 15:00–18:00 | 3 | Flexible engineering, training or hero work | Personally test equipment, help a project, or respond to an incident |
| 18:00–19:00 | 1 | Dinner / recovery | Recover while reviewing consequences; no meal minigame |
| 19:00–22:00 | 3 | Patrol, investigation, social/public event or free time | Choose where to spend attention; not every evening requires patrol |
| 22:00–23:00 | 1 | Return, maintenance, tomorrow's briefing | Set overnight jobs and decide whether to overrun bedtime |

Hours sum to 24. Blocks are a suggested plan, not rails. Skipping, moving or delegating a commitment changes outcomes; it does not stop free movement. Declining a routine activity should not create a contrived emergency.

## Seven-day business/life rhythm

| Day | Business anchor | Hero/life opportunity | Main tension / visible result |
|---|---|---|---|
| Monday — set direction | Strategy review; approve the week's discretionary budget and two project priorities | Baseline suit test; choose one local responsibility | Commit to a feasible week; priorities displace one another |
| Tuesday — build | Engineering/product review; resolve one bottleneck | Field-test a component or investigate an incident | Personal intervention versus giving an engineering lead authority |
| Wednesday — people | Staff/partner meeting; staffing or retention decision | Lighter patrol, training or protected personal time | A public win can coexist with an overworked or ignored team |
| Thursday — visibility | Product demonstration, press engagement or community event | A competing rescue opportunity | Keep a public promise, send a qualified replacement, or explain absence |
| Friday — accountability | Board/finance review; results and next week's funding | Optional evening patrol | Evaluate cash, project progress, delegation and promises together |
| Saturday — personal agency | No mandatory office day; optional review and preauthorized staff work | Long investigation, hobby, social commitment or engineering experiment | Exploration and ambition compete with recovery |
| Sunday — recover and prepare | Brief optional planning with the executive | Rest, relationships, repairs and next-week scheduling | Start Monday prepared, or knowingly carry fatigue and unfinished work |

This is a seven-day life with a business rhythm, not seven identical eight-hour office shifts. Staff operate on declared work calendars. Automated fabrication may run overnight; employees are not silently on duty 24/7. Start with one substantive business choice per weekday, two or three authored incident opportunities across the week, and room for discretionary patrol. Do not require a bespoke mission for every day or instant crime escalation when the player sleeps.

## Metrics: visible consequences, distinct meanings

All values below are game tuning hypotheses, not models of real biology or financial forecasting.

### Fatigue and hunger

- Fatigue: 0 rested → 100 exhausted. Initial hypothesis: awake +4/hour, strenuous field activity +2/hour additional, sleep −10/hour, all clamped. Use the active calendar duration, not frame count. Carry fatigue across days. Show named states and explain activity-duration penalties; no forced random crashes, hidden aim drift or arbitrary loss of flight control.
- At fatigue above 60, personally performed analysis/training jobs take up to 25% longer, smoothly reaching the cap at 100. Staff job durations are unaffected by the CEO's tiredness. Do not change accepted flight tuning. A late patrol has tomorrow's opportunity cost, without invalidating piloting skill.
- Hunger: 0 satisfied → 100 ravenous. Initial hypothesis: +8/hour awake, +3/hour asleep; a proper meal returns it to 15, a snack reduces it by 20. At hunger above 80, add +1 fatigue/hour awake. Recompute at event boundaries, including a meal during a long activity.
- Meals are readily available at both bases; automatic chef-prepared breakfast or a working lunch trades calendar time, not tedious shopping. Money for an ordinary meal is immaterial to this protagonist. No calorie/nutrient simulation, starvation death, caffeine inventory or toilet meter in this slice.
- Convey state primarily through the briefing/status screen and threshold warnings. Keep the flight HUD readable. The player should spend more attention deciding when to rest than clicking a food bar.

### Money, net worth and the company

Display separate balances:

1. **Personal liquid cash:** usable for personal expenditure or a deliberate founder contribution.
2. **Company cash:** operating resources controlled by business authorization; it is not the CEO's wallet.
3. **Approved discretionary/lab budget:** an earmark/remaining spending authority within company cash, not another pool to add to wealth.
4. **Net worth:** personal cash + ownership fraction × company equity value + other personal assets − personal liabilities. Company cash is already reflected in the firm's equity value; do not add it to net worth again.

Illustrative fictional start: $20M personal cash + $7.9B company stake + $100M other personal assets − $20M personal liabilities = $8B net worth. The company separately holds $250M cash with $2M of approved weekly lab spending authority. These round numbers are balance placeholders, not real CEO estimates. Start with modeled weekly expenses and authored milestone-driven equity revisions. Do not simulate a stock exchange or invent volatile daily share-price noise.

Research, equipment, repairs and cleanup draw from the correct wallet/budget and appear in a transaction ledger. Budget authorization does not spend cash; a settled purchase does, exactly once. A founder contribution reduces personal cash and increases company cash without automatically minting the same amount of personal wealth again. Staff capacity, procurement and fabrication time keep money from instantly finishing a project. A billionaire should not become inexplicably destitute from a missed lunch or one failed rescue.

Use **board confidence** for internal business accountability, distinct from public opinion. A first company model needs an operating cash ledger, confidence, a product/contract milestone and two staff project slots. Defer broad markets, multiple companies, detailed tax/loans and stock trading.

### Ego

Ego measures self-importance and appetite for recognition, not piloting ability, competence, public affection or a good/evil alignment. Use a 0–100 provisional scale; starting value can be 65 for the ego-driven premise without prescribing every player response.

Public credit, spectacle, taking personal ownership of success and ambitious public promises can raise it. Sharing credit, acknowledging mistakes, accepting qualified advice and anonymous service can lower it. The event ledger shows why it changed. High ego may surface tempting optional personal demonstrations and headline-seeking commitments. It never selects dialogue automatically, forces an unsafe maneuver, blocks generosity or sabotages good delegation. First-slice effects are choices and narrative reaction; do not invent a second morale system just to make the number fluctuate.

### Public opinion

Keep **CEO/company opinion** and **hero opinion** separate. Use provisional 0–100 scores with a short change history. Board confidence remains internal. The public must not automatically link the secret identities because the simulation knows they are the same person.

Visible rescues, recorded collateral damage, broken public promises, credible apologies and product outcomes affect the relevant audience/persona. An unwitnessed deed has no immediate public-opinion gain unless evidence reaches the public. Generic press statements cannot farm unlimited approval; reputation changes have unique source-event IDs and bounded effects. Do not make sentiment decay simply because the player ate dinner instead of patrolling.

An initial local-news digest can show three authored items and explain known causes. Later audience segments (staff, investors, neighborhoods, fans), identity suspicion and culpability evidence are distinct expansions, not hidden sub-meters required now.

## Example of the systems meeting

Thursday 16:00: a product demonstration is scheduled at 17:00. An incident arrives across the bay. The protagonist is tired, has delayed lunch and promised to present personally.

- Attend: preserve the public commitment; dispatch/defer the incident according to its actual stakes. The world need not punish every declined call.
- Delegate with notice: the capable executive can deliver the product review at the stated quality; the CEO's personal promise may still need a public explanation. Company success and personal credit are separable.
- Rescue anonymously: hero opinion only changes if observed/reported; the ego-driven character receives no automatic CEO publicity reward. The company outcome depends on the handoff, not magical knowledge of hero activity.
- Chase both: displayed travel and preparation estimates reveal the risk of lateness. If the player succeeds through skill and preparation, honor both successes. Do not script a failure to enforce the theme.

Friday's review should explain the resulting cash, milestone progress, confidence and opinion changes. Sunday offers a credible chance to repair a strained schedule rather than serving as an unavoidable punishment day.

## Pre-08 integration baseline (historical)

Repo: `D:/Tools/BillionaireSuperheroSim`. Three.js + TypeScript + Vite + Rapier, pnpm. Existing `.venv` is for geographic tools and must be preserved. No Git workflow exists; do not initialize a repository or create a worktree as a side effect of this plan.

- `src/gameplay/DayController.ts`: bounded, session-only incident loop; `day` is a repetition counter, not a weekly calendar. Existing excerpt: `phase:DayPhase='AVAILABLE';seconds=0;credits=0;trust=3;upgraded=false;`. Its `step(dt:number)` returns unless phase is ACTIVE or RESOLVED; `next(context)` zeroes seconds and advances the counter. This must not be relabeled as a complete life simulation.
- `src/app/App.ts`: calls `this.day.step(step)` inside `if (!this.paused&&!loading)` and the fixed-step loop. That gate is the correct place to advance active calendar time. Its input branch owns office actions, incident activation and recovery; separate these responsibilities rather than growing one monolithic controller.
- `src/app/FixedStepLoop.ts`: bounded 1/60 simulation, max catch-up from tuning; dropped wall time is intentional. Keep this physical clock intact.
- `src/gameplay/Weapons.ts` and `src/player/EquipmentController.ts`: physical timers; do not apply calendar compression to projectile lifetimes or assembly animations.
- `src/app/App.ts` currently persists only `bss-settings-v1`; game progress is not saved. A week requires versioned game-state saves with safe recovery and explicit new-week controls.
- `src/ui/HUD.ts`: immediate DOM-driven presentation; separate future calendar/company panels into their own UI module, following existing DOM conventions instead of introducing a framework. Current board/incident deadlines are duplicated in text and must read semantic state/tuning in the new mode.
- `src/world/WorldDefinition.ts` exposes neutral facilities; add activity locations without putting fatigue, ego or business rules in map data. Both existing bases remain useful.
- `src/gameplay/gameplay.test.ts` demonstrates isolated deterministic state tests plus actual Rapier occlusion. Preserve current gameplay, streamed journey and legacy-scene regressions.

## Implementation order: 08.1–08.9

These numbered gates supersede the earlier A–F grouping. All now have **BUILT bounded implementations**. The instructions below remain the acceptance contract; do not infer human acceptance from automated checks. Implement one gate at a time and retain a playable handoff. The first gate is explicitly a clock and visible day/night cycle; saving and the larger simulator must not delay that first review.

For every gate run `pnpm typecheck`, `pnpm test`, `pnpm build` and relevant Playwright checks (`node node_modules/@playwright/test/cli.js test <spec>`), expecting exit 0. Use `src/simulation/*.test.ts` for deterministic rules and `tests/e2e/life.spec.ts` for actual input/lifecycle behavior; extend existing regional tests for loading holds and origin shifts. Update the living HTML and implementation report with exact evidence before marking a gate built. Do not add tests that merely mirror constants.

### 08.1 · Day/night cycle and clock

- Status: BUILT bounded prototype. Depends on: Existing 0.7 flight and regional world.
- Playable handoff: day/night cycle and clock.

1. Add src/simulation/GameClock.ts and tuning.ts. Store monotonic game seconds, deriving week, weekday and HH:MM; start Monday 07:00. Advance only inside App's existing active fixed-step gate, independently of incident acceptance. Start with a configurable 12:1 calendar ratio (one game hour per five real minutes); keep the physical simulation at 60 Hz and boost at 700 km/h.
2. Add a compact clock and time-of-day label in CEO and Hero views, including pause/loading state. Keep any incident countdown separately labeled in real encounter seconds; K's legacy repeat counter must not advance the new calendar.
3. Add a presentation-only DayNightCycle module and explicit environment-light handles to WorldDefinition. Replace the regional world's fixed background, fog color and light intensities through those handles, without scanning arbitrary scene lights or rebuilding geometry. Interpolate dawn, daylight, dusk and night smoothly. Use an authored 06:00 sunrise / 18:00 sunset starting profile, labeled a stylized cycle rather than an astronomical simulation.
4. Keep night roofs, terrain, station signs and landing cues readable with an ambient-light floor and a simple night fill. Keep existing fog distances and streaming budgets. Update directional light position and target together relative to the camera/local origin so rebasing cannot move the apparent sun. Leave legacy regression scenes on their existing lighting unless explicitly testing the new mode.
5. Expose read-only clock state in diagnostics. Provide development-only time presets for screenshots and rollover QA; changing the preset must not create a player reward or live-game time skip. Capture dawn, noon, dusk and night at the same viewpoint plus one night landing. This first gate is session-only; saving, needs and appointment logic start later.

**Acceptance:** Clock tests cover 60 active real seconds = 12 game minutes, midnight, Sunday-to-Monday/week rollover, invalid elapsed input, and rate-independent results. Browser checks cover Escape, focus loss and loading holds freezing both clock and lighting; resumes without catch-up; unchanged flight/collision; a night landing at each base; no lighting jump during an origin shift. Record frame-time/resource comparison against fixed daylight. Human review decides night readability and pacing.

### 08.2 · Consistent time advances and safe saves

- Status: BUILT bounded prototype. Depends on: 08.1.
- Playable handoff: consistent time advances and safe saves.

1. Add Simulation.ts, types.ts and SaveGame.ts around the clock. Resolve stable event IDs in timestamp, priority, ID order; same-time completion settles before deadline expiry. Implement advanceTo through chronological boundaries so skips match ordinary progression without running hours of physics frames.
2. Add an activity preview with duration, finish time and known conflicts. Allow interruption at a consequential decision, preserving remaining duration. Define cancellation and settlement per activity; no duplicate refunds/rewards.
3. Save version, seed, clock, pending events and resolved IDs after authoritative decisions and safe boundaries. Resume as CEO at the last supported home/company anchor with an explanation; never restore blindly into unloaded geometry. Handle malformed/newer saves and denied/full storage without overwriting valid data or stopping play. No offline progression. Provide explicit New Week confirmation and retain the existing 0.7 probe as a regression mode.

**Acceptance:** Compare one long advance with small steps, including simultaneous events and interrupted skips. Verify midnight/save/reload, no duplicate settlement, storage failure, invalid versions, and supported safe-anchor restoration. A canceled preview consumes no time or resources.

### 08.3 · Sleep, food and personal energy

- Status: BUILT bounded prototype. Depends on: 08.2.
- Playable handoff: sleep, food and personal energy.

1. Add Needs.ts and ActivityController.ts with neutral bed, meal and briefing anchors in the existing facilities. Put beds at home and meals at both bases. Show fatigue and hunger in a life panel, using the provisional rates in this plan; threshold notices should not crowd the flight HUD.
2. Implement breakfast/working lunch, one personal work block and sleep through the shared advance resolver. Settle changes throughout an activity, including midnight and threshold crossings. Preserve partial elapsed time on interruption.
3. Apply fatigue penalties only to eligible personal task durations. Never alter aim, walking, flight or staff productivity because the CEO missed lunch. Give each action its duration, costs, result and cancellation policy before commitment.

**Acceptance:** Walk to food and bed using normal controls. Complete wake → meal → work → sleep across midnight. Check needs clamping, overnight carry, skipped-time equivalence, pause/loading freeze and reload during a recoverable activity. Verify flight still reaches 700 km/h at high fatigue.

### 08.4 · Daily agenda and appointments

- Status: BUILT bounded prototype. Depends on: 08.2 and 08.3.
- Playable handoff: daily agenda and appointments.

1. Add Schedule.ts and a separate LifePanel module following the current DOM conventions. Display today, next commitment, location or remote permission, preparation time and expected finish time. Start with one substantive weekday business choice, not a screen full of mandatory meetings.
2. Support attend, eligible remote attendance, authorized delegation, one offered reschedule, and decline. Before commitment, show conflicts and predictable consequences. Keep freedom to knowingly overbook; an accidental duplicate booking is rejected.
3. Convert travel estimates from real-distance travel into calendar time using the selected rate. Mark estimates as estimates and include preparation/landing allowance; retime the estate commute after the 700 km/h change before calibrating them. Do not force an office commute on remote days.

**Acceptance:** Check early/on-time/late attendance, overlapping bookings, allowed versus forbidden remote attendance, one-time reschedule and midnight-spanning appointments. Complete a day using both an in-person appointment and a permitted remote call; skipping sleep must not erase appointments.

### 08.5 · Business accounts, budget and net worth

- Status: BUILT bounded prototype. Depends on: 08.2 and 08.4.
- Playable handoff: business accounts, budget and net worth.

1. Add Company.ts and Ledger.ts. Separate personal liquid cash, company operating cash, discretionary spending authority and net worth. Use the fictional starting balances and accounting definitions earlier in this plan; credits in the legacy probe remain credits.
2. Implement weekly budget approval, one equipment purchase, a repair expense and an explicit founder contribution. Require both sufficient company cash and approved authority for a corporate purchase. Budget approval itself is not a cash transaction.
3. Give every settlement a stable ID and visible ledger entry with source, amount and balance. Define board confidence separately from money and public opinion. Use authored milestone valuation updates; defer random stock-price simulation.

**Acceptance:** Verify the $8B sample calculation, no double-counting company cash, balanced transfers, insufficient funds/authority, repeated input, duplicate event rejection, and exactly-once expense after reload. Player can explain which account paid for one upgrade.

### 08.6 · Delegation and projects during absence

- Status: BUILT bounded prototype. Depends on: 08.4 and 08.5.
- Playable handoff: delegation and projects during absence.

1. Add two staff project slots with a qualified lead, authorized budget, work calendar, duration and concrete deliverable. Confirm delegation authority and availability before accepting a handoff; capable delegates produce the stated outcome without an invented absence penalty.
2. Advance staff work only during declared working hours, while automated fabrication can follow its own explicit schedule. Integrate both with meals, sleep and long skips using the same resolver.
3. Let the player inspect progress and bottlenecks, intervene deliberately or leave the team to work. Completed projects settle their costs and outputs once. Connect one deliverable to an existing suit upgrade without building a research tree.

**Acceptance:** Assign a project, fly away, pass a work block and return to its promised result. Check two-slot capacity, busy delegates, weekend/overnight rules, interrupted skips, save/reload, and equivalent progress from real-time versus skipped time.

### 08.7 · Ego, reputation and visible consequences

- Status: BUILT bounded prototype. Depends on: 08.4 through 08.6.
- Playable handoff: ego, reputation and visible consequences.

1. Add separate ego, CEO/company public opinion, hero public opinion and board confidence values with named causes in a short history. Ego affects optional recognition-seeking choices and reactions, never automatic dialogue or loss of control.
2. Author outcomes for sharing credit, keeping or breaking a public promise, a witnessed rescue, an anonymous act and an accountable apology. Keep identity knowledge explicit; the public does not link personas because the simulation does.
3. Use source-event IDs to prevent approval farming and duplicate changes after reload. Add a small news digest explaining three relevant outcomes. Migrate the legacy trust scale through an explicit adapter only in the new mode.

**Acceptance:** The same event updates only the informed audience. Unwitnessed action has no automatic publicity gain; repeated statements and reloads cannot farm points. Delegation can preserve company success while changing personal credit. Every displayed change has an inspectable cause.

### 08.8 · Author and play a seven-day week

- Status: BUILT bounded prototype. Depends on: 08.1 through 08.7.
- Playable handoff: author and play a seven-day week.

1. Author Monday strategy, Tuesday engineering, Wednesday people, Thursday visibility, Friday accountability, Saturday discretionary time and Sunday recovery. Use the schedule below as a flexible template, not mandatory rails.
2. Place two or three incident opportunities across the week, including a Thursday public commitment conflict. Convert surrounding deadlines to authored calendar windows; keep physical encounter timers distinctly labeled. Staff, meals, rest, maintenance and personal choices continue across every day.
3. Add Friday's review and Sunday's planning summary from the ledger: commitments, project results, cash/budget, needs, ego and each audience's opinion. Roll into the next week without resetting ownership, unfinished work or fatigue.

**Acceptance:** Play one attended week and one delegated week, then deliberately overcommit a third scenario. Check repairable consequences, midnight/week rollover and persistence. Record actual real minutes, commute time, skip time and unwanted chores; automated fast-forward is not human pacing acceptance.

### 08.9 · Polish, evidence and local release handoff

- Status: BUILT bounded prototype. Depends on: 08.8.
- Playable handoff: polish, evidence and local release handoff.

1. Make panels readable at desktop and narrow widths, preserve pointer-lock/pause behavior and keyboard access, and explain save/new-week status in plain language. Keep the flight HUD focused while making the next appointment discoverable.
2. Update the living document, README and implementation report with actual status, same-viewpoint day/night captures, one completed-day/week record, timing results and remaining limits. Preserve historical 0.7 evidence and its archive.
3. Build a new versioned local package, verify extraction, nested paths, iframe input, persistence failure handling and all referenced documentation/assets. Do not publish.

**Acceptance:** Run pnpm typecheck, pnpm test, pnpm build, pnpm test:e2e and pnpm package; all must pass. Verify the extracted archive and record its inventory/hash. Record human pacing/readability feedback separately from automated checks.

## Scope and operating rules for implementation

In scope: new `src/simulation/` modules/tests; presentation-only day/night controller and environment handles; App integration; separate LifePanel and minimal HUD/InputManager wiring; read-only diagnostics; neutral activity anchors in the two authored facilities; existing DayController adapter/legacy-mode selection; simulation/browser QA files; README, plans and living documentation; package checks as needed.

Out of scope: geographic source refresh/rebuild, streaming/physics tuning, flight acceleration or camera changes, new city coverage, enemy populations, a full stock market, tax/legal systems, multiple companies, other hero archetypes, biological needs beyond these two, multiplayer/backend, offline progression, a one-month boss, actual celebrity personas or real financial data.

Build commands are already present in package.json: `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm test:e2e`, `pnpm package`. The post-boost baseline is 74 unit/simulation tests and 12 passing relevant movement/regional browser checks; the prior full 0.7 suite had 18 browser checks and five geo tests. A new regional boost check brings the browser inventory to 19. Do not claim a fresh full-suite run from those historical results. On this machine the supported Node 24 binary is under `%USERPROFILE%/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/bin`; use it for that shell without changing global tools. Do not install dependencies merely for a calendar.

If live code differs from the hashes/excerpts, reconcile it before implementation. Do not erase another task's changes. If reliable time advancement requires speeding the physics loop, if identity separation would be violated, or if saves cannot avoid duplicate outcomes, preserve the existing mode and report the concrete issue rather than masking it. Routine implementation details do not require further approval; unresolved design defaults remain visible tuning hypotheses. No commits/pushes/PRs are part of this plan.

## Acceptance and later maintenance

- A full 24-hour day and seven-day rollover exist independently of incident state, with a readable, smooth day/night cycle that freezes during pause/loading and survives origin shifts.
- Sleep, work and meals advance the same scheduler; pause/focus/loading do not.
- All monetary transfers and reputation/reward events settle at most once across save/reload.
- Hunger/fatigue carry across days, affect stated activity costs and cannot randomly undermine flight mastery.
- Qualified delegation works, and business resources are accounted for during absence.
- Net worth, personal liquidity, company cash and spending authority remain distinct.
- CEO opinion, hero opinion, ego and board confidence have separate causes and visible explanations.
- The game supports a coherent attended week and a coherent delegated week. Deliberate overcommitment has repairable consequences.
- All verification commands pass, the extracted package works, and human pacing acceptance is reported separately from automated correctness.

Future changes to time scale, incident windows, staff calendars or valuation must rerun large-skip equivalence and save/reward tests. Add new needs only when a playtest reveals a useful decision missing from these two. Audience segmentation, relationships, named rivals and the month-long campaign follow repetition evidence, not merely completion of the clock module.

## Pre-08 source baseline (SHA-256; expected to differ after implementation)

```json
{
  "src/gameplay/DayController.ts": "22c2283ea0dcc619fcdb43f9125990d00eea3ac852f53d22b8861b167d501400",
  "src/app/App.ts": "4009d19c4578a0a4d12d62a9df6855025ccf21959c4e98fff8db57a0f4b3f7a9",
  "src/app/FixedStepLoop.ts": "e3f61dc3885cfdf6ba0d01821e825d8903a16af36c444ad38769a9909035141b",
  "src/gameplay/gameplay.test.ts": "f247c22cbb413310438a14f25daeab3b3dcd720383b3ecb54afd4867091f372f",
  "src/ui/HUD.ts": "549cf60989e5072cd5d119eb1f2c649fe5d30a5016a7f7def7247cbf89b7615f",
  "src/player/PlayerController.ts": "5c0ee97922893d11da41281f059ce1c15bdf4c635f47ea1383bb8f2ca312da91",
  "package.json": "756aa3221934d7459c85ed54e4369e2370537e24d1e2a06e3025dddcd1814b74"
}
```

## Build 0.8 implementation notes

- Implementation: GameClock, Simulation, Needs, Schedule, Ledger, Company, Reputation, SaveGame and LifeRuntime; LifePanel UI; DayNightCycle lighting; neutral activity anchors and ActivityMarkers. The coordinator is the only calendar advance path.
- User-requested debug controls are in L → Save & testing. Rates 0/1/12/60/360, forward hour/day/week advances and lighting checkpoints resolve the same state. Pause/load still freeze automatic advancement. Active encounters reject long jumps; debug flags persist, rate resets on reload.
- The first week is five authored business appointments, two projects, and three local drone encounter opportunities with witnessed/anonymous outcomes. Meetings are bounded decisions, not dialogue simulations. Staff and money models are intentionally small.
- Save restoration is safe-anchor CEO restoration. An interrupted active encounter resolves as a failed personal response secured by specialists; it is not resumed at an arbitrary airborne transform. No offline progression or cloud storage. Invalid saves are preserved.
- Lighting is an authored sky/fog/light-color cycle with readable fill, not seasonal astronomy or a final sky renderer. Night-readability and 30–45 minute day pacing require human review.
- Read docs/IMPLEMENTATION_REPORT.md before continuing: it distinguishes actual checks, failures corrected, development captures, the package and outstanding fidelity/performance work.

## Monday implementation handoff — build 0.8.1

The user subsequently authorized “build and test that Monday.” Added `Monday.ts` guidance/preparation/recap, explicit Oakland inspection using stable outcome IDs, incident travel/arrival phases, CEO phone and suited sections, contextual needs/objectives and grounded navigation. Existing saves migrate without restarting the calendar. Implementation evidence and the test-run limitation are recorded at the top of `docs/IMPLEMENTATION_REPORT.md`. The ordinary-input runner is `tools/qa/monday-review.mjs`; it uses actual controller input and ordinary activity skips. At the 0.8.1 handoff, LOD/sky gate E remained planned; no new geographic data or flight tuning was introduced. See the subsequent 0.8.2 section below.

Final Monday acceptance: `docs/evidence/monday-playthrough.json` passed in 689.354 seconds using normal input and ordinary activity skips. Actual arrival 07:40, scan 10:28, containment entry 17:34, bedtime preparation 23:00, sleep and reload Tuesday 07:01. Zero recoveries/loading holds/page errors; 23 peak resident cells and 34 rebases. The two earlier runner failures remain separately recorded. 93 unit/simulation tests and the 26-check browser suite passed, with targeted checks repeated after diagnostic and presentation adjustments. Human pacing/readability remains open; visual gate E was not yet implemented in 0.8.1.

## Visual gate E — build 0.8.2

The user authorized the LOD/sky step. Added a source-derived 62.5 m terrain grid and bounded building silhouettes for the existing 484 cells, with three fixed geographic draw batches and an atomic resident-cell mask. Near detail loads at 2 km and retains to 2.25 km under the same 36-cell cap. Small silhouettes fade across 7.5–8.5 km; taller masses continue into 7–25 km fog, with a 28 km camera clip. The visual layer shares the physics/render origin shift and supplies no collision. Missing or stale coarse data retains the prior safe nearby view. No coverage or controller tuning changes.

The temporary sky follows the existing clock with gradient, sun/moon cues and light clouds; legacy regional mode uses noon. Read-only diagnostics expose current render resources and the fixed distant-layer counts. `tools/qa/scenery-review.mjs off` and `on` fly repeated normal-input cross-bay legs against a frozen production build, with separate lighting captures using the explicit debug UI. This visual probe is separate from the debug-free Monday acceptance. See `docs/IMPLEMENTATION_REPORT.md` for actual results and limitations; human visual/pacing acceptance remains open.
