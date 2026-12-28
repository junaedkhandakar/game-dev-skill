// AUDIO: zero-asset procedural WebAudio kit (upgrades 91 to 99). Auto-unlocks on first gesture, master capped at 0.5.
export class AudioKit {
  constructor({ master = .5 } = {}) {
    this.ctx = null; this.master = null; this.level = Math.min(.5, master); this.muted = false; this._noise = null; this._ready = [];
    const unlock = () => { this.init(); if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); };
    for (const e of ['pointerdown', 'keydown', 'touchstart']) window.addEventListener(e, unlock, { passive: true });
    document.addEventListener('visibilitychange', () => { if (!this.ctx) return; document.hidden ? this.ctx.suspend() : (!this.muted && this.ctx.resume()); });
  }
  init() {
    if (this.ctx) return this.ctx;
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
    this.ctx = new AC(); this.master = this.ctx.createGain(); this.master.gain.value = this.muted ? 0 : this.level; this.master.connect(this.ctx.destination);
    const len = this.ctx.sampleRate * 2, b = this.ctx.createBuffer(1, len, this.ctx.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1; this._noise = b;
    while (this._ready.length) this._ready.shift()(this.ctx); return this.ctx;
  }
  onReady(fn) { this.ctx ? fn(this.ctx) : this._ready.push(fn); }
  setMuted(m) { this.muted = !!m; if (this.master) this.master.gain.setTargetAtTime(this.muted ? 0 : this.level, this.ctx.currentTime, .04); }
  noiseNode() { const s = this.ctx.createBufferSource(); s.buffer = this._noise; s.loop = true; return s; }
  reverb(seconds = 1.8, decay = 2.6) {
    const c = this.init(), len = (c.sampleRate * seconds) | 0, b = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = b.getChannelData(ch); let lp = 0; for (let i = 0; i < len; i++) { const t = 1 - i / len, w = (Math.random() * 2 - 1) * Math.pow(t, decay); lp += (w - lp) * (.15 + .85 * t); d[i] = lp; } }
    const conv = c.createConvolver(); conv.buffer = b; return conv;
  }
  // 91. 5-gear engine (or electric whine)
  engine({ gears = 5, electric = false, maxSpeed = 55 } = {}) {
    let gear = 1, shiftT = 0, rpm = 900, active = false, nodes = null;
    const setup = (c) => {
      if (nodes) return; active = true;
      const out = c.createGain(); out.gain.value = .22; out.connect(this.master);
      const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 450; lp.Q.value = 2.2;
      const shaper = c.createWaveShaper(), curve = new Float32Array(256);
      for (let i = 0; i < 256; i++) { const x = i / 128 - 1; curve[i] = Math.tanh(x * 2.4); } shaper.curve = curve;
      shaper.connect(lp); lp.connect(out);
      const oscs = (electric ? [1, 2] : [1, 1.008, .5, .497]).map((m) => { const o = c.createOscillator(); o.type = electric ? 'triangle' : 'sawtooth'; o.frequency.value = 60 * m; const g = c.createGain(); g.gain.value = electric ? .25 : .18; o.connect(g); g.connect(shaper); o.start(); return [o, m]; });
      const nz = this.noiseNode(), nf = c.createBiquadFilter(), ng = c.createGain(); nf.type = 'bandpass'; nf.frequency.value = 900; ng.gain.value = .02; nz.connect(nf); nf.connect(ng); ng.connect(out); nz.start();
      nodes = { out, lp, oscs, nz, ng };
    };
    this.onReady(setup);
    return {
      update: (speed = 0, throttle = 0, dt = .016) => {
        if (!active || !this.ctx) return; const t = this.ctx.currentTime, v = Math.abs(speed), norm = Math.min(1, v / maxSpeed);
        if (electric) { const f = 400 + norm * 1600; for (const [o, m] of nodes.oscs) o.frequency.setTargetAtTime(f * m, t, .04); nodes.lp.frequency.setTargetAtTime(600 + norm * 2400, t, .05); nodes.out.gain.setTargetAtTime(.04 + norm * .14 + throttle * .05, t, .05); return; }
        const step = maxSpeed / gears, wantGear = Math.max(1, Math.min(gears, Math.floor(v / step) + 1));
        if (wantGear > gear && shiftT <= 0) { gear = wantGear; shiftT = .18; rpm *= .6; } else if (wantGear < gear && v < (gear - 1) * step * .82) gear = wantGear;
        shiftT = Math.max(0, shiftT - dt); const cut = shiftT > 0 ? 0 : throttle;
        const targetRpm = 850 + ((v - (gear - 1) * step * .55) / (step * 1.15)) * 5200 + cut * 500;
        rpm += (Math.max(800, Math.min(7200, targetRpm)) - rpm) * Math.min(1, dt * 10);
        const fire = (rpm / 60) * 2; for (const [o, m] of nodes.oscs) o.frequency.setTargetAtTime(Math.max(25, fire * m), t, .03);
        nodes.lp.frequency.setTargetAtTime(300 + cut * 2200 + (rpm / 7200) * 600, t, .05); nodes.ng.gain.setTargetAtTime(.01 + cut * .05, t, .05); nodes.out.gain.setTargetAtTime(.10 + cut * .14, t, .05);
      },
      stop: () => { if (!nodes) return; nodes.oscs.forEach(([o]) => o.stop()); nodes.nz.stop(); nodes = null; active = false; }
    };
  }
  // 92. Wind and tyres (with wet hiss and drift squeal)
  windAndTyres() {
    let n = null;
    this.onReady((c) => {
      const mk = (type, freq, q) => { const s = this.noiseNode(), f = c.createBiquadFilter(), g = c.createGain(); f.type = type; f.frequency.value = freq; f.Q.value = q; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(this.master); s.start(); return { s, f, g }; };
      const wind = mk('bandpass', 420, .8), tyre = mk('bandpass', 220, .7), wet = mk('highpass', 1800, .5);
      const sqG = c.createGain(); sqG.gain.value = 0; sqG.connect(this.master);
      const sq = [880, 932].map((fr) => { const o = c.createOscillator(); o.type = 'sine'; o.frequency.value = fr; o.connect(sqG); o.start(); return o; });
      n = { wind, tyre, wet, sqG, sq };
    });
    return {
      update: (speed = 0, slip = 0, wetness = 0) => {
        if (!n || !this.ctx) return; const t = this.ctx.currentTime, k = Math.min(1, Math.abs(speed) / 45), k2 = k * k;
        n.wind.f.frequency.setTargetAtTime(300 + k * 600, t, .08); n.wind.g.gain.setTargetAtTime(k2 * .22, t, .08);
        n.tyre.f.frequency.setTargetAtTime(120 + k * 280, t, .06); n.tyre.g.gain.setTargetAtTime(k * .16, t, .06);
        n.wet.g.gain.setTargetAtTime(k2 * wetness * .14, t, .08);
        const s = Math.max(0, Math.min(1, (slip - .2) * 1.4)) * (k > .08 ? 1 : 0);
        n.sqG.gain.setTargetAtTime(s * .09, t, .04);
      }
    };
  }
  // 93, 94, 96, 99. Air of the place (outdoor, indoor, coast, horror)
  ambience({ type = 'outdoor' } = {}) {
    let nodes = null, timer = null;
    this.onReady((c) => {
      const out = c.createGain(); out.gain.value = .18;
      if (type === 'indoor') { const rv = this.reverb(2.0, 2.8), dry = c.createGain(), wet = c.createGain(); dry.gain.value = .75; wet.gain.value = .25; out.connect(dry); out.connect(rv); rv.connect(wet); dry.connect(this.master); wet.connect(this.master); } else out.connect(this.master);
      const near = this.noiseNode(), nf = c.createBiquadFilter(), ng = c.createGain(); nf.type = 'bandpass'; nf.frequency.value = type === 'indoor' ? 140 : 340; nf.Q.value = 1.2; ng.gain.value = type === 'horror' ? .06 : .14;
      const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = type === 'coast' ? .12 : .07; lg.gain.value = type === 'coast' ? 180 : 90; lfo.connect(lg); lg.connect(nf.frequency); lfo.start();
      near.connect(nf); nf.connect(ng); ng.connect(out); near.start();
      const far = this.noiseNode(), ff = c.createBiquadFilter(), fg = c.createGain(); ff.type = 'lowpass'; ff.frequency.value = type === 'coast' ? 600 : 220; fg.gain.value = type === 'horror' ? .08 : .10;
      far.connect(ff); ff.connect(fg); fg.connect(out); far.start();
      let hum = null; if (type === 'indoor' || type === 'horror') { hum = c.createOscillator(); hum.type = 'sine'; hum.frequency.value = type === 'horror' ? 45 : 50; const hg = c.createGain(); hg.gain.value = type === 'horror' ? .07 : .03; hum.connect(hg); hg.connect(out); hum.start(); }
      nodes = { out, near, far, lfo, hum };
      const ping = () => {
        if (!nodes || document.hidden) return; const t = c.currentTime, o = c.createOscillator(), g = c.createGain(), p = c.createStereoPanner();
        p.pan.value = Math.random() * 1.6 - .8; o.type = 'sine'; o.frequency.setValueAtTime(type === 'indoor' ? 120 + Math.random() * 80 : 700 + Math.random() * 600, t); o.frequency.exponentialRampToValueAtTime(type === 'indoor' ? 60 : 420, t + .18);
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.035, t + .015); g.gain.exponentialRampToValueAtTime(.0001, t + .22);
        o.connect(g); g.connect(p); p.connect(out); o.start(t); o.stop(t + .24);
        timer = setTimeout(ping, (9 + Math.random() * 22) * 1000);
      };
      timer = setTimeout(ping, (6 + Math.random() * 10) * 1000);
    });
    return {
      fadeTo: (v, sec = 1.2) => { if (nodes && this.ctx) nodes.out.gain.setTargetAtTime(v, this.ctx.currentTime, sec * .33); },
      stop: () => { clearTimeout(timer); if (!nodes) return; nodes.near.stop(); nodes.far.stop(); nodes.lfo.stop(); nodes.hum && nodes.hum.stop(); nodes = null; }
    };
  }
  // 97. Footsteps per surface
  footsteps() {
    return {
      step: (surface = 'asphalt', running = false) => {
        const c = this.ctx; if (!c || this.muted) return; const t = c.currentTime, pitch = .92 + Math.random() * .16, vol = (running ? .24 : .14) * (.8 + Math.random() * .4);
        const s = this.noiseNode(), f = c.createBiquadFilter(), g = c.createGain();
        const cfg = { asphalt: ['bandpass', 1400, 1.5, .05], gravel: ['bandpass', 2400, .9, .11], grass: ['highpass', 1800, .5, .09], wood: ['lowpass', 380, 2.0, .07], water: ['bandpass', 950, .7, .16] }[surface] || ['bandpass', 1200, 1, .06];
        f.type = cfg[0]; f.frequency.value = cfg[1] * pitch; f.Q.value = cfg[2];
        g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .008); g.gain.exponentialRampToValueAtTime(.0001, t + cfg[3]);
        s.connect(f); f.connect(g); g.connect(this.master); s.start(t); s.stop(t + cfg[3] + .02);
        if (surface === 'wood' || surface === 'asphalt') { const th = c.createOscillator(), tg = c.createGain(); th.frequency.setValueAtTime((surface === 'wood' ? 125 : 95) * pitch, t); th.frequency.exponentialRampToValueAtTime(45, t + .05); tg.gain.setValueAtTime(vol * .7, t); tg.gain.exponentialRampToValueAtTime(.0001, t + .06); th.connect(tg); tg.connect(this.master); th.start(t); th.stop(t + .07); }
      }
    };
  }
}
