# Start Sets & The 100 Upgrades

## Part 1: Where to Start

Pick the matching row, then add upgrades dictated by your screen-percentage list (c).

| The game | Start set |
|---|---|
| Driving, racing, bikes | 1 11 31 21 51 41 29 22 26 25 74 83 81 85 91 92 |
| An angular or bare metal vehicle | the row above, with 40 60 49 in place of 51 |
| A person beside something, a start screen | 70 37 61 89 on top of the row of the place |
| First person indoors, horror, escape | 3 13 32 33 52 57 42 8 75 63 81 88 93 94 |
| Third person outdoors, zombies, survival, farm | 2 14 23 31 61 63 62 25 56 7 72 81 94 97 |
| City, street, open world | 1 11 31 54 55 41 53 45 61 9 81 86 95 |
| Forest, nature, hunting, hiking | 1 12 23 26 25 28 5 71 27 81 84 94 |
| Water, boats, fishing, islands | 1 11 43 44 29 22 74 51 81 85 96 |
| Flying, gliding | 1 12 82 30 22 26 43 87 85 92 98 |
| Snow, ski | 1 15 36 26 73 22 81 85 94 98 |
| Space | 10 19 60 34 40 79 81 86 99 |
| Fantasy, castle, dungeon | 3 18 34 58 77 57 66 7 81 88 94 |
| Sport, hall, arena | 4 33 61 45 80 81 89 100 |
| Board, card, marble, puzzle on a table | 6 20 35 39 48 81 82 100 |

---

## Part 2: The 100 Upgrades

Each entry lists what it **fixes**, when to **use**, when **not**, what to **do**, the **check**, and **cost** (free, low, medium, high). `Look`, `sky`, `surface`, `model`, `sculpt`, `person`, `car`, `steel`, `plate`, `wheel`, `Mirror`, `Spray`, and `rock` are in the kit (`scripts/kit/`).

### A. Light and shadow (1 to 10)

**1. One low sun.** Fixes: flat light from everywhere. Use: any outdoor game with a sun. Not: overcast, night. Do: delete all old lights. `sun = await sky(scene, slug, {to, sunPower: 2.5})`, call `sun.follow(player)` every frame. Choose `to` so that the sun stands 20 to 60 degrees off the main view direction and in front of the camera, so edges light up and shadows run toward the viewer. Height 5 to 25 degrees. Check: every object has a bright side, a dark side and a long shadow. Cost: medium.

**2. Soft grey daylight.** Fixes: hard toy shadows in fog, dusk or rain. Use: overcast, foggy, sad places. Not: sunny games. Do: an overcast sky, `sunPower` 0.4 to 0.8, `shadow.radius` 6, and let ambient occlusion (prompt 7) do the grounding, strength 1.2. Tint the sky light slightly blue, the ground slightly warm. Check: no clear shadow edge, but a dark soft place under everything. Cost: low.

**3. One torch in the dark.** Fixes: dark games that are just grey. Use: horror, caves, night interiors. Not: daylight. Do: background and fog black, all old lights out, hemisphere light 0.03 to 0.06 in cold blue. One SpotLight in the hand: `#ffe9cf`, intensity 60 to 120, angle 0.42, penumbra 0.7, decay 1.7, castShadow, 1024 map, bias -0.002, held 0.25 right and 0.25 below the eye. Give it a real beam pattern: `spot.map` = canvas with a bright core, a darker ring, a soft edge and two faint scratches. It lags 0.08 s behind the head. Pass it to Look as `lamp`. Check: the edges of the picture are black, the centre is readable. Cost: low.

**4. Rows of ceiling lamps.** Fixes: evenly lit rooms. Use: halls, offices, garages, stations. Not: rooms with one window. Do: visible tubes with emissive 3 to 6, and under every second one a real light (at most 4 near the player, moved along as they walk), intensity falling off within 5 m. Between them the floor gets clearly darker. One lamp has another white, one is off. Check: pools of light on floor and walls. Cost: medium.

**5. Light through leaves.** Fixes: forests with no sparkle. Use: sun behind or beside trees. Not: overcast. Do: leaves get `side: DoubleSide` and light from behind: in the material add `pow(max(dot(viewDir, -sunDir), 0.), 4.)` times yellow-green times shadow. Cut the sun with a moving leaf pattern (noise, 0.5 to 2 m spots) on the ground. Check: leaves toward the sun glow gold-green, others stay deep green. Cost: low.

**6. Window light.** Fixes: indoor scenes without direction. Use: rooms by day, tables, products. Not: night. Do: one large soft source: a RectAreaLight 1.5 x 2 m or a directional light through a real window frame that casts the frame's shadow. The far wall falls to a third of the brightness. Bounce: a weak warm light from where the sun patch hits the floor. Check: a window-shaped patch of light with a soft edge. Cost: low.

**7. Contact shade.** Fixes: things that float. Use: always. Not: never leave it out. Do: `Look` option `ao` 1, `aoSize` 0.7 m outdoors, 0.35 m indoors. Under cars, feet, crates add a dark soft blob in the ground (multiply, 60 % at the centre, gone after 0.3 m). Check: switch it off and on; corners, wheels and feet must settle on the ground. Cost: low.

**8. A lamp that fails.** Fixes: dead still night scenes. Use: horror, old buildings, petrol stations. Not: calm games. Do: drive one light and its glowing tube from one curve: mostly 1, then a burst of 3 to 7 short drops to 0.05 to 0.4 within 0.6 s, then 4 to 9 s calm. Light, glow and sound share the curve. The light dims warm. Check: you notice it without looking at it. Cost: free.

**9. Night city light.** Fixes: black streets. Use: city at night. Not: countryside. Do: street lamps every 25 m with a warm 2200 K cone, one shop front with cool white, lit windows (30 % on, five different whites, some with a curtain line), headlights that really light the road, all repeated in wet asphalt (41). Sky never black: dark blue-orange near the horizon. Check: three light colours, one of them dominant. Cost: medium.

