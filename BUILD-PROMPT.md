# Rebuild Enchanted Realms · Lumenvallei for desktop browsers

You are the game director, 3D artist, gameplay engineer, sound designer and QA engineer working directly in this existing repository. Implement and deliver the complete playable game in this folder. Make decisions, edit the source, create and integrate assets, run the game, play through it, fix problems and produce the production build. A plan, design document, concept render or isolated demo is insufficient. Work through every milestone in this run.

## What the player should experience

I run a magical workshop in a miniature fairy-tale valley. I explore on foot, find beautiful physical puzzle pieces, carry them back, slot them into an intricate machine and play a puzzle made from those very pieces. The machine produces something useful. I decide where to use it and see the world change permanently. My workshop gradually becomes a place I love spending time in.

Make that sequence the heart of every session. Keep all player-facing text in natural Dutch. Target desktop browsers with keyboard and mouse only. Remove mobile overlays, touch tutorials and virtual joysticks. Spend the saved space and effort on the desktop experience.

## Start from the actual project

Run the current game and inspect it before changing it. Keep React 19, TypeScript, Three.js, Vite, local saves, the Windows launcher and the working parts of the five puzzle engines where useful. You may substantially rewrite the world, camera, interaction, UI and progression. Work in source and regenerate dist. Keep unrelated user files intact.

- In src/data.ts, replace the prism machine's 12 generic crystals and the quest for touching 10 moonstones with a coherent shaped-piece recipe. Update every dependent objective, hint, save and test.
- In src/world.ts, rebuild the playable layout, models, lighting, animation, interaction targets and collisions. In src/main.tsx and src/style.css, simplify the game flow and interface. Split large files into focused modules where helpful.
- In src/puzzles.tsx, connect the actual loaded pieces, level goals and production results to gameplay. In src/audio.ts, expand the existing repeating synth pattern, filtered noise and four event cues into a complete soundscape.
- Keep village quests, pets, trading, housing and cosmetics secondary. Move them out of the opening path. Reuse them where they support production or give the player a meaningful choice. Remove obsolete instructions and inaccessible menu entries.

## Build this opening sequence first

1. Start on a live view of a quiet workshop clearing with a dormant glass-and-brass Kristalwever, a dry stream and an unlit bridge. Offer **Nieuw spel**, **Verder spelen** when available, and **Instellingen**. Enter the world immediately after starting. No long exposition.
2. Frame the first piece and the machine together. Show **Vind de drie vormen voor de Kristalwever · 0/3**. Place a mint L beside the path, a peach square beneath a bellflower and a lavender T on a little wooden platform. Use visible silhouettes, engraved symbols and gentle movement. The player can find them in any order. Teach controls one at a time.
3. Use E to pick up a piece. Show it traveling into a visible three-slot carrying rack. Keep the shape readable on the character and in the HUD. Allow one trip for all three. At the machine, E opens a close-up of three recessed sockets. Click a piece and its matching socket or drag it in. Allow rotation with R, generous snapping, undo, and keyboard selection. Wrong placements gently spring back. Save partial installation. Let players deposit a partial load and return later.
4. Each installed piece engages a mechanism. The final piece starts the flywheel, lights the glass channels and smoothly transitions into **Maanweefsel**, an original falling-block puzzle. Offer a ready step before gravity begins. The collected shapes form the first queue in installation order, with the same materials, symbols and colors. Explain that the machine can now cast more copies. Guarantee an easy first pattern for every order.
5. On a six-column loom, complete two horizontal bands at a relaxed pace. Use a hand-authored starter board with an obvious first fit, matched to the first piece. Show a landing preview, next pieces, rotation and instant placement. The first round teaches through play. Aim for the first puzzle within two minutes and the first visible restoration within five. Verify the timing in play.
6. On success, follow the light through the machine as it presses a glowing glass lens. Let the player take it to the nearby bridge lantern. Installing it blooms the luminous vine bridge across the stream, opens the garden path and brings out moths. Return control promptly. The bridge must become genuinely traversable. Show the next opportunity in the scene.
7. Failure, quitting and retrying never consume the molds or force another collection trip. Provide **Opnieuw**, **Hervatten** and **Terug naar de vallei** where appropriate. Preserve unfinished batches. A reward can only be collected once per completed batch.

## Finish a full campaign

