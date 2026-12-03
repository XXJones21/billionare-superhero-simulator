# Art direction studies · October 1, 2026

Generated with the built-in image-generation tool in generation mode. These are original concept illustrations, not screenshots or measured geographic reconstructions. The user selected the graphic industrial direction for the first playable environment and phone pass on October 2. The comparison board remains concept art, not a screenshot.

## Selected direction: graphic industrial

Warm ivory, walnut and quiet architectural forms for CEO spaces; deep petrol, graphite and precise mint instruments for the suit. This fits simplified city geometry and keeps flight information legible. Architectural miniature is a viable softer alternative; cinematic noir is a mood study that would need careful daylight and landing-readability work.

- `images/concept-style-directions-v1.png`: three-panel comparison board.
- `../public/art/foundry-phone-v1.png`: text-free illustrated phone banner, used in the game.
- Functional UI is native HTML/CSS: live event card, hunger/fatigue meters, warm phone and cool suit panels. Labels, choices and measurements remain accessible text, not baked into images.
- Current boardroom screenshots are prototype geometry. The generated skyline includes illustrative invented forms and is not a replacement for sourced world geography.

## Prompts

### Direction board

Use case: stylized-concept. Asset type: game art-direction concept board for the original Billionaire Superhero Simulator, a first-person San Francisco CEO-life and powered-flight game. Create a polished wide three-panel comparison board depicting the SAME scene: an original billionaire's executive workshop above Market Street, large windows onto the San Francisco skyline, an original graphite powered suit on a robotic assembly cradle, a small elevator doorway leading to a warm boardroom. No real people, logos or franchise armor. Three distinct viable visual treatments, label each once in clean small typography: '01 / GRAPHIC INDUSTRIAL', '02 / ARCHITECTURAL MINIATURE', '03 / CINEMATIC NOIR'. Panel 01: illustrated 3D, clean broad material shapes, restrained cel shading, warm ivory and walnut CEO spaces contrasted with deep petrol and precise mint instrument accents; a grounded, sophisticated graphic-novel look with readable silhouettes. Panel 02: elegant simplified architectural scale-model style with soft ambient occlusion and tactile matte materials. Panel 03: high-contrast cinematic science-fiction noir, rainy dusk, selective amber lighting, realistic but restrained detail. Cohesive editorial art-direction sheet, three equally sized vertical panels inside one wide image, beautiful clear composition, enough detail to compare styles, no tiny illegible UI copy. These are concept illustrations, not claimed gameplay screenshots. Avoid purple neon, excessive holograms, giant glowing reactors, weapons, generic military clutter, comic-book text bubbles, real corporate brands and copied superhero emblems.

### Phone banner

Create a production-ready wide illustrated background asset for an original San Francisco superhero CEO game's phone home-screen banner. Art direction: graphic industrial, restrained architectural illustration with clean broad 3D forms, subtle cel shading, warm ivory sunlight and walnut in an executive boardroom, deep petrol steel window frames and one precise mint light accent. Panoramic San Francisco skyline outside windows, elevated Market Street view toward the bay. Original fictional executive architecture, an empty chair at a walnut meeting table on the right, small futuristic elevator doorway on far right. Left half mostly quiet dark petrol glass shadow with negative space for live interface text placed by code; do not render any text, lettering, symbols, interface, logos, people or superheroes. Elegant calm premium editorial game art, sharp readable silhouettes, not photorealistic, no neon cyberpunk. Wide landscape aspect ratio. This is a menu illustration, not a gameplay screenshot.

## Build 0.8.4 implementation

- `src/presentation/GraphicInterior.ts` supplies original instanced walnut panels, furniture details, floor inlays, pendants, architectural prints and workshop accents. Each facility uses at most eight finish batches plus two authored canvas prints. No additional AI imagery was generated for this pass.
- Foundry uses an ivory/graphite executive workshop; the estate has warmer residential furniture and a visible rest area. Existing main walking routes remain clear. New bulky bed/planter forms have collision; trim and prints are cosmetic.
- `src/ui/phone.css` implements a fixed six-tab dock and separate Today, Agenda, Messages, Company, Personal and Settings pages. The CEO phone uses ivory and muted green; the equipped interface uses petrol and mint. Text, SVG icons and meters are native UI.
- `images/graphic-*.png` are actual browser captures. The noon and midnight captures use explicit debug time; they are visual checks, not ordinary full-day playtests. Human art acceptance and lower-end GPU performance remain open.
