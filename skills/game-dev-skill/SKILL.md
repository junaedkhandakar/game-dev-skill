---
name: game-dev-skill
description: >-
  Builds or upgrades Three.js browser games to photorealistic quality using an 11-file
  tested graphics/audio/controls kit (look.js, sculpt.js, person.js, car.js, steel.js,
  audio.js, nature.js, quality.js, controls.js, get.mjs, one.mjs), CC0 Poly Haven scans,
  and a structured 8-step visual upgrade method with 100 targeted upgrades. Use when the
  user asks to "make it realistic", "make my game look real", "improve game graphics", or
  build a realistic 3D Three.js browser game from scratch.
---

# Make It Realistic (Three.js Game Graphics Upgrade)

Follow **THE METHOD** from step 1 to step 8 without asking unnecessary questions first. The user wants a visual result, not a lecture: do not explain graphics terms, do not list options, and do not stop halfway.

## From-Scratch vs. Visual Upgrade

- **Upgrading an existing game**: Follow **THE METHOD** (steps 1–8) directly.
- **Building a new 3D game from scratch**: Start with [references/game-loop.md](./references/game-loop.md) + `scripts/kit/controls.js` + `scripts/kit/quality.js` (or copy `examples/starter-scene.html` as a base), then apply **THE METHOD** (steps 3–8) so lighting, materials, audio, and camera feel are realistic from frame one.

## Skill Contents

- **Kit files** (`./scripts/kit/`): Ready-to-copy `look.js`, `sculpt.js`, `person.js`, `car.js`, `steel.js`, `audio.js`, `nature.js`, `quality.js`, `controls.js`, `get.mjs`, `one.mjs` (requires `three@0.182.0` or newer; target `0.185.0`).
- **100 Upgrades & Start Sets**: [references/upgrades.md](./references/upgrades.md)
- **CC0 Materials, Skies & Models**: [references/materials.md](./references/materials.md)
- **Kit Integration, Gotchas & Sculpting**: [references/kit-guide.md](./references/kit-guide.md)
- **Shader Recipes (`surface()` Hooks)**: [references/shader-recipes.md](./references/shader-recipes.md)
- **Game Loop, State & Touch Controls**: [references/game-loop.md](./references/game-loop.md)
- **Performance & 60 FPS Budgets**: [references/performance.md](./references/performance.md)

---

## THE METHOD

1. **Get the kit out.** Copy the 7 tested files from `./scripts/kit/` into a `kit/` directory next to the game (no need to retype or `awk`-extract them). If there is no module setup (plain single script), paste the needed kit code into the game's script and remove `import` / `export` keywords between kit files.

2. **Look before you touch.** Keep an untouched backup copy of the game. Run it in a real browser (using the `browser` subagent, Playwright, or headless Chrome with GPU enabled—never software rendering for speed checks) and capture screenshots: start screen, a typical moment, a turn or new place, and the most dramatic moment. Test both upright phone (`540x960`) and widescreen. If no browser is available, state so in one line, ask for a screenshot at the end, and work from the code.

3. **Write four lines for yourself** (internal diagnosis before coding):
   - **(a) Place**: country, building, season, hour, weather (inferred from game names/comments).
   - **(b) Photo reference**: lens, light direction, what is wet, dusty, or old.
   - **(c) Screen composition**: what fills the picture, in percent of screen, biggest first.
   - **(d) Biggest giveaway**: what makes it look fake first.

4. **Choose 25 to 35 of the 100 upgrades** from [references/upgrades.md](./references/upgrades.md) (start sets are in Part 1). Work down list (c): the element filling the most screen gets the most work. Always include:
   - The hero (car, hands, back of player, etc.)
   - One light upgrade
   - One sky or darkness upgrade
   - The biggest surface
   - One upgrade that adds many small things
   - One for the air (fog/haze/dust)
   - The camera (`Look`)
   - One for sound (WebAudio)
   *(Twenty finished well beat forty half-done.)*

