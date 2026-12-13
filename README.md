# Stuffy Town Defense

A real-time cel-shaded 3D tower defense game. Browsers without WebGL 2 automatically use a 2D meadow with the same rules. In 3D, the town and characters use mesh geometry. Characters have articulated limbs, towers turn and recoil, and the scene uses four-band toon lighting, ink outlines, and cast shadows.

## Pick a game length

**Quick Play** fits a match into five waves with 10 town hearts. Defenders meet the map’s opening boss on wave 3 and its final boss on wave 5. Attackers start with 100 buttons, gain 25 more in each new wave budget and get a free Brute on wave 5. Pick buddies after waves 1 and 3.

**Campaign** is the original 15-wave match with 20 hearts. Both modes support all four maps, both teams and every difficulty. Wins are marked separately for each mode. Stickers belong to one shared collection. Replay a level from its results screen or advance after a win.

## Two players on one device

Choose **2P Co-op** from the Team menu. Both players defend the same town in Campaign or Quick Play. They share buttons and hearts, earn defense stickers and have a separate win record.

- Player 1 builds, upgrades and chooses powers using the regular controls.
- Player 2 steers the star along the road. Hold **←** toward the entrance or **→** toward Town Hall. Hold **↓** to burst whenever enemies enter the ring. The purple Star Keeper bar also has touch controls.
- Each burst removes 20% of a regular attacker’s maximum health or 6% of a boss’s before modifiers. It recharges in 1.6 game seconds. Every fourth successful burst reaches farther.
- The first star hit on each enemy earns two extra buttons. Misses cost nothing.

## Choose a side

Select Easy, Medium, or Hard before starting. Defend Town Hall until the final wave or attack it against computer-controlled defenders. In attack mode, tap cards or press 1–4 to queue units in order. Undo refunds the last pick. Each wave gets a fresh budget. Take all town hearts by the end of the final wave to win.

Defenders can preview each wave and track remaining enemies. Attackers can tap a queued unit to refund it or use Repeat with an empty lineup. On Hard, a unit making up more than half your picks takes 60% extra damage next wave. Free Brutes do not count.

Shell resists splash but takes extra Ranger damage. Ember ignores chill but takes extra splash damage. Attackers receive a free Brute every fifth wave.

## Sticker book

Collect three stickers per level. Each map has two challenges with different goals for each team, plus a victory sticker. You can earn the whole collection on either team at any difficulty. Finish a challenge and you keep the sticker even if the round ends in defeat.

Open the book from the start screen, your battlefield badge or the results screen. Opening the book pauses combat. Tap an earned sticker to wear it on your badge. Wins from before the sticker update also count. The collection stays in this browser, or lasts for the session if local storage is blocked.

## Levels

Tap any island on the adventure map. A small sparkle in the water hides a cosmetic set of prism gems. Tap it again to remove them. The route preview shows the road, build pads and Town Hall. A check mark records wins for the selected team and difficulty on this browser. After a victory, Next Level keeps your team and difficulty and starts a fresh game with the same hero and the full heart total for that mode.

Winning opens **Encore** on that island for the current mode, team and difficulty. Existing wins count. In defense and co-op, an extra boss joins every even wave. In attack, town defenders reload 12% faster.

| Level | Route | Featured enemy | First double boss wave on defense |
| --- | --- | --- | --- |
| Buttonwood Meadow | Rolling bends | Mixed waves | None |
| Peppermint Pass | Central bends | Mint Twist | 15 |
| Honeycomb Hollow | Long straights | Spree Runner | 12 |
| Plumdrop Peaks | Switchbacks | Ember | 10 |

Each Campaign level has 15 waves. In defense mode, later levels increase enemy health growth and shorten the time between spawns. Attackers face different tower coverage along each route.

## Candy crew

Open **Bosses +** between attacking waves to spend buttons on special units. You can buy multiple bosses as your budget grows. Tap a paid unit to refund it before launch. The free Brute is separate from your purchases. Defenders can open **Candy guide** to look up counters.

| Character | Buttons | Meadow debut | Ability |
| --- | ---: | ---: | --- |
| Gummy Blob | 85 | 7 | Heals 2% of maximum health per second unless chilled |
| Airplane Ace | 95 | 10 | Ignores splash but takes double Ranger damage |
| Candy Baron | 100 | 15 | Reduces nearby allies’ damage taken by 25%. Rangers hit him harder |
| Sour Gum Monster | 90 | 12 | Speeds up below half health. Vulnerable to splash |
| Patchwork Brute | 110 | 5 | Slowest boss with the most health |
| Spree Runner | 22 | 3 | Fastest runner. Vulnerable to splash |
| Mint Twist | 26 | 5 | Resists Rangers. Vulnerable to rapid fire |

## Run

With Node.js installed:

```sh
npm run dev
```

Open http://127.0.0.1:8026. Three.js is vendored inside `dist/vendor`, so the game has no runtime CDN requirement or build step. The browser must support WebGL 2 and hardware acceleration.

## Play

Pick a hero before battle. Tap **Move** or press **M**, then tap anywhere on the field. The ring shows where the hero helps. Use **F** or the hero power button once each wave. The power stays available if there is no eligible target.

