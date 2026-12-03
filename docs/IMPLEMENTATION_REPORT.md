# Build 0.8.4 — graphic industrial interiors and six-page phone

October 2, 2026. User-selected graphic industrial direction applied to the existing estate and penthouse, with a native phone implementation. Local development build; no publication or release archive.

## Implemented

- **Interiors:** original walnut wall panels, ivory surfaces, graphite desks and workshop cabinetry, brass trim, mint equipment accents, floor inlays, pendant lights, planters and canvas-authored architectural prints. The estate gains a visible residential rest area. The Foundry penthouse remains an executive workshop. New bed/planter bulk has collision; small decorative trim is cosmetic. Existing office, elevator, meal and suit-station routes remain clear.
- **Rendering:** `GraphicInterior` batches box details into at most eight instanced finish meshes per facility, plus two canvas prints. Warm local fill lights keep rooms readable after dark. This is an initial geometry/material pass, not baked lighting, cel shading, or a complete imported environment art set. No additional AI image generation was needed; the previous generated phone banner is reused.
- **Phone:** six actual pages—Today, Agenda, Messages, Company, Personal and Settings—with native SVG icons, fixed navigation, one content scroller and a compact close control. Today holds current events, floor choices and daily guidance. Agenda holds commitments; Messages holds containment requests; Company holds projects/accounts; Personal holds needs and activity controls; Settings holds saves and time debugging. Home and Foundry get their own place descriptions. The suit uses the same behavior in a wider petrol/mint presentation.
- **Live behavior:** the calendar continues in the phone. Hunger/fatigue, activity time, incident countdowns and project progress update while browsing. Page, scroll, focused action and draft debug settings survive state refreshes. A Today dot signals a due review. Opening L returns to Today. Active activities link to Personal for continuing/canceling them.
- **Input/accessibility:** left/right/Home/End navigate tabs; hidden pages leave the focus order. Confirmation previews keep focus inside their choices and make background controls inert. Responsive layout preserves all six tabs and agenda data at 390 px. Pale-floor HUD guidance has darker backing for contrast.
- **Documentation:** living HTML contains actual day/night screenshots of both bases and desktop/narrow phone screenshots. The art direction record distinguishes source concept illustrations from code-built geometry and gameplay captures. Plans, README and continuation notes identify the chosen direction and current pages.

## Verification

- `pnpm typecheck`: passed on the final source.
- `pnpm test`: **99 tests / 21 files passed**. This includes actual tower/estate walking and collision, equipment and room behavior, life scheduling, saves and needs.
- `pnpm build`: passed. Final main JS is `index-B38vjZva.js`, **5,077,966 bytes** (1,872.73 kB gzip reported by Vite); CSS is `index-GCcx_9lg.css`. The existing >500 kB chunk warning remains. The worker bundle is unchanged.
- Initial focused production check: **12/12 passed**, covering life/saves, Monday/suit interface, room attendance/elevator, descent, phone keyboard/390 px layout and both day/night interiors.
- Full production suite: **33/34 passed in 4.1 minutes**. The only failure was the SF test's hard-coded port-5173 local-origin assertion: it mislabeled the port-5182 production assets as remote. Its actual movement, height and reset checks passed. The assertion now compares against the configured `baseURL` origin; it still rejects external requests.
- Final focused production rerun after that harness fix and the home-place wording adjustment: **7/7 passed, exit 0, in 32.6 seconds**: `pnpm test:e2e --config=playwright.production.config.mjs tests/e2e/phone.spec.ts tests/e2e/sf.spec.ts tests/e2e/design.spec.ts`. Every one of the 34 browser cases has now passed; a second entire-suite run was not performed.
- Browser: installed desktop Edge. Coverage includes live time with phone open; no held-input leakage; hidden page isolation; keyboard tabs/confirmation focus; retained debug choices and selected page; 390 px layout; normal walking to rest/elevator/chair; suit-up/removal; actual regional 700 km/h flight, loading failures and recovery; shader errors; working documentation links/images.
- Visually reviewed actual screenshots of estate and penthouse day/night, desktop phone, narrow Personal page, and suit link. `docs/images/graphic-*.png` contain the new captures. The living HTML is packaged into `dist/docs` with its images and plans.
- The usual development server was restarted and returns HTTP 200 at `http://127.0.0.1:5173/`. Production QA used a separately owned preview on port 5182, then stopped it. Existing user progress was not cleared.

## Limits and next work

- This is the first playable art pass. Furniture remains stylized procedural geometry; the city has not received this interior treatment. Dynamic shadows, ambient occlusion, authored environment meshes and character/NPC animation are not part of this increment.
- Browser checks use desktop Edge. The 390 px check verifies responsive phone layout, not touch flight controls or mobile GPU support. No lower-end-device or long-session performance claim is made.
- Noon/midnight screenshots use the explicit debug time controls. Meeting automation also accelerates attendance. These are not a new ordinary-speed full Monday or human playtest.
- Existing saves and progression rules are retained. Reloading the current page shows the new build, while a resumed save retains its calendar/progress. The default 12× clock still allows time to pass while browsing; Escape/focus loss/loading retain their safe pauses.
- Next human review: readability of the estate and penthouse, clarity of the six phone pages, and pacing of the first review. The next content increment remains staff presence and one meaningful mid-review beat before expanding the week.

---

# Build 0.8.3 — live phone, activity rooms, SF focus and art studies

October 1, 2026. User feedback supersedes the previous paused-phone, instant-meeting and Oakland-playable assumptions. This is a local development build; no release archive or upload was made.

## Implemented

- **Live L interface:** phone/suit UI releases and clears movement input without pausing simulation. Close requests mouse capture again. Escape, browser focus/visibility loss and loading holds retain their pauses. A failed mouse-capture request falls back to the explicit pause screen. Opening the phone from an already-paused screen does not silently resume it.
- **Contextual event:** a due appointment displays an in-world card with its purpose, attendance window and L prompt. The phone immediately presents Join / Delegate / Decline. Choices are validated against current time and location; the clock continues while deciding. A closed attendance window remains repairable through delegation or declining.
- **Foundry rooms:** the authored tower now has an elevator landing beside the office desk and three original upper floors: boardroom, research studio and dining lounge. V at the lift opens floor selection. The two-second transfer is a controlled transition between real collision floors, not a simulated moving shaft. No calendar jump is added. V at the chair sits/stands; B stands. A seat visit lowers the view and initially faces the table; looking remains available.
- **Live attendance:** join from the Foundry boardroom or remotely from the home office. Select team-led discussion (ego −2) or delivery focus (board +1), then remain until the scheduled end. Sitting is optional. Completion still produces the established attendance outcome. No decision by the end counts as missed. Leaving the room interrupts attendance. Decisions persist without replay rewards; reloading interrupts the live activity and returns to a safe office. Studio study and lounge meals also run live; home meals/sleep and explicit preparation retain previewed skips.
- **SF scope:** 394 of the unchanged 484 source cells remain eligible for detailed play. East Bay cells are excluded from loading, collision coverage and destination cycling. All 484 remain in the coarse source scenery layer. SF neighborhoods and the established peninsula estate corridor remain playable at real distances. The edge blocks forward travel and permits retreat without emergency recovery. The optional inspection uses North Beach; semantic save IDs remain unchanged, so prior completion stays completed.
- **Controls:** C alone descends. Ctrl/Command chords clear/ignore movement input; the browser continues to own reserved shortcuts. We do not claim to suppress native Ctrl+W.
- **Presentation:** warm phone panels, a generated boardroom banner, cool suit panels, contextual room prompts and separate live hunger/fatigue meters. Room lighting and furniture heights support the seated view. The comparison board explores graphic industrial, architectural miniature and cinematic noir; graphic industrial is the suggested direction, pending user choice. Functional UI stays native HTML/CSS. Generated art is explicitly distinguished from gameplay in the living document. Prompts, files and built-in generation mode are recorded in `ART_DIRECTION.md`.

## Verification

- `pnpm typecheck`: passed.
- `pnpm test`: **99 tests / 21 files passed**, including actual floor collision, elevator arrivals, seat/stand, room walking, live meeting deadlines, save interruption, once-only decisions, no-decision failure, East Bay filtering and high-speed boundary/retreat.
- `pnpm build`: passed. Final JS `index-1dIgsf68.js` is approximately 5.068 MB (1.869 MB gzip); the existing >500 kB chunk warning remains. Worker `chunk.worker-DObLfFlC.js` is unchanged. Generated phone banner is 1,956,223 bytes; concept board is 2,354,120 bytes.
- `pnpm test:e2e`: **31/31 passed** in desktop Edge, including the new room flow plus life/saves, malformed data, flight/landing, equipment, regional streaming/retry, scenery/shaders and document layout. The final presentation refinements then passed four focused browser checks again.
- Final packaged-build check: **4/4 passed, exit code 0, in 52.6 seconds**, covering rooms/meeting, Monday phone/suit mode, C descent, and the living document. Production tests use `pnpm test:e2e --config=playwright.production.config.mjs tests/e2e/rooms.spec.ts tests/e2e/monday.spec.ts tests/e2e/design.spec.ts`; start `pnpm preview --port 5182 --strictPort` separately, then run that dedicated test config. The first managed-preview run completed all four cases but hung during Windows server teardown and was interrupted after the preview had stopped. Separating preview ownership avoids that test-harness cleanup problem.
- The room walkthrough uses normal keyboard/mouse input and read-only diagnostics: live L with no movement leakage; ordinary preparation to 09:00; location rejection at the lab; actual walking to elevator and chair; seat, join, decision, stand and walking while attending; completion; lounge meal; return interruption; focus-loss pause. Debug 360× accelerates the wait to meeting completion. This is **not** a claim of a new full ordinary-speed Monday playtest.
- C + W descent was exercised through browser keyboard input. Synthetic Ctrl-modified events verified they produce no movement; no native tab-closing shortcut was invoked.
- Reviewed actual phone, suit-link and boardroom screenshots. `docs/images/live-phone-review.png`, `live-boardroom.png`, and `live-suit-link.png` are gameplay; the two art assets are concepts.

