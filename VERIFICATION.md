# Moonweaver verification

## Sky islands build

This section covers the connected world. The older reports below describe earlier versions and their travel controls.

- **World**. [Overview](tests/shots/planets.jpg), [map](tests/shots/chart.jpg), [bridge approach](tests/shots/walk.jpg). The player crosses a continuous deck. The engine converts position and heading into the destination’s local coordinates at the far end. The moon and all eleven islands share one scene. Distant buildings and vegetation use simplified representations.
- **Models**. [Blender project](art/storybook.blend), [generator](art/storybook.py) and [runtime library](public/storybook.glb). The new set contains eleven modules including the open book, arches, windows, three shelf variants, chair, tower and the keeper’s body, sleeves and shoes. The game places modules, produces the stairs, garden, bridges and foundations, and animates the fountain, books and keeper.
- **Fresh Chrome journey**. The test drove walking, mouse movement, interaction and puzzle controls in a new browser profile. It installed 25 parts, collected 20 shapes, cleared seven rows, supplied the blue bridge, collected 20 tiles, scored 260 points, supplied the pink bridge, built the table from 30 pieces, cleared Petal Pop in nine shots and entered level two. It also checked the four returning residents and their doors.
- **Separate STORYBOOK journey**. An unlocked test state was used to start the library check. The test walked in, collected 18 letters below and eight on the gallery, selected two words, walked home, reloaded and returned to finish chapter one. The next board had 20 words. The 100-word chapter was separately checked with click and drag. [Great book](tests/shots/hall.jpg) · [gallery](tests/shots/gallery-route.jpg) · [courtyard](tests/shots/court.jpg) · [Merlin](tests/shots/keeper.jpg).
- **Regression checks**. npm test covers locked and open crossings, returning and mid-deck saves, migration of legacy cargo, stairs and gallery, five block rounds, water scoring, flowers and 100 word-search boards. npm run test:islands covers the overview, introduction, hints and library approach. The desktop, quality, partial and browser tests cover settings, four viewport sizes, pause, controls, sounds, retry and re-entry.
- **Scope**. Seven preview islands remain locked. The reference pictures guided original real-time geometry. Art direction awaits player review. Browser journeys used automated input and game-specific navigation and puzzle logic. Frame rate varies with hardware.

## Historical reports

## Blender world update

The production build contains a 7.05 MB Meshopt GLB with 112 named meshes. All have indexed geometry, normals, vertex colors and UVs. The [art workshop](art/README.md) links to the new Chrome captures. Images below this section are from earlier builds.

- **Fresh journey**. The Chrome driver used movement and interaction controls from New game, visited and knocked at all four homes, installed 25 parts and deposited 20 blocks. Moon Blocks cleared eight rows. The driver built the water portal, loaded 20 ice tiles, resumed a saved Tidal Twins board and won at 268 points. It then delivered all 40 flower portal supplies, built the table from 30 pieces, cleared Petal Pop in four shots and entered Daisyvale level 2.
- **Storybook**. A separate unlocked save exercised the library, gathering all 26 letters and solving chapter 1 with a return to the moon and reload. The chapter 10 board accepted selections on the 100-word puzzle.
- **Production**. Chrome passed the browser, partial mission and desktop tests, including pointer lock, crater recovery, inventory, held blocks, pause, restart and menu reset. The final low-resolution check verified that shoreline rocks remain under the distant trees and the same save switches back to high resolution. The long journey ran during the visual pass. The later lighting and culling adjustments were tested with shorter browser runs and visual fixtures.
- **Performance**. The three-second desktop Moon Base check averaged about 165 animation frames per second in headless Chrome 159 on the RTX 2070 SUPER at 1920 × 1080. The layout check also covered 1280 × 720, 1366 × 768 and 2560 × 1080. Results apply to that machine and scene.

The journey driver now declares its test mode within the scope of its gathering helper. The production gameplay rules and save format are unchanged.


## Moon map and WaterExpress progression

The fresh Chrome journey in **tests/journey.mjs --water** passed. It uses map and guide positions to walk and reads puzzle boards for keyboard input. No prepared save, item edits or teleportation were used.

- Installed 25 parts and delivered 20 forest blocks in the ten-slot bag. Cleared nine rows for 1,550 points.
- Delivered 20 water drops and 10 portal parts. Loaded 20 ice tiles, resumed the puzzle and finished WaterExpress level 1 with 312 points in 33 moves.
- Verified the Moonweaver return position, map hover and level 2 objective. Re-entered via the distant blue gate, collected 30 tiles and scored 500 in 58 moves. Started level 3 from the victory screen and verified the 40-tile goal.
- Rule tests checked path clearance and WaterExpress up to level 7. After minor changes to the first path segment and tree trunk, the production build passed the browser checks including locked map markers, forest objectives, return position and replay, plus four desktop resolutions.

