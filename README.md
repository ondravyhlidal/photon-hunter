# Photon Hunter

Photon Hunter is a browser space shooter about a universe that has had enough of being photographed. Fight through Ursa Major, Orion, Taurus, Cygnus, Cassiopeia, and Scorpius, collect photons, and outfit your mount with new optics.

## Play online

**[Play Photon Hunter](https://photon-hunter.berryfancy16.chatgpt.site/)**

The public build runs directly in a modern browser without an account or installation. On phones, rotate to landscape for combat. Progress is saved in the current browser for this site.

M97 · The Owl Nebula is a bonus observation in Ursa Major. It opens after all three Ursa Major missions are cleared and the player reaches level 8. Aim at the two moving eyes. A 1500 mm SCT is recommended, and any flight-ready rig can launch. The bonus awards photons and has its own saved clear without contributing to campaign progress.

M45 · Seven Sisters opens after all three main Taurus missions. Light all seven stars at once. Each hit refreshes the star’s timer, which lasts 18 seconds at Bortle 5. A wide exposure can light two stars in one shot, and a narrow beam can light them individually.

## Screenshots

| Sky Atlas | Equipment Shop |
| --- | --- |
| ![Circular star chart with constellation and mission markers](docs/screenshots/sky-atlas.jpg) | ![Optics catalog with instrument illustrations](docs/screenshots/equipment-shop.jpg) |

| Desktop combat | Mobile combat |
| --- | --- |
| ![Desktop encounter with the flight telemetry and battery meter](docs/screenshots/desktop-combat.jpg) | ![Landscape combat with two thumbsticks and filter slots](docs/screenshots/mobile-combat.jpg) |

## Run locally

From the project directory, serve the files using any static HTTP server. With Python installed:

```sh
python3 -m http.server 3000
```

Open http://localhost:3000 in a modern browser. Use HTTP because the game uses native ES modules. No build, packages, accounts, API requests, or external assets are required.

To host publicly, upload `index.html`, `css/`, `js/`, and `fonts/` together to a static host. Publish the directory as-is and share its URL. The game also works from a path prefix.

## How to play

| Input | Action |
| --- | --- |
| W / S or ↑ / ↓ | Slew toward or away from the alignment point or locked GoTo target |
| A / D or ← / → | Dither left or right relative to the target |
| Mouse | Align toward the cursor |
| Hold, then release left mouse | Build exposure and shoot on release |
| G | Toggle guiding if autoguiding is equipped |
| 1–3 or 1–5 | Switch to an assigned position on the installed filter wheel |
| Q | On GoTo or Heavy mounts, acquire the enemy nearest the cursor or release the current target |
| Esc or P | Pause or resume |
| ♪ in the header | Toggle sound |

Approach glowing photons to collect them. Amber battery pickups restore charge. Enemy hits, shooting, slewing, dithering, and powered equipment drain your battery. Acquire an enemy with GoTo, then use an autoguider to predict its motion and keep the optics on target. The mission success bonus includes any photons still floating in the arena.

Earn experience by defeating enemies and completing missions. Spend photons in the Equipment Shop and assemble your rig from owned gear on the Engineering Deck. Your first rig can be renamed on the Engineering Deck. Levels 3, 5, and 7 each unlock one additional preset slot. Create an empty rig, equip a mount and optic, and select which rig to fly. Each installed item reserves one owned copy, even on an inactive rig. Buy additional copies in the Equipment Shop or remove an item from another rig to free it. The open No filter position is built in. Older saves that shared gear keep the active rig first and release conflicting assignments from the other rigs. Filters, filter wheels, and accessories count toward payload, and mounts limit accessory slots. A failed or restarted flight preserves photons already collected and XP already earned. Conquered missions can be replayed.

## Project structure

- `js/game.js` handles simulation, rendering orchestration, wave timing, input state and pickups.
- `js/equipment.js`, `js/enemies.js` and `js/campaign.js` define equipment, opponents and missions.
- `js/ui.js` renders screens and applies equipment changes.
- `js/storage.js` manages local progress and level thresholds.
- `js/art.js` generates the sector backdrops and vector sprites. `js/constellations.js` projects J2000 star coordinates into a circular chart centered on the north celestial pole. `js/audio.js` synthesizes sound effects using Web Audio.
- `js/main.js` wires the screens, saved state and combat together.

## Scope and known issues

Progress belongs to the current browser and origin. Clearing site data resets progress. If localStorage is blocked, play remains available with in-memory progress for the current page. Full touch controls are future work. The interface scales to narrow displays, and combat reads a separate input state that can accept a virtual stick and fire controls. Combat currently requires a keyboard and pointing device. Mission length depends on enemy clear times, with the early missions paced around two minutes and the final fight typically taking longer.

Each campaign sector has a Field guide button with illustrated enemies, bosses, and pickups. After a boss falls, the defeat animation plays in the arena before the flight report appears over the field. The reduced-motion setting skips the animation.

### Filters and wheels

In Engineering Deck → Filters, select one fixed filter for the whole mission or assign owned filters to numbered positions on an installed wheel. The small wheel has three positions and the large wheel has five. The first assigned position is active at launch. During a mission, the numbered wheel and its legend show assigned filters and highlight the active position. “No filter” is an assignable open position. An unassigned position cannot be selected in flight. Existing saves preserve owned gear and use the first previously equipped filter as the fixed filter.

### Local players

Use Observer Registry to create or switch profiles. Each profile saves its own photons, experience, sectors, equipment, and rigs in this browser. An existing single-player save becomes Player 1. Restart progress keeps the player name and sound setting and returns that profile to level 1 with starter gear. Removing a player deletes that profile, and removing the last profile opens a fresh Player 1.

Hα/OIII and SII/OIII dual narrowband filters cover two shield types apiece. Single-band filters deal more damage to their one matching shield type.

Drag the Sky Atlas disk to pan, scroll over a point to zoom in or out, pinch with two fingers on a touchscreen, or use the zoom buttons. Select a constellation marker to open its mission list and field guides. The chart uses J2000 coordinates, with the north celestial pole at its center and −60° declination at the rim.

On a touchscreen, turn your phone to landscape to fly. Push the left thumbstick in the direction you want to move. Hold the right thumbstick to expose, push in the direction you want to aim, and release to shoot. Fitted filter wheels have tappable slots above the right thumbstick.

Sky Atlas has a game-wide Bortle difficulty setting from 1 (easiest) to 9 (hardest). It scales enemy health and damage in every sector, with a steeper climb above Bortle 5. Mobile enemies can dodge incoming exposures, and more enemy types gain this ability at higher settings. Bortle 5 is the default, and the setting is saved per player. Constellations keep their Beginner, Medium, and Hard labels and their own enemy lineups. The flight screen fits a bordered 5:3 arena into the game window, with a fixed-layout telemetry banner above the field and controls below it, aligned to the arena frame. Unfitted equipment leaves blank spaces in the banner. Translucent vertical meters inside the field show player battery on the left and, during a boss encounter, boss battery on the right. The canvas renders at the display’s pixel density. Enemy group intervals vary within each wave, with shorter gaps when the field is clear. Projectile color follows the selected filter. Refractors show a bright core and diffraction ring, the Newtonian adds spider-vane spikes, and the SCT shows the donut of an obstructed pupil.

### Exposure and tracking

Press the left mouse button to open an exposure, hold for up to 2.5 seconds, then release to shoot. A quick tap gives a low-power snapshot. Longer exposures accumulate more shot power and cost more battery charge when released. More powerful shots are larger. Each projectile varies slightly in direction. Mount precision reduces that variation, and tracking quality limits how far a long exposure drifts. Drift spreads the shot wider and weakens the damage of each hit. Autoguiding starts on if fitted, and G toggles it in flight.

Each optic names a real instrument with a stylized illustration. Mounts and optics change the ship silhouette in flight. Starlink Satellites leave short glowing trails behind their turns.

### Cameras and pixel defence

Every rig includes a 70% QE, 3.76 µm camera. Optional cameras have different quantum efficiency (QE) and pixel sizes. Higher QE raises shot damage. Smaller pixels tighten the spread, and larger pixels widen it while building exposure signal faster.

Hot and Dark Pixels damage rigs on contact. Active Cooling fits an accessory slot and uses battery charge to power a 30-point shield against Dark Pixels. The shield recovers 6 points per second starting 2.5 seconds after the last Dark Pixel hit. Dark Calibration fits under Processing and reduces damage from both pixel types by 40% before the shield absorbs it.

### Ground power supplies

Choose a battery under Engineering Deck → Power supplies. The standard supply holds 175 charge. The Larger battery holds 230, the Big Power Bank holds 285, and the Field Power Station holds 350. Ground supplies use no payload weight or accessory slot. Each rig can reserve one owned power supply. Previously installed Larger batteries move to the power slot automatically.

### Cable accessories

Cable Management unlocks at level 3 and prevents 65% of mount and camera USB dropouts. The Power Box shortens the rig’s cables, saving payload on the camera, filter wheel, and powered accessories. Engineering Deck shows the cable savings and includes the box’s own weight in the payload. Both items take one accessory slot. Mounts now have two to four accessory slots, depending on the model.

## Faster mounts

The level 4 Harmonic Drive Mount and level 7 Direct-drive Equatorial Mount turn, accelerate, and travel faster than the earlier GoTo mounts. Both use more charge when moving or aligning. Mount cards show unloaded travel speed and the time required for a 180° turn.

Dust Motes appear in Ursa Major. Flat Calibration provides a 24-point shield against them, recharging 2.5 seconds after the last mote hit. You can apply Flat and Dark Calibration on the same rig.

### Field interruptions

Ursa Major introduces Hot Pixels in its first wave, then adds Starlink Satellites and Fog Monsters across its three missions. Drifting clouds obscure distant enemies and break GoTo locks. Enemies lose sight through the same clouds, though existing shots and the Crab’s spinning volleys can still cross them.

Each constellation has three missions with distinct bosses. Regular kills award XP you can bank, even on failed attempts. A boss defeat checks both your XP and how many distinct bosses you’ve cleared in that constellation before awarding a level. Ursa Major advances you to level 2 after two bosses and to level 3 after all three if you have enough XP. Orion and Taurus can take you to levels 5 and 8. Cygnus, Cassiopeia, and Scorpius add nine Expert missions after Taurus, with level 8 remaining the maximum. The boss awards 80% of a full clear’s XP. Bosses circle at firing range, pull back when pursued, and move faster as their batteries drain. At Bortle 3 and above they can sidestep incoming fire, with a cooldown and a brief pause in their volleys. Boss battery scales with Bortle, while XP rewards are the same at every setting. Existing ranks carry over, and old sector wins count as clears of their original bosses.

Every tenth regular enemy drops a violet Stacking pickup. It boosts damage from shots released in the next 10 seconds by 50%. Picking up another refreshes the timer.

A meridian flip rotates the rig 180° and briefly pauses steering and shooting. A mount USB dropout temporarily disables steering and alignment. A camera USB dropout interrupts the current exposure and prevents shooting until the connection returns. When it starts, loose photons disappear from the field. Collected photons and battery pickups are safe. A large icon and warning appear inside the playfield until the fault clears.

### Audio

Boss arrivals fade in and out at the center of the playfield. Boss victories show any new level there and in the Observation Log. A faster boss theme takes over when the boss arrives. Missions have original synthesized ambient music and enemy movement, volley, and destruction sounds. Nearby enemies are louder, with stereo position where supported. Use Sound off to enable music and effects together and hear a short confirmation tone. The sound toggle remembers your preference, and pausing quiets the flight. Audio starts after a user action and needs no downloaded audio files.

### Bonus observations

Each constellation has one bonus observation outside the 18-mission campaign. Orion, Cygnus, Cassiopeia, and Scorpius each open their bonus after the sector’s three main missions.

- **B33 · The Horsehead Nebula:** Track the rim during an exposure to reveal a weak point. Autoguiding lets you keep the signal while dodging. [NASA image](https://science.nasa.gov/asset/hubble/the-horsehead-nebula/)
- **NGC 6826 · Blinking Planetary:** Watch the warning flash and land three snapshots, one per opening. [ESA/Hubble image](https://esahubble.org/images/opo9738d/)
- **NGC 7635 · The Bubble Nebula:** Resolve both orbiting spectral shields. Hα and OIII single-band filters are strongest against their matching shields, and Hα/OIII dual-band matches both. [NASA image](https://science.nasa.gov/asset/hubble/bubble-nebula-ngc-7635/)
- **NGC 6302 · The Butterfly Nebula:** Dodge the wing volleys and land three center hits as the wings open. [NASA image](https://science.nasa.gov/mission/hubble/science/explore-the-night-sky/hubble-caldwell-catalog/caldwell-69/)
