# BALLASTWING: Scoop Heavy, Drop Light — 1,440 Terrace Flights

[![make.fun · best-flight-game-20261220-1200](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/chaidir63/flight-game-2/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/chaidir63/flight-game-2/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200?utm_source=github&utm_medium=readme&utm_campaign=best-flight-game-20261220-1200)

A flight game about lake water becoming aircraft weight. Scoop low over the crater lake, feel the loaded plane sink and turn wide, then release water over dry terraces and climb away light. The season board shows the flight count: 12 terraces × 6 winds × 5 load plans × 4 aircraft = 1,440 flights.

## Play

Run `node serve.ts` and open http://localhost:8080. Press Enter to start. Arrow keys or WASD pitch and bank; Shift adds throttle and Ctrl reduces it. Space opens the scoop gates when low over the lake, or drops the load when carrying water. R opens the refit and season board; Enter returns to flight. Drag the mouse to steer. Land on the lakeside strip for a grade based on sink rate, centerline, and speed.

Six contracts rotate by seed: irrigate, douse ember field, fill the town cistern, race the ring line, heavy climb test, and dawn calm run. Parts in the refit bay change scoop width, tank capacity, propeller, and floats. Fuel burns faster under load; hard scoops and heavy stalls cost hull. WebAudio makes engine, wind, and splash after first input. Use M to cycle contracts, number keys 1–5 at the board to choose load plans, and Shift + 1–4 to select an aircraft.

## Shot scenes

Append `?shot=cover&seed=1`, `?shot=scoop&seed=1`, `?shot=drop&seed=1`, or `?shot=landing&seed=1`. These set deterministic animated game states: a loaded terrace-gate approach, low lake scoop with spray and filling ballast, a light terrace drop with a water curtain, and a lakeside touchdown with landing grade. The in-game season/refit board remains available with R and shows the full 12 × 6 × 5 × 4 = 1,440 flight season.
