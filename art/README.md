# Moonweaver art workshop

[Editable Blender catalog](Atelier.blend) · [Blender source](atelier.py) · [Runtime library](../public/atelier.glb)

![The observatory and its garden in Chrome](../tests/atelier/title.jpg)

## Visual standard

Use warm cream on porcelain and trim, deep berry brown in recesses, aged brass on moving pieces, and ocean teal on enamel. Five-pointed stars mark destinations. Four-pointed glints draw attention to collectible objects. Keep the letter, numeral or block silhouette readable from both sides.

| Place | Palette and landmarks | In-game views |
| --- | --- | --- |
| Moon Base | Apricot sand, amethyst, mint, teal observatory and warm metal | [Plaza](../tests/atelier/moon.jpg) · [Lotje](../tests/atelier/moonGuide.jpg) |
| Whisperwood | Apple red, spruce and honey oak with a tiled red roof | [Orchard](../tests/atelier/forest.jpg) · [Foxy](../tests/atelier/forestGuide.jpg) · [Pool](../tests/atelier/forestPond.jpg) |
| WaterExpress | Glacier blue, sea glass, white brick and coral | [Lagoon](../tests/atelier/sea.jpg) · [Walter](../tests/atelier/seaGuide.jpg) · [Falls](../tests/atelier/seaPond.jpg) |
| Daisyvale | Marigold, rose and clover with a spotted mushroom cap | [Garden](../tests/atelier/garden.jpg) · [Pippa](../tests/atelier/gardenGuide.jpg) · [Brook](../tests/atelier/gardenPond.jpg) |
| Storybook | Plum, warm walnut, illuminated paper and brass inlay | [Library](../tests/atelier/story.jpg) |

## Rebuild

Run from the project directory in PowerShell with Blender 5.3 and Node.js installed.

```powershell
& 'C:/Program Files/Blender Foundation/Blender 5.3/blender.exe' -b --factory-startup -t 4 --python-exit-code 1 -P art/atelier.py
npm.cmd run build
npm.cmd run test:atelier
npm.cmd run test:quality
```

The Python recipe generates 112 mesh modules in a clean background Blender process. It writes the compressed GLB with local pivots first, then lays out the models on a grid in the editable Blender file. Regeneration overwrites both files. Save hand edits in a separate file before rebuilding. Exporting the entire spaced display grid directly will carry its display transforms along.

The game loads the GLB with Three.js GLTFLoader and MeshoptDecoder. Local assets work without a CDN. When revising the catalog, change the matching cache version in index.html and src/atelier.ts together. The server serves binary glTF as model/gltf-binary.

## Adding models

1. Author in the workshop's Y-up frame. One unit is one game unit. The front faces +Z. Blender stores each point as (x, −z, y). The GLB exporter converts back to Y-up. Set a building's base at zero and center it on its saved footprint. Put the door's pivot on the left hinge. Center hovering items around their local origin.
2. Use turned profiles, swept strokes, beveled edges and curved panels for silhouettes. Supply a surface parameterization with split UVs at wrap seams. The UVs intentionally overlap between parts for the shared repeating grain texture. Unique paint and occlusion are stored per vertex in Glaze. Use white for palette-controlled fabric, hair and skin.
3. Call `finish(name, reach)` once per independently moving component. The reach is the ambient occlusion ray distance in local units. Use shorter distances on faces. Leave moving parts out of static instance batches.
4. Instantiate with `art(parent, name, x, y, z, size, tint)`. Repeating mesh and material combinations share buffers. Keep visual additions clear of existing house entries, pickup pads, portal routes, crater edges and tree colliders in src/data.ts.
5. Check every affected area in Chrome. The visual test uses a temporary browser profile and development fixtures. Run `node tests/atelier.mjs forestHouse forestGuide` for selected views. The full test writes 18 captures into tests/atelier and reports rendering statistics. The production quality test adds the [overalls](../tests/atelier/male.jpg) and [low-resolution lagoon](../tests/atelier/low.jpg) views and checks the motion and quality switches. Run the journey tests separately for progression.

## Runtime rendering

- src/atelier.ts manages materials, resident pivots, butterflies, wind, contact shadows and instance culling.
- src/gardens.ts samples terrain for meshes, props, the camera and residents. The original horizontal collision and navigation coordinates remain authoritative. Shallow streams and ponds can be crossed on foot.
- src/radiance.ts samples each realm with a small cube camera and caches a spherical harmonics light probe. Three.js combines that indirect illumination with a warm key light, sky fill, rim light, shadow map, ambient occlusion and neutral tone mapping.
- src/water.ts draws ripples, reflections and animated cascades. Turning off High resolution reduces the pixel ratio and plant draw distance and uses a sky tint in place of planar reflections. Ambient motion controls the animation clock.
- src/world.ts combines the library with procedural parts that reflect the live save, including assembly stages, loom and table status, portals, paving, the alphabet and the explorer's outfit.
