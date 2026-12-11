# Project: Photon Hunter — Astrophotography Space Shooter

Create a small, playable, browser-based 2D top-down space shooter themed around astrophotography.

The game should combine arcade combat, RPG-style equipment progression and a simple conquerable sky map. It should be humorous, accessible to ordinary players, and contain references that astrophotographers will recognize.

## Technical requirements

- Use HTML5 Canvas, vanilla JavaScript and CSS.
- No backend, database, authentication or external API.
- No build process or unnecessary dependencies.
- Use requestAnimationFrame with delta-time-based movement.
- Support modern desktop browsers.
- Make the interface responsive and prepare the architecture for future touchscreen controls.
- Save persistent player progress using localStorage.
- Use procedural graphics, particles and simple vector shapes instead of external image assets.
- Keep the code modular, readable and easy to extend.
- Separate equipment and enemy definitions from game logic.
- Include a README with instructions for running and hosting the game.

## Game concept

The universe has declared war on astrophotographers because astronomical objects are tired of being photographed.

The player fights back using photographic lenses, telescopes, astronomical filters and equatorial mounts.

The objective is to defeat astronomical enemies, collect photons, gain experience, upgrade equipment and conquer regions of the night sky.

## Core gameplay

Implement a top-down arcade shooter in which:

- The player controls a spaceship inspired by an astronomical mount.
- WASD or arrow keys control movement.
- The mouse controls weapon direction.
- The left mouse button fires the weapon.
- Destroyed enemies release collectible glowing photons.
- Photons serve as currency.
- Destroying enemies grants experience points.
- The player's battery capacity represents health.
- Shooting, movement and automated equipment consume battery energy.
- Enemy hits drain the battery.
- Occasional battery pickups restore energy.
- A mission ends when all enemy waves and the final boss are defeated, or when the battery reaches zero.

Combat should feel responsive, satisfying and visually attractive, with glowing projectiles, particle explosions and smooth movement.

## Optical weapons

Weapons are photographic lenses and telescopes.

Each weapon has the following configurable properties:

- Name
- Focal length
- F-ratio
- Weight
- Optical transmission
- Firing rate
- Battery consumption
- Required experience level
- Purchase price

Use simplified astrophotography-inspired mechanics:

- Lower f-ratio increases weapon power.
- Shorter focal length produces wider projectile spread.
- Longer focal length produces more concentrated and precise attacks.
- Heavier equipment reduces maneuverability.
- Filters modify damage according to enemy shield types.

Use the following initial weapon roster. All prices and statistics are provisional and should be easy to rebalance.

| Weapon | Level | Price | Weight |
|---|---:|---:|---:|
| 50 mm f/1.8 lens | 1 | Starter | 0.2 kg |
| 135 mm f/2.8 lens | 2 | 150 | 0.6 kg |
| 200 mm f/2.8 lens | 3 | 350 | 1.3 kg |
| 400 mm f/5 refractor | 4 | 650 | 2.5 kg |
| 800 mm f/4 Newtonian | 6 | 1200 | 8 kg |
| 1500 mm f/10 SCT | 8 | 2000 | 6 kg |

Avoid making expensive equipment universally superior. Wide-angle weapons should be effective against swarms, while long focal length weapons should be effective against individual armored enemies.

## Mounts

Mounts represent spaceships.

Each mount has:

- Payload capacity
- Movement speed
- Acceleration
- Slew rate
- Tracking accuracy
- Battery consumption
- Available accessory slots
- Required experience level
- Purchase price

Implement three mount classes:

1. Basic Star Tracker
   - Starter mount
   - Manual aiming
   - Low payload capacity
   - High maneuverability

2. GoTo Mount
   - Unlocked at level 3
   - Medium payload capacity
   - Can automatically aim toward a selected enemy
   - Higher energy consumption

3. Heavy Equatorial Mount
   - Unlocked at level 6
   - High payload capacity
   - Lower maneuverability
   - Supports heavy telescopes and additional accessories

The player must respect the mount's payload capacity when equipping items.

## Filters

Implement four filter configurations:

- No filter: maximum broadband damage.
- Light pollution filter: improved damage against light pollution enemies.
- H-alpha filter: penetrates hydrogen shields but reduces general-purpose damage.
- OIII filter: penetrates oxygen shields but reduces general-purpose damage.

