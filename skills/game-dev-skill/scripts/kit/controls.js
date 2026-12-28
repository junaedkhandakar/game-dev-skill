// CONTROLS: unified desktop + mobile (540x960) input and spring-damped chase camera (upgrades 85 & 98).
import * as THREE from 'three';

export class Input {
  constructor({ touch = 'auto', actions = ['jump', 'brake'] } = {}) {
    this.keys = new Set(); this.actions = Object.fromEntries(actions.map((a) => [a, false])); this.tx = 0; this.ty = 0;
    this.isTouch = touch === true || (touch === 'auto' && ('ontouchstart' in window || navigator.maxTouchPoints > 0));
    this._kd = (e) => { this.keys.add(e.code); this._syncKey(e.code, true); };
    this._ku = (e) => { this.keys.delete(e.code); this._syncKey(e.code, false); };
    window.addEventListener('keydown', this._kd); window.addEventListener('keyup', this._ku);
    window.addEventListener('blur', () => { this.keys.clear(); this.tx = this.ty = 0; for (const k in this.actions) this.actions[k] = false; });
    if (this.isTouch) this._mountTouch(actions);
  }
  _syncKey(code, v) {
    if (code === 'Space' && 'jump' in this.actions) this.actions.jump = v;
    if ((code === 'ShiftLeft' || code === 'ShiftRight') && 'brake' in this.actions) this.actions.brake = v;
  }
  get x() { return Math.max(-1, Math.min(1, (this.keys.has('KeyD') || this.keys.has('ArrowRight') ? 1 : 0) - (this.keys.has('KeyA') || this.keys.has('ArrowLeft') ? 1 : 0) + this.tx)); }
  get y() { return Math.max(-1, Math.min(1, (this.keys.has('KeyW') || this.keys.has('ArrowUp') ? 1 : 0) - (this.keys.has('KeyS') || this.keys.has('ArrowDown') ? 1 : 0) + this.ty)); }
  _mountTouch(actions) {
    const ui = this._ui = document.createElement('div');
    ui.style.cssText = 'position:fixed;inset:0;pointer-events:none;z-index:20;user-select:none;-webkit-user-select:none;touch-action:none;';
    const pad = document.createElement('div'); pad.style.cssText = 'position:absolute;left:18px;bottom:22px;width:116px;height:116px;border-radius:50%;border:1px solid rgba(255,255,255,.28);background:rgba(0,0,0,.18);pointer-events:auto;';
    const knob = document.createElement('div'); knob.style.cssText = 'position:absolute;left:38px;top:38px;width:40px;height:40px;border-radius:50%;background:rgba(255,255,255,.45);'; pad.appendChild(knob); ui.appendChild(pad);
    let pid = null, cx = 0, cy = 0;
    pad.addEventListener('pointerdown', (e) => { pid = e.pointerId; pad.setPointerCapture(pid); const r = pad.getBoundingClientRect(); cx = r.left + r.width / 2; cy = r.top + r.height / 2; });
    pad.addEventListener('pointermove', (e) => { if (e.pointerId !== pid) return; const dx = e.clientX - cx, dy = e.clientY - cy, d = Math.hypot(dx, dy), m = 42, k = d > m ? m / d : 1; this.tx = (dx * k) / m; this.ty = -(dy * k) / m; knob.style.transform = `translate(${dx * k}px,${dy * k}px)`; });
    const reset = (e) => { if (e.pointerId !== pid) return; pid = null; this.tx = this.ty = 0; knob.style.transform = ''; };
    pad.addEventListener('pointerup', reset); pad.addEventListener('pointercancel', reset);
    actions.forEach((name, i) => {
      const b = document.createElement('button'); b.textContent = name.toUpperCase();
      b.style.cssText = `position:absolute;right:${20 + i * 74}px;bottom:34px;width:62px;height:62px;border-radius:50%;border:1px solid rgba(255,255,255,.32);background:rgba(0,0,0,.22);color:rgba(255,255,255,.85);font:600 11px system-ui;letter-spacing:.04em;pointer-events:auto;`;
      b.addEventListener('pointerdown', () => { this.actions[name] = true; b.style.background = 'rgba(255,255,255,.28)'; });
      const off = () => { this.actions[name] = false; b.style.background = 'rgba(0,0,0,.22)'; };
      b.addEventListener('pointerup', off); b.addEventListener('pointercancel', off); ui.appendChild(b);
    });
    document.body.appendChild(ui);
  }
  dispose() { window.removeEventListener('keydown', this._kd); window.removeEventListener('keyup', this._ku); this._ui && this._ui.remove(); }
}

export class SpringCamera {
  constructor(camera, { posLag = .15, lookLag = .08, roll = .028, noise = .0022 } = {}) {
    Object.assign(this, { camera, posLag, lookLag, roll, noise, pos: camera.position.clone(), look: new THREE.Vector3(), curRoll: 0, kickV: 0, t: 0, ready: false });
  }
  kick(amount = .04) { this.kickV = Math.max(this.kickV, amount); if (navigator.vibrate) navigator.vibrate(30); }
  update(goalPos, goalLook, dt = .016, { steer = 0, speed = 0, rough = 0 } = {}) {
    this.t += dt;
    if (!this.ready) { this.pos.copy(goalPos); this.look.copy(goalLook); this.ready = true; }
    const kp = 1 - Math.exp(-dt / Math.max(.005, this.posLag)), kl = 1 - Math.exp(-dt / Math.max(.005, this.lookLag));
    this.pos.lerp(goalPos, kp); this.look.lerp(goalLook, kl);
    const amp = this.noise * (1 + Math.min(2, speed * .04) + rough * 3) + this.kickV;
    this.kickV *= Math.exp(-dt * 14);
    this.camera.position.set(this.pos.x + Math.sin(this.t * 11.3) * amp, this.pos.y + Math.cos(this.t * 14.7) * amp, this.pos.z);
    this.camera.lookAt(this.look);
    this.curRoll += (-steer * this.roll - this.curRoll) * Math.min(1, dt * 8);
    this.camera.rotateZ(this.curRoll);
  }
}