Build five working stations, at least three designed levels per station, a finale and free play. Target a relaxed first playthrough of 45–75 minutes. Use the existing Dutch station names. Every station has distinct physical inputs, a loading interaction, a puzzle that visibly uses those inputs, an animated output and a lasting effect.

| Station | Find and load | Puzzle progression | Result |
|---|---|---|---|
| Kristalwever | Shaped glass molds | Weave bands, clear marked cloudy cells, then weave around fixed knots with an expanded shape set | Bridge lens and decorative stained glass |
| Bloemenklok | Stamped flower tiles from the garden | Swap adjacent tiles to match three, bloom marked beds, then guide seeds down the board | Living seeds that grow harvestable flower beds |
| Bronwachter | Curved and branching ceramic pipes revealed in the beds | Rotate a simple route, supply two outlets, then route around rocks | Running water turns the mill and irrigates crops |
| Raderatelier | Carved cogs recovered at the mill | Connect a drive shaft, reverse direction, then power two outputs with compatible gears | A working lift to the observatory |
| Sterrenkijker | Engraved constellation discs on the ridge | Find pairs, recognize rotated motifs, then recall short constellation sequences | Stars return to the sky and illuminate the tower |

Use the first win at each station to unlock the next area. Make levels two and three produce visible upgrades and decorative options. Require the five first wins for the finale. Let the player bring the five stations online together at the tower in a short hands-on alignment puzzle using the symbols they learned. Show an evening festival with lit windows, moving machinery, villagers and music, then allow continued play. Make remaining levels easy to find.

Design original boards, artwork, rules presentation and sound. For falling blocks use forgiving wall adjustments, lock delay, predictable input repeat and a fair piece bag after the introductory queue. Build match boards with legal moves and automatic deadlock reshuffles. Generate pipe and cog challenges from verified solutions. Make memory symbols distinguishable without color. Give every puzzle a clear goal, visible progress, instant feedback, pause, restart, a useful contextual hint and a gentle untimed or step-by-step option. Increase complexity through decisions. Playtest each level for solvability and enjoyment.

## Make the simulation matter

Give the player a small workbench with two active orders, a garden with plantable beds and a choice of where to place crafted decorations. For example, grow moonflowers, harvest their pigment, weave a glass panel and choose whether to fill a villager's order or install it in the cottage window. Show the chosen pattern on the actual building. Make watering and mill upgrades change production. Give villagers short, specific reactions to the player's work.

Molds remain installed permanently. Repeat recipes use renewable materials. Show required inputs, available stock, output and destination before committing. Allow free puzzle practice. Avoid mandatory real-time waiting, energy limits, daily gates, repetitive hauling and resource deadlocks. Protect unique quest items from sale or accidental loss. Provide recovery for dropped or unreachable items. Keep rewards useful and remove counters with no purpose.

## Give the game a distinctive visual identity

Aim for a handcrafted storybook diorama made of painted wood, frosted glass, ceramic, linen and brushed pale brass. Use only restrained pastel hues for the art, with deeper muted values for readable text, edges and contact shadows. Start with warm ivory #F6EEDD, sage #B5CCB3, dusty rose #E5B9B7, periwinkle #B9BDE1, mist blue #B8D7DE and honey #E8CF9E. Avoid neon, harsh glare, excessive bloom and uniform washed-out lighting.

- Create high-quality original 3D assets or use compatible licensed assets stored locally with credits. Prefer optimized glTF/GLB with authored textures and animation where useful. Custom mesh generation is fine when equally finished. No visible placeholder primitives, floating labels standing in for objects, flat scenery cutouts or identical machines recolored five ways.
- Make the Kristalwever the hero model. Give it a curved carved base, chamfered timber, inlaid moon motifs, porcelain sockets shaped like the collectibles, translucent glass tubes, a belt-driven flywheel, moving shuttle and output tray. Animate the parts in a mechanically connected sequence. Carry this quality through the flower clock, pump, gear bench and telescope with different silhouettes and moving parts.
- Give the playable artisan a recognizable silhouette, articulated hands, cloth apron, satchel and expressive face. Blend idle, walking, running, reaching, carrying, planting and operating animations. Align feet to terrain and hands to objects. Give animals believable movement and villagers useful routines.
- Compose winding paths, layered gardens, uneven roof tiles, framed windows, little bridges, reeds, ripples, flower clusters and distant hills. Use landmarks to guide exploration. Keep paths legible and interaction areas clear. Use soft directional light, sky fill, contact shadows, subtle atmospheric depth, restrained particles and gentle foliage motion. Inspect close-ups for seams, clipping and floating objects.
- Make the puzzle board feel built into the machine. Keep cells crisp and unobstructed. Let the mechanism respond to moves. Use restrained motion and a short, skippable camera transition. Avoid generic dashboard panels covering the world.

