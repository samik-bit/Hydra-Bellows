(function (HB) {
  'use strict';

  class SoundEngine {
    constructor() {
      this.ctx = null;
      this.muted = false;
    }

    ensureContext() {
      if (this.muted) return null;
      if (!this.ctx && (window.AudioContext || window.webkitAudioContext)) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        this.ctx = new Ctx();
      }
      if (this.ctx && this.ctx.state === 'suspended') {
        this.ctx.resume().catch(() => {});
      }
      return this.ctx;
    }

    toggleMute() {
      this.muted = !this.muted;
      return this.muted;
    }

    playTone(freqStart, freqEnd, duration, type, volume) {
      const ctx = this.ensureContext();
      if (!ctx) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type || 'sine';
      osc.frequency.setValueAtTime(freqStart, now);
      if (freqEnd !== undefined) {
        osc.frequency.exponentialRampToValueAtTime(Math.max(30, freqEnd), now + duration);
      }
      gain.gain.setValueAtTime(volume || 0.08, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + duration);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + duration);
    }

    playFire(powerRatio) {
      this.playTone(170 + powerRatio * 140, 85, 0.14, 'triangle', 0.11);
    }

    playRebound(kind, bounces) {
      const base = kind === 'brass' || kind === 'vane' ? 520 : 340;
      const pitch = base + Math.min(bounces, 5) * 75;
      this.playTone(pitch, pitch * 1.18, 0.09, kind === 'stone' ? 'triangle' : 'sine', 0.09);
    }

    playConfluent() {
      this.playTone(440, 880, 0.16, 'sine', 0.09);
    }

    playHearthIgnite(bounces) {
      const f = 260 + Math.min(bounces, 4) * 55;
      this.playTone(f, f * 1.4, 0.22, 'sawtooth', 0.06);
    }

    playBlocked() {
      this.playTone(180, 95, 0.12, 'square', 0.06);
    }

    playSiltClog() {
      this.playTone(140, 58, 0.24, 'sawtooth', 0.09);
    }

    playVent() {
      this.playTone(620, 210, 0.28, 'triangle', 0.07);
    }

    playWin() {
      [392, 493.88, 587.33, 783.99].forEach((freq, idx) => {
        setTimeout(() => this.playTone(freq, freq * 1.03, 0.24, 'triangle', 0.09), idx * 95);
      });
    }

    playLose() {
      [240, 196, 146.8].forEach((freq, idx) => {
        setTimeout(() => this.playTone(freq, freq * 0.88, 0.28, 'sawtooth', 0.07), idx * 120);
      });
    }
  }

  HB.SoundEngine = SoundEngine;
})(window.HydraBellows = window.HydraBellows || {});
