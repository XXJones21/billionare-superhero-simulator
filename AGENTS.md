# Project instructions

Build Billionaire Superhero Simulator in small playable increments. Read `plans/001-first-playable-flight.md` and the design package. User decisions in the plan supersede historical compressed-map defaults.

- Three.js + TypeScript + Vite + Rapier; pnpm is the package manager. Preserve `.venv` for future Python geographic tools.
- Real San Francisco/Bay Area data and real-world distances, introduced after a synthetic movement playground proves the controller. Clearly label prototype geometry.
- First-person technology archetype first, Anthem-inspired flight. Keep world data independent from abilities for future enhancement/vigilante approaches.
- Keep simulation, input, rendering, and tuning separate. Fixed time step, bounded catch-up, focus-loss pause. Test actual movement/collision behavior.
- No combat, economy, backend, or publishing in the first steps. Don't claim an unperformed browser or human playtest.
- Itch.io is a target, not a hard ceiling. Record any platform limit and continue useful development; do not degrade the intended game solely to fit hosting limits.
- Run `pnpm typecheck`, `pnpm test`, `pnpm build`, and relevant browser tests. Record limitations and next work in `docs/IMPLEMENTATION_REPORT.md`.
