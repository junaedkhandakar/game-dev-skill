# make-it-realistic

A game-dev skill (`SKILL.md`) and tested Three.js graphics kit that turns simple Three.js browser games into realistic versions of themselves using a structured 8-step upgrade method, 100 targeted visual/audio upgrades, and CC0 Poly Haven scans.

## What's Inside

- `SKILL.md` — Core 8-step realism workflow, rules, and constraints
- `references/`
  - `upgrades.md` — Genre start sets and all 100 targeted upgrades (lighting, sky/weather, ground/nature, materials, water/glass, objects, characters, particles, camera/post-processing, WebAudio sound)
  - `materials.md` — CC0 Poly Haven surfaces, skies, and models with real-world metre scales
  - `kit-guide.md` — Integration guide, common pitfalls, and SDF sculpting reference
- `scripts/kit/` — 7 tested Three.js r182+ modules:
  - `look.js` — HDR sky + matching sun, world-scale `surface()`, GLTF `model()`, `Look` post-processing/SSAO/volumetric fog/bloom/flare + `look.check()`, `Spray`, `rock()`
  - `sculpt.js` — SDF-to-mesh generator (`sculpt`, `smin`, `smax`, `rbox`, `caps`, `ell`, `noise`)
  - `person.js` — Skinned clothed human (`person`, `stand`)
  - `car.js` — Sculpted coupe (`car`)
  - `steel.js` — Brushed sheet metal (`steel`, `plate`, `wheel`, `Mirror`)
  - `get.mjs` — Poly Haven CC0 asset downloader & packer (`assets.js`)
  - `one.mjs` — Single-file offline HTML bundler

## Installation

Copy this folder into your global or workspace skills directory:

- **Antigravity (Global):** `~/.gemini/config/skills/make-it-realistic/`
- **Project / Workspace:** `.agents/skills/make-it-realistic/`

## License

- Skill text and kit code are free to use and modify, including commercially.
- External assets/libraries keep their own licenses: Poly Haven & ambientCG scans are CC0; three.js and meshoptimizer are MIT.
