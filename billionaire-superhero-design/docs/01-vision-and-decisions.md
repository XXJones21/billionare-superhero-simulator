# 01 — Vision and decisions

## Latest confirmed decisions

Real San Francisco/Bay Area geographic data at real-world distances, with staged coverage, replaces the compressed hand-authored map default below. Anthem is the flight reference. The first suit represents the tech/CEO-engineering approach; later Ultimate Norman Osborn-inspired enhancement and Batman-inspired trained-vigilante approaches share the map. Exact later powers remain open. Itch.io is a target, not a ceiling: document encountered limits and continue development beyond them. Current progress is recorded in the root `docs/IMPLEMENTATION_REPORT.md`.

## Pitch

A wealthy, overconfident executive decides to become a real superhero without first experiencing the moral reckoning that normally precedes the armor. Wealth can build a lab, buy instructors, and hire brilliant engineers. It cannot instantly provide judgment, conditioning, skill, or responsibility.

The long-term game is a first-person life and superhero simulator with campy action and systemic consequences. The immediate experiment is much smaller: can flying a powered suit around a stylized Bay Area feel compelling enough to build upon?

## Confirmed user direction

- Working title: **Billionaire Superhero Simulator**.
- Humor mixes tragic Don Quixote, billionaire hubris, superhero action, and super-sentai spectacle.
- A long-serving executive is the companion: capable, accommodating, and habitually a yes-person.
- Start with wealth and let the player develop their superhero approach: training/detective work, engineered armor, experimental enhancement, or combinations.
- The intended larger simulation is lived in first person, across full days and weeks: sleep, recovery, business obligations, training, building, research, and patrols.
- Ordinary crimes provide early trials and progression. Overconfidence can get the player beaten by ordinary opponents.
- Competent play can genuinely deliver the Batman/Iron Man fantasy. Failure should not be scripted to invalidate mastery.
- Absence while pursuing heroism harms or changes the business.
- A CEO-caused rogue AI is a proposed end-of-month world threat, with extremely demanding boss combat and secrecy stakes.
- CEOs, former employees, and shareholders can become enemies. Shareholders combining into a megazord is an especially favored concept.
- Latest scope decision: begin with a simple Iron Man-inspired flight simulator in Three.js, a Bay Area mansion and a company building near downtown Market Street, then expand based on what works.

## Proposed defaults for the first build

| Decision | Default | Why |
|---|---|---|
| Home location | Fictional wooded peninsula estate, inspired by the hills near Palo Alto | Private launch area, terrain contrast, room for a lab later |
| Company | Fictional tower near a stylized Market Street corridor | Visible destination and a future business hub |
| Geography | Real source geography, real distances, staged coverage | Shared Bay Area foundation; Python preprocessing and nearby runtime chunks |
| Camera | First person with stable horizon | Matches the immersive goal and reduces camera disorientation |
| Hardware scope | Desktop keyboard and mouse first | Makes flight tuning manageable; mobile remains an explicit later decision |
| Identity | Original protagonist, suit, company, and executive | Preserves satire without needing real people or licensed characters |
| Flight challenge | Assisted control with momentum and manual braking | Accessible first flight, room for skill |

These defaults are not claims that the user already approved every detail. The mansion municipality, actual scale, visual style, control feel, and eventual platforms remain adjustable.

## Design pillars

1. **Earn the fantasy.** Success should feel powerful and achievable through preparation and skill.
2. **Rules produce comedy.** A late brake and an expensive wall are funnier than a random forced crash.
3. **One continuous life.** In the future game, time and consequences connect home, work, research, and heroism.
4. **Money is an enabling resource.** Attention, knowledge, physical limits, and responsibility remain scarce.
5. **Build from the enjoyable verb.** Prove flying before simulating the enterprise that pays for it.

## Ideas explicitly superseded or unconfirmed

The boss is not the repeated day-one activity for the flight prototype. Everyday incidents come before the campaign finale. A defeat does not return the character to a separate fictional simulator. Resurrection, mandatory extraction, exact day length, secret-identity failure rules, and the executive's knowledge of the AI remain undecided. Prior assistant jokes and villain names are optional material, not locked canon.

## October 1: equipment identity and geographic continuation

The user accepted the revised grounded movement and authorized the SF milestone. The first bounded historical-data SF sample is now playable; see the repository living document at `../../docs/billionaire-superhero.html` for current status and evidence. A distinct CEO/Hero equipment transition is confirmed. A robot-assisted tech assembly bay and a vigilante gear station are proposals, not implemented mechanics. Landing restores foot movement without changing equipment or identity. The current flight scenes still start equipped as a labeled development convenience.

## October 1: landmark penthouse base

The user accepted flight in the SF sample and requested a landmark skyscraper on Market Street as the fictional company base, with a penthouse workshop. This becomes the initial CEO/Hero interaction location before the larger peninsula estate route. Spear Tower / One Market Plaza is the proposed implementation site, not a user-selected exact building. See `../../plans/003-tower-suit-up.md`; equipment and interiors remain unimplemented.