5. **Build one big first version, then look.** Integrate the chosen upgrades in this order:
   `light and sky` -> `big surfaces` -> `shapes (hero first)` -> `many small things` -> `wet and glass` -> `people` -> `air` -> `camera` -> `movement` -> `sound`.
   Run it, take the same screenshots as step 2, clear all console errors, and save a copy. Any upgrade that makes the picture worse is fixed once, otherwise removed.

6. **Look and fix — at least five rounds.** Each round: capture screenshots, measure, inspect, fix, save a copy.
   - **Measure**: Run `look.check(hero)` in the live page (start screen, against the sun, typical moment) for every hero (`{ person: true }` for people, `{ night: true }` for dark games). It must return `ok` everywhere before handover.
   - **Inspect hero 3x**: Crop and zoom 3x on the hero from the main gameplay camera. Check for bright/dark bands on metal, proper shoes, no round blobs, smears, holes, or clipping.
   - **The stranger test**: Shrink the screenshot to phone size and ask: *Would a stranger scrolling past think this is a big studio game?* Fix the #1 giveaway, then re-check. Usual suspects in order:
     1. Large areas with no detail
     2. Boxes and perfectly straight edges
     3. Everything equally sharp, clean, and lit
     4. Floating objects (no contact shade)
     5. Empty middle distance
     6. Hard-line horizon
     7. Wrong object scale
     8. Repeating textures
     9. Milky/flat contrast
     10. Excess bloom/glow
   - Every kept primitive (box, cone, sphere, cylinder) must be replaced or covered (angular designs keep their outline and use upgrades `60` and `40`). Do one final round dedicated to the hero alone.

7. **Verify it is still the same game.** Same rules, controls, goal, speed, camera position, UI text, and code hooks (`window.game`, etc.). Play from start to finish once. Zero console errors. At least **50 FPS** at target play size; if slower, dial back in order: shadow map size -> number of small things -> `steps` in `Look` -> pixel ratio (never > 2; 1.5 is enough). Add automatic quality step-down (upgrade `90`).

8. **Hand it over.** Bundle into a single double-clickable HTML file using `node kit/one.mjs index.html <game>-realistic.html` next to the original. Reply with at most six plain lines: what changed in everyday words, upgrade numbers used, frame rate, what still looks weakest, and one before/after picture. Offer one next step.

---

## Core Realism Rules

- **Metres**: `1 unit = 1 metre`. Door `2.0 x 0.9`, person `1.75`, car `4.4 x 1.85 x 1.3`, lane `3.2`, kerb `0.12`, table `0.74`, room `2.8` high, street lamp `6-8`, tree `6-20`. Fix scale before beauty, never moving game-logic bounds (walls, lanes, hitboxes).
- **One strong light, everything else weak**: Every frame needs a bright side and a dark side.
- **Real colours are dull**: Grass `#4b5a2e`, sunlit asphalt `#5a5a58`. Nothing natural above 60% saturation. Tint scans rather than painting over them.
- **Target brightness** (mean pixel luminance `0..1`): day `0.35-0.50`, evening `0.30-0.45`, night/torch `0.05-0.16`. Under 1% pure white; darkest corner near black.
- **Hero & foreground readability**: Day/evening hero mean `>= 0.22`, brightest parts `>= 0.48`, darkest `<= 0.16`, ground in front `>= 0.16`. `look.check(hero)` enforces this.
- **Glow is for lamps only**: White paint must never bloom.
- **Black stays black**: Even against the sun or in haze, the hero keeps a true dark part. Avoid a pale veil over near objects.
- **Water, dirt, and paint belong to the ground**: Never lay them on top as separate patches with outlines.
- **Nothing is clean, new, straight, or evenly spaced**: Rotate, scale, lean, and tint every copy slightly.
- **No brands, real logos, or known characters**: Keep user shapes if recognizable, but omit names/badges.
- **No blood or gore** unless already in the game.

## Other Engines

For plain 2D Canvas, Unity, Godot, Unreal, or Roblox, the JS kit does not run and is untested. The method, proportions, and upgrade targets in [references/upgrades.md](./references/upgrades.md) still apply using the target engine's native sky, PBR material, and post-processing tools; inform the user that the path is untested.
