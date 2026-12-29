# Enchanted Realms · Moonweaver

A first-person desktop game. Build the Moonweaver on the moon, explore Whisperwood, open the WaterExpress lagoon and discover the flower meadows of Daisyvale and search the shelves of STORYBOOK.

## Play

Run **start.cmd** on Windows. The launcher serves the production files in dist at http://127.0.0.1:4173. Keep the server running while you play. Use a WebGL 2 browser. Node 22.18 or newer supports both the server and TypeScript rule tests.

Choose **New game**, select Female or Male, enter your explorer's name, pick a face and hairstyle, then select natural hair colours and pastel clothing. Choose **Start mission**, then dismiss Lotje’s welcome to capture the mouse. If your browser requests permission to lock the pointer, allow it for uninterrupted camera movement. You do not need to hold down a mouse button.

| Control | Action |
| --- | --- |
| Mouse | Look around |
| WASD and Shift | Walk and run |
| E | Pick up, talk, knock, inspect a bridge or operate a machine |
| Tab or J | Mission log and bag |
| M | Open or close the island map on the moon |
| O | Toggle the 3D view of all eleven islands around THE MOON |
| H | Ask the local guide for up to three hints or replay the introduction |
| V | View your explorer |
| P or Escape | Pause and release the pointer |
| Arrow keys | Move a falling block, rotate with Up, lower with Down |
| Space | Drop onto the outlined landing position |
| C | Hold or swap a shape once per placement |

## The mission

1. Ask **Lotje** at Moon Base for help. Find 25 parts on the moon. Carry up to ten at once. Install each batch at the Moonweaver. The forest bridge opens after all 25 parts are installed.
2. Enter **Whisperwood** and speak to **Foxy**. Find the floating blocks among the trees. Carry them to the central wooden loom, where they stay in the order you load them.
3. Watch out for lunar craters. Falling empties your bag and returns you to a safe spot. Replacements appear at different accessible locations. Installed parts remain safe. There are no pits in Whisperwood.
4. Play **Moon Blocks** at the woodland loom. Place every shape and clear at least five rows with the initial set of 20. The moon bridge stays locked until you win. Retry with the same set after a loss. Turn on step-by-step play for an untimed puzzle.
5. On victory, choose to walk back across the moon bridge, play another round, or reset to the main menu. After returning to the moon, use the forest bridge to continue to the next round or find the results under **P → Round results**.

Lotje, Foxy, Walter and Pippa choose new destinations across their own worlds and steer around obstacles. They walk home after you talk. Press E at the tower, red cottage, igloo or mushroom house to call them outside again.

Each replay adds ten blocks, increases the line target by four, and accelerates gravity. The menu remains locked during a replay until you win. The first three rounds require 5, 9 and 13 rows from 20, 30 and 40 pieces respectively.

## Moon map

The Moonweaver stands next to Lotje’s tower. Eleven wooden bridges radiate out from the moon. Walk across an open bridge in either direction. A closed barrier means a requirement is still pending or the island is reserved for a future game. Follow the green path to Whisperwood, the blue path to WaterExpress, the pink path to Daisyvale or the purple path to STORYBOOK. Each route appears when you finish building that bridge. Press **M** and hover over the markers or focus them with Tab to see the next assignment. Locked destinations show the building instructions.

## WaterExpress

Win the first round in Whisperwood, then return to the moon across its bridge. Only now do 20 drops and 10 extra machine parts appear. Take both to the WaterExpress bridge and press E. Choose **Deliver supplies** as often as needed. Your ten slots can hold a mixture of drops and parts. The original 25 installed parts stay in place. Falling scatters carried supplies but leaves deposits intact.

Enter WaterExpress and look for Walter, the penguin. Knock at his igloo after meeting him. Collect 20 floating ice tiles and press E at the central tide table to load them in batches. The tiles power the machine. The puzzle starts with two numbers on a 4×4 grid.

