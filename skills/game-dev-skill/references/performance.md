# Performance & 60 FPS Checklist

Target **>= 50 FPS** on a normal laptop or mid-range phone at play size (`540x960` portrait or `1280x720` widescreen).

---

## 1. Budgets

| Metric | Mobile Target | Desktop Target | How to Inspect |
|---|---|---|---|
| Draw calls | `< 100` | `< 200` | `renderer.info.render.calls` |
| Triangles | `< 250k` | `< 800k` | `renderer.info.render.triangles` |
| Pixel ratio | `<= 1.5` | `<= 1.5` (never `> 2`) | `renderer.getPixelRatio()` |
| Shadow map | `1024` | `2048` | `sun.shadow.mapSize` |
| `assets.js` size | `< 35 MB` | `< 60 MB` | File size after `get.mjs` |
| Sculpt startup | `< 2 s` | `< 3 s` | `performance.now()` around `sculpt()` |

---

## 2. Highest-Impact Optimizations

1. **Instance everything repeated**: Grass (`nature.js`), trees, rocks, posts, lamps, debris, and traffic must use `THREE.InstancedMesh`. Never add 200 individual `Mesh` objects to the scene.
2. **Tighten the shadow frustum**: Set `shadow: 35–45` in `sky(scene, slug, { shadow: 40 })` and call `sun.follow(player.position)` every frame. A 200 m shadow box wastes texels and blurs contact shadows.
3. **Disable shadows on tiny/far props**: Only hero, trees, buildings, and medium obstacles need `castShadow = true`. Grass blades and ground scatter only need `receiveShadow = true`.
4. **Use `top: true` on flat ground**: `surface('asphalt_02', { metres: 3, top: true })` skips triplanar X/Z sampling on roads and floors (3x fewer texture fetches).
5. **Never run `Mirror.update(true)` every frame**: Call `mirror.update(true)` once at load/teleport, then `mirror.update()` (1 cube face per frame) during gameplay.
6. **Cache sculpted geometries**: `sculpt()` takes `0.2–2 s`. Build each unique car/person/prop once and share `geometry` across clones/instances. Use `fine: 1.8` for rival cars and `detail: 2` for distant people.
7. **Always attach `QualityMonitor`** (`kit/quality.js`, upgrade `90`):
   ```js
   import { QualityMonitor } from './kit/quality.js';
   const quality = new QualityMonitor(renderer, look, sun, {
     onDrop: (k) => grass.setDensity(k)
   });
   // in loop: quality.tick(now);
   ```

---

## 3. Quick Diagnostic Snippet

Paste into DevTools console while running to diagnose bottlenecks in one line:

```js
console.log({
  calls: renderer.info.render.calls,
  tris: renderer.info.render.triangles,
  geometries: renderer.info.memory.geometries,
  textures: renderer.info.memory.textures,
  dpr: renderer.getPixelRatio(),
  lookCheck: window.__look && window.__hero ? window.__look.check(window.__hero) : null
});
```