## Limits and next work

- Rooms remain prototype architecture. There are no animated staff, dialogue/voice performances or a physically moving elevator cabin. The current review has one decision and a timed attendance requirement; at 12× a full hour lasts five real minutes. Human pacing review should guide the next conversational/activity beat before expanding the week.
- Existing saved days remain saved; completed appointments are not reopened automatically. Completed Oakland inspections retain their outcome under the stable survey ID. No user save was deliberately cleared for implementation.
- Normal live clocks mean a player can miss events while browsing menus. Explicit Escape pause is available. Live panel controls do not mutate held movement input; focus loss remains safe.
- The geographic database and package still contain East Bay source files for provenance/scenery. Restricting play does not claim a reduced packaged map size or measured frame-rate improvement. New room lights have not received a lower-end-device or long-session performance study.
- Historical `tools/qa/monday-review.mjs` and `scenery-review.mjs` target the older cross-bay routes; their headers now identify that baseline. Current acceptance is the browser suite above. Older timings and screenshots below remain evidence for their original builds, not the new SF-only scope.
- Next: user walkthrough of the live phone and first review, select the art direction, then add staff presence and a meaningful mid-review beat. Preserve current flight feel and independent world/ability data.

---

# Build 0.8.2 — distant Bay Area scenery and temporary sky

October 1, 2026. The user authorized plan 008 visual gate E after the Monday build. The regional world now has source-derived distant terrain/building silhouettes and a clock-driven sky. The selected prototype range is a **25 km fog horizon / 28 km camera clip**, within the existing 484-cell coverage. No geographic expansion or flight-tuning change. This is a development build; the older release archives remain historical.

## Implemented

- `tools/geo/build_distant.py` verifies every source-cell checksum and creates `public/world/bay-corridor/distant.json`: **1,537,049 bytes**, 484 cells, **139,876 terrain samples** at 62.5 m spacing and **16,345 building boxes**. All 916 shared coarse terrain edges match the source. Boxes use footprint bounds and source/estimated heights, with at most 64 per cell. Provenance and ODbL attribution remain in `MAP_DATA.md` and `CREDITS.html`.
- `DistantRegion.ts` renders three fixed geographic batches: terrain, building masses and water, totaling **444,916 submitted triangles** before masking. A resident-cell texture hides proxies whenever the matching detailed geometry/collision is committed. A tiny padded coverage texture dissolves the outer half-kilometer into the sky. Far geometry has no collision and shares the streaming root's origin shift.
- Detailed loading still targets 2 km; a 2.25 km retention band reduces boundary churn without exceeding the existing 36-cell cap. Small building masses fade across 7.5–8.5 km. Masses at least 35 m tall continue to the fog horizon. Fog is 7–25 km. Water materials match nearby water to avoid a material seam.
- The optional coarse asset loads independently and validates its schema, budgets and source-manifest hash. Missing/malformed data was browser-tested: the game retains the prior safe near view with 1.1–3.2 km fog and a 4.5 km clip. `?world=bay&distant=0` selects this comparison path; both paths use the same sky and nearby streaming rules.
- `RegionalSky.ts` supplies a camera-relative gradient dome, restrained procedural clouds, and sun/moon cues driven by the existing calendar. `DayNightCycle` retains readable night fill and rebasing behavior. Legacy regional mode uses noon. This is authored atmosphere, not an astronomical/weather model. Existing SF-only and playground scenes remain regression scenes.
- Read-only diagnostics now report current draw calls, triangles, geometries, textures and distant-layer counts. `tools/qa/scenery-review.mjs` flies actual controller input, and `summarize-scenery.mjs` validates the resulting route/visual evidence.

## Verification

- `pnpm typecheck`, `pnpm test` and `pnpm build` passed. **96 unit/simulation tests across 20 files** cover the existing game plus invalid coarse geometry, bounded proxy replacement/disposal, origin transforms, and clock-driven sky behavior.
- Full `pnpm test:e2e`: **29 passed (3.2 minutes)**. After the final boundary shader, **8 focused browser checks passed (1.5 minutes)** across scenery, regional flight and living documentation: shader compilation, source-corruption blocking, failed-area safe hold/retry, 700 km/h seams/rebasing, and missing/malformed coarse fallback.
- The final documentation check passed again after the evidence and screenshots were saved (6.5 seconds); typecheck, all 96 unit/simulation tests and the production build also passed again.
- The asset audit is in `docs/evidence/scenery-data-audit.json`. The source manifest hash and every downsampled height match, with all 916 shared edges checked.
- Sequential production flights: `node tools/qa/scenery-review.mjs off`, then `node tools/qa/scenery-review.mjs on`; summary: `node tools/qa/summarize-scenery.mjs`. Each run flies **two cross-bay round trips, about 40.8 km combined**, between the Foundry flight area and Oakland. Each reached **700 km/h**, crossed **17 origin shifts**, peaked at **24 resident cells**, and recorded **zero recoveries, loading holds or page/shader errors**. The final scenery-on run also approached and safely landed on the Foundry terrace at midnight.
- Four matched viewpoint/direction captures show Oakland and SF at noon and midnight, using explicit UI lighting presets with the calendar frozen. The poses agree within 1 cm and 0.003 radians. This is automated visual/controller evidence, not human readability or pacing acceptance. The debug-free Monday acceptance remains the separate 0.8.1 record; the complete Monday was not rerun for this presentation-only increment.

## Measured rendering comparison

Windows, Edge 154, **NVIDIA RTX 4080 / Direct3D11**, 1440 × 900 drawing buffer, pixel ratio 1. Dedicated sequential automated runs; other desktop workloads are uncontrolled. The off path has the same sky and near-world retention, so the comparison measures the extended scenery/view range. Higher clipping also exposes existing distant facility meshes, not just the three new geographic batches.

| Measure | Distant off | Distant on, final |
|---|---:|---:|
| Active route duration | 234.06 s | 233.90 s |
| Distance traveled | 40.799 km | 40.770 km |
| Per-leg median frame interval | 6.9 ms (all four) | 6.9 ms (all four) |
| Per-leg 95th percentile | 7.0 ms (all four) | 7.0 ms (all four) |
| Worst individual frame | 76.4 ms | 62.6 ms |
| Frames over 50 ms | 4 | 4 |
| Peak draw calls | 191 | 226 |
| Peak submitted triangles | 777,224 | 1,222,140 |
| Peak renderer geometries / textures | 355 / 6 | 417 / 13 |
| Second / fourth leg end geometries | 260 / 254 | 336 / 336 |
| Second / fourth leg end textures | 6 / 6 | 13 / 13 |
| Peak JS heap | 140.3 MB | 159.2 MB |

The far layer stays at three geometries/batches, two small mask textures, 484 cells and 16,345 boxes throughout repeated travel. The repeated return endpoint has stable renderer geometry/texture counts. Nearby resources vary with visibility and streamed cells. JS heap varies with garbage collection (scenery-on return endpoints: 120.5 then 141.4 MB); these short runs do **not** prove long-session heap stability. Heap measurements exclude full GPU/WASM/browser memory. Lower worst-frame time in one sample is not evidence that LOD improves performance; occasional long frames remain. The existing large-JavaScript-bundle advisory remains, with no new measured hosting limit.

Raw evidence: `scenery-off.json`, final `scenery-on.json`, and `scenery-comparison.json` under `docs/evidence/`. `scenery-on-before-boundary-haze.json` preserves the initial successful comparison before the visual refinement. The final production application asset is `index-B0qAiNrM.js`.

## Limits and next work

Keep the selected distance settings as a bounded prototype on this machine. Coarse coastlines, port geometry, narrow source extrusions and selected building masses are visibly approximate; outer coverage edges remain perceptible at oblique angles despite their dissolve. This is not the complete contemporary skyline or the full Bay Area. Bridge decks and new territory are still absent. Detail replacement is atomic, so some density/shape popping remains; retention reduces repeated switching rather than providing a full geometry crossfade. The fixed far batches still submit their geometry even when masked, so larger coverage will need spatial batching or further reduction.

Next: human review of distant city recognition, handoff visibility and night landings; improve coarse urban massing/landmarks from source evidence where needed; test lower-power hardware and longer sessions before making broader performance claims. The current Three.js implementation remains playable with the accepted controller and the Monday loop. `.venv`, saves, real distances and the 700 km/h boost are preserved.

---

# Build 0.8.1 — one readable Monday

October 1, 2026. Following the user's early Foundry arrival and inactive-roof playtest, the user authorized building and testing the revised Monday. This implements 008 follow-up A–D and the ordinary-input acceptance path. The distant-LOD/temporary-sky gate E remains planned. No publishing or new release ZIP in this turn; the existing 0.8.0 archive is historical.

## What changed