In **Tidal Twins**, use the arrow keys to slide all tiles. Matching pairs merge once per turn and score the resulting value. Each valid move adds a 2 or 4. A full grid with no possible merges ends the game. Restart or save and leave the table whenever you like.

Earn **at least 250 points on one board** to complete level 1 and open the moon bridge. The score can jump over 250. You may then keep playing to make 2048 and larger tiles. You can choose to keep playing on the same board, start the next level immediately or return home. Walking all the way back across the blue bridge starts the next level. Each new level resets the board, re-locks the return gate and adds 10 tiles and 250 points to the target. Level 2 requires 30 tiles and 500 points. Level 3 requires 40 tiles and 750 points.

## Daisyvale

Win WaterExpress level 1 and return to the moon. Collect **25 daisies and 15 machine parts** on the moon, carrying up to ten at a time. Use E and **Deliver supplies** at the pink bridge to Daisyvale. Press M to see how much you have delivered.

In Daisyvale, look for **Pippa**, a squirrel carrying a bouquet. After you talk, she returns to the spotted mushroom house in the northwest. Knock there if you need help. Find **10 daisies, 10 pieces of wood and 10 screws** on small stands among the wildflowers. Use **Fit all pieces** at the table in the middle of the meadow. The table stays built for future visits.

In **Petal Pop**, aim and click to shoot or use Left and Right to aim and Space to fire. Press C to exchange the current and next daisy. Bank shots off either wall. Groups of three or more of one colour pop, and flowers cut off from the ceiling fall away. Each popped flower earns 10 points and each falling flower earns 20. Misses bring down a new row when the counter runs out. Retry if the flowers reach the line. Save and leave to continue the board later.

Clear the board to open the moon bridge. Start the next level immediately or return to the moon and enter again. Later levels add colours, start with more rows and give you fewer misses.

## STORYBOOK

The illustrated moon map shows the book bridge northwest of Moonweaver from the beginning. Hover over the book or focus it with Tab to see the requirement. Clearing Petal Pop level 1 unlocks the bridge automatically. A purple path appears on the moon and the map. This unlock carries over into later Daisyvale levels. Enter STORYBOOK and ask Merlin for guidance. Look for 18 letters on the ground floor and in the courtyard. Follow the curved staircase on the right to find the last eight along the gallery. Press E to bind a letter directly into your alphabet book. This collection persists across visits and chapters. Check the strip along the bottom or press Tab for missing letters.

Use E at the central lectern to play. Drag along a word, or click the first and last letters in either order. You can also focus the grid with Tab, move with the arrow keys and select with Enter. Click a word on the list to highlight its first letter. Scroll the list in later chapters or filter out completed words.

The first chapter has 10 words in a 12 × 12 grid. Each new chapter adds 10 words and two rows and columns. Later puzzles introduce more directions. The final chapter has 100 words in a 30 × 30 grid and can be replayed. Each letter and word saves automatically. Choose **Save & explore** to leave the table at any point. Walk past the fountain and across the bridge to visit the moon. Return to the floating book to resume your board.

## Saves and development

Progress is stored locally in the same browser profile and origin under **enchanted-moon-grove**. When updating from the earlier eight-drop version, the new water bridge starts unbuilt. Your original moon machine, forest progress, board and best score carry over. If you were in WaterExpress, you resume on the moon until the new requirements are met. Choosing **Main menu · reset** clears the current mission.

- npm ci
- npm run dev
- npm run build
- npm test
- npm run test:islands
- npm run test:story
- npm run test:flowers
- npm run test:water
- npm run test:journey
- npm run test:rules
- npm run test:browser
- npm run test:partial
- npm run test:desktop

The Chrome tests use temporary profiles and ports 5196 to 5199. Set CHROME_PATH if needed. See [verification](VERIFICATION.md).

The game uses React, TypeScript, Three.js and Vite. Blender models, procedural terrain, visual effects and four original synthetic guide voices run locally. See the [art workshop](art/README.md) for the editable catalog, screenshots and export workflow. Run `npm run test:atelier` to capture all five areas using a temporary Chrome profile.
