# Halcyon Reach — Polar Archipelago Air Service

A complete original flight game for the desktop browser, built for make.fun's
"Make the best flight game" bounty (best-flight-game-20261220-1200).

**36 aircraft · 60 airfields · 12 regions · 720 sorties · 48 campaign chapters ·
12 modes · 16 weather systems · 24 upgrades · 40 achievements**

Fly mail, cargo, rescue, photo-survey, firewatch, storm, night-mail, glider,
deck-trap, ring-race and time-trial sorties across a polar archipelago:
thread the glowing rings, manage throttle, flaps, gear, fuel and damage,
then land slow, aligned and gear-down for a graded debrief.

## Play

Serve `game/` with any static server (no network, no build step):

    node serve.ts
    # open http://localhost:8080

Controls: W/S throttle · arrow keys or A/D pitch and bank · Q/E rudder ·
F flaps · G gear · B brakes · C camera (chase / cockpit / tower) ·
M chart · P pause · N mute · mouse hold-and-drag steers.

## Layout

- `game/src/world-data.js` — 12 regions, 60 airfields, 16 weathers, terrain
- `game/src/aircraft-data.js` — 36 aircraft, 24 upgrades, 40 achievements
- `game/src/missions.js` — 720 sorties, 48-chapter campaign, 12 modes
- `game/src/flight-model.js` — physics, stall, thermals, graded landings
- `game/src/terrain-render.js` — sky, aurora, sea, ridges, harbour, runway, rings
- `game/src/aircraft-render.js` — chase and profile aircraft, liveries, gear
- `game/src/cockpit-hud.js` — lit gauges, tapes, heading ribbon, minimap
- `game/src/menus.js` — title, hangar, sortie board, campaign chart, debrief
- `game/src/audio.js` — synthesized engine, wind and chimes (WebAudio)
- `game/src/input.js` — keyboard, mouse and touch controls
- `game/src/game-main.js` — state machine and game loop

MIT licensed. All names, art and sounds are original.

[![make.fun](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/haozetw-afk/halcyon-reach/rank.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/haozetw-afk/halcyon-reach/reward.svg)](https://make.fun/bounty/best-flight-game-20261220-1200)