**10. Hard light in space.** Fixes: grey space ships. Use: space, moon. Not: anywhere with air. Do: one directional light, power 4 to 5, pure white, no ambient except 0.02, shadows black. A weak blue light (0.15) from the side of the nearest planet. No fog, no haze. Check: half of every object vanishes into black. Cost: low.

### B. Sky and weather (11 to 20)

**11. A photographed sky.** Fixes: one-colour backgrounds. Use: every outdoor game. Not: closed rooms. Do: `await sky(scene, slug, {to})` with a sky from the list that fits the hour in the game. The same photo lights and mirrors in everything. Delete old sun discs, sky boxes and coloured backgrounds. Check: the brightest part of the sky is on the side the light comes from. Cost: low.

**12. Clouds that move.** Fixes: a frozen sky. Use: slow games, flying, wide views. Not: under 30 s of play. Do: turn background and environment together by 0.002 rad per second and move the sun with them. For flying, add 20 to 60 cloud banks: groups of 12 soft sprites, lit from the sun side, darker below, fading when the camera is inside. Check: shadow, sky and mirror images turn together. Cost: low.

**13. Black outside.** Fixes: grey nothing behind windows and doors. Use: night interiors. Not: day. Do: background `#020305`, windows with dirty glass that show your own torch as a faint reflection, plus one tiny far light. End every corridor in darkness: light must not reach more than 12 to 15 m. Check: you cannot see the end of the room. Cost: free.

**14. Real fog with depth.** Fixes: a grey wall instead of fog. Use: fog, dusk, mist, zombies. Not: clear days. Do: remove `scene.fog`. `Look` with `fog` 0.02 to 0.045, `fogTop` 5 to 9 (thicker near the ground), `fogColor: '#fff'` (it takes the horizon of the photo by itself; a darker grey makes it gloomier). Plan the depth: sharp to 8 m, silhouettes from 15 to 40 m, gone at 60 m. Put something with a clear outline in each layer. Check: four layers of grey, each lighter than the one before. Cost: low.

**15. Snowfall light.** Fixes: grey snow. Use: winter. Not: anything else. Do: bright overcast sky, exposure so that snow is 0.75 to 0.85 and not white, shadows blue `#8fa6c8`, sun 6 to 12 degrees high if there is one. Check: you can still see shape inside the white. Cost: free.

**16. Rain on the way.** Fixes: weather without drama. Use: storms, chases. Not: calm games. Do: grey sky, one brighter gap at the horizon, far rain as tall soft grey streaks 300 to 800 m away, light wind in all plants, exposure 20 % lower. Lightning every 12 to 30 s: two flashes 80 ms apart through the whole sky, thunder 1 to 4 s later. Check: the horizon gap is the brightest thing. Cost: low.

**17. After the rain.** Fixes: dry, dusty looking roads. Use: evening, city, coast, roads. Not: desert. Do: `wet` 0.45 to 0.65 on road and yard, 0.3 on rock, 0 under roofs. Darker ground, clearer air (fog under 0.003), steam from sunny patches, drops from gutters. Check: the ground shows the sky and the lamps upside down. Cost: low.

**18. Haze that separates.** Fixes: mountains and towers that look near. Use: wide views, castles, valleys. Not: indoors. Do: `fog` 0.0012 to 0.004 with `fogTop` 40 to 120, `fogColor: '#fff'`. Place 3 to 5 far ridges (22) so that the haze has something to work on. Check: each ridge is lighter and bluer than the one in front. Cost: low.

**19. Stars with sizes.** Fixes: white dots in space. Use: space, clear nights. Not: cities. Do: 6000 points, sizes by a power law (90 % very faint), colours from blue-white to orange, one dense uneven band as Milky Way with dark lanes, no twinkle in space, slight twinkle on earth. Exposure low so a lit ship hides faint stars. Check: you see depth, not a pattern. Cost: low.

**20. A calm studio.** Fixes: puzzle games in empty space. Use: tabletop, cards, products. Not: open worlds. Do: a big curved backdrop, floor and wall joined by a 2 m radius, dark warm grey, brighter behind the object. Environment from any interior sky photo, `blur` 0.6. Check: no visible corner, soft gradient from centre to edge. Cost: low.

### C. Ground and nature (21 to 30)

**21. A road with a life.** Fixes: a flat grey strip. Use: any road. Not: tracks of mud (24). Do: `surface('asphalt_02', {metres: 3})` with 40 cm between points across the strip, gentle camber (4 cm higher in the middle), two darker, smoother wheel lanes per side, patches of newer asphalt, cracks, faded lines with worn edges (alpha noise, not pure white: `#b9b6aa`), gravel and dirt creeping in from the edge for 40 cm. Check: no two 20 m pieces look the same. Cost: low.

**22. Mountains behind it all.** Fixes: a world that ends. Use: every open landscape. Not: city canyons, thick fog. Do: 3 to 5 ridge strips at 400, 900, 1800, 3500 m, height from 5 octaves of ridged noise, scan with `metres` 40 or more, haze from 18. The nearest one has trees as dark dots. Check: the eye finds a way from near to far without a gap. Cost: low.

**23. Ground you could walk on.** Fixes: green or brown planes. Use: fields, yards, forest. Not: indoor. Do: a grid with 0.5 m cells near the player, height noise 5 to 15 cm (flat where the game needs it), two scans mixed by large noise and by slope: grass `withered_grass` and earth `brown_mud_leaves_01`, with trodden paths along the ways people take. Check: the border between the two grounds is ragged and never a line. Cost: low.

**24. Tyre tracks and mud.** Fixes: vehicles that leave nothing behind. Use: dirt roads, fields, rally. Not: clean asphalt. Do: real ruts 6 to 12 cm deep, made in the vertices with the same height function used for the wheels, a raised soft edge, wet floor in the ruts (`wet` 0.8 there), fresh tracks as a strip behind each wheel that fades after 200 m. Check: the car tilts when a wheel is in a rut. Cost: medium.