- A shared daily-guidance model now drives the persistent objective, phone/suit summary and navigation. Foundry arrival leads to removal and the office rather than the old return-home challenge. N remains exploration; J restores the daily objective. The CEO's office/rest marker remains visible on foot while flight instruments stay suit-only.
- L opens a phone-shaped CEO panel or a wider suited display. Today, Messages, Company, Personal and Settings jump to the corresponding sections. Hunger/fatigue, current purpose, contextual action and next appointment remain visible during play. Physical requirements still govern meals, rest, work and inspections.
- Office preparation previews a normal time advance to the next meeting, project delivery, response opportunity or evening checkpoint. It uses the existing chronological resolver and interruption rules. A 07:40 arrival can prepare to 09:00, then attend; remote attendance, delegation, late/missed review and keeping the budget remain valid.
- Downtown Oakland now has one explicit landed-suit inspection: accept, land within eight meters of the marker, preview/confirm five game minutes, read a persistent report. It cannot complete by fly-by or pay repeatedly. Other roofs are clearly exploration destinations.
- Monday includes a 17:00 containment request with a two-hour calendar response window. Acceptance starts a travel phase; the 150 physical-second encounter starts within 600 m in the suit. Reentering cannot reset it, late arrival dispatches specialists, and delegation remains available. This separation also applies to existing later-week requests.
- Capacitor II remains a $350k / six engineering-hour project, now central to the day with a clear delivered effect: pulse damage 1 → 2. The day recap explains commitments, inspection, project output, company spending, needs and audience changes. Maintenance and the nonfunctional sensor ability are removed from the introductory menu; their underlying legacy prototype data remains intact.
- Saves retain stable Monday outcome IDs and the travel phase. Older v1 saves receive the new opportunity only while it is still in the future; later saved calendars are not restarted. Sleep carries results into Tuesday. Debug time remains available separately.

## Verification

- `pnpm typecheck`: passed. `pnpm test`: **93 tests across 19 files passed**, including exact 07:40 preparation, cancelled previews/interrupted inspection, grounded/roof eligibility, persistent scan, staff delivery, declining optional work, missed/delegated appointments, arrival-latched combat, late arrival, distinct audiences and older-save migration.
- `pnpm test:e2e`: **26 passed (2.6 minutes)**. A subsequent focused Monday check also passed after making the CEO destination marker visible. It covers ordinary preparation/attendance without debug time, keeping the budget, assigning the inspection to staff, narrow layout, hidden legacy commute instructions and phone-to-suit presentation.
- `pnpm build`: passed. The existing large-bundle advisory remains; it is not a new runtime or hosting-limit failure.
- First full production Monday reached Tuesday 07:01 after **688 seconds** of automated play: actual 07:40 Foundry arrival, meeting, project commission, Oakland landing/scan, return/lunch, delivery/credit, personal containment response from Foundry, successful encounter, home debrief, meal, bedtime preparation and sleep. No debug time, teleport, direct simulation-state injection, recovery, loading hold or page error occurred before the final reload assertion. Peak resident cells: 23; 34 origin shifts. The runner checked diagnostics before reload startup completed, so its final overall result correctly remains a failure in `docs/evidence/monday-first-run-reload-race.json`. The runner now waits for diagnostics readiness; the passing rerun is recorded below.
- The first broad browser attempt had startup load timeouts and a hot-reload interruption while source/docs were being edited. The stable full rerun above passed. The documentation test now waits for DOM readiness and explicitly verifies all local images, navigation and layout rather than relying on the broader browser load event.

## Final ordinary-input Monday result

`node tools/qa/monday-review.mjs` **passed**, including the final reload, in **689.354 seconds** (11 minutes 29 seconds of automated play). The run uses keyboard/mouse movement through the real controller, physical landings and UI actions; no debug time, warps or direct simulation-state injection. Read-only diagnostics supply position and actual view direction to the pilot. It is not a human playtest or a pacing target.

| Checkpoint | Game clock |
|---|---|
| Safe early Foundry arrival | Monday 07:40 |
| Review completed and capacitor commissioned | Monday 10:00 |
| Oakland roof landed and scan completed | Monday 10:28 |
| Project delivered, credit shared, response accepted | Monday 17:00 |
| Encounter entered after the real response flight | Monday 17:34 |
| Successful containment, home debrief, meal and bedtime preparation | Monday 23:00 |
| Slept and reloaded at the safe home office | Tuesday 07:01 |

The actual travel session had **0 recoveries, 0 loading-hold frames, 0 page errors, 34 origin shifts and 23 peak resident cells**. All three drones were secured in six upgraded pulse hits. Exactly one $350k company expense persisted, along with the inspection report, delivered upgrade, credit decision, containment result and recap. Tuesday restored as CEO with fatigue 0 and hunger approximately 77. Raw evidence: `docs/evidence/monday-playthrough.json`.

Two earlier runner failures are retained honestly: `monday-first-run-reload-race.json` completed the day but read diagnostics before reload initialization; `monday-second-run-input-race.json` sent movement before pointer-lock input resumed. The driver now waits for active controls and uses read-only actual view direction instead of assuming its cached angle stayed unchanged through menus. Neither failure was hidden by warping or advancing debug time. After the read-only diagnostic addition, all seven life/Monday browser checks passed again, plus the extended unupgraded arrival/fire check. A final screenshot review also caught the opening copy being overwritten by world setup; that presentation ordering was corrected and the Monday browser check now asserts the 09:00 instructions. Gameplay evidence predates that copy-only adjustment; some background text in route screenshots reflects the earlier copy.

## Limits and next review

This is a bounded, authored first day. Phone navigation is section-based, with no modeled hand/phone. The inspection is a five-minute activity/report, not a sensor minigame or procedural investigation. The upgrade installs automatically; there is no new installation animation, durability model or new enemy type. Monday's guidance and recap are the focused content; a rich seven-day campaign is not implied.

The repeated route is automated flight and immediate menu decisions, not human pacing approval or a frame-time benchmark; concurrent checks occurred during the first run. Existing map, streaming safeguards, 700 km/h boost and sky/fog remain unchanged. Evaluate the longer-view LOD/sky probe separately. Human review should answer: can you identify the next useful action, understand early arrival and optional tasks, and explain the day's outcome without reading a design document?

---

# Build 0.8 — a continuous CEO/hero week, gates 08.1–08.9

October 1, 2026. The user authorized all nine steps of plan 008 and explicit debug time manipulation. All nine now have bounded implementations. This is a first-week prototype with deterministic authored content; human pacing/night-readability acceptance and a broader campaign remain pending. No publication, backend or external account changes.

## Playable result

- **08.1:** continuous week/day/HH:MM clock, Monday 07:00 start, provisional 12:1 calendar rate, authored daylight/night sky/fog/hemisphere/directional lighting. Fixed physics, 700 km/h boost, suit animation and projectile clocks remain physical. Escape, focus loss and streaming holds freeze automatic calendar progression. Light position/target move together relative to the local camera across origin shifts.
- **08.2:** one chronological resolver for active time and explicit skips, completion-before-deadline ordering, interruptible activities, stable settlement IDs, versioned local saves, invalid-save preservation and visible storage-failure fallback. Reload returns CEO to the last supported office and retains calendar/outcomes. An interrupted encounter is secured by specialists rather than restored airborne. No offline progression.
- **08.3:** walk-up dining at both bases, a home rest marker, office work, activity previews/cancel/continue, fatigue/hunger with threshold integration and overnight carry. Fatigue lengthens eligible personal work without changing movement or aim. An interrupted activity must be completed or canceled before movement resumes.
- **08.4:** five weekday commitments, attendance window, qualified delegate, one permitted reschedule, decline, visible location/remote rules and conflicts. Thursday's demonstration needs Foundry; others permit either office. Travel estimates use current distance, current clock rate, 700 km/h and an explicit preparation/landing allowance; they are not guaranteed arrival times.
- **08.5:** personal/company cash, lab spending authority, separate net worth, transaction ledger, founder contribution, maintenance expense, weekly operating expense and authored project valuation. The initial weekly budget is already authorized; duplicate approval cannot replenish spent authority.
- **08.6:** two projects, engineering work hours (weekdays 09:00–17:00), continuous fabrication, upfront authorized purchase, persistent progress and once-only delivery. Capacitor II upgrades pulse damage; the sensor prototype demonstrates fabrication and an authored company-value outcome.
- **08.7:** distinct ego, CEO opinion, hero opinion and board confidence, with source-event history. Sharing/claiming project credit and explaining a broken public promise are bounded actions. Witnessed containment changes hero opinion; anonymous work does not receive automatic publicity. The public does not infer the secret identity from internal state.
- **08.8:** Monday strategy through Sunday recovery, three local encounter opportunities (Tuesday 15:00, Thursday 16:00, Saturday 12:00), Friday/week review and next-week rollover without resetting resources or needs. A qualified specialist dispatch is a valid alternative. Active containment keeps its own 150 physical-second timer.
- **08.9:** living document, screenshots, readable life/agenda panel, local persistence feedback, legacy 07 regression mode (`?life=0`), QA runners and a separate 0.8 package path preserving the prior 0.7 archive. Final package/full-suite outcomes are recorded below.

## Debug time

Press **L → Save & testing → Enable debug time controls**. Rates: 0/1/12/60/360 calendar seconds per active physical second. Explicit forward advances: one hour, eight hours, one day, one week; next dawn/noon/dusk/night. The default interruption checkbox stops at appointments and requests. Every jump uses the ordinary resolver, settling needs, projects, costs and consequences. No rewind or duplicate reward reset. Large skips are rejected during active encounters; dispatch/finish first. Debug use is saved and visibly labeled; the rate resets to 12 on reload. Planning pauses automatic time, while confirmed advances deliberately change it.