| Hero | Defending or co-op | Attacking |
| --- | --- | --- |
| Poppy Bear | Increases incoming tower damage to nearby foes. Bear Hug damages them. | Reduces damage to nearby friends. Bear Hug heals them. |
| Clover Bunny | Slows foes. Big Hop sends them back. | Speeds up friends. Big Hop carries them forward. |
| Fizz Fox | Speeds up defenders. Time Warp doubles their reload speed for four seconds. | Slows defenders. Time Warp stops them for four seconds. |

Tap any level 3 defender to evolve it for its original build cost. The choice lasts until you sell the defender or finish the level.

| Defender | First evolution | Second evolution |
| --- | --- | --- |
| Button Blaster | Confetti expands the splash | Meteor adds 50% damage |
| Bunny Ranger | Eagle Eye adds 100 range | Boss Hunter doubles boss damage |
| Frost Flipper | Snowstorm spreads chill farther | Permafrost chills for five seconds |
| Stitch Engineer | Turbo fires 50% faster | Twin Stitch targets two foes |

Choose a defender, click an empty + pad, and start a wave. Click a built tower to upgrade or sell it. Keep at least one heart through the final wave. Campaign bosses appear on waves 5, 7, 10, 12 and 15.

- Button Blaster: teddy with splash-damage cannon.
- Bunny Ranger: archer with long range.
- Frost Flipper: penguin in a glass globe, slows enemies.
- Stitch Engineer: fox with rapid-fire turret.

Keys 1–4 select defenders, Space pauses, Escape cancels, and N starts a wave. Right-drag the battlefield to orbit; use the wheel or on-screen buttons to zoom. The 3D button resets the view. On narrow screens, swipe horizontally to explore the board.

## Render deployment

Create a **Static Site** from `corycowgill/StuffieBattle`, branch `main`.

| Setting | Value |
|---|---|
| Root Directory | Leave blank |
| Build Command | `npm test` |
| Publish Directory | `dist` |
| Environment Variables | None |

All browser modules, including the Three.js runtime and MIT license, are committed under `dist`.

## Verification

```sh
npm test
```

Includes browser-module syntax checks, tower economy, complete campaign simulation, defeat and victory, slowing, upgrade limits, road clearance, and 3D model tests. The model tests verify volume, toon ramps, articulated walking joints, mesh scenery, and absence of runtime sprite/image dependencies.

## Source

- `dist/geometry.js`: shared mesh construction, toon materials, outlines, geometry batching.
- `dist/characters.js`: modeled defenders, enemies, weapons, and articulation.
- `dist/town.js`: modeled terrain, road, scenery, town hall, and build pads.
- `dist/render.js`: WebGL scene, shadows, animation, raycasting, camera, effects, and live 3D UI previews.
- `dist/engine.js`: combat, economy, and four 15-wave levels.
- `dist/game.js`: UI, controls, and audio.
- `tests-3d.mjs`, `tests.mjs`: geometry and gameplay tests.

To update the rendering library intentionally, run `npm ci`, update the pinned Three.js version, then `npm run vendor`. The vendor helper copies the matching module/core pair, geometry utility, and license into the static deployment directory.

Art and material notes: [ART-DIRECTION.md](ART-DIRECTION.md).

## Wave powers

Once enemies appear, click a power or press Q or E. Both powers share one charge per wave. Timers use game time, so pausing stops the countdown and higher game speeds shorten the decision window.

| Team | Q | E |
| --- | --- | --- |
| Attack | Sprint increases movement speed by 50% for 3 seconds | Shield reduces damage taken by 40% for 4 seconds |
| Defend | Rapid fire speeds up tower reloads by 60% for 4 seconds | Deep chill slows every enemy except Ember by 70% for 3 seconds |

Between waves, check the battlefield caption for arrivals and hearts lost. Each boss can take three hearts.

## Music

The original Buttonwood Waltz starts when you begin a game. Its music-box melody and plucked chords play softly during planning, with percussion joining during waves. The tempo stays steady at all game speeds. Use ♫ for music and the speaker for effects. Your browser remembers each setting separately when local storage is available.

## Sound effects

The speaker button controls effects independently of the music. Each defender, recruitment card and wave power has a distinct sound. Battlefield cues pan gently from left to right with their map position. A separate limit on overlapping combat sounds leaves space for boss arrivals, powers and results even at 3× speed. All effects are synthesized locally and cached during play.

## Plush buddies

After waves 1 and 5 in Campaign or 1 and 3 in Quick Play, choose one friend from each pair. Use **Buddies** to switch for free between waves. Choices last until you restart or change levels.

| Available after | Buddy | Attack | Defense |
| --- | --- | --- | --- |
| Wave 1 | Tick Tock Owl | Powers last 2 seconds longer | Powers last 2 seconds longer |
| Wave 1 | Dash Fox | 6% more movement speed | 8% faster reloads |
| Wave 5 | Pip Panda | 15% more boss health | 20% more damage to bosses |
| Wave 5 | Sprinkle Cat | 10% more regular attacker health | 12% more damage to regular attackers |
