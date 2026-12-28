// QUALITY: automatic performance step-down for slow machines (upgrade 90).
// Measures 90 frames; under 45 FPS steps down in order: DPR 1.5 -> 1.25 -> shadow map 1024 -> Look steps 8 -> half small props -> DPR 1.
export class QualityMonitor {
  constructor(renderer, look, sun = null, { targetFps = 45, windowFrames = 90, onDrop = null } = {}) {
    Object.assign(this, { renderer, look, sun, targetFps, windowFrames, onDrop, level: 0, fps: 60, frames: 0, start: 0, recoveries: 0 });
  }
  tick(now = performance.now()) {
    if (!this.start) { this.start = now; return this.level; }
    if (++this.frames < this.windowFrames) return this.level;
    const elapsed = (now - this.start) * .001; this.fps = Math.round(this.frames / Math.max(.001, elapsed));
    this.frames = 0; this.start = now;
    if (this.fps < this.targetFps && this.level < 6) this.apply(++this.level);
    else if (this.fps > 57 && this.level > 0 && this.recoveries < 1) { this.recoveries++; this.apply(--this.level); }
    return this.level;
  }
  apply(lvl) {
    const r = this.renderer, dpr = window.devicePixelRatio || 1;
    if (lvl === 0) r.setPixelRatio(Math.min(dpr, 2));
    if (lvl === 1) r.setPixelRatio(Math.min(dpr, 1.5));
    if (lvl === 2) r.setPixelRatio(Math.min(dpr, 1.25));
    if (lvl === 3 && this.sun && this.sun.shadow) {
      this.sun.shadow.mapSize.set(1024, 1024);
      if (this.sun.shadow.map) { this.sun.shadow.map.dispose(); this.sun.shadow.map = null; }
    }
    if (lvl === 4 && this.look) { this.look.o.steps = 8; this.look.mHalf.defines.STEPS = 8; this.look.mHalf.needsUpdate = true; }
    if (lvl === 5 && this.onDrop) this.onDrop(.5);
    if (lvl === 6) r.setPixelRatio(1);
  }
}