## Evidence and corrections

- Typecheck and 88 unit/simulation tests in 18 files pass. Added evidence covers clock/week rollover, skip/small-step equivalence, needs thresholds, chronological activities, same-time completion, staff versus fabrication calendars, valid delegation, reschedule/location restrictions, funds/authority/net-worth arithmetic, duplicate rejection, separate audiences, physical encounter seconds at debug rates, attended/delegated/overcommitted weeks, persistence round trips and malformed/denied storage.
- Browser checks cover actual dining/rest inputs, preview cancellation, sleep, paused clock, accelerated/debug time, safe reload and no double charge, delegated-week settlement, malformed-save preservation, denied writes, inherited landing/roll/station tests, high-speed map travel and calendar freezing during failed-area holds. Final full-suite count is recorded below.
- `life-lighting.json` and the dawn/noon/dusk/night images use normal terrace walking and explicit debug presets at a fixed viewpoint. `life-attended-week.json` records all five meetings attended at the Foundry office, two delivered projects, shared credit and Week 2 rollover. This uses debug skips, not a human-paced week.
- `life-containment.json`: normal input, 1,342 m over 89.31 seconds, three drones contained using 6 pulses and 2 guided launches, 7 hits, safe home landing/unequip/office return, zero recovery. Hero opinion rose 50→55 while CEO opinion stayed 50. No page errors or failed requests. Screenshot readback caused a 1.21-second frame; this is functional evidence, not an isolated performance comparison.
- `life-night-journey.json`: complete estate/company/home route with night time explicitly frozen for visibility/rebase testing, both station interactions, safe landings, 24 origin shifts, 23 peak resident regions and zero recoveries/holds. The frozen preview had the pre-version-bump badge and the same movement/lighting behavior. Later changes fix life weapon enablement, current-distance estimates, focus handling and restoration of the selected navigation target; they do not change the route controller.
- A full containment run exposed an incorrect weapon enable argument in the new adapter. Fixed and repeated successfully; the failed trace is preserved as `life-containment-first-failed.json`. A new browser regression explicitly verifies CEO firing is denied and an unupgraded equipped suit can fire. Its first wall-time-based station walk fell short under concurrent QA; it now waits on actual arrival. A legacy 07 browser test was pointed explicitly to `?life=0` after the default switched to the week mode. The full suite is repeated after these corrections.

## Final verification and local package

`pnpm typecheck`, `pnpm test` (88 tests / 18 files), `pnpm build` and the complete `pnpm test:e2e` suite (25 browser checks) pass. `pnpm package` creates a separate `artifacts/release/billionaire-superhero-0.8.0.zip`; the 0.7 archive is preserved. The extracted 0.8 package passed nested-path startup, sandboxed iframe pointer lock, business purchase, local save/reload without duplicate charge, frozen planning time, eight document milestones, gallery loading, narrow layout and explicit missing-manifest failure. No page errors or remote asset requests. Exact final inventory, size and SHA-256 are in `artifacts/release/package-report-0.8.0.json`; the archive is approximately 51 MB. `docs/evidence/life-package-browser.json` contains the packaged browser record. No upload occurred.

The full night commute measured 51,105 m / 527.27 seconds at the QA pilot's controlled cruising speed, with two safe landings, zero recovery, 278 loads / 257 evictions / 24 shifts / 23 peak residents. Frame median/p95 were 6.9/7.1 ms; maximum 277.8 ms, with 3 frames over 50 ms. The earlier daylight journey was 51,105 m / 527.8 seconds with a 7.1 ms p95, but used an earlier implementation. Concurrent tests, screenshots and version differences prevent a controlled day/night performance conclusion. This is not a newly timed maximum-boost commute or a low-end hardware guarantee.

## Scope and remaining work

This is five authored business appointments, two projects and three variations of one local encounter, not a broad market, dialogue system or general company simulator. Dining/rest are readable prototype markers rather than detailed rooms/animations. The sky is an authored light/color cycle, without astronomical sun/moon geometry, weather or lit city-window assets. The 30–45 real-minute typical-day target and nighttime comfort still need human review; automated skips do not establish enjoyable pacing.

Save data is browser/origin-local. Rate settings are debug-only, and restored encounters do not resume combat. No cross-device saves or offline simulation. The UI uses plain local DOM; scenes/world data remain independent of CEO/hero rules. Regional geometry, 3D asset fidelity and existing far-skyline limitations remain unchanged. The roughly 5.03 MB application bundle (1.86 MB gzip) remains an advisory; no host ceiling was used to reduce the intended game. Longer/lower-end performance testing remains open.

Reproduce: `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm test:e2e`, `pnpm package`. Additional actual-input runners: `tools/qa/life-lighting-review.mjs`, `life-week-review.mjs`, `life-containment-review.mjs`, and `journey-review.mjs` with `JOURNEY_NIGHT=1`, a distinct `JOURNEY_EVIDENCE` path and optional capture. Use the documented review URL environment variables for a frozen production preview. Concurrent functional checks and capture stalls preclude isolated performance claims.

---

# Living design 008 — business/life implementation roadmap

October 1, 2026. Integrated plan 008 into the living HTML with a sidebar destination, a planned milestone that participates in filters, a flexible 24-hour schedule, seven-day rhythm, metric definitions, and nine numbered implementation gates. Updated the detailed plan and index to use the same 08.1–08.9 sequence.

08.1 is explicitly the next playable handoff: weekday/HH:MM clock, midnight/week rollover, a smooth authored day/night lighting cycle, pause/loading freeze, readable night landings and origin-shift stability. The 12:1 calendar rate, 06:00/18:00 lighting profile and 30–45 minute typical day remain provisional. Later gates add chronological time advances/saves, needs, appointments, finances, delegation, reputation, an authored week and package verification. All 08 gates are planned; no clock, lighting or life-simulation runtime changes were made in this documentation turn.

Verification: pnpm typecheck, pnpm test (74 tests / 15 files), pnpm build, and the relevant living-document browser test pass. Browser checks verify the eight milestone cards, planned filter, all nine step links, local gallery images, and mobile overflow. Desktop/mobile captures remain under artifacts; the new life-week mobile view was also inspected. The existing large application bundle remains a known distribution limitation. The release ZIP was not replaced.

Next work: implement only gate 08.1, then record actual dawn/noon/dusk/night captures, a landing at each base after dark, clock lifecycle tests and human readability/pacing feedback before marking it built. The full suite and live week are not claimed by these documentation checks.

---

# Boost tuning — 700 km/h

October 1, 2026. The user reports an approximately three-real-minute boosted estate-to-work flight and requests a higher boost speed. Interpreted 700 in the HUD's km/h units: maximum forward boost increases from 140 m/s (504 km/h) to 194.444 m/s (700 km/h). Ordinary flight, walking, acceleration, and braking tuning remain unchanged.

Approach guidance now permits the BRAKE NOW cue beyond its former 300 m limit. At full boost, the theoretical braking distance is 315.1 m before reaction time; the warning includes the existing 25 m buffer. Regional loading safety uses that stopping distance plus its existing 220 m margin (approximately 535 m total). Both calculations now reference the configured braking rate.

Verification: `pnpm typecheck`, `pnpm test` (74 tests / 15 files), `pnpm build` (existing large-bundle advisory), and 12 relevant Edge browser tests (playground and regional suites) pass. Actual Rapier integration reaches 700 km/h and brakes to zero in 3.25 seconds within 315 m; thin-wall sweeps pass at both 60 and 30 Hz. The missing-area unit check now verifies an unavailable tile 500 m ahead triggers a safety hold at full boost. A new browser check uses normal station, launch, and boost inputs to reach 700 km/h, cross regional seams and an origin shift, then brake into airborne hover with zero recoveries. Existing browser checks confirm failed-area hold/retry, landing-to-walking, rolls, and pause behavior.

Limits and next work: the full estate/company commute has not been retimed at this speed, and the user has not yet reviewed its feel. Repeat that trip and assess arrival braking before finalizing calendar pacing. Prior route profiles and the existing release ZIP below describe the earlier tuning; this change updates source and the local production build, not that archived ZIP.

---

# Build 0.7 — living slices 04 through 07

October 1, 2026. User accepted the 03 suit-up / fly / return / remove loop, requested Oakland and neighborhoods, then authorized proceeding through the end of 07. All four later slices now have bounded implementations. This is a playable prototype handoff, not full-city fidelity, a campaign, or human release acceptance. No publishing, backend or account changes.

## What is playable

**04:** 484 one-kilometer source-driven cells across SF, Oakland and the peninsula. Checksummed fetch, a geometry worker, atomic render/collision commit, 36-cell residency cap, eviction/disposal, stopping-distance safety holds, T retry, recovery and synchronized local-origin shifts. Global player/interpolation/facility/objective coordinates stay in doubles. Original global collider transforms are retained to avoid accumulating precision error after many rebases. Missing coverage blocks outward motion and permits retreat. Network requests time out; unavailable startup data cannot expose a floorless world.

