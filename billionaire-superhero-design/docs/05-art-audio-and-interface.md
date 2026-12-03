# 05 — Art, audio, interface, and tone

## Initial look

Proposed direction: stylized architectural forms with convincing light, atmospheric depth, and restrained materials. Warm peninsula stone and wood contrast with cooler downtown glass and concrete. A stable late-afternoon lighting setup gives depth and a readable skyline without implementing a day/night cycle.

Use original suit design. A small amount of helmet framing, visible forearms during thrust, and an occasional boot silhouette can sell embodiment, but must not block the landing view. Avoid copying a specific film HUD, suit silhouette, logo, character voice, or soundtrack.

## Environmental storytelling

The mansion should communicate money spent on a personal obsession: an oversized workshop, an immaculate terrace, expensive tools, and one awkwardly improvised prototype fixture. The tower should communicate a functioning company whose owner has chosen an unusual commute. Keep joke props sparse enough to discover.

## Essential HUD

- Speed with units.
- Height above local ground/surface; distinguish it from world altitude if both appear in debug tools.
- Current grounded/airborne status and a clear boost indication.
- Home and company direction/distance markers, with a selected destination emphasized.
- Minimal center reference useful for steering and approach.
- Current route instruction and first-use control hints.
- Pause, reset, and settings access.

No decorative health, money, heat, suspicion, or fuel indicators unless their systems actually exist. An optional development overlay may show frame timing, velocity components, draw calls, active collider count, and collision debug shapes.

## Sound priorities

Launch ignition, sustained thrust, boost layer, wind scaling with speed, deceleration cue, touchdown, impact, and distant ambient city/water. Gain transitions should be smooth. Initialize audio through an intentional user gesture. Provide mute and volume controls and a silent fallback if assets are unavailable.

Provisional executive text can add personality after the mechanics work. Example on reaching the company: “Your car has arrived. Shall I ask it to wait?” Do not fire repeated jokes on every collision. Voice acting is unnecessary for this milestone.

## Comfort and usability

Stable horizon by default. No forced roll. Adjustable sensitivity and invert-Y. Reduced-motion option, readable HUD contrast, and no information encoded by color alone. Pause correctly when pointer lock is lost or the tab is hidden. Unsupported graphics contexts should show a readable message, not a blank canvas.

Desktop keyboard/mouse is the proposed initial acceptance platform. A phone viewer must get an honest control/support notice rather than a broken pointer-lock prompt. Touch flight and gamepad support are later decisions, not silently promised capabilities.
