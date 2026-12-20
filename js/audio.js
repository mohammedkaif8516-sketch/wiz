'use strict';

// =========================================================================
// 2. AUDIO ENGINE (WEB AUDIO API)
// =========================================================================
class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.muted = false;
    this.padNodes = [];
    this.combo = 0;
    this.lastPickup = 0;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.30;
    this.master.connect(this.ctx.destination);
    this.startAmbientPad();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master && this.ctx) {
      this.master.gain.setTargetAtTime(this.muted ? 0 : 0.30, this.ctx.currentTime, 0.06);
    }
    return this.muted;
  }

  startAmbientPad() {
    if (!this.ctx || !this.master || this.padNodes.length) return;
    const now = this.ctx.currentTime;
    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 580;
    filter.connect(this.master);

    [174.61, 220, 261.63, 329.63].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq * 0.5;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.042 / (i * 0.35 + 1), now + 1.6);
      osc.connect(g);
      g.connect(filter);
      osc.start(now);
      this.padNodes.push({ osc, g });
    });
  }

  playTone(freq, dur = 0.2, type = 'sine', vol = 0.14, slideTo = null) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, now + dur);
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(vol, now + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    osc.connect(g);
    g.connect(this.master);
    osc.start(now);
    osc.stop(now + dur + 0.02);
  }

  playJump() { this.playTone(220, 0.18, 'sine', 0.11, 450); }
  playStep() { this.playTone(90 + Math.random() * 28, 0.05, 'triangle', 0.035, 58); }
  playBubble() { const f = 260 + Math.random() * 190; this.playTone(f, 0.14, 'sine', 0.08, f * 1.48); }

  playBrewSuccess(isMasterwork = false) {
    const notes = isMasterwork ? [523.25, 659.25, 783.99, 1046.5, 1318.5] : [440, 554.37, 659.25, 880];
    notes.forEach((f, i) => setTimeout(() => this.playTone(f, 0.3, 'triangle', 0.11), i * 75));
  }

  playHatchFanfare() {
    [392, 493.88, 587.33, 783.99, 987.77, 1174.66].forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.34, 'triangle', 0.12), i * 80);
    });
  }

  playDialogueBlip(pitch = 420) {
    this.playTone(pitch + (Math.random() - 0.5) * 60, 0.045, 'sine', 0.045);
  }

  playTreeGrow() {
    [330, 440, 554.37, 659.25].forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.28, 'sine', 0.11, f * 1.06), i * 70);
    });
  }

  playQuestComplete() {
    [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.36, 'triangle', 0.12), i * 85);
    });
  }

  setZoneMood(zone) {
    if (!this.ctx || !this.padNodes.length) return;
    const chords = {
      forest: [174.61, 220, 261.63, 329.63],
      roots:  [130.81, 155.56, 196.00, 246.94],
      canopy: [220.00, 277.18, 329.63, 440.00],
      bog:    [146.83, 174.61, 220.00, 277.18],
      spire:  [164.81, 196.00, 246.94, 329.63]
    };
    const freqs = chords[zone] || chords.forest;
    const now = this.ctx.currentTime;
    this.padNodes.forEach((n, i) => {
      n.osc.frequency.setTargetAtTime(freqs[i % freqs.length] * 0.5, now, 0.45);
    });
  }

  playDrink() {
    this.playTone(340, 0.12, 'sine', 0.11, 520);
    setTimeout(() => this.playTone(540, 0.22, 'triangle', 0.11, 780), 90);
  }

  playSpell(spellId) {
    if (spellId === 'fireBurst') {
      this.playTone(260, 0.26, 'sawtooth', 0.11, 110);
      setTimeout(() => this.playTone(540, 0.2, 'triangle', 0.09, 220), 40);
    } else if (spellId === 'frostShield') {
      this.playTone(620, 0.3, 'sine', 0.12, 960);
      setTimeout(() => this.playTone(880, 0.25, 'triangle', 0.09, 1280), 55);
    } else if (spellId === 'vineGrab') {
      this.playTone(300, 0.18, 'triangle', 0.11, 510);
    } else {
      this.playTone(440, 0.15, 'triangle', 0.11, 840);
    }
  }

  playImpact(heavy = false) {
    this.playTone(heavy ? 110 : 185, heavy ? 0.25 : 0.12, 'sawtooth', heavy ? 0.14 : 0.09, 48);
  }

  playCheckpoint() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      setTimeout(() => this.playTone(f, 0.34, 'triangle', 0.11), i * 85);
    });
  }

  playPickup(isDiamond = false) {
    if (!this.ctx || this.muted) return;
    const now = performance.now();
    this.combo = now - this.lastPickup < 1400 ? Math.min(this.combo + 1, 8) : 0;
    this.lastPickup = now;
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5, 1567.98];
    const base = scale[this.combo];
    this.playTone(base, 0.22, 'sine', 0.14, base * 1.04);
    if (isDiamond) {
      setTimeout(() => this.playTone(base * 1.5, 0.32, 'triangle', 0.12), 65);
      setTimeout(() => this.playTone(base * 2, 0.4, 'sine', 0.11), 130);
    }
  }
}
