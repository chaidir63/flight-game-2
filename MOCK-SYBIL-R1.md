# Mock judge breakdown — Make the best flight game (best-flight-game-20261220-1200)

- Judge (mock): `sybil:deepseek-ai/DeepSeek-V4.1-Flash-1214` — advisory only (Rule #8), not a veto.
- Real judge (kit): superbot; method: judges.
- Generated: 2026-12-20T16:45:16.623393+00:00 (elapsed 37.7s).
- Entry: `/home/hatch/workspace/makefun/entries/flight-game-2`

## Per-criterion scores (scale 1-5: 1 fails, 2 weak, 3 adequate, 4 strong, 5 excellent)

### 1. A complete flight game, shown in screenshots of the game itself: a cockpit or chase view over recognisable terrain, the 
**Score: 5** — The screenshots show the playable game itself with a chase/side view over recognisable terraces, lake, mountains and village, the aircraft in frame, lit flight-deck gauges, a visible target ring, and HUD readouts for ALT, SPD and HDG. The source also supports a complete game loop with flight physics, controls, missions, audio, instruments and a season board.

### 2. Fun and depth: flying that rewards throttle and turn discipline, missions with different goals, and fuel or damage that 
**Score: 4** — The entry shows concrete depth: flight-physics includes throttle, drag/lift/weight, bank/heading, speed, altitude, and stress updates; ballast-tank scoop/drop changes tank mass; missions include distinct goals like “SCOOP LOW,” “DROP NOW,” and “HOLD LOAD FOR FAR TERRACE”; and the HUD/season board expose fuel, hull, wind, load, tank mass, landing grading, and refit tradeoffs. This strongly supports throttle/turn discipline and sortie decisions, though the brief does not show enough tuning detail to prove excellent feel.

### 3. Feel and polish: controls that answer at every speed, a camera that never fights the pilot, and landings and crashes tha
**Score: 3** — The entry shows real control/physics hooks (`applyControls`, `readPitch`, `readRoll`, `updateThrottle`, speed-dependent lift/drag/weight, stress) and polished HUD/landing feedback (`LANDING: A - CENTERED / SOFT / ON SPEED`), with a consistent side-view presentation. However, there is no concrete evidence of crash feedback or camera behavior under flight, so the criterion is only adequately met.

### 4. Look and originality: terrain and sky in one style, an aircraft that looks built, and instruments that look flown rather
**Score: 5** — Screenshots show a cohesive flat-vector sky/terrain style (teal sky, layered green terraces, crater lake, mountains) and a multi-part floatplane with upper/lower wings, floats, struts, propeller, cockpit and BW-12 markings built from aircraft-art.js; instruments are live HUD gauges (ALT/SPD/HDG, wind, tank mass, load, fuel/hull) from instruments.js, and the Ballastwing / Scoop Heavy Drop Light / Season Board naming and art are original with no commercial-game copying.

### 5. Structure: the outline shows the game's own source split into files with one clear job each, named for what they do.
**Score: 4** — The game source is clearly modularized into purpose-named files such as flight-physics.js, ballast-tank.js, weather-wind.js, audio-engine.js, instruments.js, missions.js, and season-board.js, each with a coherent job. The structure is strong but not flawless: game-main.js mixes the animation loop, input attachment, and scene drawing, while palette.js also contains a generic clamp utility.

## Summary — scored 5/5, mean 4.2, min 3, max 5

## FATAL defects flagged: none

## Deterministic checks
- PASS entrypoint_present: main.ts
- PASS screenshots_present: 4 screenshot(s) (kit expects 3-4)
- PASS transcripts_available: 4 recorded agent session(s) mention this entry (bundle source)
