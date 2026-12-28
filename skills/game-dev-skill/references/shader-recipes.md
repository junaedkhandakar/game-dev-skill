# Shader Recipes (`surface()` Hooks & Custom Effects)

Use `surface(slug, { hook: { pars, low, color, rough, norm }, key })` from `kit/look.js` instead of laying extra decal meshes on top of ground or walls. Always pass a unique `key` per hook so Three.js compiles separate shader programs.

Available variables inside `surface()` hooks:
- `vWp`: world position in metres (`vec3`)
- `vWn`: world normal (`vec3`)
- `gV`: large-scale noise `0..1`
- `gWet`, `gDamp`: puddle and dampness masks `0..1`
- `vn(vec2)`: built-in 2D value noise `0..1`
- `diffuseColor`, `roughnessFactor`: standard Three.js fragment variables

---

## 1. Road Markings, Wheel Tracks & Kerb Puddles (Upgrades 21, 41)

Assumes road runs along `z`, centred at `x = 0`, half-width `4.0 m`, two lanes.

```js
const roadMat = surface('asphalt_02', {
  metres: 3,
  wet: 0.48,
  top: true,
  key: 'road-lanes',
  hook: {
    // Collect water in wheel tracks & along kerbs, drain off the crowned centre
    low: `
      + 0.10 * exp(-pow((abs(vWp.x) - 1.6) / 0.55, 2.))
      + 0.15 * smoothstep(3.1, 3.8, abs(vWp.x))
      - 0.12 * exp(-pow(vWp.x / 0.9, 2.))
    `,
    color: `
      // Darkened, slightly smoother wheel lanes
      float track = exp(-pow((abs(vWp.x) - 1.6) / 0.6, 2.));
      diffuseColor.rgb *= mix(1., 0.84, track);

      // Worn dashed centre line (#b9b6aa, never pure white)
      float wear = smoothstep(0.28, 0.72, vn(vWp.xz * 4.5));
      float dash = step(0.45, fract(vWp.z / 7.5)) * smoothstep(0.08, 0.05, abs(vWp.x));
      float edge = smoothstep(0.10, 0.06, abs(abs(vWp.x) - 3.45));
      float paint = max(dash, edge) * wear;
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.50, 0.49, 0.44), paint * 0.78);

      // Gravel/dirt creeping in from the road shoulders
      float shoulder = smoothstep(3.35, 3.95, abs(vWp.x) + (vn(vWp.xz * 1.4) - 0.5) * 0.35);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.22, 0.19, 0.15), shoulder * 0.65);
    `,
    rough: `
      roughnessFactor *= mix(1., 0.85, exp(-pow((abs(vWp.x) - 1.6) / 0.6, 2.)));
    `
  }
});
```

---

## 2. Height Grime & Upward-Facing Dust / Snow (Upgrades 36, 38, 49)

Adds rising base dirt near `y = 0` and subtle dust or snow settling on upward-facing ledges.

```js
const wallMat = surface('concrete_wall_008', {
  metres: 2.7,
  key: 'grime-dust',
  hook: {
    color: `
      float baseDirt = smoothstep(0.85, 0.0, vWp.y + (vn(vWp.xz * 1.8) - 0.5) * 0.35);
      float topDust = smoothstep(0.55, 0.92, normalize(vWn).y) * smoothstep(0.3, 0.8, gV);
      diffuseColor.rgb *= mix(1., 0.68, baseDirt * 0.6);
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.42, 0.40, 0.36), topDust * 0.28);
    `,
    rough: `
      float baseDirtR = smoothstep(0.85, 0.0, vWp.y);
      roughnessFactor = mix(roughnessFactor, 0.92, baseDirtR * 0.5);
    `
  }
});
```

---

## 3. Parallax Interior-Mapped Windows (Upgrade 45)

Fake 3D rooms behind dark reflective glass panes without adding interior geometry.

```js
const windowMat = new THREE.ShaderMaterial({
  uniforms: { uSun: { value: sun.dir } },
  vertexShader: `
    varying vec2 vUv; varying vec3 vView, vN, vW;
    void main() {
      vUv = uv;
      vec4 w = modelMatrix * vec4(position, 1.);
      vW = w.xyz; vN = normalize(mat3(modelMatrix) * normal);
      vView = cameraPosition - w.xyz;
      gl_Position = projectionMatrix * viewMatrix * w;
    }`,
  fragmentShader: `
    varying vec2 vUv; varying vec3 vView, vN, vW; uniform vec3 uSun;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
    void main() {
      vec2 cell = floor(vUv * vec2(4., 6.)), f = fract(vUv * vec2(4., 6.));
      float lit = step(0.68, hash(cell));
      vec3 V = normalize(vView);
      // Offset back-wall UV by view angle for parallax depth
      vec2 back = f - V.xy * 0.22;
      float frame = step(0.06, f.x) * step(f.x, 0.94) * step(0.08, f.y) * step(f.y, 0.92);
      float curtain = smoothstep(0.28, 0.18, f.x) * step(0.4, hash(cell + 9.));
      vec3 room = mix(vec3(0.03, 0.04, 0.05), vec3(0.95, 0.78, 0.52) * (0.4 + 0.6 * smoothstep(0.9, 0.1, back.y)), lit);
      room *= 1. - curtain * 0.65;
      float F = 0.05 + 0.95 * pow(1. - max(dot(normalize(vN), V), 0.), 4.);
      vec3 skyRef = mix(vec3(0.12, 0.16, 0.22), vec3(0.6, 0.5, 0.4), max(dot(reflect(-V, vN), uSun), 0.));
      vec3 col = mix(vec3(0.08), mix(room, skyRef, F * 0.85), frame);
      gl_FragColor = vec4(col, 1.);
    }`
});
```

---

## 4. Coastal Wet-Rock Tide Band & Surf Foam (Upgrade 46)

Apply to coastal rock or cliff `surface()` materials where water sits at `y = 0`.

```js
const uTime = { value: 0 }; // update each frame
const cliffMat = surface('rock_face_03', {
  metres: 4,
  bump: 1.4,
  key: 'coastal-tide',
  uniforms: { uTime },
  hook: {
    pars: 'uniform float uTime;',
    color: `
      float tide = 1.45 + 0.35 * sin(uTime * 0.78 + vWp.z * 0.15);
      float wetRock = smoothstep(tide + 0.25, tide - 0.35, vWp.y);
      diffuseColor.rgb *= mix(1., 0.52, wetRock);
      float foam = smoothstep(0.28, 0.0, abs(vWp.y - (0.15 + 0.18 * sin(uTime * 0.78)))) * smoothstep(0.45, 0.75, vn(vWp.xz * 2.5 + uTime * 0.3));
      diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.78, 0.82, 0.84), foam * 0.85);
    `,
    rough: `
      float wetR = smoothstep(1.6, 0.9, vWp.y);
      roughnessFactor = mix(roughnessFactor, 0.18, wetR);
    `
  }
});
```
