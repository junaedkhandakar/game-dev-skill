# Kit Integration, Gotchas & Sculpting

The kit requires **three.js r182 or newer** (target `0.185.0`). If the game uses an older version, update the import map to `0.185.0` first and verify the untouched game runs before applying upgrades.

## Minimal Wiring

```html
<script type="importmap">{"imports":{"three":"https://cdn.jsdelivr.net/npm/three@0.185.0/build/three.module.min.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.185.0/examples/jsm/"}}</script>
<script src="./assets.js"></script>
<script type="module">
import * as THREE from 'three';
import { sky, surface, model, ready, Look, Spray } from './kit/look.js';
import { sculpt, smin, smax, rbox, caps, ell, noise } from './kit/sculpt.js';

const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));

const sun = await sky(scene, 'kloppenheim_06_puresky', { to: -Math.PI / 2 - .35, sunPower: 2.8, shadow: 40 }); // sun ahead (-z), slightly left
road.material = surface('asphalt_02', { metres: 3, wet: .5 });
const look = new Look(renderer, scene, camera, { lamp: sun, fog: .003, fogTop: 40, fogColor: '#fff', flare: .7, exposure: 1.1 });
await ready();

// In the frame loop:
// sun.follow(player.position);
// look.render();
// On resize: renderer.setSize(...) as before; Look follows automatically.
</script>
```

## Common Pitfalls & Fixes

- **Double-click / `file://` testing**: Browsers block ES module imports on `file://`. Test via a local server (`python -m http.server`), then bundle into a single standalone HTML file with `node kit/one.mjs index.html game-realistic.html`.
- **`assets.js` appending**: `node kit/get.mjs ...` writes/appends `assets.js` in the current working directory. Any failed asset logs `FAILED` while the rest continue.
- **Moving/rotating objects**: Pass `local: true` to `surface()` for anything that moves or turns (people, cars, doors), otherwise world-space textures swim across the mesh.
- **Wetness & mirrors**: `wet` and `gloss` only affect upward-facing surfaces. Mirrors only reflect what is in the viewport—angle the camera slightly rather than tilting the mirror up.
- **Depth & fog**: `Look` reads the depth buffer. Soft sprites must set `depthWrite: false`. Always remove `scene.fog` so you don't get double fog.
- **Light shafts (`lamp`)**: The `lamp` passed to `Look` must cast shadows. Update `look.o.lamp` if switching between sun and torch; all `look.o` properties are live.
- **Sun direction (`to`)**: Radians (`0 = +x`, `Math.PI / 2 = +z`, `-Math.PI / 2 = -z`). Put it in the front half for evening, to the side for day.
- **Looking into a low sun**: `Look` auto-exposes (`eye: 1`) and lifts near shadows (`fill: 1`). If near objects still look milky, lower `fog` or `shaft`; haze belongs beyond 60 m.
- **`rock(geometry, {...})`**: Modifies vertices in place. Needs `0.4–1 m` cell density. Run before placing collision-free props, and never on drivable/walkable surfaces.
- **Fog ranges**: Wide outdoors: `fog` `0.0004–0.003`, `fogTop` `60–170`. Indoors/torch: `0.01–0.03`, `fogTop` `4`.
- **Speed blur**: Set `look.o.blur = 0.5` and call `look.sharp(car, rival1, ...)` for sharp foreground objects. Reset `look.prev = null` on camera cuts.
- **Road markings/dirt/moss**: Inject shader lines into `surface(..., { hook: { color: '...' }, key: 'road' })` instead of stacking extra decal meshes.
- **Slow sculpt startup (>3 s)**: Sculpt once, serialize geometry arrays into `assets.js`, and load prebuilt.
- **Physical light units**: Three.js r182+ uses physical units—a `SpotLight` or `PointLight` needs intensity `5–150`, not `1`.
- **Instancing**: Use `InstancedMesh` per mesh inside a `model()`; `surface()` supports instancing automatically.
- **Orientation**: `car()` faces `+z`, `person()` faces `+z`, both rest on `y = 0`. If the game uses `-z`, wrap in a `Group` rotated by `Math.PI`.
- **`Mirror` usage**: One per scene for the hero. Call `mirror.update()` every frame before `look.render()`, and `mirror.update(true)` after load or teleport cuts.
- **`look.check(hero)`**: Call right after a frame in the live page. Pass the hero object (not `scene`).
- **`Spray` usage**: Pass velocity in `m/s` (`{x, y, z}`), call `spray.emit(...)` per wheel per frame, and `spray.update(dt)` once per frame.
- **`plate(corners, material, { out })`**: Corners must be coplanar and ordered around the perimeter. Pass `out: [x, y, z]` if facing away from the object centre.
- **Sculpting performance**: `sculpt()` takes `0.2–2 s`; build once and clone/instance. Only halve `cell` for the hero.
- **Replacing old primitives**: Keep the game's original mesh as an invisible parent (`old.material.visible = false; old.add(newThing)`) and invert its scale if needed.
- **Headless screenshots/benchmarks**: Hidden tabs throttle/black out; use headless Chrome with `--use-angle=metal` (Mac) or `--use-angle=gl` / `--enable-gpu`, never software rendering.

## Sculpting in Ten Lines

For any custom object without a scan (`sdf(x, y, z) < 0` is inside, in metres):

```js
const g = sculpt((x, y, z) => {
  let d = rbox(x, y - .8, z, .35, .8, .25, .06);                  // rounded body: 0.7 x 1.6 x 0.5 m
  d = smax(d, -rbox(x, y - 1.2, z - .25, .24, .18, .05, .02), .01); // cut display recess
  d = smin(d, caps(x, y, z, [.35, 1.1, 0], [.42, .7, .1], .03, .03), .02); // blend handle
  return d + (noise(x * 9, y * 9, z * 9) - .5) * .004;            // surface dents
}, [-.5, 0, -.4], [.5, 1.7, .4], .02);
```

- Primitives: `rbox(x,y,z, a,b,c, r)`, `caps(x,y,z, A,B, ra,rb)`, `ell(x,y,z, a,b,c)`.
- CSG: `smin(a, b, k)` (smooth union), `smax(a, -b, k)` (smooth subtract), where `k` is blend radius in metres.
- Build big mass -> cuts -> edges -> wear. Use separate meshes for distinct materials.
