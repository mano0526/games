// ===== 11_audio.js : 効果音と音楽（すべてその場で合成） =====
const audio = {
  pit: 1, ctx: null, master: null, sfxG: null, musG: null, rev: null, noiseBuf: null, last: {},
  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume(); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
      const c = this.ctx = new AC();
      this.master = c.createGain(); this.master.connect(c.destination);
      this.sfxG = c.createGain(); this.sfxG.connect(this.master);
      this.musG = c.createGain(); this.musG.connect(this.master);
      const len = c.sampleRate * 2, nb = c.createBuffer(1, len, c.sampleRate), d = nb.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.noiseBuf = nb;
      // 残響
      const rl = Math.floor(c.sampleRate * 2.4), ib = c.createBuffer(2, rl, c.sampleRate);
      for (let ch = 0; ch < 2; ch++) { const dd = ib.getChannelData(ch); for (let i = 0; i < rl; i++) dd[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / rl, 2.6); }
      this.rev = c.createConvolver(); this.rev.buffer = ib;
      const rg = c.createGain(); rg.gain.value = 0.42; this.rev.connect(rg); rg.connect(this.musG);
      this.setVolumes();
    } catch (e) { this.ctx = null; }
  },
  setVolumes() { if (!this.ctx) return; const m = settings.master / 10; this.sfxG.gain.value = settings.sfx / 10 * 0.9 * m; this.musG.gain.value = settings.music / 10 * 0.8 * m; },
  out(pan) {
    if (!pan || !this.ctx.createStereoPanner) return this.sfxG;
    const p = this.ctx.createStereoPanner(); p.pan.value = clamp(pan, -1, 1); p.connect(this.sfxG); return p;
  },
  // 雨の音（鳴りっぱなしの ざあざあ）。vol 0〜1、inside＝屋根の下（こもった音）
  rain(vol, inside) {
    if (!this.ctx || !this.noiseBuf) return;
    if (!this.rainN) {
      if (vol <= 0) return;
      const c = this.ctx, s = c.createBufferSource(); s.buffer = this.noiseBuf; s.loop = true;
      const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 2400; f.Q.value = 0.35;
      const g = c.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(this.sfxG); s.start();
      this.rainN = { f, g };
    }
    const t = this.ctx.currentTime;
    this.rainN.g.gain.setTargetAtTime(vol * 0.16, t, 0.4); this.rainN.f.frequency.setTargetAtTime(inside ? 700 : 2400, t, 0.4);
  },
  noise(t, dur, type, f0, f1, q, vol, dst, attack) {
    const c = this.ctx, s = c.createBufferSource(); s.buffer = this.noiseBuf; s.loop = true;
    const f = c.createBiquadFilter(); f.type = type; f.Q.value = q || 0.8;
    f.frequency.setValueAtTime(Math.max(30, f0), t); if (f1 && f1 !== f0) f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + (attack || 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dst); s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.02);
  },
  tone(t, dur, type, f0, f1, vol, dst, attack, vib) {
    const c = this.ctx, o = c.createOscillator(); o.type = type;
    o.frequency.setValueAtTime(Math.max(20, f0), t); if (f1 && f1 !== f0) o.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t + dur);
    if (vib) { const l = c.createOscillator(), lg = c.createGain(); l.frequency.value = vib[0]; lg.gain.value = vib[1]; l.connect(lg); lg.connect(o.frequency); l.start(t); l.stop(t + dur + 0.02); }
    const g = c.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(vol, t + (attack || 0.004)); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dst); o.start(t); o.stop(t + dur + 0.02);
  },
  play(name, vol, pan) {
    const c = this.ctx; if (!c || c.state !== 'running' || vol <= 0.01 || settings.sfx <= 0 || settings.master <= 0) return;
    const now = c.currentTime;
    if (this.last[name] && now - this.last[name] < 0.035) return;
    this.last[name] = now;
    const d = this.out(pan), t = now + 0.002, N = (dur, type, f0, f1, q, v, at, dt) => this.noise(t + (dt || 0), dur, type, f0, f1, q, v * vol, d, at), T = (dur, type, f0, f1, v, at, vib, dt) => this.tone(t + (dt || 0), dur, type, f0, f1, v * vol, d, at, vib);
    const r = (0.92 + Math.random() * 0.16) * this.pit;
    const us = name.indexOf('_'), head = us > 0 ? name.slice(0, us) : name, mat = us > 0 ? name.slice(us + 1) : '';
    if (head === 'dig' || head === 'break' || head === 'place' || head === 'step') {
      const k = head === 'break' ? 1.6 : head === 'step' ? 0.5 : 1, L = head === 'break' ? 2.2 : head === 'place' ? 1.3 : 1, p = (head === 'place' ? 0.8 : head === 'break' ? 0.85 : 1) * r;
      switch (mat) {
        case 'wood': T(0.07 * L, 'triangle', 230 * p, 130 * p, 0.5 * k); N(0.05 * L, 'lowpass', 1400 * p, 600, 1, 0.3 * k); break;
        case 'grass': case 'leaf': N(0.08 * L, 'highpass', 2200 * p, 3200, 0.7, 0.22 * k); N(0.06 * L, 'bandpass', 700 * p, 400, 1, 0.2 * k); break;
        case 'dirt': N(0.09 * L, 'lowpass', 800 * p, 300, 0.8, 0.5 * k); break;
        case 'sand': N(0.1 * L, 'bandpass', 3200 * p, 2000, 0.6, 0.3 * k); break;
        case 'gravel': N(0.1 * L, 'bandpass', 1600 * p, 800, 0.8, 0.4 * k); N(0.03, 'highpass', 4000, 4000, 1, 0.15 * k, 0.002, 0.03); break;
        case 'glass': T(0.06 * L, 'sine', 2300 * p, 1900 * p, 0.25 * k); N(0.07 * L, 'highpass', 5200, 6000, 1, 0.25 * k); if (head === 'break') for (let i = 0; i < 5; i++) T(0.12, 'sine', 1800 + Math.random() * 2600, 0, 0.14, 0.002, null, Math.random() * 0.12); break;
        case 'cloth': N(0.08 * L, 'lowpass', 520 * p, 260, 0.8, 0.45 * k); break;
        case 'snow': N(0.08 * L, 'bandpass', 3800 * p, 2600, 0.5, 0.2 * k); break;
        case 'metal': T(0.1 * L, 'square', 880 * p, 860 * p, 0.14 * k); T(0.16 * L, 'sine', 2400 * p, 2380 * p, 0.14 * k); break;
        case 'water': N(0.2, 'bandpass', 900, 400, 1, 0.3 * k); break;
        default: N(0.07 * L, 'bandpass', 950 * p, 520, 1.2, 0.5 * k); T(0.05 * L, 'sine', 170 * p, 90, 0.35 * k);
      }
      return;
    }
    if (head === 'say' || head === 'hurt' || head === 'die') {
      const p = (head === 'hurt' ? 1.25 : head === 'die' ? 0.8 : 1) * r, L = head === 'die' ? 1.6 : head === 'hurt' ? 0.7 : 1, v = head === 'say' ? 0.5 : 0.8;
      switch (mat) {
        case 'sheep': T(0.38 * L, 'sawtooth', 430 * p, 370 * p, 0.16 * v, 0.03, [28, 26]); N(0.3 * L, 'bandpass', 1300, 1100, 2, 0.08 * v, 0.05); break;
        case 'sakana': if (head !== 'say') N(0.09, 'bandpass', 900 * p, 500, 2, 0.4 * v, 0.004); break;
        case 'utsubo': N(0.25 * L, 'bandpass', 420 * p, 180, 3, 0.7 * v, 0.02); T(0.2 * L, 'sawtooth', 95 * p, 60, 0.12 * v, 0.02); break;
        case 'pig': T(0.11 * L, 'square', 170 * p, 120 * p, 0.2 * v); T(0.13 * L, 'square', 190 * p, 110 * p, 0.2 * v, 0.004, null, 0.14 * L); N(0.25 * L, 'lowpass', 500, 300, 1, 0.12 * v); break;
        case 'cow': T(0.7 * L, 'sawtooth', 150 * p, 105 * p, 0.2 * v, 0.08, [6, 5]); N(0.6 * L, 'lowpass', 420, 260, 1, 0.1 * v, 0.1); break;
        case 'chicken': for (let i = 0; i < (head === 'die' ? 4 : 2); i++) T(0.06, 'square', (900 + Math.random() * 300) * p, 700 * p, 0.14 * v, 0.003, null, i * 0.11); break;
        case 'shade': T(0.55 * L, 'sawtooth', 85 * p, 58 * p, 0.3 * v, 0.1, [5, 6]); N(0.5 * L, 'bandpass', 320, 220, 3, 0.25 * v, 0.12); break;
        case 'zombi': { const f = 92 * p; T(0.95 * L, 'sawtooth', f, f * 0.72, 0.17 * v, 0.16, [4.2, 7]); N(0.9 * L, 'bandpass', 520, 300, 5, 0.42 * v, 0.2); N(0.8 * L, 'bandpass', 1050, 760, 7, 0.16 * v, 0.24); break; }   // のどの おくの うなり
        case 'gai': for (let i = 0; i < (head === 'die' ? 9 : head === 'hurt' ? 3 : 5); i++) { const q = (620 + Math.random() * 900) * p; T(0.05, 'triangle', q, q * 0.8, 0.3 * v, 0.002, null, i * (0.05 + Math.random() * 0.05)); N(0.025, 'bandpass', q * 2, q * 1.6, 3, 0.3 * v, 0.001, i * 0.07); } break;
        case 'kumo': N(0.5 * L, 'highpass', 3600 * p, 5200, 1, 0.16 * v, 0.06); for (let i = 0; i < 6; i++) N(0.02, 'bandpass', 2200 * p, 1700, 4, 0.4 * v, 0.001, i * 0.055 + Math.random() * 0.02); break;
        case 'nmori': T(0.7 * L, 'sawtooth', 120 * p, 62 * p, 0.42 * v, 0.03, [11, 14]); N(0.6 * L, 'bandpass', 480 * p, 220, 2, 0.6 * v, 0.03); T(0.22 * L, 'square', 210 * p, 120 * p, 0.12 * v, 0.01, null, 0.5 * L); break;
        case 'nsuna': for (let i = 0; i < 9; i++) N(0.03, 'bandpass', (1800 + i * 160) * p, 1400, 5, 0.5 * v, 0.001, i * 0.045); T(0.6 * L, 'sawtooth', 74 * p, 48 * p, 0.35 * v, 0.05, [17, 9]); N(0.5 * L, 'highpass', 4200, 3000, 1, 0.14 * v, 0.05); break;
        case 'nyuki': T(1.1 * L, 'sawtooth', 98 * p, 60 * p, 0.4 * v, 0.1, [5, 9]); T(1.0 * L, 'triangle', 196 * p, 118 * p, 0.25 * v, 0.1, [5, 14]); N(1.0 * L, 'bandpass', 700, 300, 1.2, 0.4 * v, 0.15); break;
        case 'nhana': T(0.28 * L, 'square', 105 * p, 82 * p, 0.3 * v, 0.02, [32, 30]); T(0.34 * L, 'square', 128 * p, 88 * p, 0.3 * v, 0.02, [32, 34], 0.3 * L); N(0.5 * L, 'lowpass', 420, 240, 1, 0.3 * v, 0.03); break;
        case 'rock': N(0.3 * L, 'lowpass', 240 * p, 90, 1, 0.8 * v, 0.02); T(0.2 * L, 'sine', 80 * p, 50, 0.4 * v); break;
        case 'wisp': T(0.3 * L, 'sine', 1400 * p, 1900 * p, 0.14 * v, 0.03, [12, 60]); break;
        case 'homurabi': N(0.35 * L, 'bandpass', 900 * p, 2400, 1.2, 0.3 * v, 0.02); T(0.3 * L, 'sawtooth', 240 * p, 420 * p, 0.12 * v, 0.03, [22, 30]); break;
        case 'kurage': T(0.7 * L, 'sine', 620 * p, 380 * p, 0.2 * v, 0.1, [7, 40]); T(0.6 * L, 'sine', 930 * p, 560 * p, 0.08 * v, 0.1, [7, 40]); break;
        case 'bone': for (let i = 0; i < 3; i++) T(0.05, 'square', (260 + i * 70) * p, 180 * p, 0.14 * v, 0.003, null, i * 0.07 * L); N(0.2 * L, 'bandpass', 1500, 900, 2, 0.12 * v); break;
        case 'magma': T(0.22 * L, 'sine', 150 * p, 70, 0.4 * v); N(0.25 * L, 'lowpass', 600 * p, 200, 1, 0.4 * v, 0.01); break;
        case 'hoshi': T(1.3 * L, 'sawtooth', 110 * p, 52 * p, 0.42 * v, 0.2, [3, 7]); T(1.1 * L, 'sine', 330 * p, 160 * p, 0.2 * v, 0.2, [5, 20]); N(1.0 * L, 'bandpass', 500, 180, 1.5, 0.35 * v, 0.25); break;
        case 'horse': T(0.5 * L, 'sawtooth', 620 * p, 330 * p, 0.2 * v, 0.02, [14, 40]); N(0.4 * L, 'bandpass', 1500, 900, 2, 0.1 * v, 0.03); break;
        case 'boat': case 'cart': T(0.06, 'triangle', 200 * p, 120 * p, 0.3 * v); N(0.06, 'lowpass', 1200, 500, 1, 0.25 * v); break;
        case 'sato': T(0.12 * L, 'triangle', 300 * p, 345 * p, 0.24 * v, 0.02); T(0.17 * L, 'triangle', 385 * p, 450 * p, 0.22 * v, 0.02, null, 0.15 * L); break;
        case 'neko': T(0.16 * L, 'triangle', 620 * p, 980 * p, 0.22 * v, 0.03); T(0.3 * L, 'triangle', 980 * p, 560 * p, 0.24 * v, 0.02, [6, 14], 0.15 * L); T(0.3 * L, 'sawtooth', 960 * p, 560 * p, 0.03 * v, 0.02, null, 0.15 * L); break;
        case 'yagi': T(0.55 * L, 'sawtooth', 330 * p, 285 * p, 0.17 * v, 0.03, [16, 34]); N(0.45 * L, 'bandpass', 1700, 1300, 2, 0.09 * v, 0.05); break;
        case 'pengin': for (let i = 0; i < 3; i++) T(0.1 * L, 'square', (420 + i * 60) * p, (360 + i * 50) * p, 0.11 * v, 0.01, [38, 50], i * 0.13 * L); break;
        case 'dog': T(0.09 * L, 'square', 520 * p, 330 * p, 0.22 * v, 0.004); T(0.11 * L, 'sawtooth', 430 * p, 260 * p, 0.18 * v, 0.004, null, 0.13 * L); break;
        case 'yumi': T(0.25 * L, 'triangle', 520 * p, 390 * p, 0.14 * v, 0.02, [9, 25]); N(0.3 * L, 'highpass', 2600, 1800, 0.8, 0.1 * v, 0.03); break;
        case 'dake': T(0.16 * L, 'sine', 240 * p, 150 * p, 0.3 * v, 0.01); N(0.18 * L, 'lowpass', 700, 300, 1, 0.2 * v, 0.01); break;
        case 'ito': for (let i = 0; i < 4; i++) T(0.035, 'square', (1500 + i * 180) * p, 1200 * p, 0.1 * v, 0.002, null, i * 0.05 * L); break;
        case 'king': T(1.0 * L, 'sawtooth', 62 * p, 44 * p, 0.45 * v, 0.15, [4, 4]); N(0.9 * L, 'lowpass', 260, 120, 1, 0.5 * v, 0.2); break;
      }
      return;
    }
    switch (name) {
      case 'enchant': [523, 659, 784, 1047, 1319].forEach((f, i) => T(0.5, 'sine', f, f * 1.01, 0.14, 0.01, [6, 8], i * 0.07)); N(0.9, 'bandpass', 2500, 6000, 3, 0.12, 0.3); break;
      case 'gulp': T(0.09, 'sine', 300, 180, 0.3); T(0.09, 'sine', 320, 190, 0.3, 0.004, null, 0.16); break;
      case 'potion': T(0.5, 'sine', 660, 990, 0.16, 0.02, [9, 14]); T(0.5, 'sine', 990, 1480, 0.1, 0.05, [9, 14], 0.1); N(0.4, 'highpass', 4000, 7000, 1, 0.08, 0.05); break;
      case 'xp': T(0.1, 'sine', (1100 + Math.random() * 500) * r, 1700 * r, 0.22, 0.003); break;
      case 'levelup': [784, 988, 1175, 1568].forEach((f, i) => T(0.22, 'sine', f, f, 0.22, 0.004, null, i * 0.085)); T(0.5, 'triangle', 392, 392, 0.12, 0.01, null, 0.26); break;
      case 'pop': T(0.07, 'sine', 620 * r, 1250 * r, 0.3); break;
      case 'saezuri': { const k = 2 + (Math.random() * 4 | 0); for (let i = 0; i < k; i++) { const f = (2400 + Math.random() * 1500) * r; T(0.07 + Math.random() * 0.06, 'sine', f, f * (Math.random() < 0.5 ? 1.35 : 0.78), 0.075, 0.012, null, i * (0.1 + Math.random() * 0.05)); } break; }
      case 'fukuro': [0, 0.34, 0.5].forEach((q, i) => T(i ? 0.26 : 0.18, 'sine', 392 * r, 350 * r, 0.16, 0.04, [5, 6], q)); break;
      case 'habataki': for (let i = 0; i < 5; i++) N(0.045, 'bandpass', 1500 * r, 700, 0.8, 0.22 - i * 0.03, 0.006, i * 0.062); break;
      case 'oshi': N(0.12, 'lowpass', 700, 240, 1.2, 0.9, 0.002); T(0.12, 'sawtooth', 95, 60, 0.25, 0.004); T(0.05, 'square', 210, 90, 0.35, 0.001, null, 0.09); break;
      case 'hachi': T(0.7, 'sawtooth', 215, 235, 0.07, 0.12, [24, 16]); T(0.7, 'sawtooth', 322, 300, 0.04, 0.12, [31, 14]); break;
      case 'zaku': N(0.07, 'bandpass', 3400, 1500, 1.6, 0.8, 0.001); N(0.05, 'highpass', 5000, 3000, 1, 0.35, 0.001, 0.03); break;
      case 'shutter': T(0.03, 'square', 2200, 900, 0.16, 0.001); T(0.05, 'square', 1500, 500, 0.16, 0.001, null, 0.07); T(0.3, 'sine', 1760, 1760, 0.1, 0.004, null, 0.16); break;
      case 'click': T(0.025, 'square', 760, 700, 0.12); break;
      case 'deny': T(0.09, 'square', 170, 150, 0.16); break;
      case 'craft': T(0.05, 'triangle', 240, 150, 0.4); N(0.04, 'lowpass', 1500, 700, 1, 0.25); T(0.09, 'triangle', 523, 0, 0.22, 0.004, null, 0.07); T(0.09, 'triangle', 659, 0, 0.22, 0.004, null, 0.13); T(0.16, 'triangle', 784, 0, 0.25, 0.004, null, 0.19); break;
      case 'achieve': [523, 659, 784, 1047, 1319].forEach((f, i) => { T(0.5, 'triangle', f, 0, 0.26, 0.005, null, i * 0.09); T(0.6, 'sine', f * 2, 0, 0.1, 0.005, null, i * 0.09); }); T(0.9, 'sine', 1568, 0, 0.14, 0.01, null, 0.5); break;
      case 'trade': [988, 1319, 1760].forEach((f, i) => T(0.16, 'sine', f, f, 0.2, 0.003, null, i * 0.06)); T(0.07, 'square', 2637, 2637, 0.04, 0.002, null, 0.2); break;
      case 'thunder': N(2.2, 'lowpass', 220, 50, 0.7, 0.95, 0.03); N(0.5, 'bandpass', 900, 200, 0.8, 0.5, 0.005); T(1.6, 'sine', 62, 34, 0.5, 0.02); break;
      case 'page': N(0.09, 'highpass', 2600, 4200, 0.8, 0.3, 0.01); N(0.13, 'bandpass', 1500, 3200, 1, 0.3, 0.02, 0.09); break;
      case 'tanomi': [659, 880, 1109, 1319].forEach((f, i) => T(0.22, 'triangle', f, 0, 0.24, 0.004, null, i * 0.07)); T(0.4, 'sine', 2637, 0, 0.08, 0.004, null, 0.3); break;
      case 'hanabi': T(0.35, 'sine', 90, 40, 0.6, 0.004); N(0.9, 'bandpass', 3000, 900, 0.8, 0.35, 0.004); break;
      case 'potin': T(0.12, 'sine', 420 * r, 170, 0.3); N(0.18, 'lowpass', 1600, 500, 1, 0.25); break;
      case 'gutsu': for (let i = 0; i < 4; i++) T(0.07, 'sine', 150 + Math.random() * 120, 320, 0.13, 0.01, null, i * 0.09); break;
      case 'dekita': [523, 659, 784, 1047].forEach((f, i) => T(0.28, 'triangle', f, 0, 0.22, 0.004, null, i * 0.08)); T(0.5, 'sine', 2093, 0, 0.1, 0.004, null, 0.34); break;
      case 'bong': T(2.4, 'sine', 196, 0, 0.3, 0.004); T(1.6, 'sine', 392.6, 0, 0.12, 0.004); T(1, 'sine', 588, 0, 0.07, 0.003); N(0.04, 'bandpass', 1200, 900, 2, 0.15); break;
      case 'treasure': [1319, 1568, 1976, 2637].forEach((f, i) => T(0.35, 'sine', f, 0, 0.18, 0.004, null, i * 0.07)); break;
      case 'dawn': T(1.4, 'sine', 784, 0, 0.16, 0.02); T(1.6, 'sine', 1175, 0, 0.13, 0.02, null, 0.28); T(1.9, 'sine', 1568, 0, 0.1, 0.02, null, 0.56); break;
      case 'sleep': [659, 587, 523, 392].forEach((f, i) => T(0.9, 'sine', f, 0, 0.16, 0.03, null, i * 0.32)); break;
      case 'hurt': T(0.2, 'sawtooth', 310 * r, 140, 0.3); N(0.12, 'bandpass', 700, 300, 1, 0.3); break;
      case 'death': T(1.0, 'sawtooth', 380, 70, 0.3, 0.02); T(1.2, 'sine', 190, 40, 0.3, 0.02); break;
      case 'eat': N(0.07, 'bandpass', 1100 * r, 700, 1.5, 0.5); T(0.04, 'square', 140 * r, 100, 0.1); break;
      case 'burp': T(0.28, 'sawtooth', 120, 68, 0.3, 0.02, [18, 14]); break;
      case 'hit': N(0.09, 'bandpass', 900 * r, 380, 1, 0.65, 0.001); T(0.09, 'sine', 190, 70, 0.65, 0.001); N(0.025, 'highpass', 3500, 5000, 1, 0.25, 0.001); break;
      case 'mikiri': T(0.5, 'sine', 1760, 1760, 0.3, 0.001, [9, 8]); T(0.35, 'sine', 2637, 2640, 0.2, 0.001, null, 0.02); T(0.12, 'square', 880, 1320, 0.1, 0.001); N(0.06, 'highpass', 5000, 8000, 1, 0.4, 0.001); break;
      case 'kuzushi': T(0.22, 'sine', 160, 42, 0.95, 0.001); N(0.16, 'lowpass', 1800, 300, 1, 0.7, 0.001); T(0.16, 'triangle', 660, 990, 0.25, 0.002, null, 0.03); break;
      case 'nagi': N(0.24, 'bandpass', 700, 4200, 1.1, 0.55, 0.02); T(0.2, 'sawtooth', 220, 520, 0.09, 0.02); break;
      case 'kisetsu': [523, 659, 784, 1047, 1319].forEach((f, i) => T(1.1, 'sine', f, f, 0.15, 0.02, [4, 3], i * 0.16)); T(1.8, 'triangle', 262, 262, 0.1, 0.05, null, 0.1); break;
      case 'swing': N(0.13, 'bandpass', 1900, 500, 0.7, 0.2, 0.03); break;
      case 'splash': N(0.4, 'bandpass', 1300, 300, 0.8, 0.5, 0.01); N(0.2, 'highpass', 3000, 5000, 0.7, 0.2, 0.01, 0.05); break;
      case 'swim': N(0.3, 'bandpass', 700 * r, 300, 0.8, 0.35, 0.05); break;
      case 'fizz': N(0.5, 'highpass', 3800, 6000, 0.7, 0.3, 0.01); break;
      case 'kclick': T(0.035, 'square', 620 * this.pit, 260 * this.pit, 0.22, 0.001); N(0.03, 'bandpass', 2400 * this.pit, 900, 2, 0.6, 0.001); break;
      case 'kabe': N(0.34, 'lowpass', 900 * this.pit, 260, 1.4, 0.8, 0.02); T(0.3, 'sawtooth', 70 * this.pit, 52, 0.18, 0.02); N(0.05, 'lowpass', 700, 200, 1, 0.9, 0.001, 0.3); T(0.08, 'sine', 120, 55, 0.6, 0.001, null, 0.3); break;
      case 'note': T(0.7, 'triangle', 523.25 * this.pit, 0, 0.42, 0.003); T(0.35, 'sine', 1046.5 * this.pit, 0, 0.16, 0.002); break;
      case 'note_w': T(0.8, 'triangle', 130.81 * this.pit, 0, 0.6, 0.004); T(0.12, 'square', 261.6 * this.pit, 0, 0.1, 0.001); break;
      case 'note_g': T(1.3, 'sine', 1046.5 * this.pit, 0, 0.32, 0.001); T(0.5, 'sine', 2793 * this.pit, 0, 0.1, 0.001); break;
      case 'note_d': T(0.16, 'sine', 150 * this.pit, 52, 0.9, 0.001); N(0.12, 'bandpass', 900 * this.pit, 400, 1, 0.5, 0.001); break;
      case 'sort': for (let i = 0; i < 5; i++) N(0.035, 'bandpass', 1500 + i * 260, 1200, 2, 0.4, 0.001, i * 0.035); T(0.08, 'triangle', 880, 1175, 0.12, 0.002, null, 0.17); break;
      case 'cast': N(0.22, 'bandpass', 700 * r, 2400, 1.5, 0.35, 0.03); T(0.12, 'triangle', 320, 620, 0.08, 0.01); break;
      case 'plop': T(0.13, 'sine', 420 * r, 150, 0.5, 0.002); N(0.1, 'lowpass', 1500, 500, 1, 0.3, 0.002); break;
      case 'bite': T(0.1, 'square', 988, 0, 0.13, 0.001); T(0.16, 'square', 1319, 0, 0.13, 0.001, null, 0.09); T(0.2, 'sine', 300, 110, 0.6, 0.002); N(0.18, 'lowpass', 2200, 600, 1, 0.4, 0.002); break;
      case 'hooked': N(0.16, 'bandpass', 1800, 500, 1, 0.5, 0.001); T(0.16, 'triangle', 520, 1040, 0.35, 0.001); break;
      case 'reel': N(0.022, 'bandpass', 2600 * this.pit, 2200, 4, 0.5, 0.001); T(0.02, 'square', 900 * this.pit, 0, 0.08, 0.001); break;
      case 'thrash': N(0.3, 'lowpass', 1700, 500, 1, 0.55, 0.004); T(0.2, 'sine', 170, 70, 0.4, 0.003); break;
      case 'snap': T(0.09, 'sawtooth', 1500, 180, 0.4, 0.001); N(0.12, 'highpass', 3000, 5000, 1, 0.5, 0.001); break;
      case 'catch': [784, 988, 1175, 1568].forEach((f, i) => { T(0.32, 'triangle', f, 0, 0.26, 0.002, null, i * 0.075); T(0.32, 'sine', f * 2, 0, 0.08, 0.002, null, i * 0.075); }); N(0.3, 'lowpass', 2000, 500, 1, 0.4, 0.002); break;
      case 'kyusho': T(0.09, 'triangle', 1760 * this.pit, 0, 0.3, 0.001); T(0.22, 'sine', 2637 * this.pit, 0, 0.2, 0.002, null, 0.02); N(0.05, 'highpass', 4200, 6500, 1, 0.3, 0.001); T(0.06, 'sine', 210, 90, 0.5, 0.001); break;
      case 'kirari': T(0.5, 'sine', 2349, 0, 0.13, 0.004); T(0.6, 'sine', 3136, 0, 0.1, 0.004, null, 0.09); break;
      case 'orepop': [1175, 1568].forEach((f, i) => { T(0.3, 'triangle', f, 0, 0.2, 0.002, null, i * 0.06); T(0.3, 'sine', f * 2, 0, 0.08, 0.002, null, i * 0.06); }); break;
      case 'crit': N(0.1, 'bandpass', 1100 * r, 380, 1, 0.75, 0.001); T(0.1, 'sine', 200, 60, 0.75, 0.001); T(0.12, 'square', 1250, 700, 0.12, 0.001); N(0.06, 'highpass', 4500, 6500, 1, 0.3, 0.001); break;
      case 'clink': T(0.22, 'sine', 2350 * r, 2280 * r, 0.3, 0.001); T(0.14, 'triangle', 3520 * r, 3400 * r, 0.16, 0.001); N(0.05, 'highpass', 5200, 6000, 1, 0.25, 0.001); break;
      case 'knock': T(0.13, 'sine', 118 * r, 62, 0.85, 0.002); N(0.08, 'lowpass', 700, 260, 1, 0.6); T(0.1, 'triangle', 240 * r, 140, 0.3, 0.002, null, 0.01); break;
      case 'starfall': T(1.5, 'sine', 2600, 500, 0.14, 0.2); N(1.6, 'bandpass', 5200, 900, 2, 0.3, 0.5); T(0.7, 'sine', 90, 36, 0.8, 0.004, null, 1.45); N(0.8, 'lowpass', 900, 90, 1, 0.7, 0.004, 1.45); [1568, 2093, 2637, 3136].forEach((f, i) => T(0.7, 'sine', f, 0, 0.12, 0.004, null, 1.6 + i * 0.09)); break;
      case 'redmoon': T(3.2, 'sawtooth', 55, 49, 0.2, 0.9, [3, 2]); T(3, 'sine', 82, 73, 0.3, 0.8); T(2.6, 'triangle', 233, 220, 0.1, 1.1, [5, 4]); N(2.8, 'bandpass', 260, 160, 2, 0.2, 1); break;
      case 'aurora': [523, 659, 784, 988, 1175].forEach((f, i) => { T(2.4, 'sine', f, f, 0.1, 0.4, [4, 3], i * 0.22); T(2.2, 'sine', f * 2, f * 2, 0.03, 0.5, null, i * 0.22 + 0.1); }); break;
      case 'door': T(0.09, 'triangle', 170, 115, 0.5); N(0.04, 'lowpass', 900, 500, 1, 0.3, 0.002, 0.06); break;
      case 'chest': T(0.14, 'sawtooth', 210 * r, 160, 0.12, 0.03); N(0.1, 'lowpass', 700, 400, 1, 0.3); break;
      case 'ding': T(0.7, 'sine', 1320, 0, 0.22, 0.004); T(0.5, 'sine', 1980, 0, 0.12, 0.004); break;
      case 'toolbreak': T(0.13, 'square', 520, 190, 0.22); N(0.15, 'highpass', 2500, 4000, 0.8, 0.3); break;
      case 'equip': N(0.06, 'bandpass', 2600, 1800, 1, 0.25); T(0.06, 'sine', 700, 760, 0.12); break;
      case 'hop': T(0.1, 'sine', 210 * r, 400 * r, 0.25); break;
      case 'slam': T(0.6, 'sine', 95, 38, 0.9, 0.005); N(0.5, 'lowpass', 320, 80, 1, 0.9, 0.005); break;
      case 'nushike': T(1.5, 'sine', 52, 40, 0.8, 0.25, [4, 4]); N(1.4, 'lowpass', 180, 70, 1, 0.7, 0.3); T(1.6, 'triangle', 311, 294, 0.06, 0.4, [3, 5]); break;
      case 'summon': T(0.9, 'sawtooth', 70, 300, 0.25, 0.2, [9, 20]); N(0.9, 'bandpass', 300, 1800, 2, 0.3, 0.3); T(1.4, 'sine', 55, 40, 0.5, 0.05, null, 0.7); break;
      case 'shoot': T(0.22, 'sine', 950 * r, 300, 0.22); N(0.15, 'highpass', 3000, 2000, 1, 0.1); break;
      case 'ignite': N(0.12, 'highpass', 2500, 5000, 1, 0.4); T(0.5, 'sawtooth', 90, 240, 0.2, 0.1, [11, 30], 0.08); N(0.6, 'bandpass', 500, 1500, 1.5, 0.25, 0.15, 0.08); break;
      case 'spark': N(0.06, 'highpass', 3500, 6000, 1, 0.35); T(0.04, 'square', 1800 * r, 900, 0.1); break;
      case 'gatehum': T(3.4, 'sine', 62, 96, 0.3, 1.2, [5, 9]); T(3.4, 'triangle', 124, 190, 0.1, 1.5, [7, 14]); N(3.2, 'bandpass', 300, 1400, 3, 0.12, 1.6); break;
      case 'warp': T(1.1, 'sine', 180, 1300, 0.22, 0.4); T(1.3, 'triangle', 90, 660, 0.16, 0.5); N(1.2, 'bandpass', 400, 4200, 2, 0.3, 0.6); T(0.9, 'sine', 1568, 0, 0.12, 0.01, null, 1.0); break;
      case 'boom': T(0.5, 'sine', 120, 34, 0.9, 0.004); N(0.7, 'lowpass', 900, 90, 0.8, 0.9, 0.004); N(0.25, 'highpass', 2200, 800, 0.7, 0.25, 0.003); break;
      case 'crystal': [2093, 1568, 2637, 1319, 3136].forEach((f, i) => T(0.5, 'sine', f * r, 0, 0.16, 0.003, null, i * 0.045)); N(0.4, 'highpass', 4000, 7000, 1, 0.3); break;
      case 'breath': N(2.4, 'bandpass', 500, 1700, 1.2, 0.5, 0.5); T(2.4, 'sawtooth', 70, 110, 0.2, 0.6, [6, 10]); break;
      case 'roar': T(1.6, 'sawtooth', 130, 48, 0.5, 0.15, [4, 9]); T(1.5, 'sine', 390, 140, 0.22, 0.2, [6, 25]); N(1.4, 'bandpass', 700, 200, 1.2, 0.5, 0.2); break;
      case 'bowdraw': T(0.5, 'sawtooth', 90, 150, 0.12, 0.2, [14, 18]); N(0.4, 'bandpass', 900, 1500, 3, 0.08, 0.2); break;
      case 'bowshot': T(0.22, 'triangle', 300 * r, 150, 0.4, 0.003, [30, 40]); N(0.12, 'highpass', 2500, 1200, 1, 0.25, 0.002); break;
      case 'arrowhit': T(0.08, 'triangle', 210 * r, 110, 0.5); N(0.05, 'lowpass', 1600, 600, 1, 0.4); T(0.25, 'sine', 95, 80, 0.15, 0.01, [40, 12], 0.03); break;
      case 'arrowding': T(0.14, 'sine', 1250, 1250, 0.2, 0.003); T(0.2, 'sine', 1880, 1880, 0.1, 0.003, null, 0.04); break;
      case 'shieldhit': T(0.12, 'square', 420 * r, 380, 0.2); T(0.3, 'sine', 1700 * r, 1650, 0.14, 0.003); N(0.08, 'bandpass', 1200, 700, 1, 0.5); break;
      case 'fuse': N(1.5, 'highpass', 3000, 7000, 0.8, 0.3, 0.05); T(1.4, 'sawtooth', 180, 520, 0.05, 0.3); break;
      case 'spit': N(0.12, 'bandpass', 1800 * r, 3200, 2, 0.35, 0.01); T(0.1, 'sine', 700, 1100, 0.1); break;
      case 'web': N(0.3, 'bandpass', 2400, 900, 2, 0.3, 0.02); T(0.25, 'sine', 900, 400, 0.1, 0.02); break;
      case 'shear': N(0.07, 'highpass', 2800, 5200, 1, 0.4); N(0.07, 'highpass', 3200, 5600, 1, 0.35, 0.004, 0.11); break;
      case 'victory': [392, 523, 659, 784, 1047, 1319, 1568].forEach((f, i) => { T(0.8, 'triangle', f, 0, 0.26, 0.005, null, i * 0.13); T(1.0, 'sine', f * 2, 0, 0.09, 0.005, null, i * 0.13); }); break;
    }
  },

  // ---- ピアノの音：弦の ゆれ方（倍音ごとの 減りかた）を足し合わせて、音の高さごとに 1回だけ作っておく ----
  pianoBuf(base) {
    if (!this.pb) this.pb = {};
    if (this.pb[base] !== undefined) return this.pb[base];
    this.pb[base] = null;
    try {
      const sr = this.ctx.sampleRate, len = base < 52 ? 5.5 : base < 70 ? 4.2 : 2.8, OC = window.OfflineAudioContext || window.webkitOfflineAudioContext, o = new OC(1, Math.floor(sr * len), sr), f = 440 * Math.pow(2, (base - 69) / 12), B0 = 0.00022 * Math.pow(2, (base - 60) / 14);
      const mast = o.createGain(); mast.gain.value = 0.5; mast.connect(o.destination);
      for (let n = 1; n <= 12; n++) {
        const fn = n * f * Math.sqrt(1 + B0 * n * n); if (fn > sr * 0.42) break;
        const am = Math.pow(n, -1.25 - (base - 48) * 0.012) * (n === 7 ? 0.35 : 1), T = len / (1 + n * 0.55);
        for (const [det, k] of [[-0.9, 0.55], [1.1, 0.45]]) {
          const os = o.createOscillator(), g = o.createGain(); os.frequency.value = fn; os.detune.value = det + n * 0.2 * Math.sign(det);
          g.gain.setValueAtTime(0, 0); g.gain.linearRampToValueAtTime(am * k, 0.004 + 0.002 / n); g.gain.exponentialRampToValueAtTime(am * k * 0.42, 0.12 + T * 0.09); g.gain.exponentialRampToValueAtTime(0.0002, Math.min(len - 0.02, T * 1.5 + 0.4));
          os.connect(g); g.connect(mast); os.start(0);
        }
      }
      // ハンマーが 弦をたたく 小さな音
      const nb = o.createBufferSource(), nf = o.createBiquadFilter(), ng = o.createGain(); nb.buffer = this.noiseBuf; nf.type = 'lowpass'; nf.frequency.value = Math.min(4200, f * 5); ng.gain.setValueAtTime(0.16, 0); ng.gain.exponentialRampToValueAtTime(0.0005, 0.045); nb.connect(nf); nf.connect(ng); ng.connect(mast); nb.start(0); nb.stop(0.06);
      const done = (buf) => { this.pb[base] = buf; }; const pr = o.startRendering(); if (pr && pr.then) pr.then(done, () => { }); else o.oncomplete = (e) => done(e.renderedBuffer);
    } catch (e) { }
    return null;
  },
  piano(midi, t, vel, len, bus) {
    const c = this.ctx, base = Math.round((midi - 36) / 3) * 3 + 36, buf = this.pianoBuf(base), out = bus || this.musG; if (!buf) return;
    const s = c.createBufferSource(), g = c.createGain(), lp = c.createBiquadFilter(), dur = Math.min(buf.duration - 0.05, len || 2.5); s.buffer = buf; s.playbackRate.value = Math.pow(2, (midi - base) / 12);
    lp.type = 'lowpass'; lp.frequency.value = 700 + vel * 5200 + Math.max(0, midi - 60) * 40;
    g.gain.setValueAtTime(vel, t); g.gain.setValueAtTime(vel, t + dur); g.gain.setTargetAtTime(0.0001, t + dur, 0.28);   // けんばんを はなす
    s.connect(lp); lp.connect(g); g.connect(out); s.start(t); s.stop(t + dur + 1.6);
  },
  // ---- 音楽：昼・夜・洞窟の 3つの場面。曲は とぎれず くり返し、場面が変わると なめらかに 入れかわる ----
  scene: { k: '', b: null, bar: 0, next: 0, loop: 0, th: null, wait: 0 },
  tickMusic(kind, shift) {
    const c = this.ctx; if (!c || c.state !== 'running' || settings.music <= 0 || settings.master <= 0) return;
    const m = this.scene, now = c.currentTime; kind = kind === true ? 'night' : kind || 'day';
    if (m.k !== kind) {
      if (m.b) { const g = m.b.gain; g.cancelScheduledValues(now); g.setTargetAtTime(0, now, 1.1); const old = m.b; setTimeout(() => { try { old.disconnect(); } catch (e) { } }, 9000); }
      m.k = kind; m.loop = 0; m.bar = 0; m.th = null; m.next = now + (m.b ? 2.2 : 0.6);
      m.b = c.createGain(); m.b.gain.setValueAtTime(0.0001, now); m.b.gain.linearRampToValueAtTime(1, m.next + 1.5); m.b.connect(this.musG);
      const w = c.createGain(); w.gain.value = kind === 'cave' ? 1.5 : kind === 'night' ? 1.05 : 0.7; m.b.connect(w); w.connect(this.rev);
      for (const T of SONGS[kind]) for (const n of T.used) this.pianoBuf(Math.round((n + (shift || 0) - 36) / 3) * 3 + 36);   // つかう音を 先に作っておく
    }
    if (!m.th) { const L = SONGS[kind]; m.th = L[m.loop % L.length]; m.bar = 0; }
    while (m.next < now + 0.6) {
      if (m.next < now - 0.3) m.next = now + 0.1;   // 画面を かくしていた間の分は とばす
      const T = m.th, beat = 60 / T.bpm, sl = beat / 2, t0 = m.next, bar = m.bar, sh = shift || 0, mel = T.mel[bar], n = T.slots, ch = T.ch[bar], pass = Math.floor(m.loop / SONGS[kind].length), hum = () => (Math.random() - 0.5) * 0.014;
      const swell = 0.86 + 0.14 * Math.sin(bar / T.mel.length * Math.PI * 2 - 1.2);
      // 左手
      T.left.forEach((k, i) => { if (k < 0) return; const nt = ch[k % ch.length] + 12 * Math.floor(k / ch.length) + sh; this.piano(nt, t0 + i * n / T.left.length * sl + hum(), (i === 0 ? 0.36 : 0.23) * swell * T.lv, sl * n / T.left.length * (T.ped || 2.6), m.b); });
      // 右手：書いてある旋律。2回目からは ところどころ 下に和音を そえる
      for (let i = 0; i < n; i++) {
        const v = mel[i]; if (typeof v !== 'number') continue; let l = 1; while (i + l < n && mel[i + l] === '-') l++;
        const vel = (i === 0 ? 0.52 : 0.44) * swell; this.piano(v + sh, t0 + i * sl + hum(), vel, l * sl * 1.25 + 0.25, m.b);
        if (pass % 2 === 1 && i === 0) { let best = 0; for (const q of ch) for (const o of [0, 12, 24]) { const z = q + o; if (z < v - 2 && z > v - 10 && z > best) best = z; } if (best) this.piano(best + sh, t0 + 0.02, vel * 0.5, l * sl * 1.2, m.b); }
        if (T.echo) this.piano(v + sh + 12, t0 + (i + 3) * sl, vel * 0.22, l * sl, m.b);
      }
      m.next += sl * n; m.bar++;
      if (m.bar >= T.mel.length) { m.loop++; m.th = null; const L = SONGS[kind]; m.th = L[m.loop % L.length]; m.bar = 0; m.next += T.gap; }
    }
  },
  // ---- まわりの音：鳥・虫・風・洞窟の しずく。1秒ごとに 場面を見て 鳴らす ----
  bed(key, vol, type, freq, q) {   // 鳴りっぱなしの音（風・滝）
    if (!this.ctx || !this.noiseBuf) return; const N = this.beds || (this.beds = {}); let b = N[key];
    if (!b) { if (vol <= 0.002) return; const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noiseBuf; s.loop = true; f.type = type; f.Q.value = q || 0.5; f.frequency.value = freq; g.gain.value = 0; s.connect(f); f.connect(g); g.connect(this.sfxG); s.start(0, Math.random()); b = N[key] = { f, g }; }
    const t = this.ctx.currentTime; b.g.gain.setTargetAtTime(vol, t, 0.8); b.f.frequency.setTargetAtTime(freq, t, 1.2);
  },
  ambient(o) {   // o: {cave, night, wood(木の多い所), high(高さ), rain, dim, fall(滝の近さ 0〜1), under}
    const c = this.ctx; if (!c || c.state !== 'running' || settings.sfx <= 0 || settings.master <= 0) return;
    const T = (at, d, ty, f0, f1, v, p, a, vib) => this.tone(c.currentTime + 0.01 + at, d, ty, f0, f1, v, p, a, vib);
    const out = !o.cave && !o.dim && !o.under;
    this.bed('wind', out ? 0.012 + 0.05 * o.high * (0.7 + 0.3 * Math.sin(c.currentTime * 0.4)) : 0, 'bandpass', 380 + 260 * o.high + 120 * Math.sin(c.currentTime * 0.23), 0.7);
    this.bed('fall', o.under ? 0 : 0.2 * o.fall, 'lowpass', 1500, 0.4); this.bed('deep', o.under ? 0.12 : 0, 'lowpass', 260, 0.6);
    const pan = this.out((Math.random() - 0.5) * 1.6), r = Math.random();
    if (out && !o.night && !o.rain && r < 0.1 + 0.28 * o.wood) {   // 鳥：3種類の さえずり
      const k = Math.floor(Math.random() * 3), b = 2300 + Math.random() * 1500, v = 0.035 + Math.random() * 0.035;
      if (k === 0) for (let i = 0; i < 3 + Math.floor(Math.random() * 3); i++) T(i * 0.13, 0.09, 'sine', b * 1.25, b * 0.9, v, pan, 0.01);
      else if (k === 1) { T(0, 0.22, 'sine', b, b * 1.35, v, pan, 0.04); T(0.28, 0.3, 'sine', b * 1.2, b * 0.85, v, pan, 0.03); }
      else for (let i = 0; i < 7; i++) T(i * 0.06, 0.045, 'sine', b * (1 + (i & 1) * 0.16), b, v * 0.8, pan, 0.005);
    }
    if (out && o.night && !o.rain && r < 0.55) { const b = 4100 + Math.random() * 500, n = 3 + Math.floor(Math.random() * 3); for (let i = 0; i < n; i++) T(i * 0.075, 0.05, 'triangle', b, b * 0.99, 0.013 + 0.008 * o.wood, pan, 0.008, [62, 180]); }   // 虫
    if (out && o.night && !o.rain && o.wood > 0.3 && Math.random() < 0.03) { T(0, 0.3, 'sine', 420, 390, 0.06, pan, 0.06); T(0.42, 0.55, 'sine', 400, 350, 0.06, pan, 0.08); }   // フクロウ
    if (o.cave) {
      if (r < 0.2) { const b = 900 + Math.random() * 900; for (let i = 0; i < 3; i++) T(i * 0.19, 0.09, 'sine', b, b * 1.7, 0.08 * Math.pow(0.4, i), pan, 0.003); }       // しずく（こだまつき）
      else if (r > 0.975) { T(0, 3.2, 'sine', 74, 55, 0.13, pan, 1.1, [0.7, 5]); T(0.3, 2.8, 'triangle', 111, 80, 0.05, pan, 1.2, [0.9, 7]); this.noise(c.currentTime, 3, 'bandpass', 240, 140, 2, 0.08, pan, 1.2); }   // 奥から ひびく 低い音
    }
  }
};
// ---- 曲（このゲームのために 書いた旋律）。1文字列＝1小節、音の名前と「-」のばす・「.」やすみ。ch＝和音（低い方から） ----
const NOTE = (q) => { const m = /^([A-G])([#b]?)(\d)$/.exec(q); return m ? { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1) : q; };
const SONG = (o) => { o.mel = o.mel.map(b => b.split(' ').map(NOTE)); o.ch = o.ch.map(b => b.split(' ').map(NOTE)); o.slots = o.mel[0].length; o.used = new Set(); for (const b of o.mel) for (const v of b) if (typeof v === 'number') { o.used.add(v); if (o.echo) o.used.add(v + 12); } for (const c of o.ch) for (const k of o.left) if (k >= 0) o.used.add(c[k % c.length] + 12 * Math.floor(k / c.length)); return o; };
const SONGS = {
  day: [
    SONG({ bpm: 74, gap: 2.4, lv: 0.9, left: [0, 1, 2, 3, 4, 3, 2, 1],   // あさの原っぱ
      mel: ['E5 - D5 - B4 - G4 -', 'A4 - - - D5 - - -', 'F#5 - E5 - D5 - B4 -', 'G4 - - - B4 - - .', 'E5 - D5 - B4 - D5 -', 'A5 - - G5 F#5 - - -', 'G5 - D5 - B4 - - -', '. . . . D5 - E5 -',
        'G5 - - E5 C5 - E5 -', 'F#5 - - D5 B4 - D5 -', 'E5 - G5 - B5 - A5 -', 'A5 - - - F#5 - - -', 'G5 - F#5 - E5 - B4 -', 'D5 - - - B4 - A4 -', 'G4 - A4 - B4 - D5 -', 'G4 - - - - - . .'],
      ch: ['C3 G3 B3 D4 E4', 'D3 A3 D4 F#4 A4', 'B2 F#3 A3 D4 F#4', 'E3 B3 D4 G4 B4', 'C3 G3 B3 D4 E4', 'D3 A3 C4 F#4 A4', 'G2 D3 G3 B3 D4', 'G2 D3 F3 B3 D4', 'A2 E3 G3 C4 E4', 'B2 F#3 A3 D4 F#4', 'C3 G3 B3 E4 G4', 'D3 A3 C4 F#4 A4', 'E3 B3 D4 G4 B4', 'B2 F#3 A3 D4 F#4', 'C3 G3 A3 D4 E4', 'G2 D3 G3 B3 D4'] }),
    SONG({ bpm: 88, gap: 3, lv: 0.85, left: [0, 1, 2, 3, 2, 1],   // 風の丘（3拍子）
      mel: ['A4 - C5 - E5 -', 'D5 - - - A4 -', 'Bb4 - D5 - F5 -', 'E5 - - - G4 -', 'C5 - E5 - G5 -', 'F5 - - - D5 -', 'Bb4 - C5 - D5 -', 'C5 - - - - -', 'A5 - G5 - E5 -', 'F5 - - - D5 -', 'E5 - D5 - C5 -', 'A4 - - - D5 -', 'Bb4 - A4 - G4 -', 'E4 - G4 - Bb4 -', 'A4 - - - - -', '. . . . . .'],
      ch: ['F2 C3 A3 E4', 'Bb2 F3 A3 D4', 'G2 D3 Bb3 F4', 'C3 G3 Bb3 E4', 'A2 E3 G3 C4', 'D3 A3 C4 F4', 'G2 D3 Bb3 F4', 'C3 G3 Bb3 E4', 'F2 C3 A3 E4', 'Bb2 F3 A3 D4', 'A2 E3 G3 C4', 'D3 A3 C4 F4', 'G2 D3 Bb3 D4', 'C3 G3 Bb3 E4', 'F2 C3 A3 C4', 'F2 C3 A3 C4'] })],
  night: [
    SONG({ bpm: 54, gap: 3.5, lv: 0.75, ped: 3.2, left: [0, 1, 2, 3],   // 星をまつ夜
      mel: ['E5 - - - B4 - - -', 'C5 - - - A4 - - -', 'F5 - E5 - C5 - - -', 'B4 - - - - - . .', 'E5 - - - G5 - - -', 'A5 - - - E5 - - -', 'D5 - C5 - B4 - - -', 'G#4 - - - - - . .', 'A4 - C5 - F5 - - -', 'E5 - - - C5 - - -', 'D5 - B4 - G#4 - B4 -', 'A4 - - - - - . .', 'C5 - E5 - A5 - - -', 'G5 - - - D5 - - -', 'B4 - D5 - E5 - - -', 'A4 - - - - - - -'],
      ch: ['A2 E3 G3 C4', 'F2 C3 E3 A3', 'D3 A3 C4 E4', 'E3 B3 D4 G4', 'A2 E3 G3 C4', 'F2 C3 E3 A3', 'G2 D3 F3 B3', 'E2 B2 G#3 D4', 'D3 A3 C4 F4', 'A2 E3 G3 C4', 'E2 B2 G#3 D4', 'A2 E3 A3 C4', 'F2 C3 E3 A3', 'G2 D3 F3 B3', 'E2 B2 G#3 D4', 'A2 E3 A3 C4'] }),
    SONG({ bpm: 60, gap: 4, lv: 0.7, ped: 3, left: [0, 2, 1, 3, 2, 1],   // ねむる森（3拍子）
      mel: ['F#5 - - - E5 -', 'C#5 - - - - -', 'D5 - - - E5 -', 'B4 - - - - -', 'A4 - B4 - C#5 -', 'D5 - - - F#5 -', 'E5 - - - - -', '. . . . . .', 'G5 - - - F#5 -', 'D5 - - - B4 -', 'C#5 - E5 - A5 -', 'F#5 - - - - -', 'E5 - D5 - B4 -', 'C#5 - - - A4 -', 'B4 - - - - -', '. . . . . .'],
      ch: ['B2 F#3 A3 D4', 'F#2 C#3 A3 E4', 'G2 D3 B3 F#4', 'E3 B3 D4 G4', 'A2 E3 G3 C#4', 'D3 A3 C#4 F#4', 'A2 E3 A3 C#4', 'A2 E3 G3 C#4', 'G2 D3 B3 F#4', 'B2 F#3 A3 D4', 'A2 E3 G3 C#4', 'D3 A3 C#4 F#4', 'E3 B3 D4 G4', 'F#2 C#3 A3 E4', 'B2 F#3 B3 D4', 'B2 F#3 B3 D4'] })],
  cave: [
    SONG({ bpm: 46, gap: 2, lv: 0.85, ped: 3.4, echo: true, left: [0, -1, 1, -1],   // 地の底の あかり
      mel: ['A4 - - - - - E5 -', '. . . . . . . .', 'F5 - - - D5 - - -', '. . E5 - - - . .', 'Bb4 - - - - - D5 -', '. . A4 - - - . .', 'E5 - - - D5 - - -', 'C#5 - - - - - . .', 'F5 - - - - - A5 -', '. . . . G5 - . .', 'E5 - - - C5 - - -', '. . D5 - - - . .', 'Bb4 - A4 - F4 - - -', '. . . . G4 - . .', 'A4 - - - - - - -', '. . . . . . . .'],
      ch: ['D2 A2', 'D2 E3', 'Bb1 F2', 'Bb1 E3', 'G2 D3', 'G2 A2', 'A1 E2', 'A1 G2', 'D2 A2', 'C2 G2', 'A1 E2', 'D2 F2', 'Bb1 F2', 'G2 D3', 'D2 A2', 'D2 A2'] })]
};
function sfx(name, vol) { audio.play(name, vol === undefined ? 1 : vol, 0); }
function sfxAt(name, x, y, z) {
  if (!audio.ctx) return;
  const dx = x + 0.5 - player.x, dy = y - player.y, dz = z + 0.5 - player.z, d = Math.hypot(dx, dy, dz);
  if (d > 26) return;
  const v = Math.pow(1 - d / 26, 1.6), pan = d > 0.5 ? (dx * Math.cos(player.yaw) - dz * Math.sin(player.yaw)) / d * 0.8 : 0;
  audio.play(name, v, pan);
}
