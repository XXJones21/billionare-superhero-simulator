# Regional geography — build 0.7

The main world contains **484 one-kilometer cells**: an 18 × 9 km SF–Oakland corridor and a contiguous 14 × 23 km peninsula corridor. Their union is playable; the corners of the enclosing rectangle are not filled with invented city. Distances stay in meters. It is bounded regional coverage, not the entire Bay Area. Oakland, North Beach, Mission and peninsula destinations share the world with the estate and Foundry. The original 2 km SF scene remains independently selectable.

## Sources and license

Regional buildings, surface roads and water polygons use the pinned **Overture 2026-09-23.1** release. © OpenStreetMap contributors and Overture Maps Foundation; extracted source records also credit **Microsoft ML Buildings, TomTom and USGS Lidar**. These layers and this derived regional geographic database are made available under [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). See [Overture attribution](https://docs.overturemaps.org/attribution/) and [OSM copyright](https://www.openstreetmap.org/copyright). The exact retained source fields, release, query bounds, retrieval times and checksums are in the regional source locks. USGS 3DEP elevation is public domain; the accepted downtown core retains its DataSF PDDL snapshot (below).

The packaged `world/bay-corridor/*.json` files are the machine-readable derived database, not an encrypted asset format. They include source IDs, local coordinates, heights, estimates and terrain samples. `manifest.json` defines each tile's center, CRS origin, checksums, boundaries and source snapshots. The archive includes the same database under ODbL, the license text/link, attribution and build scripts/source locks in `geography-source/`. Original application code and invented estate/tower/robot/drone art are separate from the source-derived database; no third-party franchise assets are included.

## Conversion and boundaries

- **223,681 source building features**, split into **231,126 valid runtime polygon parts**. Heights missing from source use floor count × 3.3 m or a labeled 12 m fallback (40,618 estimated source heights across both extracts). Roofs are simple extrusions, not surveyed facades or a complete contemporary skyline.
- Source footprints simplified by 0.25 m and rounded to millimeters. Extrema include terrain vertices and triangle/perimeter intersections. Tiny/invalid pieces are rejected and reported. Each 1 km tile batches buildings into eight materials; roofs and walls supply matching collision triangles.
- USGS terrain is resampled every 15.625 m to 65² samples per tile. The peninsula's joining edge uses the Bay edge samples exactly. Audit: all **916 shared tile edges** match; every runtime checksum and building polygon passes. Water is an authored flat surface above a simplified seabed, not tides or bathymetry.
- Motorway/trunk, nonzero-grade segments, and flagged bridges/tunnels are excluded. **Bay Bridge and elevated highway decks are not implemented.** Fly across the bay; do not expect a driveable bridge. Road widths are visual estimates draped onto shared terrain.
- `docs/evidence/regional-data-audit.json` records the full emitted-data check. `data/regions/bay-expanded.quality.json` records counts. Raw geographic caches stay in `data/raw/`, outside browser assets. Runtime chunks total **129,150,175 bytes** before compression; only nearby chunks load during play.

## Distant scenery — build 0.8.2

`world/bay-corridor/distant.json` is an additional **ODbL derived geographic database**, generated offline from the same 484 checksum-verified runtime cells. It adds no geographic coverage. Source attribution and the manifest's geographic origin/snapshots apply unchanged. Rebuild after any regional-data change with `.venv/Scripts/python.exe tools/geo/build_distant.py`.

- 1,537,049 uncompressed bytes; 139,876 terrain samples on a 62.5 m grid (17 × 17 per cell), reduced from the nearby 15.625 m grid. All 916 shared edges match. Coastlines and hill shapes are approximate at this resolution; water remains the authored 0.25 m plane, not surveyed bathymetry.
- 16,345 visual building boxes: at most 64 per cell, ranked by roof elevation then footprint area. Each box uses a source footprint's axis-aligned bounds and source/estimated vertical extent. These are coarse silhouettes, not newly modeled landmarks, complete streets or surveyed facades. Missing contemporary towers and bridge decks remain missing.
- Smaller building masses fade across 7.5–8.5 km; masses at least 35 m tall remain visible toward the horizon. Fog spans 7–25 km; camera clipping is 28 km. These distances do not expand the released union of cells. Unmapped territory is not filled with invented hills or buildings.
- Exactly three fixed geographic draw batches (terrain, buildings, water), one resident-cell mask and one tiny padded coverage mask. The outer half-kilometer of coarse coverage dissolves into the sky to soften the dataset edge; no replacement geography is drawn. Detailed cells replace their coarse proxies together with their real collision. Nearby detail loads at 2 km, retains up to 2.25 km to reduce boundary churn, and remains capped at 36 cells. Coarse scenery never creates collision or permission to enter unloaded cells.
- The optional file loads independently. A missing, malformed, over-budget or stale-source file falls back to the previous 1.1–3.2 km fog / 4.5 km camera range and safe nearby world. `?world=bay&distant=0` selects that range for comparison; the new clock-driven sky is present in both cases.

See `docs/evidence/scenery-data-audit.json` and the implementation report for the measured rendering review. A fixed far layer submits its bounded geometry even when much of it is masked; three draw calls do not mean zero GPU cost. Future larger coverage will need spatial batches or another reduction strategy.

## Fictional estate replacement

An original 90 × 70 m Hillsborough-area estate sits at local **[3000, 57.221, 24500]**, on a raised 20 m foundation that extends below the sampled 40.327–55.162 m terrain beneath it. This is invented architecture and a fictional owner, not a reconstruction of a private residence. Four overlapping source footprints are omitted:

`4d6fb48e-1401-40bd-912f-13f5612fb318`, `dd19ad14-870b-4a73-8e1e-abdbc94b9ea5`, `e3aba640-87f4-4f7e-a57a-4c8b1d9c41e0`, `dac66896-d7d7-465b-b452-ce13acf245cf`.

The company retains the original source-linked Foundry overlay below. Both facilities' offices, stations and terraces use global double coordinates; loaded rendering and physics shift to a nearby origin together. Neither geographic data nor facilities contain flight/weapon rules.

## Regional rebuild

Preserve `.venv` and the existing checksum-pinned cache. `tools/geo/requirements.txt` pins the Python dependencies. From the project root:

```powershell
.venv/Scripts/python.exe tools/geo/regional.py verify
.venv/Scripts/python.exe tools/geo/regional.py verify --region peninsula
.venv/Scripts/python.exe tools/geo/regional.py build
.venv/Scripts/python.exe tools/geo/regional.py build --region peninsula
.venv/Scripts/python.exe tools/geo/assemble_region.py
.venv/Scripts/python.exe tools/geo/audit_region.py
```

`fetch` is separate, bounded, network-dependent and reuses verified caches. Peninsula intermediate output lives in `data/processed/peninsula`; only the combined runtime is served and shipped, avoiding an 81 MB duplicate. Overture's pinned release is immutable, but USGS exports and the earlier municipal service are mutable: the retained raw cache establishes this exact snapshot. Do not claim that re-downloading USGS later reproduces it byte-for-byte.

---

# San Francisco sample: provenance and scope

## Coverage

A 2,000 × 2,000 meter square centered at longitude -122.402, latitude 37.792. Coordinates use EPSG:32610 (WGS 84 / UTM zone 10N), with the projected origin subtracted: +X east, -Z north, Y elevation in meters. Grid north differs slightly from true north; the prototype compass follows the projected axes. Play is restricted to an inset ±960 m box, with a warning within 200 m of its edge. Crossing coverage or reaching water recovers to a valid survey roof.

This is a **historical-data downtown sample**, not the complete current city or the Bay Area. This legacy development scene remains preloaded. The main regional world described above streams chunks and rebases. The movement playground remains available separately.

## Source snapshot

Downloaded UTC: 2026-10-01T07:30:18.823624+00:00. Total raw download: 9,485,230 bytes. The initial query is bounded in WGS84; vectors are clipped to the projected square during build. All metadata and raw content are retained in `data/raw/sf-sample/`. SHA-256 checksums, exact request URLs, upstream row-update identifiers and region settings are pinned in `data/regions/sf-sample.sources.lock.json`.

The upstream Socrata and USGS services are mutable, not immutable releases. The local checksum-pinned cache is the reproducible source of this build. `fetch` reuses and verifies an existing snapshot; it does not silently refresh it. Without the cache a future fetch may produce a different snapshot. Archive the raw snapshot before deleting or replacing it.

| Layer | Source | License and interpretation |
|---|---|---|
| Buildings | [DataSF ynuv-fyni](https://data.sfgov.org/api/views/ynuv-fyni.json) | Metadata declares PDDL. Historical 2010 building masses refined as footprints in 2017. `hgt_median_m` is a measured median LiDAR height, not an exact architectural roof model. |
| Streets | [DataSF 3psu-pn9h](https://data.sfgov.org/api/views/3psu-pn9h.json) | Metadata declares PDDL. Only active records; STREETS, STREETS_PEDESTRI and PRIVATE categories rendered. Other categories deferred, not falsely treated as surveyed decks. |
| Land boundary | [DataSF txuc-3kzm](https://data.sfgov.org/api/views/txuc-3kzm.json) | Metadata declares PDDL. Clipped shoreline/island polygons distinguish land from water. |
| Terrain | [USGS 3DEP ImageServer](https://elevation.nationalmap.gov/arcgis/rest/services/3DEPElevation/ImageServer) | USGS public-domain elevation. The cached service description identifies data published through August 24, 2026. See [3DEP](https://www.usgs.gov/3d-elevation-program). |

USGS land elevations are treated as NAVD88 meters. The sampled export is a single-band float GeoTIFF in UTM 10N. Its 129² pixel centers align with the runtime vertices at 15.625 m spacing. Underlying source resolution varies; this is a resampled mosaic, not a claim of 15.625 m measurement accuracy. No guessed vertical offset is applied. Alignment requires further local inspection before expanding the route.

## Transformations and quality

- 3,488 runtime building parts, 1,006 road segments, 322 retained courtyard holes.
- 32 input building features lack a usable 2–400 m median height and receive a labeled 12 m estimate. The per-building runtime `heightSource` identifies the estimate.
- Rejections: {"invalid-after-millimeter-rounding": 1, "tiny-part": 81}. Invalid output geometry is rejected and counted, not replaced by random buildings.
- 28 road source features are outside the surface-street categories. Widths are visual estimates (Market Street wider than other roads); road ribbons use the terrain collision. Each ribbon is cut at terrain-triangle boundaries and offset 2.5 cm above the shared surface, including across its width; no elevated physical slab is introduced.
- Footprints are simplified by 0.2 m with topology preservation and quantized to millimeters. Roofs are flat extrusions. Foundations extend 0.4 m below the minimum terrain elevation within each footprint. Extrema include perimeter intersections with DEM triangle edges, courtyard boundaries, and enclosed grid vertices; roofs use the maximum plus source height. This fixes gaps missed by corner-only sampling, but still approximates real foundations and roof shapes on slopes.
- 16,641 terrain samples; land elevation range -1.07–96.05 m. Land nodata aborts the build. 1197 samples outside the land polygon use an explicitly synthetic -3 m seabed. Water level is an authored 0.25 m visual plane, not tides/bathymetry.
- Terrain and extruded building meshes supply the same vertices/triangles to rendering and Rapier. Buildings are batched into eight material meshes; physics uses static triangle meshes. Courtyards remain open.
- Two 12 × 12 m pads are authored on source roofs whose polygons contain the pad corners. These are survey locations, not replacements for the eventual home/company. Source building IDs are preserved in `scene.json`.
- Scene JSON: 1,795,625 bytes. This bounded sample is one bundle; it is not the later streamed region format. No extrapolation to whole-Bay-Area payload/performance is claimed.

## Reproduce

```powershell
.venv/Scripts/python.exe -m pip install -r tools/geo/requirements.txt
.venv/Scripts/python.exe -m pip check
.venv/Scripts/python.exe tools/geo/pipeline.py fetch --region data/regions/sf-sample.json
.venv/Scripts/python.exe tools/geo/pipeline.py build --region data/regions/sf-sample.json
.venv/Scripts/python.exe tools/geo/pipeline.py validate --region data/regions/sf-sample.json
.venv/Scripts/python.exe -m unittest discover -s tools/geo/tests
```

The browser verifies the runtime SHA-256 before creating the scene. Missing/corrupt data blocks SF play and exposes the playground link. Runtime requests remain local. Source metadata, exact query URLs, and checksums travel in the runtime manifest; original meshes and authored pads remain identifiable as project content.

## SF slice review and next acceptance

The user accepted flight in the 2 × 2 km area. Foundation corrections, full-width terrain draping, automated roof/street movement checks, a source-conversion audit and a repeated-flight baseline are recorded in [SF slice review](SF_SLICE_REVIEW.md). These do not establish surveyed horizontal/vertical accuracy or present-day completeness.

The [fictional Market Street penthouse](../plans/003-tower-suit-up.md), streaming, origin shifts and contiguous peninsula coverage are now implemented. Elevated-road treatment remains deferred. Newer building sources should be evaluated before claiming a contemporary SF skyline.

## Foundry Tower authored overlay — build 0.4

`public/world/sf-sample/foundry-overlay.json` records the replacement of the upper six meters of source part `201006.0001309:0` (Spear Tower reference). The cached geographic scene and its SHA-256 remain unchanged. At runtime, the imported solid is truncated to 169.458 m in the local vertical datum, beneath the authored floor at 169.708 m. A rotated 50 × 32 m floor fits inside the imported footprint; office, workshop, terrace and crown are original fiction, not a survey of the real interior. The building below and surrounding street scale remain intact. `src/world/foundryTower.ts` defines the registered overlay, shared floor triangles, matching rotated box colliders and neutral facility/station coordinates. Both SF entry modes use the same overlay.