Filters should become available at different experience levels.

Allow players to switch between owned and equipped filters during combat using keyboard shortcuts.

Display the active filter and its spectral color in the HUD.

## Accessories

Implement a small selection of accessories:

- Larger battery: increases maximum health but adds weight.
- Autoguiding: unlocked at level 5; improves target tracking and reduces aiming error.
- Electronic focuser: unlocked at level 7; improves weapon accuracy.
- Dew heater: protects against cloud and dew-related effects.

Accessories consume payload capacity and, where appropriate, battery energy.

GoTo and autoguiding should have distinct functions. GoTo acquires a target, while autoguiding maintains accurate tracking of that target.

## Enemies

Enemies should be humorous, visually distinct and have different movement and attack patterns.

Implement:

- Hot Pixels: small, weak enemies appearing in swarms.
- Starlink Satellites: fast enemies moving in formations.
- Dust Bunnies: slow enemies that approach the player.
- Cloud Monsters: temporarily reduce weapon effectiveness.
- Light Pollution Towers: stationary enemies that generate protective shields.
- Hydrogen Guardians: enemies with red spectral shields.
- Oxygen Guardians: enemies with cyan spectral shields.

Implement at least one boss:

The Crab Nebula — a giant cosmic crab with glowing claws, a rotating pulsar cannon and multiple attack phases.

Enemies should actively attack the player. This is a shooter, not an astrophotography simulator.

## Campaign map

Create a simple, visually attractive star map with three initial regions:

1. Ursa Major
   - Beginner difficulty
   - Hot pixels, dust bunnies and satellites

2. Orion
   - Medium difficulty
   - Cloud monsters and hydrogen-shielded enemies

3. Taurus
   - Higher difficulty
   - Oxygen-shielded enemies and the Crab Nebula boss

Each region has one playable mission.

Completing a mission marks the region as conquered and unlocks the next region.

Allow players to replay conquered regions to earn additional photons and experience.

Do not implement base building, multiplayer, fleet management or real-time strategy mechanics in this prototype.

## Player progression

The player begins at level 1 with:

- Basic Star Tracker
- 50 mm f/1.8 lens
- Small battery
- No filter
- Zero experience
- Zero photons

Experience unlocks permission to purchase and use more advanced equipment.

Photons are spent purchasing equipment.

Implement an equipment shop and inventory. Clearly display locked equipment, its required level and its price.

Purchased equipment remains permanently owned and can be equipped between missions.

## User interface

Use a dark astronomical theme with subtle glowing accents.

Include the following screens:

- Main menu
- Campaign map
- Equipment shop
- Equipment configuration
- Combat screen
- Mission results screen

The combat HUD should display:

- Battery charge
- Photon balance
- Experience level and progress
- Current weapon
- Active filter
- Enemy wave progress
- Boss health when applicable

Include pause, restart, mute and basic control instructions.

Add humorous messages such as:

- "Parking mount..." when the battery is depleted.
- "Clouds detected. You must have purchased new equipment."
- "Guiding RMS: questionable."
- "Meridian flip failed."
- "Just one more sub!"

## Code organization

Use a structure similar to:

    index.html
    css/style.css
    js/main.js
    js/game.js
    js/player.js
    js/enemies.js
    js/weapons.js
    js/particles.js
    js/equipment.js
    js/campaign.js
    js/ui.js
    js/storage.js
    js/audio.js
    README.md

Adjust this structure if necessary, but avoid excessive abstraction.

## Development priorities

First implement a complete playable gameplay loop:

1. Select a mission.
2. Fight enemies.
3. Collect photons and experience.
4. Complete or fail the mission.
5. Purchase and equip upgrades.
6. Unlock the next region.
7. Save progress.

Prioritize enjoyable combat over scientific realism.

Keep missions approximately two to four minutes long.

Balance the starting equipment so that a new player can complete the first mission without grinding.

Make the game visually polished despite its small scope.

Implement the game rather than merely describing it. Test the main gameplay loop, check for JavaScript errors, and document any incomplete features or known issues.

The result should be a functional, extensible prototype that can be hosted as a static website and shared through a single URL.