**05:** original 90 × 70 m hillside estate with a foundation extending beneath the slope, office, workshop, wide doorways and terrace. The default start is CEO at home. Both home and Foundry stations work. The visible optional commute requires launch at home, safe company landing, safe home landing and suit removal; it measures actual distance and simulation time. N cycles survey roofs; J restores commute guidance. The original playground, SF and tower scenes remain selectable; `?world=bay&start=foundry` is a regional development start.

**06:** synthesized thruster, wind and touchdown cues join workshop audio; comfort settings persist locally and pause/loading mute audio. Approach guidance uses speed, braking distance and descent rate. Original estate signs improve orientation. Geometry generation moved off the main thread after measured stalls; main-thread physics/GPU work still has a cost. A deterministic local ZIP includes every runtime chunk, documentation, SHA-256 inventory, dependency notices, ODbL database notice and conversion/source-lock files. No runtime external asset service.

**07:** a session-only responsibility loop. At an office as CEO, 1 responds immediately; 2 spends 45 seconds briefing the board. Three original uncrewed survey drones near home have a 150-second containment window; the board call is due at 180 seconds. LMB pulses and G guided projectiles use aim, range, cooldown, visible lock, swept target collision and Rapier world occlusion. At home, land, remove the suit and return to the office; H briefs/debriefs, success grants 3 credits, U spends 2 on doubled pulse damage, K repeats a day. Late board calls cost trust. Recovery fails an active/resolved incident, charges up to one repair credit and reduces trust. Failed incidents can be reviewed/retried. Pause and loading holds freeze the clock. Refresh clears game progress; only comfort settings persist.

The local incident is independent of the long commute and is part of the fictional world, not a separate in-fiction training simulator. No broad economy, civilians/enemy AI, full campaign, other archetypes, backend or save system was added.

## Evidence recorded

- Typecheck and 73 TypeScript unit/simulation tests pass, including actual Rapier estate movement, chunk seam walking, origin-shift support/reset, coverage-edge retreat, ordered journey landings, office gating/time/repair/upgrade outcomes, direct hit/miss/cooldown, guided lock/turn/hit and real wall occlusion before/after rebasing.
- Full geographic audit: 484 checksummed cells, 231,126 valid building polygon parts, 916 exact matching shared terrain edges. Estate sampled terrain 40.327–55.162 m, authored floor 57.221 m; foundation depth corrected to 20 m after the audit. Raw snapshots, venv and rebuilding tools are preserved.
- `regional-flight-profile.json`: 31,380 m / 374.4 s, Oakland and Mission safe roof landings/walking, Foundry return/removal, zero recovery; 171 loads / 149 evictions / 11 shifts / 23 peak residents. Initial synchronous build: p95 7.1 ms, worst 131.9 ms, max commit 127 ms, 28 frames >50 ms. Geographic extraction and another browser failure test ran concurrently: functional evidence, not an isolated benchmark.
- `journey-flight-profile.json`: 51,105 m / 527.8 s, both stations and safe terraces, objective COMPLETE, zero recovery; 278 loads / 257 evictions / 24 shifts / 23 peak residents. p95 7.1 ms, worst 111.1 ms, max commit 107.1 ms. Main JS heap end/peak 110.0/179.8 MiB. This pre-worker functional run overlapped development/testing and is not an isolated performance comparison.
- `gameplay-loop.json`: final production `index-CUeXxIKB.js` repeats the complete briefing → equip → pulse/guided containment → safe home landing → remove suit → debrief → upgrade, then deliberately recovers during a second incident. 1,342 m over 89.7 s; one expected recovery; no page errors or failed requests. Actual screenshots verify the target lock/health bracket and updated office UI. Capture readback stalls reached 1.12 s, so this is functional evidence only. The first successful implementation run is retained as `gameplay-loop-initial.json`.

The first automated regional attempt descended too aggressively and correctly registered a hard landing. That failing record is retained as `regional-first-approach-failed.json`. The pilot was corrected to limit vertical approach speed and require safe touchdown; collision rules were not relaxed. An early gameplay check against the development server was interrupted by hot reload, so the recorded successful check uses a frozen production preview.

## Worker route measurement

The separate 31.38 km production worker route completed in 373.98 s with zero recoveries, no holds, 175 loads / 153 evictions / 11 shifts / 23 peak residents. Median/p95/p99 frame intervals: 6.9/7.1/7.3 ms; worst 97.2 ms, 2 frames above 50 ms; maximum commit 52.1 ms. Main JS heap ended at 124.87 MiB and peaked at 258.08 MiB; it excludes the worker heap and full WASM/GPU/process memory. No screenshot capture, browser suite or geographic processing ran concurrently; ordinary document edits continued. Baseline overlap prevents treating this as a controlled comparison. See `evidence/regional-worker-profile.json` and PLATFORM_LIMITS.md. Frozen measured bundle `index-HdJeL9fC.js`; final UI/validation/sign corrections do not alter the successful covered-route simulation.

## Checks and package

Final checks: `pnpm typecheck`, `pnpm test` (73 tests / 15 files), `pnpm build`, and `pnpm test:e2e` (18 browser tests) all pass. Five Python pipeline tests, both regional cached-source verifications, the 484-cell audit and `pip check` also pass. The extracted local ZIP passed nested-path loading, sandboxed iframe pointer lock, office choice, frozen pause time and explicit missing-manifest failure, with no page errors, failed requests or remote asset requests. Exact archive hash/counts are in `artifacts/release/package-report.json`; no upload occurred. Reproduce with `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm test:e2e`. `pnpm package` writes the local ZIP. Standalone normal-input runners are `tools/qa/regional-review.mjs`, `journey-review.mjs`, `gameplay-review.mjs` and `package-review.mjs`; each writes raw evidence. Use the corresponding `*_REVIEW_URL` to select a frozen production server. Regional `REGIONAL_EVIDENCE` selects a new evidence file rather than overwriting the earlier run. Screenshot capture is optional and should remain off during frame-time measurement.

## Limits and next work

- New human review of regional navigation, sound, estate layout and the incident remains pending. User feedback covers movement/SF and 03 only. Automated piloting verifies behavior, not enjoyment.
- Geographic fidelity is still a blockout: flat extruded roofs, 40,618 estimated heights, coarse DEM and road widths, no Bay Bridge/elevated highway decks or bathymetry. Coverage is the union of released cells, not the full enclosing rectangle or whole Bay Area. Source accuracy has not been surveyed.
- Resident detail fades into fog; there is no far-distance skyline LOD. This can expose chunk boundaries at high viewpoints. A low-detail distant geography layer is the next visual streaming improvement.
- Worker preparation reduces main-thread geometry cost but cannot eliminate physics insertion, GPU upload, scheduling or garbage-collection stalls. Heap snapshots exclude the worker's heap, full WASM/GPU/process memory; no leak-free or low-end-device claim. Longer soak, hardware diversity and throttled-network runs remain next performance work.
- The current weapons use simple spherical drone hit volumes, bounded projectiles and one damage upgrade. They do not establish large combat encounter capacity, general AI, weapon balancing or multiplayer readiness.
- Next implementation after this authorized run: user review of 04–07, visible far-distance LOD and bridge/deck strategy, then a carefully chosen deeper incident/office loop. Enhancement/vigilante traversal and the broader calendar/campaign need their own playable probes.

---

## Historical build reports

# Milestone 03 implemented — Foundry Tower and CEO ↔ Hero — build 0.4

Date: October 1, 2026. Scope: all six steps of living-design milestone 03. The default experience now starts in the fictional Foundry Tower CEO office. The user’s earlier positive flight feedback concerns build 0.3; human review of this new interior and equipment sequence remains pending.

## Delivered

- Registered an original penthouse overlay at the imported Spear Tower / One Market Plaza footprint. Its 50 × 32 m floor connects the office/lounge, workshop and open launch terrace. The imported top volume is shortened beneath the authored floor, while the lower building, source snapshot and real distances stay intact. Replacement provenance: `public/world/sf-sample/foundry-overlay.json`.
- Matching rotated walls, rails, glazing, furniture and robot bases; the floor shares its actual transformed triangle geometry with collision. Tests cover the footprint, both doorways, office/station/terrace support, wall/ceiling blocking and terrace landing/takeoff.
- Independent equipment controller: CEO → equipping → Hero → unequipping. V starts a 3.2-second assembly or 2.4-second removal near the grounded station. B, jump, loss of support or moving away cancels to the preceding stable state. Repeated V cannot queue/reverse; pause freezes; completion grants/removes abilities atomically.
- CEO walking/sprinting/jumping, gated powered flight and rolls, equipment-sensitive HUD, office restart/recovery. Hero landings preserve the suit. Explicit SF survey and playground links remain equipped development starts.
- Original procedural robot arms, armor pieces, first-person gauntlets and synthesized servo/completion cues. Independent sound and assembly-motion preferences persist locally; pause mutes the audio. The shared world exposes neutral station coordinates; only the technology equipment implementation is built.
- Living HTML revision 004, actual office/assembly/terrace captures, controls, source notes, roadmap and asset inventory updated. All six implementation steps are built; human acceptance remains a separate next check.

## Verification

