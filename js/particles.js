(function (HB) {
  'use strict';

  class ParticleSystem {
    constructor() {
      this.particles = [];
      this.rings = [];
      this.texts = [];
    }

    clear() {
      this.particles.length = 0;
      this.rings.length = 0;
      this.texts.length = 0;
    }

    spawnBurst(x, y, color, count, speed, size, life) {
      const n = count || 10;
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2;
        const sp = (0.35 + Math.random() * 0.75) * (speed || 120);
        this.particles.push({
          x,
          y,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          size: (0.6 + Math.random() * 0.7) * (size || 3.5),
          color,
          life: life || 0.5,
          maxLife: life || 0.5
        });
      }
    }

    spawnRing(x, y, color, maxRadius, duration) {
      this.rings.push({
        x,
        y,
        color,
        maxRadius: maxRadius || 42,
        life: duration || 0.35,
        maxLife: duration || 0.35
      });
    }

    spawnText(x, y, text, color) {
      this.texts.push({
        x,
        y,
        text,
        color: color || '#fff',
        life: 0.95,
        maxLife: 0.95
      });
    }

    update(dt) {
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life -= dt;
        if (p.life <= 0) {
          this.particles.splice(i, 1);
          continue;
        }
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vx *= 0.95;
        p.vy *= 0.95;
      }

      for (let i = this.rings.length - 1; i >= 0; i--) {
        const r = this.rings[i];
        r.life -= dt;
        if (r.life <= 0) this.rings.splice(i, 1);
      }

      for (let i = this.texts.length - 1; i >= 0; i--) {
        const t = this.texts[i];
        t.life -= dt;
        t.y -= dt * 28;
        if (t.life <= 0) this.texts.splice(i, 1);
      }
    }
  }

  HB.ParticleSystem = ParticleSystem;
})(window.HydraBellows = window.HydraBellows || {});
