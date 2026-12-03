# 03 — Flight, controls, and physical rules

Current implementation: hold-to-thrust foundation in the root `src/player/PlayerController.ts`; Anthem-inspired cruise/hover transitions are the tuning reference. Optional sustained-cruise toggle is not yet implemented. First person and stable horizon remain. Refer to the root implementation report for tested behavior; numerical values below remain hypotheses, not completed acceptance evidence.

All values below are starting hypotheses in world meters and seconds. Tune with playtests and keep them in one configuration file.

## Control proposal

| Input | Grounded | Airborne |
|---|---|---|
| Mouse | Look | Look and steer thrust direction |
| W / S | Forward / backward | Forward / reverse thrust |
| A / D | Strafe | Lateral thrust |
| Space | Jump | Ascend in powered flight |
| F | Engage flight | Toggle powered flight / gravity |
| Q / E | No action | Manual left / right roll; release holds bank |
| Z | No action | Hold to level roll |
| Ctrl or C | No required action | Descend |
| Shift + W | Sprint | Forward boost |
| X | No required action | Strong braking; settles into hover |
| Escape | Pause / release pointer | Pause / release pointer |
| R | Reset confirmation/action from HUD | Return to last safe pad, labeled prototype reset |

Provide visible controls before pointer lock. Show a click-to-resume overlay after escape or focus loss. Settings include sensitivity and invert-Y. Do not capture keys while typing into a menu field.

## Movement model

Use assisted powered flight, not full aircraft aerodynamics. The player is a body with position and velocity, not a camera moved directly to a destination.

States: GROUNDED, FALLING (unpowered jump or fall), AIRBORNE (powered flight); pause belongs to the application lifecycle. Hover, cruise, and boost are behaviors within AIRBORNE, not separate opaque modes requiring a complicated toggle sequence.

- Ground movement follows horizontal look yaw; pitch cannot propel the player into the floor. Supporting ground contact automatically enables walking before input is interpreted, except during the short intentional jump/takeoff lockout. Touchdown records approach speed, then clears flight momentum. F is not required to enable walking.
- Space produces a normal jump; ground motion includes acceleration, braking, sprinting, and small steps. Ledges lead to gravity-driven falling. F explicitly launches or reengages flight, and pressing it in flight disengages thrusters.
- In air, forward input thrusts along look direction, lateral thrust follows horizontal camera right, and explicit ascent/descent uses world up/down.
- Combine simultaneous movement inputs with a bounded acceleration budget so diagonal input does not accidentally double thrust.
- Gravity is compensated while the suit is active. With no input, assistance gently damps motion toward stationary hover; it does not instantly erase momentum.
- X provides substantially stronger damping, with no velocity reversal or oscillation around zero.
- Boost increases forward acceleration and allowed speed, with a smooth onset and release. Side and reverse input stay controlled.
- Pitch is limited short of looking exactly vertical. Q/E permits full deliberate rolls, with Z leveling along the shorter arc. Roll changes the camera and HUD attitude; physical thrust axes remain world-relative. Walking, falling, landing, and reset return the view upright.
- Releasing input must not create unexpected perpetual drift or an unexplained fall.

## Initial tuning table

| Parameter | Starting value |
|---|---:|
| Walking speed | 4.5 m/s |
| Sprint speed | 7 m/s |
| Ground acceleration / braking | 45 / 55 m/s² |
| Jump speed / gravity | 7 m/s / 22 m/s² |
| Automatic step maximum | 0.3 m |
| Manual roll speed | 180°/s |
| Ordinary flight speed limit | 65 m/s |
| Boost speed limit | 140 m/s |
| Ordinary thrust acceleration | 24 m/s² |
| Boost forward acceleration | 40 m/s² |
| Ascent/descent target limit | 18 m/s |
| Active braking deceleration | 60 m/s² |
| Passive velocity damping | Exponential, about 1.5-second half-life |
| Safe powered touchdown vertical speed | 4 m/s |
| Safe on-foot touchdown vertical speed | 8 m/s (ordinary jumps remain safe) |
| Safe touchdown horizontal speed | 6 m/s |
| Ground eye height | 1.7 m |
| Base field of view | 75° |
| Maximum speed-related FOV addition | 8°, optional |

At 140 m/s and 60 m/s² braking, an ideal straight stop takes roughly 163 m before accounting for input reaction. Build approaches with room for this; do not compensate for cramped map design by hiding instant-stop behavior.

## Collision and landing

Use a swept sphere/capsule or equivalent continuous collision approach. At boost speed a character can cross thin walls within one frame; discrete overlap tests alone are insufficient. Query nearby colliders, resolve the earliest hit, remove velocity into the contact normal, and allow bounded sliding along surfaces. Cap contact iterations.

A landing requires a supporting upward-facing surface and low approach speed. Fast ground impact must not silently become a perfect landing. It should shed speed, provide feedback, and leave the player able to stabilize. Include a short launch/landing hysteresis to avoid state flicker.

Water is a recovery boundary for the first build: warn on approach, then reset to the last valid pad if submerged. No underwater mode. Out-of-bounds recovery must be explicit and deterministic. Track valid pads separately from arbitrary recent positions so reset cannot respawn inside geometry.

## Camera and feel

Keep physics position authoritative and apply camera offsets separately. Smooth acceleration cues without adding substantial steering latency. Speed should read through passing geometry, wind, thruster sound, and modest FOV response. Do not use heavy head bob, mandatory shake, roll, chromatic blur, or fullscreen bloom to disguise weak movement.

Disable dynamic FOV by default. The October 1 user request explicitly adds manual rolls; Q/E remains available independently of the FOV setting. There is no automatic banking or shake. Landing accuracy must remain possible with every cosmetic effect disabled.