- `pnpm typecheck`: pass.
- `pnpm test`: 62 tests passed in 11 files, including real Rapier traversal and CEO capability tests.
- `pnpm test:e2e`: all 13 tests passed without retries. Includes CEO F/Q denial, jumping, equipment/HUD transitions, repeated activation, pause, cancellation, remote restriction, removal, restart mid-sequence, optional effects/settings, existing movement/SF regressions, and living-document images/mobile layout.
- Production Edge loop (`tools/qa/tower-review.mjs`, 1440 × 900): five uninterrupted office → equip → terrace → waterfront circuit → terrace → unequip → office cycles, all five terrace touchdowns safe, 40 checkpoints, zero resets/recoveries and page errors. Uses normal inputs, actual movement/collision and read-only diagnostics, without teleportation. Final state: CEO, grounded on Foundry floor, five completed equipment cycles. Raw record: `docs/evidence/tower-cycles.json`.
- Inspected actual office, mid-assembly and equipped-terrace screenshots. The original furniture/robot geometry is a graybox; no final-art claim. Audio initialization/settings were exercised without page errors; audibility/subjective sound quality was not independently listened to or accepted by the user.
- Production build: pass. Final application bundle `index-rv9auFZC.js`, 4,955.76 kB / 1,832.23 kB gzip. Existing Vite large-chunk advisory persists.
- Nested `/release/` production smoke: both equipped SF flight and default CEO tower entry work with pointer lock; packaged document images/filter work; zero page errors, failed HTTP responses or remote requests. This is not an itch-hosted/iframe test.

## Tower performance comparison

The same production SF route was repeated once before robot presentation and once after: headless Edge 154.0.4258.37, 1920 × 1080, balanced pixel ratio 1, RTX 4080 / i7-13700KF / approximately 32 GiB. Each pass traversed about 3.23 km with three safe roof/street touchdowns and walking checks. No browser test suite ran concurrently with either measured pass. Ordinary desktop/document work was not isolated away. The five tower cycles were a separate behavioral run, not a frame-time benchmark of assembly.

| Version | Duration | Median / p95 / p99 frame | Worst | JS heap end / peak | Geometry / colliders / max calls |
|---|---|---|---|---|---|
| Penthouse before robots | 247.4 s | 8.4 / 8.7 / 8.8 ms | 91.6 ms | 61.40 / 74.34 MiB | 64 / 49 / 64 |
| With robots and gauntlets | 247.3 s | 6.9 / 7.1 / 7.3 ms | 119.4 ms | 45.29 / 75.18 MiB | 95 / 53 / 95 |

The final measured pass had 4 frames over 33.34 ms and 3 over 50 ms, 0.0668 s dropped simulation catch-up, zero recoveries and no page errors, failed requests or remote requests. App CPU p95 was 0.9 ms; this measures JS simulation/render submission, not GPU execution. Renderer counts reached 5 textures and 274,934 submitted triangles. One region remained preloaded. Local readiness was 627 ms, without network throttling.

The before-robot pass had two >50 ms frames (91.6 ms worst) and 0.0234 s dropped catch-up. The prior build 0.3 baseline had p95 8.6–8.7 ms over three passes. This small comparison is not a controlled benchmark or a memory-leak proof. JS heap excludes full WASM/browser/VRAM usage; lower-end devices, longer sessions and streaming remain unmeasured. No sustained frame-budget failure or itch.io/engine wall was demonstrated.

Raw evidence: `docs/evidence/tower-before-assembly-profile.json` (pre-robot bundle `index-DuDfNd2e.js`) and `docs/evidence/sf-flight-profile-0.4.json` (robot bundle `index-JWN45Afh.js`). The final application additionally corrects two CEO status strings; movement, render geometry, audio and equipment logic are unchanged from the measured robot build. Both builds use the same checksummed geographic snapshot. Reproduce the current route with `SF_REVIEW_CYCLES=1`, `SF_REVIEW_URL` pointing to the production preview, and `node tools/qa/sf-review.mjs`. Reproduce the full tower loop with `TOWER_REVIEW_URL` and `node tools/qa/tower-review.mjs` (five cycles by default).

## Findings and limitations

A large rotated floor cuboid initially caused slow walking at this location. Replacing it with triangles from the exact rendered floor resolved the actual doorway traversal test; no controller speed change was used to conceal the issue. A browser cancellation test initially inferred station distance from a timed walk and remained just inside the 1.8 m radius; it now waits for measured distance before testing remote rejection. Final behavior checks pass.

Robot arms and attachment pieces are cosmetic; fixed mounts have collision. The interior is a simple playable layout with no elevators, doors that open, staff, save system, mobile suit delivery, or character-body animation. Workshop sounds exist; thruster/wind/landing audio remains future work. The SF data is still historical and bounded, with no regional streaming/rebasing. No combat, economy, backend, publication or milestone 04 implementation was added.

## Next user review

Enter Foundry Tower, walk straight to the assembly ring, press V, wait for Hero Mode, walk to the terrace and press F to launch. Return gently to the ringed terrace, walk to the bay and press V to remove the suit. Review room proportions, assembly duration, optional sound and first-person visibility. Living-design 04 remains the next planned implementation: safe regional loading before expanding the real-distance map.

---

Earlier entries below are historical; pending 03 statements are superseded by build 0.4 above.

# SF slice review complete; penthouse base planned — build 0.3 review

Date: October 1, 2026. User feedback: “Flies like a dream”; the user successfully flew around the 2 × 2 km area. Requested scope: finish the last two living-design SF tasks (geometry review and repeated-flight performance), then plan a landmark Market Street tower penthouse as the workshop/base for 03. This number is the living-document equipment slice, distinct from the original M3 presentation milestone.

## Delivered

- Fixed 45 foundation gaps found by perimeter sampling, worst 1.351 m. Geographic preprocessing now includes footprint/DEM-triangle intersections, courtyard boundaries and enclosed grid vertices. A full 3,488-part recheck has zero perimeter gaps above 2 cm; both survey pads retain margin and exact roof contact.
- Fixed full-width road draping. Earlier centerline-only elevation produced edge offsets of −2.885 to +3.130 m. Street faces now follow the shared terrain triangles with a 2.5 cm visual offset, including across their width; collision remains the same terrain surface. Identical ribbon segments are not duplicated. Estimated widths and absent bridge/tunnel decks remain documented.
- Audited source conversion, heights and a landmark candidate. Raw/processed maximum discrete Hausdorff difference is 0.352 m; after the declared simplification the maximum quantization/conversion difference is 0.704 mm. These are conversion checks, not surveyed absolute accuracy. See `docs/evidence/sf-geometry-audit.json`; the pre-fix foundation evidence is retained alongside it.
- Added opt-in, bounded, read-only flight diagnostics (`?diagnostics=1`) and a repeatable production-browser route in `tools/qa/sf-review.mjs`. Ordinary play does not collect these metrics. The route uses normal input and real controller/collision; no teleport, forced collection or physics bypass.
- Updated the living HTML, detailed [SF review](SF_SLICE_REVIEW.md), provenance, roadmap and [milestone 03 plan](../plans/003-tower-suit-up.md). Proposed site: Spear Tower / One Market Plaza; original fictional penthouse office, workshop, robot station and terrace. The exact building and “Foundry Tower” working name are proposals, not user-confirmed canon. **The interior and suit-up mechanic are not implemented.** The later peninsula estate route remains planned.

## Repeated production flight results

Headless Edge 154.0.4258.37, 1920 × 1080, balanced render ratio 1, RTX 4080 through ANGLE/D3D11; i7-13700KF / ~32 GiB RAM. Three uninterrupted cycles: 742.8 seconds, 9.71 km, nine safe touchdowns and nine roof/street walking checks, zero resets/recoveries. No page errors, failed asset requests, or remote requests. This is automated runtime evidence; the separate human observation is the user's SF flight feedback.

| Pass | Median / p95 / p99 frame | Worst frame | JS heap end / peak | Catch-up dropped |
|---|---|---|---|---|
| 1 | 7.0 / 8.6 / 8.7 ms | 299.8 ms | 43.96 / 73.57 MiB | 0.458 s |
| 2 | 8.4 / 8.7 / 8.8 ms | 23.7 ms | 49.77 / 69.42 MiB | 0 s |
| 3 | 8.4 / 8.7 / 8.8 ms | 25.9 ms | 60.99 / 69.60 MiB | 0 s |

The first pass had four frames over 50 ms; later passes had none over 33 ms. Their cause is unisolated, so they remain recorded findings. Application CPU p95 was 0.8 ms in all passes; this is CPU submission, not GPU execution time. Every pass retained 15 render geometries, 12 colliders, one region, and one renderer-counted texture, with at most 15 draw calls / 273,190 submitted triangles. Per-pass JS heap minima remained about 43 MiB despite rising endpoints, consistent with different collection phases; this short record cannot establish absence of leaks. Full browser/WASM/VRAM memory and long-session behavior remain unmeasured.

Local ready time: 613.9 ms from navigation, including world fetch/geometry 298.7 ms and physics 165.9 ms. This was not a network-throttled cold-load test. Raw checkpoints, timing distributions, memory timeline and environment are in `docs/evidence/sf-flight-profile.json` and `test-machine.json`. No other browser test suite ran during profiling. Normal desktop/documentation activity was not isolated away.

## Verification

