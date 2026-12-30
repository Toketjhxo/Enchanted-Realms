# Enchanted Realms · Moonweaver

Build the Moonweaver, then wander freely across eleven islands. Each minigame is optional.

## Play

Run **start.cmd** on Windows. The launcher serves the production files in dist at http://127.0.0.1:4173. Keep the server running while you play. Use a WebGL 2 browser. Node 22.18 or newer supports both the server and TypeScript rule tests.

Choose **New game**, select Female or Male, enter your explorer's name, pick a face and hairstyle, then select natural hair colours and pastel clothing. Choose **Start mission** to start exploring. Press M to find Lotje. If your browser requests permission to lock the pointer, allow it for uninterrupted camera movement. You do not need to hold down a mouse button.

| Control | Action |
| --- | --- |
| Mouse | Look around |
| WASD and Shift | Walk and run |
| E | Pick up, talk, play an instrument or use a machine |
| Tab or J | Mission log and bag |
| M | Open or close the island map on the moon |
| O | Toggle the 3D view of all eleven islands around THE MOON |
| V | View your explorer |
| P or Escape | Pause and release the pointer |
| Arrow keys | Move a falling block, rotate with Up, lower with Down |
| Space | Drop onto the outlined landing position |
| C | Hold or swap a shape once per placement |

## The mission

Talk to **Lotje** to reveal 25 parts on the Moon. Carry up to ten at a time and install each batch at the Moonweaver. With the final part installed, the machine disappears and all eleven bridges open. Follow the coloured paths from Lotje’s house. No minigame or extra supplies are required for travel.

Seven named friends and five visitors wander independently. Cody and Melodine roam the Moon and can walk home over their own bridges once the Moonweaver is complete. Press **M** to track a friend. Talk to Foxy, Walter or Pippa to reveal supplies on their respective islands. The library letters are always available.

## Amber Mesa Memory

Track **Cody** on the map and press **E** to talk wherever you meet him. He has hidden eight packs of ten cards outside. Walk up to each glowing pack and press **E** to collect it. Cody can point you toward the next one.

You can enter Cody’s Ranch at any time. Once you have all 80 cards, approach the turquoise play table at the back right and press **E**. Choose **Start levels** for 12 cards, with a larger board every five wins up to 80 cards at level 56. Alternatively, **Play all 40 pairs** deals the complete deck immediately.

Click or tap a card, or focus a card and use the arrow keys and Enter. Each two different cards turned over count as one move. Pause with Escape to save and leave. Return to the table to resume. Older saves with a Memory round already in progress keep the full deck. Restarting an unfinished round requires confirmation.

## Cloudsong

Cloudsong uses the same first-person view as the Moon. Track **Melodine** with **M** and press **E** nearby to talk. Play individual notes at the harp, stage bass and music box. Use **E** at the piano to play **Melodine’s Secret Symphony**. Choose four notes from C through A, with repeats allowed. Select a slot to replace or remove a note. Submit a guess to see how many notes are exact and how many belong elsewhere. Each note counts once. Solve the sequence in eight attempts.

## Whisperwood

Find the floating blocks among the trees. Carry them to the central wooden loom, where they stay in the order you load them. Play **Moon Blocks** to place every shape and clear at least five rows with the initial set of 20. Each replay adds ten blocks, increases the line target by four, and accelerates gravity.

## WaterExpress

Collect 20 floating ice tiles and press E at the central tide table to load them in batches. The tiles power the machine. The puzzle starts with two numbers on a 4×4 grid.

In **Tidal Twins**, use the arrow keys to slide all tiles. Matching pairs merge once per turn and score the resulting value. Each valid move adds a 2 or 4. A full grid with no possible merges ends the game. Restart or save and leave the table whenever you like.

Earn **at least 250 points on one board** to complete level 1. The score can jump over 250. You may then keep playing to make 2048 and larger tiles. You can choose to keep playing on the same board, start the next level immediately or return home. Walking all the way back across the blue bridge starts the next level. Each new level resets the board and adds 10 tiles and 250 points to the target. Level 2 requires 30 tiles and 500 points. Level 3 requires 40 tiles and 750 points.

## Daisyvale

Talk to Pippa. Find **10 daisies, 10 pieces of wood and 10 screws** on small stands among the wildflowers. Use **Fit all pieces** at the table in the middle of the meadow. The table stays built for future visits.

In **Petal Pop**, aim and click to shoot or use Left and Right to aim and Space to fire. Press C to exchange the current and next daisy. Bank shots off either wall. Groups of three or more of one colour pop, and flowers cut off from the ceiling fall away. Each popped flower earns 10 points and each falling flower earns 20. Misses bring down a new row when the counter runs out. Retry if the flowers reach the line. Save and leave to continue the board later.

Clear the board to complete the level. Start the next level immediately or return to the moon and enter again. Later levels add colours, start with more rows and give you fewer misses.

## STORYBOOK

Follow the purple path. Look for 18 letters on the ground floor and in the courtyard. Follow the curved staircase on the right to find the last eight along the gallery. Press E to bind a letter directly into your alphabet book. This collection persists across visits and chapters. Check the strip along the bottom or press Tab for missing letters.

Use E at the open book by the entrance to play. Drag along a word, or click the first and last letters in either order. You can also focus the grid with Tab, move with the arrow keys and select with Enter. Click a word on the list to highlight its first letter. Scroll the list in later chapters or filter out completed words.

The first chapter has 10 words in a 12 × 12 grid. Each new chapter adds 10 words and two rows and columns. Later puzzles introduce more directions. The final chapter has 100 words in a 30 × 30 grid and can be replayed. Each letter and word saves automatically. Choose **Save & explore** to leave the table at any point. Walk past the fountain and across the bridge to visit the moon. Return to the floating book to resume your board.

## Duskspire · The Shifting Labyrinth

Cross the Duskspire bridge, press **E** at the castle and follow the yellow crystals into Cleo’s room. Press **E** near her to talk. After the conversation, walk through the glowing passage behind her.

Walk with **WASD** or the arrow keys, sprint with **Shift** and sneak with **Ctrl**. Hold **.** to see where you’ve walked. You can look around with the mouse while the map is open. **R** restarts the same maze and **Esc** pauses it.

Find the single glowing exit. Your completion time is saved without a time limit. **Continue** opens the next maze. **Leave Island** returns you to free roam as Cleo walks to the Moon. When you visit again, give her time to walk back.

## Saves and development

Progress is stored locally in the same browser profile and origin under **enchanted-moon-grove**. Older saves outside the Moon with an unfinished Moonweaver resume on the Moon with their progress preserved. Choosing **Main menu · reset** clears the current mission.

- npm ci
- npm run dev
- npm run test:minigames
- npm run test:ranch
- npm run build
- npm test
- npm run test:islands
- npm run test:dusk
- node tests/bridge-view.mjs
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
