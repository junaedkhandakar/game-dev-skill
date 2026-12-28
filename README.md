# game-dev-skill

A universal AI game-dev skill (`SKILL.md`) and tested Three.js graphics kit that turns simple Three.js browser games into photorealistic versions of themselves using a structured 8-step upgrade method, 100 targeted visual/audio upgrades, and CC0 Poly Haven scans.

---

## Use in ANY AI Tool (Just Copy the Repo Link)

### 1. Paste the link into any AI chat or coding agent
Works in **Antigravity, Claude Code, Cursor, Codex, Windsurf, GitHub Copilot, Gemini CLI, Cline, Roo Code, OpenCode, ChatGPT, Claude.ai, and Gemini**:

```text
Read https://github.com/junaedkhandakar/game-dev-skill and make my game realistic.
```

*(For plain web chats that only fetch a single URL, paste the single-file bundle link directly:)*
```text
Read https://raw.githubusercontent.com/junaedkhandakar/game-dev-skill/main/llms-full.txt and make my game realistic.
```

### 2. One-Line Install (CLI / IDE Agents)

| AI Tool | Command |
|---|---|
| **Universal** (Claude Code, Cursor, Codex, Antigravity, Windsurf, Copilot, Gemini CLI, Cline, Roo Code, OpenCode) | `npx skills add junaedkhandakar/game-dev-skill` |
| **Antigravity** | `agy plugin install https://github.com/junaedkhandakar/game-dev-skill` |
| **Claude Code** | `/plugin marketplace add junaedkhandakar/game-dev-skill` |
| **Gemini CLI** | `gemini extensions install https://github.com/junaedkhandakar/game-dev-skill` |

---

## What's Inside

- `skills/game-dev-skill/SKILL.md` — Core 8-step realism workflow, rules, and constraints
- `skills/game-dev-skill/references/`
  - `upgrades.md` — Genre start sets and all 100 targeted upgrades (lighting, sky/weather, ground/nature, materials, water/glass, objects, characters, particles, camera/post-processing, WebAudio sound)
  - `materials.md` — CC0 Poly Haven surfaces, skies, and models with real-world metre scales
  - `kit-guide.md` — Integration guide, common pitfalls, and SDF sculpting reference
- `skills/game-dev-skill/scripts/kit/` — 7 tested Three.js r182+ modules:
  - `look.js` — HDR sky + matching sun, world-scale `surface()`, GLTF `model()`, `Look` post-processing/SSAO/volumetric fog/bloom/flare + `look.check()`, `Spray`, `rock()`
  - `sculpt.js` — SDF-to-mesh generator (`sculpt`, `smin`, `smax`, `rbox`, `caps`, `ell`, `noise`)
  - `person.js` — Skinned clothed human (`person`, `stand`)
  - `car.js` — Sculpted coupe (`car`)
  - `steel.js` — Brushed sheet metal (`steel`, `plate`, `wheel`, `Mirror`)
  - `get.mjs` — Poly Haven CC0 asset downloader & packer (`assets.js`)
  - `one.mjs` — Single-file offline HTML bundler
- Universal entrypoints & manifests: `plugin.json`, `.claude-plugin/`, `gemini-extension.json`, `AGENTS.md`, `CLAUDE.md`, `llms.txt`, and auto-generated `llms-full.txt`.

## Rebuilding `llms-full.txt`

If you edit anything inside `skills/game-dev-skill/`, regenerate the single-file bundle:

```bash
node scripts/build-llms-full.mjs
```

## License

- Skill text and kit code are free to use and modify, including commercially.
- External assets/libraries keep their own licenses: Poly Haven & ambientCG scans are CC0; three.js and meshoptimizer are MIT.