- `pnpm typecheck`: pass.
- `pnpm test`: 53 passing tests in nine files. Added real SF roof landings → walking, Market Street slope movement, every rendered road face's terrain offset, and frame-distribution checks. Existing flight, roll, collision, focus and timing tests remain.
- `.venv/Scripts/python.exe -m unittest discover -s tools/geo/tests`: five passing tests, including missed terrain dips/interior extrema.
- `tools/geo/audit_slice.py`: pass after correcting courtyard-part matching in the audit. Output and raw baseline retained.
- Two offline builds are byte-identical, scene SHA-256 `2f62b0c0d15ae1c3e1f218ab502c997308a5062820d284812e7ca3b01d574e0f`; runtime scene 1,795,625 bytes. Local source snapshot unchanged.
- Production build used for profiling: pass, JS 4,938.70 kB / 1,826.47 kB gzip. Vite's existing large-chunk advisory persists.
- `pnpm test:e2e`: 12 passing browser tests, 38.0 seconds, exit 0. Includes opt-in diagnostics and paused-frame exclusion, original flight/ground regressions, SF startup/corruption handling, and document navigation/images/mobile width.
- Inspected actual in-game Market Street grounded capture and the proposed tower reference view; both are added to the living design. Visual-only capture timing is separate from the three performance loops.
- Final `pnpm build`: pass, unchanged profiled application bundle plus updated documents, evidence and screenshots.

One initial diagnostic flight was interrupted by Vite hot reload while road geometry was edited; its incomplete data is not reported as a measured pass. Profiling then moved to the stable production build. A first visual-only approach at 180 m met a rooftop and stopped as expected; the capture route uses the already-verified 280 m clearance. A new roof test initially assumed too much travel during the first half-second of contact settling; final acceptance checks meaningful displacement plus recovery to the configured walking speed. No player-speed tuning was changed to satisfy it. A document check exposed overflow from the new six-column metrics table; its table now scrolls within the mobile layout. Two older browser scenarios could send input before asynchronous pointer lock completed; all start/resume input scenarios now wait for active play. The final full suite passed without retries.

## Limits and next work

Living-design milestone 02 is complete for the bounded sample: flight feedback, geometry review, automated landings/walking, performance evidence, and transparent map limits. It does not complete original step 5C/5D, whole-city fidelity, or the connected peninsula journey. No itch.io/engine wall was encountered. Begin milestone 03 with the tower overlay and walkable penthouse, then equipment state and the suit-up loop. Re-run the measured route after that overlay. Later investigate first-pass stalls, longer memory soak, contemporary landmark data, decks, streaming/rebasing, lower-end hardware and distribution.

---

The entries below are historical. Their pending SF-review statements and test counts are superseded above.

# San Francisco sample and living design — build 0.3

Date: October 1, 2026. Latest user direction: the revised landing/walking feels good; proceed with SF and capture the CEO/Hero suit-up distinction in a living HTML design document.

## Delivered

- Selectable, real-scale 2 × 2 km downtown SF sample at `?world=sf`, alongside `?world=playground`. It includes 3,488 source-driven building parts, 1,006 road segments, shoreline, 129² shared terrain samples, and two authored survey roofs. Coordinates are in projected meters; this is not the full Bay Area.
- Buildings preserve footprint holes and use source-reported median height where available. Eight merged building material meshes and the terrain feed matching triangle geometry to Rapier. Roads use estimated-width ribbons over shared terrain. Detailed facades, roofs, bridges, tunnels, and contemporary landmark replacements are not built.
- Geographic tools in `.venv`: pinned pyproj, Shapely, rasterio, and transitive requirements. Bounded `fetch`, offline `build`, and `validate`; a source-lock manifest includes exact request URLs, metadata, counts, and SHA-256 hashes. No game-time remote map requests.
- SF startup verifies the runtime checksum before enabling play. Invalid data produces an error and preserves the playground link. Coverage warnings, bounded-area recovery, water recovery, source labels, and geographic survey destinations are implemented without putting flight rules into the map data.
- `docs/billionaire-superhero.html`: responsive, navigable living design with decisions, CEO/Hero state proposal, archetypes, controls, source coverage, seven implementation steps, acceptance criteria, open decisions, changelog, and actual screenshots. Milestones can be filtered. It follows the user's Daily Detective document structure; that project was read only.
- The design distinguishes equipment/identity from locomotion. A robot-assisted tech bay is proposed; a vigilante gear station shares the future equipment contract. Landing must never unequip the suit. **The suit-up mechanic itself is not implemented**; test scenes still start equipped and label that fact.
- Production packaging includes the living HTML, stylesheet, screenshots, supporting docs, and plans. No publication/upload occurred.

## Geographic findings

DataSF's PDDL footprints provide a concrete municipal-height baseline, replacing the initially proposed Overture source for this small probe. They derive from 2010 masses refined in 2017; this is explicitly a historical-data sample, not a complete present-day skyline. USGS elevation is a cached resampled 3DEP service response. Live upstream services are mutable; the local cached snapshot, not a guessed release ID, is the reproducible source.

32 source features receive a labeled 12 m height estimate. 322 courtyard holes survive. 81 tiny parts and one polygon invalid after millimeter rounding are rejected with reasons. 28 road features in excluded categories are omitted. Land nodata fails the build; the 1,197 water-side grid samples use a documented synthetic seabed. See `MAP_DATA.md` and `data/regions/sf-sample.quality.json` for exact limitations.

The imported scene is 1,795,620 bytes before compression. The current built folder totals approximately 9,383,967 bytes across 18 files including the living documentation. The JavaScript bundle is 4,933.70 kB (1,824.64 kB gzip); Vite's existing large-chunk advisory remains. This is not a measured itch.io failure or a regional memory/performance result.

## Verification

- `pnpm typecheck`: pass.
- `pnpm test`: 48 passing tests across seven files. New tests verify courtyard holes in rendered and Rapier geometry, roof blocking, and matching terrain interpolation/physical heights.
- `python -m unittest discover -s tools/geo/tests`: four passing tests. Checks projection round trips/real-meter distance, unknown licenses/unbounded regions, checksum tampering, valid imported geometry, holes, IDs, and Market Street source presence.
- `.venv` dependency check: pass. Cached fetch and runtime validation pass. Two offline builds produced byte-identical scene SHA-256 `c9827b59334f4561f7c0e1516c636c002939bbc31ebf1de6ad13a6842a12f162`.
- `pnpm build`: pass; map assets and design package included.
- `pnpm test:e2e`: 11 passing tests, 37.6 seconds, exit 0. Coverage includes document links/images/filter/mobile width; original playground regressions; SF loading, supported spawn, walking, actual pointer capture, powered ascent, reset, and corrupt-map handling.
- Production smoke under a nested `/release/` URL: pass. SF data loaded, pointer lock captured the canvas, powered flight worked, and built document images/filter worked. Zero page errors, failed asset requests, or external requests. The temporary production server closed afterward. This does not verify an itch-hosted iframe.
- Inspected real SF overview plus desktop/mobile living-document screenshots. Geographic plan view comes from the processed source geometry. Independent control-point/basemap comparison, detailed street-level alignment, representative frame times/memory, and a human SF playtest remain pending.

One browser run was interrupted by a development-server restart while its configuration was being changed; it failed with connection refused. The stable rerun is the reported result. No source-accuracy or performance claim is inferred from startup success.

## Next work

1. User SF flight/landing/street review; inspect local source-height and terrain/foundation issues and collect representative performance evidence.
2. Implement the proposed CEO/Hero equipment station as a small separate slice; validate transitions before robot-animation polish.
3. Continue step 5C chunk streaming, collision readiness, and origin rebasing before expanding to the peninsula home/company route.
4. Evaluate newer footprint/height sources and selected original landmarks before fidelity claims. Preserve real distances, shared world data, and the documented itch.io policy.

The following sections are historical implementation records. Their old geography scope, test totals, and controls are superseded by this entry.

---

# Ground movement, aerial rolls, and aviation HUD

Date: October 1, 2026. Build 0.2.0.

## Follow-up: automatic walking on ground contact

The user reported being unable to walk after landing. Support now determines grounded locomotion before interpreting movement input and after collision resolution. Small upward velocities introduced at contact can no longer keep the suit in powered-flight mode. The brief lockout after an intentional jump or F takeoff still prevents immediate re-grounding. A new touchdown records incoming speed for safe/hard feedback, then clears flight momentum so ordinary walking can respond immediately. Descend may remain held; there is no F-toggle requirement to start walking.

Added regressions for powered touchdown followed by walking on the terrace, rooftop, and yard; continued movement at several floor-tile offsets; supported contact with residual upward velocity; and fast-touchdown momentum clearing. The new browser scenario flies off the terrace, lands under powered descent, walks while descend stays held, jumps, and takes off again. These are automated reproductions of the relevant states, not a replay of the user's exact route.

The first browser run exposed an older test timing race: simulated blur could precede completion of mouse capture. That test now waits for active play before dispatching blur. Final rerun results are in the table below. No new human playtest is claimed. Next: user confirmation of the revised landing handoff, then the remaining movement/collision gate and SF sample.

## Outcome

Implemented the user's next playable increment: conventional on-foot movement, deliberate flight rolls, and an original Ace Combat-inspired instrument display. The map remains the labeled synthetic playground. `.venv` and the real-scale Bay Area direction are preserved.

- On foot: WASD, Shift sprint, Space jump, acceleration/braking, gravity after jumps and ledges, and collision against walls. Three 25 cm terrace steps are usable in both directions. Holding Space does not repeatedly jump or launch.
- F explicitly engages flight or disengages into a fall. Powered flight retains thrust, ascent/descent, boost, hover damping, and braking. Landing returns to walking. Ordinary foot jumps use an 8 m/s safe-impact threshold; powered approaches retain the stricter 4 m/s threshold.
- Q/E rolls through 360 degrees at 180 degrees/second; releasing holds the bank. Hold Z to level along the shorter arc. Roll is interpolated in the camera layer, leaves the upright capsule and world-relative thrust axes intact, freezes on pause, and resets on landing, unpowered falling, or reset. This is assisted suit flight, not a full aircraft aerodynamic model.
- Green HUD: speed in km/h, height above the surface below in meters, compass heading, projected pitch ladder/horizon, bank angle, vertical speed, flight-path marker when moving forward in view, and projected rooftop navigation with off-screen arrows. Ground mode hides flight attitude detail. The yard's north is synthetic until geographic data arrives.
- Updated menu and context-sensitive control hints. The existing reduced-motion preference is now labeled “Disable speed FOV effect”; explicit roll remains available independently of that setting. No automatic camera bank or shake was added.

