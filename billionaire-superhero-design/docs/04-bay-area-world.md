# 04 — Real Bay Area geography with staged coverage

## Geographic intent

The user selected real-world distances and geographic source data. Begin with downtown San Francisco/Market Street, expand through the peninsula to the fictional estate, then add East Bay, Marin, and further regional coverage. The mansion and company remain original authored locations. Source-driven footprints, roads, shoreline, and USGS elevation guide the scene; inferred heights and authored modifications must be identified. This is not a surveyed reconstruction.

The estate takes inspiration from wooded peninsula hills near Palo Alto. Exact municipality is open. Use a fictional property, not a replica of a real person's home. The company tower is also fictional.

## Superseded coordinate sketch — historical reference only

Do not implement the old compressed coordinates below as real geography. The current plan uses a shared projected meter frame, chunk-local render/physics positions, and origin rebasing, with no deliberate distance compression. The table is retained only to explain the original design history; actual destination coordinates will be selected from the imported map.

| Place | Approximate center (X, Z) | Role |
|---|---|---|
| Mansion estate | (-800, 2400) | Southern home, raised wooded terrain, broad practice lawn |
| Mid-route peninsula | (-500, 0) | Sparse development, terrain and trees conveying speed |
| Downtown district | (-400, -2200) | Dense flight playground, initially about 1 km across |
| Company tower | (-250, -2400) | Roof landing landmark; provisional roof height 180 m |
| Bay | East of a curved shoreline around X = 500 | Open flight area and visual orientation |

The former 4.8 km journey is superseded. Measure actual source-coordinate distance and travel time for the selected destinations. Set ground heights from the same terrain representation used for collision. A short local onboarding exercise is separate from the full peninsula commute.

## Three levels of detail

1. **Interactive destinations:** mansion workshop/terrace and company rooftop. Clear scale, readable surfaces, detailed close-up props.
2. **Flyable middle distance:** selected streets, simple building masses, terrain, trees, and solid collision. Enough detail for speed and landing judgment.
3. **Distant scenery:** skyline silhouettes, hills, water, and haze. No implied fully detailed neighborhoods beyond the playable boundary.

Favor a legible silhouette and good lighting over thousands of bespoke buildings. Give the company tower a unique shape and light treatment visible at distance. A destination marker supports recognition; it should not be the only way to find it.

## Landmark priorities

Required: wooded estate, changing terrain, Bay shoreline, dense SF-inspired skyline, Market Street-inspired diagonal corridor, and company tower.

Optional after flight works: a Bay Bridge-inspired span extending east from downtown, or distant Golden Gate-inspired scenery toward the northwest. Do not relocate a landmark next to Market Street just to fit it in a screenshot. Omitting it is better than making the two bridges indistinguishable.

## Landing spaces

Home pad: approximately 24 × 24 m, unobstructed approach, generous practice space nearby. Company pad: approximately 30 × 30 m within a larger roof, lit perimeter, visible from above, no mandatory precision tunnel. Additional roofs may be landable without being formal checkpoints.

Detailed interiors, road navigation, and satellite textures remain deferred. Geographic preprocessing is planned now: bounded Overture/OSM vector extracts and USGS elevation, pinned source manifests, attribution, and locally served runtime chunks. Actual imports have not begun; the first runnable scene is synthetic. See the root plan's step 5 for data validation, regional coverage, and loading gates.
