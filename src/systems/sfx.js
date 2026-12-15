// Procedural sound effects via WebAudio: no audio files needed.
class Sfx {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.enabled = true;
    this.lastPlayed = {};
  }

  init() {
    if (this.ctx) return;
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.35;
    this.master.connect(this.ctx.destination);
    this.noiseBuffer = this.makeNoise();
  }

  unlock() {
    this.init();
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  }

  setEnabled(on) {
    this.enabled = on;
    if (this.master) this.master.gain.value = on ? 0.35 : 0;
  }

  makeNoise() {
    const len = this.ctx.sampleRate * 1.0;
    const buf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    return buf;
  }

  // Rate-limit identical sounds to avoid clipping when many fire on the same frame.
  gate(name, ms) {
    const now = performance.now();
    if (this.lastPlayed[name] && now - this.lastPlayed[name] < ms) return false;
    this.lastPlayed[name] = now;
    return true;
  }

  tone({ type = 'square', freq = 440, end = freq, dur = 0.1, vol = 0.3, delay = 0, curve = 'exp' }) {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime + delay;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type;
    o.frequency.setValueAtTime(freq, t);
    if (curve === 'exp') o.frequency.exponentialRampToValueAtTime(Math.max(20, end), t + dur);
    else o.frequency.linearRampToValueAtTime(end, t + dur);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    o.connect(g);
    g.connect(this.master);
    o.start(t);
    o.stop(t + dur + 0.02);
  }

  noise({ dur = 0.2, vol = 0.3, freq = 1000, q = 1, type = 'lowpass', delay = 0, end }) {
    if (!this.ctx || !this.enabled) return;
    const t = this.ctx.currentTime + delay;
    const src = this.ctx.createBufferSource();
    src.buffer = this.noiseBuffer;
    const f = this.ctx.createBiquadFilter();
    f.type = type;
    f.frequency.setValueAtTime(freq, t);
    if (end) f.frequency.exponentialRampToValueAtTime(Math.max(40, end), t + dur);
    f.Q.value = q;
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + dur);
    src.connect(f);
    f.connect(g);
    g.connect(this.master);
    src.start(t);
    src.stop(t + dur + 0.02);
  }

  play(name) {
    if (!this.ctx || !this.enabled) return;
    switch (name) {
      case 'shoot':
        if (!this.gate(name, 40)) return;
        this.noise({ dur: 0.08, vol: 0.25, freq: 2200, end: 400 });
        this.tone({ type: 'square', freq: 520, end: 160, dur: 0.07, vol: 0.12 });
        break;
      case 'shoot_heavy':
        if (!this.gate(name, 60)) return;
        this.noise({ dur: 0.16, vol: 0.35, freq: 1400, end: 200 });
        this.tone({ type: 'sawtooth', freq: 240, end: 60, dur: 0.14, vol: 0.2 });
        break;
      case 'flame':
        if (!this.gate(name, 90)) return;
        this.noise({ dur: 0.18, vol: 0.12, freq: 900, q: 0.6 });
        break;
      case 'eshoot':
        if (!this.gate(name, 50)) return;
        this.noise({ dur: 0.07, vol: 0.14, freq: 1600, end: 500 });
        this.tone({ type: 'square', freq: 330, end: 120, dur: 0.06, vol: 0.08 });
        break;
      case 'hit':
        if (!this.gate(name, 30)) return;
        this.tone({ type: 'square', freq: 200, end: 90, dur: 0.06, vol: 0.14 });
        break;
      case 'hurt':
        this.tone({ type: 'sawtooth', freq: 180, end: 50, dur: 0.25, vol: 0.3 });
        this.noise({ dur: 0.2, vol: 0.2, freq: 600 });
        break;
      case 'explode':
        if (!this.gate(name, 60)) return;
        this.noise({ dur: 0.5, vol: 0.5, freq: 700, end: 60 });
        this.tone({ type: 'triangle', freq: 90, end: 30, dur: 0.4, vol: 0.4 });
        break;
      case 'pickup':
        this.tone({ type: 'square', freq: 660, end: 990, dur: 0.08, vol: 0.15, curve: 'lin' });
        this.tone({ type: 'square', freq: 990, end: 1320, dur: 0.1, vol: 0.12, delay: 0.07, curve: 'lin' });
        break;
      case 'coin':
        this.tone({ type: 'square', freq: 1046, end: 1046, dur: 0.05, vol: 0.12 });
        this.tone({ type: 'square', freq: 1568, end: 1568, dur: 0.12, vol: 0.12, delay: 0.05 });
        break;
      case 'heal':
        [523, 659, 784, 1046].forEach((f, i) => this.tone({ type: 'triangle', freq: f, end: f, dur: 0.12, vol: 0.18, delay: i * 0.07 }));
        break;
      case 'item':
        [392, 523, 659, 784, 1046].forEach((f, i) => this.tone({ type: 'square', freq: f, end: f, dur: 0.16, vol: 0.14, delay: i * 0.08 }));
        break;
      case 'door':
        this.noise({ dur: 0.18, vol: 0.3, freq: 300, end: 80 });
        this.tone({ type: 'triangle', freq: 120, end: 60, dur: 0.15, vol: 0.2 });
        break;
      case 'lock':
        this.tone({ type: 'square', freq: 140, end: 70, dur: 0.18, vol: 0.25 });
        this.noise({ dur: 0.12, vol: 0.25, freq: 400 });
        break;
      case 'roar':
        this.tone({ type: 'sawtooth', freq: 60, end: 140, dur: 0.6, vol: 0.4, curve: 'lin' });
        this.tone({ type: 'sawtooth', freq: 90, end: 50, dur: 0.9, vol: 0.3, delay: 0.3 });
        this.noise({ dur: 0.8, vol: 0.25, freq: 300, end: 100 });
        break;
      case 'death':
        this.tone({ type: 'sawtooth', freq: 300, end: 40, dur: 0.9, vol: 0.35 });
        this.noise({ dur: 0.7, vol: 0.3, freq: 800, end: 100 });
        break;
      case 'dash':
        this.noise({ dur: 0.18, vol: 0.25, freq: 400, end: 2500, type: 'bandpass', q: 2 });
        break;
      case 'grenade':
        this.tone({ type: 'triangle', freq: 500, end: 900, dur: 0.15, vol: 0.15, curve: 'lin' });
        break;
      case 'ui':
        this.tone({ type: 'square', freq: 880, end: 880, dur: 0.04, vol: 0.1 });
        break;
      case 'select':
        this.tone({ type: 'square', freq: 660, end: 660, dur: 0.06, vol: 0.12 });
        this.tone({ type: 'square', freq: 1320, end: 1320, dur: 0.1, vol: 0.12, delay: 0.06 });
        break;
      case 'deny':
        this.tone({ type: 'square', freq: 200, end: 150, dur: 0.15, vol: 0.15 });
        break;
      case 'unlock':
        [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone({ type: 'triangle', freq: f, end: f, dur: 0.2, vol: 0.2, delay: i * 0.09 }));
        break;
      case 'victory':
        [523, 523, 523, 659, 784, 1046].forEach((f, i) => this.tone({ type: 'square', freq: f, end: f, dur: i === 5 ? 0.6 : 0.14, vol: 0.18, delay: i * 0.14 }));
        break;
      case 'sniper_aim':
        this.tone({ type: 'sine', freq: 1200, end: 1200, dur: 0.08, vol: 0.08 });
        break;
      case 'descend':
        this.noise({ dur: 0.6, vol: 0.3, freq: 500, end: 60 });
        this.tone({ type: 'triangle', freq: 220, end: 55, dur: 0.6, vol: 0.25 });
        break;
      case 'buy':
        [784, 1046, 1318].forEach((f, i) => this.tone({ type: 'square', freq: f, end: f, dur: 0.1, vol: 0.14, delay: i * 0.06 }));
        break;
      default:
        break;
    }
  }
}

export const sfx = new Sfx();