## Collision findings and fixes

New movement tests exposed flat-ground snags on the original 1,800 m cuboid, particularly hundreds of meters from its center. Increasing clearance helped the nearby case but did not fix the distant cases. The final implementation keeps the original 2 cm clearance and partitions only the floor collision into 100 m finite tiles, retaining the single visual mesh and common surface identity. Regression cases now traverse seams and a tile corner in different directions. This is a local playground collision fix, not the future geographic streaming system.

Walking now derives horizontal speed from resolved displacement. Applying every intermediate collision normal had unnecessarily slowed successful stair climbs. Flight still removes momentum into contact normals. The collision adapter enables small steps and ground snapping only during grounded movement.

## Verification

Final checks completed successfully. Browser tests use actual pointer lock in headless Edge; they are not a human feel assessment.

| Check | Final result |
|---|---|
| `pnpm typecheck` | Pass |
| `pnpm test` | 45 passing tests across six files |
| `pnpm build` | Pass; 4,895.00 kB JavaScript, 1,812.46 kB gzip; existing large-chunk advisory |
| `pnpm test:e2e` | Eight passing Edge browser tests; exit 0 |

The existing development server remains available at http://127.0.0.1:5173/.
- Simulation coverage adds normal jump/landing, sprint and bounded diagonal motion, stopping, ledge falls, stair ascent/descent, flight disengagement/reengagement, ground wall blocking, distant floor/seam movement, full rolls, short-arc leveling, upright reset, and HUD projection at changed look/roll angles.
- Browser coverage adds held Space and F behavior, grounded roll suppression, banked instruments, bank hold, pause/resume preservation, Z leveling, visible velocity marker, gravity after flight disengagement, and landing.
- Inspected actual menu, ground, level-flight, and banked-flight captures at 1440 × 900. Screenshots: `artifacts/first-flight-menu.png`, `artifacts/ground-movement.png`, `artifacts/first-flight-airborne.png`, and `artifacts/banked-flight-hud.png`.

## Limitations and next work

The user's earlier “flight is ok” feedback informed this increment. The revised walking, roll feel, and HUD still need user playtesting. No new human playtest or production-host/itch embed test is claimed. No geographic data, sound, weapons, crouching, gamepad input, moving platforms, or full slope/corner coverage was added. Reset still returns to the home pad. Performance profiling and repeated rooftop approaches remain pending. Vite's existing large-bundle advisory remains; no new hosting limit was encountered.

Next: tune walking and deliberate rolls from play feedback, complete the remaining movement/collision gate, then import the bounded SF geographic sample. The rest of this file is the historical first-increment record; its held-Space controls and test totals are superseded above.

---

# First implementation increment

Date: September 30, 2026, America/Los_Angeles.

## Outcome

Plan steps 1–2 are implemented: a runnable Three.js/TypeScript/Vite project and a first-person synthetic movement playground. Early step 3–4 flight/collision behavior is also implemented, but those milestones remain in progress pending more edge-case tests and human flight tuning. This is the technology archetype foundation, not a real SF map or a completed mansion/company journey.

## Implemented behavior

- First-person grounded walking with yaw-only movement and pitch-clamped mouse look.
- Brief held launch, powered ascent/descent, aim-directed thrust, forward boost, passive hover damping, and active braking.
- Upright capsule movement resolved by Rapier's character controller against shared static box definitions.
- Safe versus hard touchdown feedback based on incoming speed; no route objective is implemented yet.
- Reset and out-of-bounds recovery to a fixed valid launch pad, clearing held input and velocity.
- Click-to-play mouse capture, Escape release, blur/hidden-tab pause, bounded fixed-step catch-up, and fresh input on resume.
- Speed, height above the surface below, flight state, and rooftop distance/direction.
- Sensitivity, invert-Y, reduced motion (default on), and quality settings with guarded local persistence.
- Original procedural playground: pad, workshop mass, rooftop, towers, and a thin wall. Synthetic scenery is labeled on screen.

## Main modules

`src/app` handles timing/lifecycle; `src/input` handles browser input; `src/player` owns movement; `src/physics` adapts Rapier; `src/camera` keeps cosmetic effects separate; `src/world` supplies shared visual/collision data; `src/ui` provides controls/settings/telemetry; `src/config/tuning.ts` owns primary movement values.

Root README, AGENTS, and affected design documents were reconciled with real-scale geography, shared archetypes, Anthem inspiration, and the instruction to continue beyond itch.io limits while documenting them. `.venv` remains intact and has no geographic packages yet.

## Verified toolchain

| Component | Version |
|---|---|
| Node used for checks | 24.19.0 (bundled runtime) |
| pnpm used for installation / frozen lockfile verification | 10.21.0 |
| Sandbox pnpm launcher | Reports 11.25.0; script checks succeed with automatic dependency verification disabled |
| Three.js | 0.186.1 |
| Rapier compatibility package | 0.21.0 |
| TypeScript | 7.0.2 |
| Vite | 8.3.1 |
| Vitest | 5.0.3 |
| Playwright | 1.63.0 |
| Python venv | 3.12.6 |

The tool environment exposed two pnpm runtimes. The lockfile was installed and rechecked using the working 10.21.0 runtime. Project configuration prevents script execution from implicitly reinstalling dependencies. No global runtime or persistent PATH was altered. `start-local.cmd` runs the installed Vite directly with the available bundled Node, bypassing that dispatch issue.

## Verification evidence

| Check | Result |
|---|---|
| `pnpm install --offline --frozen-lockfile` with installation runtime | Pass; lockfile up to date, no downloads |
| `pnpm typecheck` | Pass |
| `pnpm test` | 17 passing tests across four files |
| `pnpm build` | Pass; `dist/index.html` and assets emitted |
| `pnpm test:e2e` with an existing local dev server | 5 passing browser tests; final run exited 0 |
| Production preview at port 4173 | Pass; real pointer lock and launch, no page errors or failed asset requests |
| Production runtime request origins | Only the local preview origin; no external assets/maps/fonts |
| Visual inspection | Menu and airborne screenshots inspected at 1440 x 900; controls/HUD visible and scene renders |

Simulation tests cover equal-time stepping at 30/60/144 Hz, bounded stall work, pause debt reset, monotonic braking, bounded input vectors, resting support, pitch-independent walking, launch/hover, safe/hard touchdown classification, recovery, thin-wall sweeps at boost displacement for 30/60 Hz, and wall sliding. A grounded-contact bug discovered by the walking regression was fixed so a small normal-induced vertical velocity cannot trigger powered flight.

The walking test compares level and near-vertical look under the same physical contacts. Rapier contact correction produces slightly less than nominal distance on the pad; this is not a speed benchmark or a claim that ground feel is fully polished.

Browser tests cover startup, actual pointer capture, walking/launch/braking, Escape pause, fresh input after resume, synthetic blur, reset, settings persistence, corrupt storage fallback, and resize. Actual OS tab-switch behavior and a full manual rooftop approach remain unverified. The first automatically managed test-server run hung during teardown after all five cases completed; rerunning against an independently started server completed successfully. The test-server command now invokes Vite directly rather than nesting pnpm.

## Browser/device record

- Windows desktop host; headless Microsoft Edge 154.0.4258.37, viewport 1440 x 900.
- WebGL reports ANGLE / NVIDIA GeForce RTX 4080 / Direct3D11.
- Balanced pixel ratio cap 1; settings test exercised the 0.75 cap.
- This run verified behavior and screenshots. It did **not** collect representative median/p95 frame times, memory over repeated journeys, cold-network timings, or a human enjoyment assessment.
- Current generated JS is approximately 4.89 MB, approximately 1.81 MB gzip. Vite reports a large-chunk advisory. See `PLATFORM_LIMITS.md`; this is not an observed hosting failure.

## Run/build commands

Use Node 24 LTS and pnpm 10.21.0: `pnpm install --frozen-lockfile`, `pnpm dev`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm preview`, `pnpm test:e2e`. For this machine's immediate play session, use `start-local.cmd` and http://127.0.0.1:5173/. README documents the bundled-runtime fallback.

The development server was left running on localhost:5173 for the user. The temporary production preview was stopped after smoke testing.

## Known limitations and next task

No real map data, terrain streaming, origin rebasing, mansion/company route progression, sound, cruise toggle, weapons, other archetype behavior, or itch.io package/upload yet. Decorative posts are not colliders; distant hill silhouettes are outside the accessible boundary. Reset always returns to the one home pad. Collision has initial regression coverage, not yet the complete slope/corner/roof-edge/hitch matrix.

Next: manually tune launch -> cruise -> brake -> hover -> rooftop approach, test repeated safe landings and edge contacts, then complete the remaining step 3–4 checks. After that, use `.venv` for the bounded downtown SF map-data sample in step 5A. Platform constraints are recorded and worked around rather than treated as a reason to stop the project.