## Desktop controls and interface

Use a gently elevated third-person follow camera with mouse drag to orbit, wheel zoom, camera collision and automatic occluder fading. WASD moves relative to the camera, Shift runs, E interacts, Tab opens the bag, J opens the journal, M opens the map and Escape backs out or pauses. No mandatory pointer lock. Select the most plausible nearby visible target and show a contextual Dutch verb. Never interact through walls.

Use arrows to move and rotate falling pieces, down for soft drop, Space for hard drop and a visible alternative for each action. Support mouse play across the puzzles. Suppress world input while a puzzle or menu is active. Clear held keys on blur. Pause when the tab is hidden. Keep focus predictable when panels close.

Show one current objective, compact carrying slots and a contextual action. Put detailed recipes, progress and optional goals in the journal. Use a legible storybook typeface for headings and a clean readable body face with Dutch characters. Check 1280×720, 1366×768, 1920×1080 and ultrawide layouts. Provide UI scaling, reduced motion, adjustable camera sensitivity and non-color cues.

## Integrate sound as part of gameplay

Create original, locally bundled music and effects. Use a gentle acoustic palette with felt piano, soft woodwinds, plucked strings and muted bells. Give the valley, puzzle sessions and festival distinct arrangements. Use seamless loops with enough variation for extended play. Crossfade between scenes. Let the workshop rhythm follow the moving parts. Leave quiet space.

Build separate master, music, ambience and effects buses with persistent volume sliders and mute. Start or resume audio on a user gesture. Fade smoothly on pause, tab changes and transitions. Prevent duplicate loops, clipping, unbounded voices and abrupt cutoffs. Handle unavailable audio gracefully.

Add positional streams, wind in foliage, distant birds and mechanical sounds that fade with distance. Vary footsteps by surface. Synchronize pickups, socket clicks, misfits, flywheel startup, piece locks, row clears, flowing water, matching pairs, turning gears, production and restoration to the actual event. Use subtle variations and cooldowns. Reward success with a short musical resolution. Keep errors gentle. Listen through a full session with sound enabled and check each slider independently.

## Ship and verify

1. Use one authoritative progression model for inventory, installed parts, puzzles, orders, outputs and world changes. Save after each meaningful action. Version saves, back up legacy data and migrate compatible version-1 progress without silently erasing it. Offer a separate fresh start. Handle invalid saves safely.
2. Keep loading quick. Instance repeated foliage, share materials, compress textures, limit transparent overdraw, cap pixel ratio and dispose unused resources. Aim for smooth 60 fps at 1080p on a typical desktop with a lower graphics setting. Measure performance and report the actual test environment.
3. Add deterministic tests for puzzle solutions, legal moves, resource availability, partial loads, reward duplication, save migration and recovery. Update tests/browser.mjs. Run npm ci, npm run build and npm run test:browser. Fix failures and rerun. Keep developer shortcuts out of production.
4. Play a fresh production build with ordinary keyboard and mouse input from spawn through the first bridge. Verify all five stations, optional levels, final celebration and free play. Test reload with a partial rack, a partially loaded machine, a pending output and a completed finale. Test retry, pause, focus loss, audio settings, resizing and returning to the world. Check the console and asset requests.
5. Capture and inspect screenshots of spawn, the player near the machine, socket loading, each puzzle, the restored valley and finale. Correct visual problems before delivery. Check that the first screen communicates where to walk, what to collect and why.
6. Deliver updated source, all required assets, regenerated dist, working start.cmd, Dutch README, asset credits and a concise verification report. Launch the built game locally and provide the playable URL when possible. State what you actually tested, outstanding issues and any unverified targets. Do not claim completion based on compilation alone.

Prioritize the feel of the first pickup, the satisfaction of the machine working and the visible impact of solving a puzzle. Carry that quality through the final station. Finish the playable build before proposing future features.
