# Assets and licenses

The synthetic playground, interface, pad markings, survey pads, and procedural mesh generation are original project content. No franchise models, textures, logos, audio, or remote fonts were imported.

The selectable SF scene now uses real geographic data: DataSF building footprints, streets, and shoreline (source metadata declares PDDL), and public-domain USGS 3DEP elevation. See [MAP_DATA.md](MAP_DATA.md) for source age, exact dataset IDs, transformations, height estimates, source snapshot checksums, and attribution. These map-derived meshes are not wholly invented project geometry.

Three.js is MIT and Rapier is Apache-2.0; preserve dependency notices for distribution. No paid API or account is required. Runtime assets are local. The living design document contains actual automated build screenshots and a plan-view SVG derived from the processed geographic data.

Build 0.4 adds the original Foundry penthouse, furniture, crown, CanvasTexture signs, procedural robot arms, armor silhouettes and first-person gauntlets. Workshop servo/completion cues use Web Audio synthesis; no external recordings. The location derives from a real footprint; the interior and fictional company are invented. Moving robot arms and armor pieces are cosmetic; static mounts have matching collision.

Build 0.7 adds the original hillside estate, console/signage, survey-drone silhouettes, pulse traces and guided-projectile markers. Thruster, filtered-noise wind, touchdown and workshop cues are generated locally through Web Audio, enabled only after a user gesture and muted when paused/loading or disabled. No external audio recordings or image assets were added. Regional geographic data introduces ODbL-licensed Overture/OSM-derived material, with Microsoft, TomTom and USGS source credits; see MAP_DATA.md and the packaged CREDITS.html. The regional map is not wholly original geometry.
