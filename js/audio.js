'use strict';

// =========================================================================
// 2. AUDIO ENGINE (WEB AUDIO API — WARM, FILTERED & LIMITER-PROTECTED)
// =========================================================================
class AudioEngine {
  constructor() {
    this.ctx = null;
    this.master = null;
    this.compressor = null;
    this.muted = false;
    this.padNodes = [];
    this.combo = 0;
    this.lastPickup = 0;
  }

  init() {
    if (this.ctx) {
      if (this.ctx.state !== 'running') this.ctx.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      this.ctx = new AC({ latencyHint: 'playback' });
    } catch (_) {
      this.ctx = new AC();
    }

    // Soft limiter/compressor to prevent clipping when multiple sounds overlap
    this.compressor = this.ctx.createDynamicsCompressor();
    this.compressor.threshold.value = -16;
    this.compressor.knee.value = 18;
    this.compressor.ratio.value = 6;
    this.compressor.attack.value = 0.004;
    this.compressor.release.value = 0.14;
    this.compressor.connect(this.ctx.destination);

    this.master = this.ctx.createGain();
    this.master.gain.value = this.muted ? 0 : 0.30;
    this.master.connect(this.compressor);

    const isMobileTouch = window.matchMedia('(pointer: coarse)').matches || ('ontouchstart' in window);
    if (!isMobileTouch) this.startAmbientPad();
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
    filter.frequency.value = 540;
    filter.connect(this.master);

    [174.61, 220, 261.63, 329.63].forEach((freq, i) => {
      const osc = this.ctx.createOscillator();
      const g = this.ctx.createGain();
      osc.type = i % 2 === 0 ? 'sine' : 'triangle';
      osc.frequency.value = freq * 0.5;
      g.gain.setValueAtTime(0.0001, now);
      g.gain.linearRampToValueAtTime(0.04 / (i * 0.35 + 1), now + 1.6);
      osc.connect(g);
      g.connect(filter);
      osc.start(now);
      this.padNodes.push({ osc, g });
    });
  }

  playTone(freq, dur = 0.2, type = 'sine', vol = 0.14, slideTo = null, delay = 0, lowpassHz = null) {
    if (!this.ctx || this.muted || this.ctx.state !== 'running') return;
    const start = this.ctx.currentTime + Math.max(0, delay);
    const safeFreq = Math.max(20, freq);
    const osc = this.ctx.createOscillator();
    const g = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(safeFreq, start);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), start + dur);

    g.gain.setValueAtTime(0.0001, start);
    g.gain.linearRampToValueAtTime(vol, start + Math.min(0.018, dur * 0.25));
    g.gain.exponentialRampToValueAtTime(0.0001, start + dur);

    if (lowpassHz || type === 'sawtooth') {
      const lp = this.ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(lowpassHz || 820, start);
      lp.Q.value = 0.8;
      osc.connect(lp);
      lp.connect(g);
    } else {
      osc.connect(g);
    }

    g.connect(this.master);
    osc.start(start);
    osc.stop(start + dur + 0.02);
  }

  playJump() { this.playTone(220, 0.18, 'sine', 0.11, 450); }
  playStep() { this.playTone(90 + Math.random() * 28, 0.05, 'triangle', 0.032, 58); }
  playBubble() { const f = 260 + Math.random() * 190; this.playTone(f, 0.14, 'sine', 0.08, f * 1.48); }

  playBrewSuccess(isMasterwork = false) {
    const notes = isMasterwork ? [523.25, 659.25, 783.99, 1046.5, 1174.66] : [440, 554.37, 659.25, 880];
    notes.forEach((f, i) => this.playTone(f, 0.28, 'triangle', 0.10, null, i * 0.075));
  }

  playHatchFanfare() {
    [392, 493.88, 587.33, 783.99, 987.77, 1174.66].forEach((f, i) => {
      this.playTone(f, 0.32, 'triangle', 0.11, null, i * 0.08);
    });
  }

  playDialogueBlip(pitch = 420) {
    this.playTone(pitch + (Math.random() - 0.5) * 50, 0.045, 'sine', 0.042);
  }

  playTreeGrow() {
    [330, 440, 554.37, 659.25].forEach((f, i) => {
      this.playTone(f, 0.26, 'sine', 0.10, f * 1.05, i * 0.07);
    });
  }

  playQuestComplete() {
    [523.25, 659.25, 783.99, 1046.5, 1174.66].forEach((f, i) => {
      this.playTone(f, 0.34, 'triangle', 0.11, null, i * 0.085);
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
    this.playTone(340, 0.12, 'sine', 0.10, 520, 0);
    this.playTone(540, 0.22, 'triangle', 0.10, 760, 0.09);
  }

  playSpell(spellId) {
    if (spellId === 'fireBurst') {
      this.playTone(240, 0.24, 'sawtooth', 0.10, 105, 0, 760);
      this.playTone(480, 0.18, 'triangle', 0.08, 210, 0.04);
    } else if (spellId === 'frostShield') {
      this.playTone(580, 0.28, 'sine', 0.11, 880, 0);
      this.playTone(820, 0.24, 'triangle', 0.08, 1140, 0.055);
    } else if (spellId === 'vineGrab') {
      this.playTone(300, 0.18, 'triangle', 0.10, 510);
    } else {
      this.playTone(440, 0.15, 'triangle', 0.10, 820);
    }
  }

  playImpact(heavy = false) {
    if (heavy) {
      this.playTone(115, 0.22, 'sawtooth', 0.11, 48, 0, 620);
      this.playTone(88, 0.20, 'sine', 0.13, 42, 0);
    } else {
      this.playTone(175, 0.11, 'sawtooth', 0.08, 64, 0, 740);
    }
  }

  playCheckpoint() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      this.playTone(f, 0.32, 'triangle', 0.10, null, i * 0.085);
    });
  }

  playPickup(isDiamond = false) {
    if (!this.ctx || this.muted) return;
    const now = performance.now();
    this.combo = now - this.lastPickup < 1400 ? Math.min(this.combo + 1, 6) : 0;
    this.lastPickup = now;
    const scale = [523.25, 587.33, 659.25, 783.99, 880, 987.77, 1046.5];
    const base = scale[this.combo];
    this.playTone(base, 0.20, 'sine', 0.12, base * 1.03, 0);
    if (isDiamond) {
      this.playTone(base * 1.25, 0.28, 'triangle', 0.10, null, 0.065);
      this.playTone(base * 1.5, 0.34, 'sine', 0.09, null, 0.13);
    }
  }
}