**25. Grass you see blade by blade.** Fixes: green paint. Use: anything outdoors near the camera. Not: speeds over 150 km/h (use tufts at the edge only). Do: InstancedMesh, 20 000 to 60 000 tufts within 35 m, each 5 to 9 bent blades of 3 segments, 15 to 45 cm, root dark, tip pale straw, wind from one moving noise. Thin out toward the distance, shrink to zero before the end. Dense at posts, walls and edges, none on paths. Check: no visible border where grass starts. Cost: medium.

**26. Trees with real crowns.** Fixes: cones and balls. Use: all trees. Not: bare desert. Do: trunk with 2 to 3 levels of branches (tapered tubes, bent, bark scan), leaves as 300 to 900 crossed cards per tree in clumps at branch ends, each card a canvas picture of 12 to 20 leaves with alphaTest 0.5, normals pointing out from the crown centre so it shades like a volume. Pines: 14 to 18 rings of drooping cards. Dead trees: branches only, 4 levels. 3 kinds, instanced, turned and scaled 0.7 to 1.4. Check: sky shows through the crown, the outline is ragged. Cost: medium.

**27. Things on the ground.** Fixes: swept floors in nature. Use: forest, yard, roadside. Not: racing line. Do: instanced leaves, twigs, stones (`rock_07` in four sizes), bottle tops, 3 to 8 per square metre near the camera, collected against walls, kerbs and roots, half sunk in. Check: remove it once; the ground must look empty then. Cost: low.

**28. Undergrowth.** Fixes: trunks standing on a lawn. Use: forest edges, fences, ruins. Not: tidy parks. Do: three heights: tufts under 0.4 m, `shrub_02` / `shrub_04` / `weed_plant_02` 0.5 to 1.2 m, saplings 2 to 3 m. Put them where nobody walks: fence lines, corners, behind signs. Climbing plants on one wall. Check: you cannot see where the trunk meets the ground. Cost: medium.

**29. Cliffs made of rock.** Fixes: brown ramps. Use: coast, canyon, mountain road. Not: rolling hills. Do: give the wall real shape: first the big form (a grid with 0.4 to 0.6 m cells near the player, bays and noses 20 to 60 m long, height changing by a third), then `rock(geometry, { size: 7, depth: 3, keep })` from the kit: blocks, ledges, cracks. `keep` holds it still where the game needs the edge. Then `surface('rock_face_03', {metres: 4, bump: 1.4})`. Put scanned `namaqualand_cliff_01` or `coastal_cliff_01:30000` in front at 6 to 10 places, half sunk, turned and scaled. Fallen stones at the foot, grass on ledges. The rock nearest to the player gets the most care: within 15 m a scanned piece or 2k scan. Check: the outline against the sky is broken, never a smooth curve; light and shadow break the wall every few metres; nothing looks like folded cloth. Cost: medium.

**30. Land from above.** Fixes: green carpets under planes. Use: flying, strategy. Not: ground level. Do: height field with rivers cut in, fields of 80 to 300 m in 6 dull greens and browns with hedges as lines of dots, roads that follow the valley, woods as dense instanced crowns, cloud shadows drifting (dark noise, 400 m). Check: you can guess where the village must be. Cost: medium.

### D. Materials and surfaces (31 to 40)

**31. Scans at real size.** Fixes: plain colours on large surfaces. Use: the two or three surfaces that fill the most screen. Not: tiny things. Do: `surface(slug, {metres})` with the true width from the list. It ignores old texture coordinates and works on boxes, strips and rocks. Tint at most 15 % away from white. Check: a brick, a tile or a crack has the size it has in real life next to a door or a car. Cost: low.

**32. Two-tone old walls.** Fixes: clean corridors. Use: hospitals, schools, stairs, stations. Not: modern homes. Do: the lower 1.2 m in washable oil paint (`painted_plaster_wall`, tint dull green or blue-grey, `rough` 0.5), the upper part in `peeling_painted_wall` off-white, a 3 cm painted line between them, a skirting board 10 cm high, dirt rising 30 cm from the floor, trolley scratches at 0.6 and 0.9 m. Check: the wall tells you what happened here. Cost: low.

**33. A floor that shines in stripes.** Fixes: dull indoor floors. Use: linoleum, tiles, polished stone, sports halls and rinks (`gloss` 0.7, lines under the lacquer). Not: carpet. Do: `surface('old_linoleum_flooring_01', {metres: 2, gloss: .45, wet: .15})`. Dull walking lane in the middle, shine at the walls, a few wet places near pipes. Check: lamps, doors and the torch are mirrored softly, longer the flatter you look. Cost: low.

**34. Metal that has been used.** Fixes: grey plastic. Use: machines, ships, pumps, armour. Not: painted cars (35). Do: `metalness` 1 only on bare metal, roughness 0.25 to 0.6 from a scan, paint chipped on edges (compare normal with a blurred one, or mask by noise and distance to edge), rust running down from bolts, finger grease at handles. Check: edges are brighter than faces. Cost: low.

**35. Car paint and lacquer.** Fixes: toy cars. Use: cars, bikes, instruments, balls. Not: mud racers. Do: MeshPhysicalMaterial: colour dark and rich (navy `#0d1a3c`), metalness 0.5, roughness 0.38, clearcoat 1, clearcoatRoughness 0.03. Give it `Mirror` from the kit, so that road and landscape lie in the doors, not only sky. Dust on the lower 25 cm. Check: the horizon runs as one clean line along the side. Cost: low.

