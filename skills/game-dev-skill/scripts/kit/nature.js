// NATURE: instanced grass tufts with wind (25), procedural trees with leaf cards (26), and 6-wave Gerstner ocean (43).
import * as THREE from 'three';

// 25. Instanced grass field: 5 bent 3-segment blades per tuft, dark root to straw tip, wind + smooth distance fade.
export function grassField(scene, { count = 24000, radius = 32, heightAt = () => 0, mask = () => 1, bladeH = .34, root = '#243018', tip = '#7c8252' } = {}) {
  const pos = [], col = [], idx = [], c0 = new THREE.Color(root), c1 = new THREE.Color(tip), c = new THREE.Color();
  for (let b = 0; b < 5; b++) {
    const ang = (b / 5) * Math.PI * 2 + (b % 2) * .4, ox = Math.cos(ang) * .05, oz = Math.sin(ang) * .05, lean = .08 + (b % 3) * .04, base = pos.length / 3;
    for (let s = 0; s <= 3; s++) {
      const t = s / 3, w = .024 * (1 - t * .85), y = t * bladeH, bend = t * t * lean;
      const sx = -Math.sin(ang) * w, sz = Math.cos(ang) * w, cx = ox + Math.cos(ang) * bend, cz = oz + Math.sin(ang) * bend;
      c.copy(c0).lerp(c1, t * t);
      pos.push(cx - sx, y, cz - sz, cx + sx, y, cz + sz); col.push(c.r, c.g, c.b, c.r, c.g, c.b);
      if (s < 3) { const r = base + s * 2; idx.push(r, r + 1, r + 2, r + 1, r + 3, r + 2); }
    }
  }
  const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); geo.setIndex(idx); geo.computeVertexNormals();
  const uTime = { value: 0 }, uFocus = { value: new THREE.Vector3() }, uRad = { value: radius };
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .88, side: THREE.DoubleSide });
  mat.onBeforeCompile = (s) => {
    s.uniforms.uTime = uTime; s.uniforms.uFocus = uFocus; s.uniforms.uRad = uRad;
    s.vertexShader = 'uniform float uTime, uRad; uniform vec3 uFocus;\n' + s.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      vec3 inst = (instanceMatrix * vec4(0., 0., 0., 1.)).xyz;
      float dist = length(inst.xz - uFocus.xz), fade = 1. - smoothstep(uRad * .68, uRad, dist);
      float h = clamp(position.y / ${bladeH.toFixed(3)}, 0., 1.);
      float w = sin(uTime * 2.1 + inst.x * .35 + inst.z * .27) * .09 + sin(uTime * 4.3 + inst.x * .9) * .03;
      transformed *= fade; transformed.x += w * h * h; transformed.z += w * .5 * h * h;`);
  };
  mat.customProgramCacheKey = () => 'grassField';
  const mesh = new THREE.InstancedMesh(geo, mat, count), dummy = new THREE.Object3D(); let placed = 0, tries = 0;
  while (placed < count && tries < count * 4) {
    tries++; const a = Math.random() * Math.PI * 2, r = Math.sqrt(Math.random()) * radius, x = Math.cos(a) * r, z = Math.sin(a) * r;
    if (Math.random() > mask(x, z)) continue;
    dummy.position.set(x, heightAt(x, z), z); dummy.rotation.set(0, Math.random() * Math.PI * 2, 0); dummy.scale.setScalar(.7 + Math.random() * .75); dummy.updateMatrix();
    mesh.setMatrixAt(placed++, dummy.matrix);
  }
  mesh.count = placed; mesh.receiveShadow = true; mesh.frustumCulled = false; scene.add(mesh);
  return {
    mesh, maxCount: placed,
    update: (time, focus) => { uTime.value = time; if (focus) uFocus.value.copy(focus); },
    setDensity: (k) => { mesh.count = Math.max(0, Math.floor(placed * Math.max(0, Math.min(1, k)))); }
  };
}

// 26. Procedural tree: tapered bent trunk + branches + crossed leaf-cluster cards with radial crown normals.
function leafTexture(color) {
  const cv = document.createElement('canvas'); cv.width = cv.height = 256; const g = cv.getContext('2d'), base = new THREE.Color(color);
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2 + Math.random() * .4, r = 24 + Math.random() * 68, x = 128 + Math.cos(a) * r, y = 128 + Math.sin(a) * r;
    const c = base.clone().offsetHSL((Math.random() - .5) * .04, (Math.random() - .5) * .08, (Math.random() - .5) * .12);
    g.save(); g.translate(x, y); g.rotate(a + (Math.random() - .5) * .9); g.fillStyle = '#' + c.getHexString();
    g.beginPath(); g.ellipse(0, 0, 26 + Math.random() * 14, 12 + Math.random() * 7, 0, 0, Math.PI * 2); g.fill(); g.restore();
  }
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function tree({ kind = 'broadleaf', seed = 1, height = 9, barkMat = null, leafColor = '#3f532c' } = {}) {
  let s = seed * 9301 + 49297; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
  const g = new THREE.Group(), bm = barkMat || new THREE.MeshStandardMaterial({ color: '#473c32', roughness: .92 });
  const tips = [], branch = (from, dir, len, r0, r1, depth) => {
    const mid = from.clone().addScaledVector(dir, len * .5).add(new THREE.Vector3((rnd() - .5) * len * .16, 0, (rnd() - .5) * len * .16));
    const to = from.clone().addScaledVector(dir, len), curve = new THREE.QuadraticBezierCurve3(from, mid, to);
    const tube = new THREE.TubeGeometry(curve, 6, r0, 7, false), p = tube.attributes.position;
    for (let i = 0; i < p.count; i++) { const t = Math.floor(i / 8) / 6, c = curve.getPoint(t), k = (r0 + (r1 - r0) * t) / r0; p.setXYZ(i, c.x + (p.getX(i) - c.x) * k, c.y + (p.getY(i) - c.y) * k, c.z + (p.getZ(i) - c.z) * k); }
    tube.computeVertexNormals(); const m = new THREE.Mesh(tube, bm); m.castShadow = m.receiveShadow = true; g.add(m);
    if (depth <= 0) { tips.push(to); return; }
    const n = kind === 'pine' ? 4 : 3;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * Math.PI * 2 + rnd() * .9, spread = kind === 'pine' ? .95 : .55 + rnd() * .35;
      const nd = dir.clone().add(new THREE.Vector3(Math.cos(a) * spread, kind === 'pine' ? -.25 : .2, Math.sin(a) * spread)).normalize();
      branch(curve.getPoint(.55 + (i / n) * .42), nd, len * (.58 + rnd() * .16), r1 * .9, r1 * .45, depth - 1);
    }
  };
  branch(new THREE.Vector3(), new THREE.Vector3((rnd() - .5) * .08, 1, (rnd() - .5) * .08).normalize(), height * (kind === 'pine' ? .85 : .46), height * .042, height * .018, kind === 'dead' ? 3 : 2);
  if (kind !== 'dead' && tips.length) {
    const lm = new THREE.MeshStandardMaterial({ map: leafTexture(leafColor), alphaTest: .5, side: THREE.DoubleSide, roughness: .82 });
    const card = new THREE.PlaneGeometry(1.15, 1.15), center = tips.reduce((a, b) => a.add(b), new THREE.Vector3()).divideScalar(tips.length);
    const total = tips.length * 14, inst = new THREE.InstancedMesh(card, lm, total), dummy = new THREE.Object3D(); let k = 0;
    for (const tip of tips) for (let i = 0; i < 14; i++) {
      const p = tip.clone().add(new THREE.Vector3((rnd() - .5) * 2.1, (rnd() - .5) * 1.4, (rnd() - .5) * 2.1));
      dummy.position.copy(p); dummy.lookAt(p.clone().add(p.clone().sub(center).normalize())); dummy.rotateZ(rnd() * Math.PI * 2); dummy.scale.setScalar(.7 + rnd() * .75); dummy.updateMatrix();
      inst.setMatrixAt(k++, dummy.matrix);
    }
    inst.castShadow = inst.receiveShadow = true; g.add(inst);
  }
  return g;
}

// 43. 6-wave Gerstner sea with Fresnel sky reflection and sun glitter.
export function ocean(scene, { size = 1200, segs = 160, sun = null, deep = '#0b2a33', crest = '#2f6f6c' } = {}) {
  const geo = new THREE.PlaneGeometry(size, size, segs, segs).rotateX(-Math.PI / 2);
  const uTime = { value: 0 }, uSunDir = { value: sun ? sun.dir.clone() : new THREE.Vector3(.3, .25, -.9).normalize() }, uSunCol = { value: sun ? sun.color.clone() : new THREE.Color('#ffd4a3') };
  const mat = new THREE.ShaderMaterial({
    uniforms: { uTime, uSunDir, uSunCol, uDeep: { value: new THREE.Color(deep) }, uCrest: { value: new THREE.Color(crest) } },
    vertexShader: `uniform float uTime; varying vec3 vW, vN; varying float vH;
      void main(){ vec3 p = (modelMatrix * vec4(position, 1.)).xyz; vec3 d = vec3(0.), t = vec3(1., 0., 0.), b = vec3(0., 0., 1.);
        float L[6]; L[0]=70.; L[1]=41.; L[2]=23.; L[3]=11.; L[4]=6.; L[5]=3.;
        vec2 D[6]; D[0]=normalize(vec2(.9,.4)); D[1]=normalize(vec2(.7,.7)); D[2]=normalize(vec2(.95,-.2)); D[3]=normalize(vec2(.5,.85)); D[4]=normalize(vec2(.8,-.5)); D[5]=normalize(vec2(.3,.95));
        for (int i = 0; i < 6; i++) { float k = 6.28318 / L[i], a = L[i] / 42., c = sqrt(9.8 / k), f = k * (dot(D[i], p.xz) - c * uTime);
          float s = sin(f), cs = cos(f), q = .35;
          d.x += D[i].x * q * a * cs; d.y += a * s; d.z += D[i].y * q * a * cs;
          t += vec3(-D[i].x * D[i].x * q * a * k * s, D[i].x * a * k * cs, -D[i].x * D[i].y * q * a * k * s);
          b += vec3(-D[i].x * D[i].y * q * a * k * s, D[i].y * a * k * cs, -D[i].y * D[i].y * q * a * k * s);
        }
        vW = p + d; vN = normalize(cross(b, t)); vH = d.y; gl_Position = projectionMatrix * viewMatrix * vec4(vW, 1.); }`,
    fragmentShader: `uniform float uTime; uniform vec3 uSunDir, uSunCol, uDeep, uCrest; varying vec3 vW, vN; varying float vH;
      float h(vec2 p){ return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
      float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1, 0)), f.x), mix(h(i + vec2(0, 1)), h(i + 1.), f.x), f.y); }
      void main(){ vec3 v = normalize(cameraPosition - vW); float dist = length(cameraPosition - vW), detail = smoothstep(260., 15., dist);
        vec2 r1 = vec2(n(vW.xz * .65 + uTime * .45), n(vW.xz * .65 - uTime * .35 + 17.)) - .5;
        vec2 r2 = vec2(n(vW.xz * 2.1 - uTime * .8), n(vW.xz * 2.1 + uTime * .6 + 41.)) - .5;
        vec3 N = normalize(vN + vec3(r1.x + r2.x * .5, 0., r1.y + r2.y * .5) * .28 * detail);
        float F = .02 + .98 * pow(1. - max(dot(N, v), 0.), 5.);
        vec3 col = mix(uDeep, uCrest, smoothstep(-.3, .9, vH) * .45 + max(dot(N, uSunDir), 0.) * .25);
        vec3 skyRef = mix(vec3(.22, .30, .38), uSunCol * .85, pow(max(dot(reflect(-v, N), uSunDir), 0.), 3.));
        float glint = pow(max(dot(reflect(-v, N), uSunDir), 0.), mix(220., 36., clamp(dist / 350., 0., 1.)));
        gl_FragColor = vec4(mix(col, skyRef, F) + uSunCol * glint * 2.2, 1.); }`
  });
  const mesh = new THREE.Mesh(geo, mat); scene.add(mesh);
  return {
    mesh,
    update: (time, camPos) => { uTime.value = time; if (camPos) { mesh.position.x = Math.round(camPos.x / 20) * 20; mesh.position.z = Math.round(camPos.z / 20) * 20; } }
  };
}