[Map](tests/shots/map.jpg) | [Tree portal](tests/shots/tree-portal.jpg) | [WaterExpress level 2](tests/shots/water-level-two.jpg)

## Earlier Moon Blocks journey

Run **npm run test:journey**. This uses a new Chrome profile with Vite and Playwright. No save is loaded, read or edited by the test. The browser runs the usual movement, collision, bag, puzzle and interaction logic. A development-only readout supplies position and heading. The driver plans routes on the map, walks with keyboard and mouse events, checks nearby prompts and plays the shapes in the order displayed at the loom. It does not teleport or skip gravity.

- Talk to Lotje, follow her home and knock for another conversation.
- Gather 25 parts in batches of 8, 8, 8 and 1. Install all parts and walk to the portal.
- Talk to Foxy and visit the cottage. Check that the moon portal is locked.
- Collect 20 blocks in batches of 8, 8 and 4 and operate the loom.
- Complete the puzzle, walk to the gate and return to the moon. Close the forest portal prompt, reopen it and start the 30-block round. Verify that menu reset is unavailable during the new round.

The first successful run used the occupied pad coordinates and cleared 8 rows for 1,400 points. The expanded search visited candidate pads including empty ones. It also cleared 8 rows, scored 1,100 points and passed through the portal into round 2. Both runs started from New game.

## Other checks

**npm run build** completed with the Vite bundle size advisory (about 800 kB before compression). **npm run test:rules** checks walkable paths, moving guides, door access, crater losses, safe placement, inventory limits, portal conditions and five rounds of puzzle play.

The older browser and partial test scripts use prepared saves for isolated cases. They are separate from the fresh journey. This playthrough was automated in desktop Chrome. It does not establish support for other browsers.

[Lotje's tower](tests/shots/Lotje-house.jpg) | [Foxy's cottage](tests/shots/Foxy-house.jpg) | [Puzzle result](tests/shots/victory.jpg) | [Next round](tests/shots/continue.jpg)

## Daisyvale and Storybook

The fresh Chrome journey (`node tests/journey.mjs --flowers`) gathered and delivered all 25 lunar parts, cleared 9 rows in Whisperwood, built the water portal and scored 256 points in WaterExpress. After returning to the moon, the test collected 25 daisies and 15 parts in four trips. It entered Daisyvale, checked the locked return portal, met Pippa, knocked on the mushroom cottage and delivered 30 pieces to the table. The test aimed and fired with the mouse, saved and resumed the board, cleared Petal Pop in six shots, returned to the moon and entered level 2. This run preceded the illustrated atlas and book portal. The driver uses known pickup positions, development camera coordinates and puzzle solvers.

`node tests/flowers.mjs` covers the flower and book unlocks, paths, safe item placement, respawning after a fall, bag limits, both recipes, save migration, ricochets, matches, detached flowers, loss and victory. The build, forest and water rule tests also passed.

With the production server on port 4173, `node tests/meadow-ui.mjs` uses isolated browser saves for visual and interaction checks. It compares the locked map and portal with their states after a winning shot on a prepared board. It also checks the level 2 unlock, keyboard play, mouse shooting, swapping, page reload and desktop layouts.

[Atlas](tests/shots/atlas.jpg) · [Book portal](tests/shots/storybook.jpg) · [Unlocked route](tests/shots/book-unlocked.jpg) · [Meadow](tests/shots/field-review.jpg) · [Pippa](tests/shots/pippa.jpg) · [Table](tests/shots/table-review.jpg) · [Petal Pop](tests/shots/pop-review.jpg)

## Storybook library and moon routes

The focused Storybook test starts from an isolated profile with the preceding worlds completed. The development browser test in `node tests/journey.mjs --story` first resets a moon containing 40 Daisyvale supplies. It verifies all 25 visible pickups belong to the initial machine, checks the character options, enters the book portal, walks to each letter, and solves chapter 1 with a trip to the moon and a reload after two words. It checks the restored board, the empty collection area and the transition to chapter 2. Chapter 10 is checked separately.

The production test in `node tests/story-ui.mjs` uses port 4173 and a generated chapter 10 board. It tests three desktop sizes, hints, filtering, alternating click and drag input, finding all 100 words and saving the result on return to the moon. The rule tests in `node tests/story.mjs` solve 100 generated boards, check older save defaults and measure the four paths against each other, the lunar craters and Lotje's tower.

[Character](tests/shots/male.jpg) · [Paving](tests/shots/paving.jpg) · [Library](tests/shots/library.jpg) · [First puzzle](tests/shots/chapter-one.jpg) · [Last puzzle](tests/shots/story-complete.jpg)
