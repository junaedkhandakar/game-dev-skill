# Game Loop, State Machine & Lifecycle

Use these patterns when building a Three.js game from scratch or refactoring a fragile loop so physics, frame pacing, mobile touch, and restarts stay rock-solid.

---

## 1. Fixed-Timestep Loop with `dt` Clamping & Blur Pause

Never tie physics directly to raw `requestAnimationFrame` delta. Clamp `dt <= 0.05` and step physics in fixed increments (`1 / 60`) while rendering every frame.

```js
const STEP = 1 / 60;
let acc = 0, last = performance.now(), paused = false;

document.addEventListener('visibilitychange', () => {
  paused = document.hidden;
  if (!paused) last = performance.now();
});

function loop(now) {
  requestAnimationFrame(loop);
  if (paused) return;

  const dt = Math.min(0.05, (now - last) * 0.001);
  last = now;
  acc += dt;

  while (acc >= STEP) {
    stepPhysics(STEP);
    acc -= STEP;
  }

  updateVisuals(dt, acc / STEP);
  quality.tick(now);
  sun.follow(hero.position);
  look.render();
}
requestAnimationFrame(loop);
```

---

## 2. Clean Game State Machine + Replay Camera (Upgrade 89)

Keep UI state transitions explicit: `'menu' | 'playing' | 'paused' | 'gameover'`.

```js
const state = { mode: 'menu', shot: 0, shotT: 0 };

const REPLAY_SHOTS = [
  { pos: [4.2, 1.05, 5.5], look: [0, 0.75, 0] },
  { pos: [-5.0, 1.4, -3.5], look: [0, 0.8, 0.4] },
  { pos: [2.2, 0.65, -5.8], look: [0, 0.85, 0] },
  { pos: [-3.4, 2.2, 6.2], look: [0, 0.7, -0.5] },
];

function updateMenuCamera(dt, hero, camera, look) {
  state.shotT += dt;
  if (state.shotT > 4.0) {
    state.shotT = 0;
    state.shot = (state.shot + 1) % REPLAY_SHOTS.length;
    look.prev = null; // prevent motion-blur smear across camera cut
  }
  const s = REPLAY_SHOTS[state.shot];
  camera.position.set(
    hero.position.x + s.pos[0] + state.shotT * 0.15,
    hero.position.y + s.pos[1],
    hero.position.z + s.pos[2]
  );
  camera.lookAt(hero.position.x + s.look[0], hero.position.y + s.look[1], hero.position.z + s.look[2]);
}
```

---

## 3. Unified Desktop + Mobile Controls (`kit/controls.js`)

```js
import { Input, SpringCamera } from './kit/controls.js';

const input = new Input({ touch: 'auto', actions: ['jump', 'brake'] });
const rig = new SpringCamera(camera, { posLag: 0.15, lookLag: 0.08, roll: 0.025 });

// Inside updateVisuals(dt):
// steer = input.x (-1..1), throttle = input.y (-1..1)
rig.update(goalCamPos, goalLookAt, dt, { steer: input.x, speed, rough });
```

- On mobile (`540x960`), `Input` automatically renders a non-intrusive translucent thumbstick (bottom-left) and action buttons (bottom-right) that vanish on desktop.
- Call `rig.kick(0.05)` on crashes or hard landings for instant tactile feedback (includes optional mobile haptic vibrate).

---

## 4. Clean Disposal on Restart / Level Change

Prevent WebGL memory leaks when rebuilding levels:

```js
export function disposeObject(root) {
  root.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    const mats = Array.isArray(o.material) ? o.material : o.material ? [o.material] : [];
    for (const m of mats) {
      for (const v of Object.values(m)) if (v && v.isTexture) v.dispose();
      m.dispose();
    }
  });
}
```