**36. Snow that is not white paint.** Fixes: white planes. Use: winter. Not: else. Do: `surface('snow_02')`, vertices with soft wind ridges (5 cm high, 0.4 m apart), tiny glints (noise above 0.997, only toward the sun), blue in the hollows, compact and grey where vehicles drive, caps on posts, roofs and branches. Check: glints move when you move. Cost: low.

**37. Cloth with folds and weave.** Fixes: smooth plastic clothes. Use: people, flags, curtains, beds. Not: armour. Do: `surface('denim_fabric', {metres: .3, local: true, tint})` for people, roughness 0.9, sheen 0.3. Folds in the shape itself (the kit's person has them); for sheets and curtains add ridged noise 3 to 6 cm deep and let them hang to one side. Check: the light breaks at elbows and knees. Cost: low.

**38. Dirt where dirt goes.** Fixes: the brand-new look. Use: always, last material step. Not: laboratories, showrooms. Do: one shader line on every large surface: darken by noise times (low height above ground, inner corners, under edges); lighten by dust on faces that look up. Streaks run down below windows, pipes, bolts. Strength 15 to 35 %. Check: no surface has one even brightness. Cost: free.

**39. Wood you can feel.** Fixes: brown boxes. Use: tables, floors, barns, fences. Not: far away. Do: `weathered_planks` or `dark_wooden_planks`; single boards with 3 mm gaps, each shifted in the texture, tinted ±8 %, two bent, one broken. Round every edge by 4 mm. End grain darker. Check: you can count the boards. Cost: low.

**40. Bare brushed steel.** Fixes: grey plastic where metal should be; angular vehicles that look unfinished. Use: unpainted steel or aluminium: trucks, lifts, kitchens, machines, robots. Not: painted metal (35), rusty metal (34). Do: `steel()` from the kit with `grain` along the long side of the object. It has the four things that make steel believable: fine brush lines, slightly wavy sheets that bend the mirror picture, smears and touch marks, road film rising from below. Give it something to mirror: `mirror = new Mirror(renderer, scene, hero).use(steelMat, glassMat, rimMat)` and `mirror.update()` every frame, so road, rocks, people and evening sky lie in the panels. Place the object so that one side takes the bright sky and the other the dark land. Seen from behind it needs this most: a bright band where the horizon lies in the sheet, darker below, a thin light line on the upper edge (`plate` swells each sheet a little for that, `crown`). Keep `dirt` under 0.5, or the rear turns matt. Check: walk round it: every panel runs from light to dark, and none is one flat grey. Cost: medium.

### E. Water and glass (41 to 50)

**41. Puddles that mirror.** Fixes: blue ovals on the road. Use: roads, yards, city, after rain. Not: dry places. Do: delete puddle meshes. Put `wet: .5` on the ground surface; low places fill by themselves, `Look` mirrors cars, lamps, people and rocks in them. Tell the water where it belongs with `hook: { low: '...' }`: + 0.1 in wheel tracks, + 0.15 along kerbs and road edges, - 0.1 on the raised middle. Few and large, stretched along the road, every one inside a wider dark damp zone. Move `wet` between 0.35 and 0.6 until 10 to 20 % of the ground is water. Check: no puddle has a hard outline or looks laid on top; far away they join into one sheen; no torn or streaky patch under cars far ahead (if there is, less `wet`). Cost: low.

**42. Water on an indoor floor.** Fixes: dry, safe rooms. Use: cellars, hospitals, tunnels, ships. Not: homes. Do: `wet` 0.35, plus a drop falling every 2 to 5 s from one pipe: ring on the water (expanding normal ripple 0.4 m in 0.8 s) and its sound. Check: the ring shows in the mirrored light. Cost: low.

**43. A sea with weight.** Fixes: a blue plane. Use: coast, boats, islands. Not: ponds (44). Do: a grid around the camera, 6 Gerstner waves (lengths 70, 41, 23, 11, 6, 3 m, height 1/40 of length, directions within 50 degrees of the wind), fine ripples in the normal from two moving noise layers that fade with distance. Colour: deep `#0b2a33`, thin crests `#2f6f6c`, mirror of the sky by viewing angle (Schlick 0.02), roughness 0.08 near to 0.35 far. Sun glitter as a broad path. Check: a glittering road leads to the sun, the horizon melts into haze. Cost: medium.

**44. Still water.** Fixes: painted lakes. Use: ponds, lakes, canals, harbours. Not: sea. Do: a mirror plane (`Reflector` from three/addons at half size, bent by slow small ripples), at steep angles you see brown-green depth, wet dark edge 20 cm wide, reeds and leaves at the rim. Check: trees stand upside down at the right place. Cost: high.

**45. Windows with something behind.** Fixes: blue rectangles. Use: houses, shops, cars. Not: thick fog. Do: glass almost black, roughness 0.05, mirror from the sky photo. Behind it a fake room: a box of 4 m depth painted in the shader by view direction, with a back wall, a lamp, a shelf; a curtain on one side. Some dark, some lit. Frames stand out 4 cm. Check: the room shifts when you walk past. Cost: low.

**46. Foam and surf.** Fixes: sea that stops at the rock. Use: wherever water meets land. Not: calm lakes. Do: foam where water depth is under 1.5 m: two noise layers that open and close with the wave time, white 0.85 not 1; a band that runs up and slides back every 7 to 9 s and leaves wet dark rock 1.5 m higher; thin foam lines behind rocks. Check: the rock is dark and shiny at the bottom. Cost: low.

**47. Drops on the lens or screen.** Fixes: rain that touches nothing. Use: first person, cockpit, chase camera in rain. Not: dry games. Do: in a last pass, 40 to 80 drops: each bends the picture upside down in a circle of 4 to 14 px, some run down in jumps and leave a trail; a wiper clears them in a cockpit. At most 6 % of the picture. Check: you forget them after 5 s. Cost: low.

**48. Real glass objects.** Fixes: grey transparent things. Use: bottles, marbles, lamps, chess. Not: many at once (max 6). Do: MeshPhysicalMaterial transmission 1, thickness in real metres, ior 1.5, roughness 0.02 to 0.1, attenuationColor for the tint, wall thickness modelled inside and out. Bright spot in the shadow under it. Check: the background is upside down in a marble. Cost: high.

**49. Water on steel, glass and leaves.** Fixes: rain that only falls on the road. Use: after rain, near the sea, wet mornings. Not: dry places. Do: `steel({ wet: .5 })` gives drops and run marks; on paint and glass do the same with two sizes of drops (11 and 22 mm) in the normal, roughness 0.06 inside a drop, none on faces that look down. Rock, leaves, wood: roughness 0.3 and colour 75 % on faces that look up. Drops are only visible within 6 m: fade them out behind that. Wipers leave a clean half circle. Check: close by you see single drops, from far only a softer shine. Cost: low.

**50. Rivers and falls.** Fixes: a blue ribbon. Use: valleys, rapids, waterfalls. Not: lakes. Do: flow map along the bed: normals and foam move along it, faster in the middle, white behind stones. Falls: 4 stretched noise layers falling at different speeds, strands opening toward the bottom, a cloud of mist and wet rock around. Check: a leaf thrown in would know where to go. Cost: medium.

### F. Objects and detail (51 to 60)

**51. A car worth looking at.** Fixes: boxes on wheels. Use: any car seen from close. Not: trucks (use sculpt with the same ideas). Do: `car(mats)` from the kit. Make it your own: other `deck`, `wide`, `roof` curves for the rivals (coupe, estate, van; at least 3 bodies), other rims, other lamps (rear lamps as in 86), `fine: 1.8` for far ones. Wheels turn and steer, the body leans 1 to 2 degrees in bends, nose dips when braking, 2 cm shake from the road. A soft shade under it. Paint from 35. Check: from behind, at phone size, someone asks which car it is. Cost: medium.

**52. Furniture with a story.** Fixes: boxes called bed and cupboard. Use: rooms. Not: empty halls. Do: scanned models (`old_bed_frame`, `wheelchair_01`, `drawer_cabinet`, `metal_stool_01`, `medical_box`, `steel_frame_shelves_01`) at the places of the old boxes, same footprint. A bed gets a sagging mattress and a crumpled sheet: sculpt or cloth grid with folds (37). One thing has fallen over, one door stands open, paper on the floor. Check: you can tell who left, and in what hurry. Cost: low.

**53. Street furniture.** Fixes: bare streets. Use: roads and cities. Not: wilderness. Do: along each 30 m: lamp, sign, drain cover, utility box, bin, cable between poles, parked `covered_car`, posters. Kerb stones 12 cm high with a gutter. Signs of your own design, readable. Check: no 5 m of kerb without something. Cost: low.

**54. Houses, not blocks.** Fixes: box buildings. Use: cities, villages. Not: more than 300 m away. Do: ground floor different from the floors above, windows set 12 cm into the wall with sill and lintel, 3 facade kinds from brick, plaster and concrete scans, cornice, downpipes, air conditioners, balconies, flat roof with parapet, tanks and antennas. Repeat by module (3 m wide, 3.1 m high). Check: the skyline has teeth. Cost: medium.

**55. Traffic and life at a distance.** Fixes: ghost towns. Use: city, highway, harbour. Not: horror. Do: 10 to 30 instanced cars on fixed paths with lamps, 10 to 20 walking people (61, detail 2), birds, a blinking aircraft, smoke from a chimney. They never touch the game. Check: something moves in every still view. Cost: medium.

**56. A building you can read.** Fixes: roofs on sticks: petrol stations, sheds, barns, kiosks. Use: the landmark of the place. Not: background houses. Do: keep the footprint. Roof edge 35 cm thick with a dented metal skin and a gutter, posts with base plates and rust, light boxes under the roof, two of them on, real pumps (sculpt: rounded body, display, hose as a hanging tube, nozzle), shop window with shelves behind, price sign with lit digits, oil stains, tyres, crates, weeds in the cracks. Check: you know the year it closed. Cost: medium.

**57. Pipes, cables, small tech.** Fixes: smooth indoor walls and ceilings. Use: corridors, cellars, ships, factories. Not: living rooms. Do: along the ceiling two pipes and a cable tray with hangers every 1.5 m, `mounted_fluorescent_lights`, sockets, switches at 1.1 m, vents, `fire_alarm`, door frames with hinges and handles, room numbers, a clock, a notice board with real, short, readable text. Check: every 2 m of wall has a reason. Cost: low.

**58. Stone walls with depth.** Fixes: castles made of cubes. Use: castles, ruins, dungeons, temples. Not: modern. Do: `castle_brick_07` plus real stones: every fifth block stands out 2 to 6 cm, corners from bigger blocks, broken top edge, missing stones, moss on ledges and at the foot, arches with wedge stones. Check: the outline against the sky is uneven. Cost: medium.

**59. Fences, rails, barriers.** Fixes: perfect rows of posts. Use: roads, farms, coast. Not: none. Do: crash barrier: W-shaped steel band (extrude the profile), posts every 2 m set back, bolts, dull zinc, dents and a scrape where cars touched, reflectors. Wood fence: split rails, each post leaning 0 to 6 degrees, one rail down, wire. Weeds at each foot. Check: look along it: the line wavers. Cost: low.

**60. Flat sheets, folds and gaps.** Fixes: shapes made of flat faces that look like an unfinished model: angular trucks, armoured cars, ships, robots, containers. Use: when the flat, sharp look is the design. Not: round cars (51). Do: keep the outline of the original exactly and do NOT round it. Build it again from single folded sheets with `plate(corners, material)`: every sheet 12 mm thick, a 9 mm fold at the edge that catches the light (12 mm, `edge: .012`, when the camera stays more than 5 m away), a 6 mm dark joint to the next one, wheel arches cut into the corners list. Behind the joints a black body, so that you look into darkness. Divide long sides where doors would be. Then: glass almost black and flush, a light bar 18 mm thin, black plastic below and round the wheels, `wheel()` with tread blocks at 0.44 m. Space ships and machines: three sizes of sheets, a few hatches, one tiny ladder for scale. Check: a thin bright line runs along every fold; the outline laid over the old one is the same. Cost: low.

### G. People and creatures (61 to 70)

**61. People, not blocks.** Fixes: box humans. Use: player and others seen from 2 m on. Not: faces filling the screen. Do: `person(mats, {hood, thin, seed})`. Cloth materials from 37 with `local: true`, skin roughness 0.5. Shoes are always there and always darker than the trousers, with a sole you can see; `person` does it by itself if you leave `boots` out. Connect the game's old limbs to the bones: `bones.legL.rotation.x` and so on. Add what the game shows: rucksack, bag, cap (sculpt, parent to `bones.chest` or `bones.head`). Check: from behind, at phone size, it is a person in a jacket. Cost: medium.

**62. A walk with weight.** Fixes: swinging sticks. Use: with 61. Not: vehicles. Do: one cycle = two steps, step length 0.7 m at a walk, 1.1 m running, tied to the distance walked so feet do not slide. Hip drops 2 cm at each contact and shifts over the standing leg, shoulders turn against the hips by 6 degrees, knee bends in the swing, foot rolls, arms follow 0.1 s late, body leans forward with speed. Blend between stand, walk and run in 0.25 s. Check: count: no foot slides. Cost: free.

**63. The figure in the dark.** Fixes: monsters that look silly in full light. Use: horror, zombies. Not: friendly games. Do: `person` with `hood` and `thin`, clothes in dirty greys, skin `#8d9384`. Never light the face: place it so that light comes from behind (a lamp, bright fog, a doorway). Head tilted 15 to 25 degrees, one shoulder low, arms too still. It is there for a moment and gone when you look back. Check: you recognise a human outline and something is wrong with it. Cost: low.

**64. Slow walkers.** Fixes: a crowd in step. Use: zombies, crowds of the lost. Not: soldiers. Do: 4 different people built once and copied with SkeletonUtils.clone. Each has its own limp: one leg shorter in time (40 : 60), foot dragged, trunk sways 8 degrees, arm hangs or reaches, head late. Speeds ±25 %, start times random, stop for 1 to 3 s now and then. Check: no two move alike in any 3 s. Cost: medium.

**65. Hands in first person.** Fixes: a floating torch or weapon. Use: first person. Not: other cameras. Do: sculpt a forearm with sleeve and a hand closed round the object (palm ellipsoid, 4 fingers of 3 capsules each, thumb), 0.35 m from the eye, low right. It lags 60 ms behind the look, bobs in a lying 8 while walking, sinks when running. Check: knuckles catch the torch light. Cost: low.

**66. Creatures with bones.** Fixes: monsters made of balls. Use: dragons, beasts, giants. Not: people. Do: sculpt from a chain of capsules with muscles as ellipsoids at shoulder and hip, ribs and spine as ridges (smin 0.03), skin folds by ridged noise, belly paler. Skin it to the chain like `person`. Eyes wet: roughness 0.05. Movement starts in the chest, tail and head follow later. Check: the shoulder blade moves when it walks. Cost: medium.

**67. Birds and small animals.** Fixes: empty air. Use: coast, city, forest, farm. Not: closed rooms (one rat, one moth is enough). Do: gulls or crows: body plus two-part wings, flap 3 per second in bursts, then glide, 8 to 20 in loose circles, fly up when the player comes near. Moths around the lamp. Check: they make the place larger. Cost: low.

**68. Faces that hold a second look.** Fixes: masks. Use: people within 2 m, menus. Not: distance. Do: start from `person`, add eyes (white ball, iris, wet cornea, a bright point), lids, lip line, stubble and pores in a 1024 px map, skin with red in ears, nose and cheeks (light from behind, 5), roughness 0.35 on nose and forehead, 0.55 elsewhere. Hair as 400 cards. Blink every 2 to 6 s, eyes move in jumps. Check: cover the mouth: the eyes still look at you. Cost: medium.

**69. Clothes and hair that follow.** Fixes: stiff figures. Use: capes, scarves, ponytails, coats, flags. Not: crowds. Do: chain of 5 to 8 points with springs (each frame: gravity, wind, keep length, 3 repeats), bend the mesh along it. Capes: grid 6 x 10. Check: it comes to rest a moment after the person does. Cost: low.

**70. Someone who just stands there.** Fixes: people like shop dummies. Use: start screens, watchers, a person beside a car, waiting figures. Not: walking (62). Do: `person(...)`, cloth from 37, then every frame `stand(p, { side, time, wind, hands: 'pockets', look: [turn, nod] })`: weight on one leg, hip out, opposite shoulder down, one knee loose, slow breath and sway, hem and trousers moving in the wind. Show them from behind or from the side, against the bright part of the sky, looking at something you see too. Feet on the ground in dark shoes that differ from the trousers, a dark contact shade, a long shadow, their mirror image in what stands beside them. In a car: the same person cut at the hip, arms to the wheel. Check: cover everything else: you can tell what they are looking at. Cost: medium.

### H. Effects and particles (71 to 80)

**71. Dust in the light.** Fixes: dead air. Use: torch, sunbeams, barns, forest. Not: rain. Do: 300 to 800 points within 6 m of the camera, 1 to 3 px, soft, drifting 2 to 6 cm per second, visible only inside the light cone or sun shaft (test in the shader), wrap around the player. Check: you see them only when light hits. Cost: low.

**72. Ground mist that crawls.** Fixes: even fog. Use: swamps, farms, graveyards, dusk. Not: wind. Do: 40 to 80 flat soft patches 6 to 14 m wide, 0.2 to 1.2 m high, alpha 0.05 to 0.12, drifting slowly, fading near the camera and where they cut the ground (compare with the depth picture). It parts around legs and cars. Check: feet disappear now and then. Cost: medium.

**73. Falling snow or rain.** Fixes: white lines on the screen. Use: weather. Not: indoors. Do: 3 layers in a box around the camera: near (few, large, blurred, fast), middle, far (many, tiny). Rain: streaks 25 cm, tilted by wind and speed, only bright against lamps and dark ground, small crowns where they hit. Check: near and far move at different speed. Cost: low.

**74. Spray and wake.** Fixes: boats and wheels that touch nothing. Use: boats, surf, wet roads, rally. Not: dry asphalt. Do: `Spray` from the kit: `spray = new Spray(scene, { sun })`, per wheel and frame `spray.emit(wheelPosition, carVelocity, amount)`, then `spray.update(dt)`. It throws stretched, torn wisps and fine streaks. Never use round soft sprites: they look like cotton balls. `amount` grows with speed squared, 1 only at top speed and on wet ground. Boats: V of foam that widens and fades. Check: at full speed the rear lamps shine through your spray. Cost: medium.

**75. Things that drift down.** Fixes: silence in still rooms. Use: old buildings, autumn, battle aftermath, forest. Not: clean places. Do: one kind only: plaster dust, ash, a leaf, a feather. 5 to 20 in view, tumble, land and stay 10 s. Check: you see one only every few seconds. Cost: free.

**76. Smoke that rolls.** Fixes: grey balls. Use: chimneys, engines, fires, exhaust. Not: fog (14). Do: 30 to 60 sprites from one 256 px noise puff, each growing 1 to 4 m, turning slowly, lit from the sun side (brighter edge), thin at birth and death, pushed by wind. Tyre smoke stays low and white. Check: no single puff can be picked out. Cost: medium.

**77. Fire that lights the room.** Fixes: orange triangles. Use: torches, camp fires, candles. Not: electric places. Do: flame from a noise shader on 3 crossed cards, white-yellow core, orange edge, gone at the tip; a point light that wanders 3 cm and changes 12 % with noise at 8 Hz (never a sine), sparks, heat blur above, soot on the wall. Check: shadows on the wall dance softly. Cost: low.

**78. Sparks and hits.** Fixes: contact without result. Use: crashes, tools, swords, landings. Not: constantly. Do: 20 to 60 streaks stretched along their speed, white to orange in 0.4 s, bounce once, one-frame light at the point, dust ring, 2 to 4 cm camera kick for 0.15 s. Check: switch the sound off: you still feel it. Cost: low.

**79. Engines and light trails.** Fixes: ships with a yellow cone. Use: space, jets, boosts. Not: normal cars. Do: a cone with noise running backward, white core, colour only at the edge, bright rings in it at full power, a light on the hull behind it, length follows the throttle with 0.1 s delay. Check: the hull near the engine is lit. Cost: low.

**80. Breath, steam, heat.** Fixes: weather nobody feels. Use: cold nights, streets, deserts, engines, crowds. Not: mild days. Do: cold: a small cloud from the mouth every 3 to 4 s. Street: steam from a drain, lit by the lamp behind. Heat: bend the picture above asphalt 60 to 200 m away by 1 to 3 px. Check: you can tell the temperature. Cost: low.

### I. Camera and film look (81 to 90)

**81. The kit's camera.** Fixes: the raw browser look. Use: always. Not: never skip it. Do: `new Look(renderer, scene, camera, {lamp, fog, fogColor, ...})`, `look.render()` instead of `renderer.render`. `antialias: false` in the renderer (Look smooths itself), pixel ratio at most 2. Start values: day `exposure 1, contrast 1.15`; evening `exposure 1.05, contrast 1.3, flare .7`; night `exposure 1.2, contrast 1.2, fogColor '#000'`. Then set exposure with `look.check(hero)` (Rules). `fill` (1 by itself, 0 with a torch) lifts near things in shade as an eye does and leaves true black alone: 0.5 for more drama, 1.5 if the hero still sinks. Look into the light on purpose once: near things must still have real black and strong colour, only the distance may go pale (`eye: 1` does it, raise it to 1.5 if not). Check: compare with a photo of the same hour. Cost: medium.

**82. Depth of field.** Fixes: equal sharpness everywhere. Use: menus, tabletop, replay, flying close-ups. Not: racing and shooting while playing. Do: `BokehPass` or 12 samples in a disc, focus on the hero, blur only behind it, at most 6 px at 1080 lines, never over the words on screen. Check: the hero stands out, nothing important is lost. Cost: medium.

**83. Speed you can feel.** Fixes: fast numbers, slow picture. Use: racing, flying, skiing. Not: slow games. Do: `look.o.blur` 0.4 to 0.6 with `look.sharp(hero, ...)`, growing with speed, field of view +8 to +14 degrees at top speed, camera 0.4 m further back, small things near the road edge every 2 to 4 m. Check: a still taken at top speed shows the speed. Cost: medium.

**84. A lens, not a window.** Fixes: too wide, too near. Use: third person, nature, driving. Not: narrow rooms (keep 65 to 75). Do: change the field of view toward 40 to 52 degrees and move the camera back so the hero keeps its size. Far things grow, the world looks big. Do not change what the player must see. Check: hero size on screen is the same as before. Cost: free.

**85. A camera held by someone.** Fixes: a camera on rails. Use: chase and third person. Not: tabletop. Do: position follows with a spring (0.15 s), look point with another (0.08 s), tiny noise 0.1 to 0.3 degrees at 1 to 3 Hz, more with speed and on rough ground, roll of 1 to 2 degrees in bends, a dip on landing. Check: no one gets sick; the picture is never quite still. Cost: free.

**86. Light that touches the lens.** Fixes: lamps like stickers. Use: sun in view, headlights, neon. Not: day scenes without lamps. Do: Look `bloom` 0.1 to 0.2; white lamps with emissive 4 to 8 so only they pass; rear and warning lamps stay calm: a thin warm line in dark glass (`#ffb070`, emissive 0.6 to 1.2, twice that when braking), never a bright red bar; `flare` 0.5 to 1 when the sun is in the picture (it hides by itself behind things). Check: white walls do not glow. Cost: low.

**87. Colour of one film.** Fixes: colours that do not belong together. Use: always at the end. Not: before light is right. Do: choose two families, for example teal shadows and amber light, or grey-green and dirty white. Shadows get 4 % of one, lights 4 % of the other. Pull every loud object toward them (saturation x 0.7), leave one accent for what the player needs. Check: squint: two colours and one accent. Cost: free.

**88. The dark edge of the eye.** Fixes: night pictures that are only darker. Use: night, horror, caves. Not: day. Do: vignette 0.45, grain 0.06, colours fade in the dark (saturation x 0.5 below brightness 0.1, slightly blue), exposure follows the light within 0.8 s when you step from bright to dark. Check: the corners are black but the way is clear. Cost: free.

**89. A replay camera.** Fixes: no beautiful view of a beautiful game. Use: finish, menu, pause. Not: during play. Do: behind the menu and after the finish: 5 slow shots of 4 s each, low, long lens, hero passing close, the landmark behind. The first screen people see is one of these. Check: the menu alone makes you press start. Cost: free.

**90. Quality that takes care of itself.** Fixes: slow phones. Use: always, last step. Not: never skip it. Do: measure 90 frames; under 45 per second: pixel ratio 1.5, then 1.25, then shadows 1024, Look `steps` 8, half the small things, then 1. Never go back up more than once. Test on a phone-sized window. Check: a slow machine gets a lower picture, never a slide show. Cost: free.

### J. Sound and feel (91 to 100)

All sounds can be made in code with WebAudio. Start them on the first click. Master at 0.5, never louder than speech.

**91. An engine that works.** Fixes: silent cars. Use: cars, boats, bikes. Not: electric (whine at 400 to 2000 Hz instead). Do: rpm from speed and 5 gears (drop to 60 % at each change, 0.18 s without throttle). Sound: 4 saw waves at the firing rate (rpm / 60 x 2) and its half, slightly off tune, through a soft clip and a low pass that opens with throttle (300 to 2500 Hz), plus noise intake. Rivals the same, quieter by distance, pitch shift as they pass. Check: eyes closed, you hear each gear. Cost: free.

**92. Wind and tyres.** Fixes: speed without noise. Use: driving, flying, skiing. Not: indoors. Do: noise through a band pass at 300 to 900 Hz, loudness by speed squared; tyres: noise at 120 to 400 Hz, hiss on wet road, squeal (two sines near 900 Hz with noise) only when sliding, thump when crossing joints. Check: the loudest thing changes with what you do. Cost: free.

**93. A room you can hear.** Fixes: dry indoor sound. Use: corridors, halls, caves. Not: open air. Do: ConvolverNode with 1.2 to 3 s of decaying noise (darker over time), 15 to 35 % wet; hum of 50 / 100 Hz near lamps, a far door, a pipe knock every 15 to 40 s from a random side. Check: footsteps tell you the size of the room. Cost: free.

**94. The air of the place.** Fixes: silence between events. Use: every game. Not: space. Do: a bed of two loops made of noise: near wind (200 to 600 Hz, slow swell) and far (surf, leaves, traffic), plus rare single sounds with direction (PannerNode): crow, dog, creak. Never the same gap twice. Check: turn it off after a minute: the picture gets worse. Cost: free.

**95. City behind the noise.** Fixes: silent streets. Use: city. Not: nature. Do: low rumble 60 to 200 Hz, passing cars as swelling noise from left to right, a horn far away every 20 to 50 s, a crossing signal, voices as filtered murmur near doors. Check: you know which way the main road is. Cost: free.

**96. Water in the ear.** Fixes: seas without surf. Use: coast, boats, rain. Not: dry. Do: surf: noise that swells for 3 s and hisses out for 5 s, tied to the wave time of 46; boats: slap at the hull with speed; drops: short sine 600 to 1800 Hz falling, with echo. Check: picture and sound of the wave arrive together. Cost: free.

**97. Steps on the right ground.** Fixes: gliding people. Use: walking games. Not: vehicles. Do: a step at each foot contact from 62: asphalt (short click and grit), gravel (crunch of 5 to 9 grains), grass (soft swish), wood (knock with body at 120 Hz), water (splash). Loudness ±20 %, pitch ±8 %, heavier when running. Followers have their own, dragging. Check: you hear when you leave the road. Cost: free.

**98. Weight in the controls.** Fixes: things that start and stop at once. Use: when only the picture is stiff. Not: do not change top speeds, distances or rules. Do: keep the game's numbers and smooth only what is seen: body lean, tilt, suspension, recoil, landing squash, each a spring with 10 to 20 % overshoot. Gamepad and phone vibration on hits, 20 to 60 ms. Check: the player feels it and the score does not change. Cost: free.

**99. Silence as an effect.** Fixes: noise from start to end. Use: space, horror, big moments. Not: races. Do: space: only what the hull carries, low and dull, breath in the helmet. Horror: 1.5 s before the figure appears the air loop fades to nothing, then one low tone (45 Hz) you feel more than hear. Never a scream. Check: people stop walking. Cost: free.

**100. Words that belong there.** Fixes: default letters over a real world. Use: always, last. Not: do not change words, numbers or places the game needs. Do: one quiet typeface (`600 15px system-ui`, letter spacing 0.04em), white at 85 % with a soft shadow, no boxes, numbers with fixed width, thin lines instead of bars, fade out what is not needed. The start screen: name of the game, one line, one button over the replay camera (89). Check: a screenshot with the words still looks like a film. Cost: free.
