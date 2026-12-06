(function (HB) {
  'use strict';

  let nextPulseId = 1;

  class AirPulse {
    constructor(launchData) {
      this.id = nextPulseId++;
      this.x = launchData.x;
      this.y = launchData.y;
      this.vx = Math.cos(launchData.angle) * launchData.speed;
      this.vy = Math.sin(launchData.angle) * launchData.speed;
      this.powerRatio = launchData.powerRatio || 0.5;
      this.radius = HB.PHYSICS.pulseBaseRadius + this.powerRatio * 4.5;
      this.bounces = 0;
      this.maxBounces = launchData.maxBounces || HB.PHYSICS.pulseMaxBounces;
      this.age = 0;
      this.maxLifetime = HB.PHYSICS.pulseMaxLifetime;
      this.alive = true;
      this.confluentBoosted = false;
      this.heatMultiplier = 1.0;
      this.trail = [];
      this.lastWallId = null;
      this.lastWallTimer = 0;
    }

    update(dt, channels) {
      if (!this.alive) return;
      this.age += dt;
      if (this.lastWallTimer > 0) this.lastWallTimer -= dt;

      if (this.age >= this.maxLifetime || this.bounces > this.maxBounces) {
        this.alive = false;
        return;
      }

      this.trail.push({ x: this.x, y: this.y, bounces: this.bounces });
      if (this.trail.length > 14) this.trail.shift();

      if (channels) {
        for (let i = 0; i < channels.length; i++) {
          const flow = channels[i].getFlowAt(this.x, this.y);
          if (flow) {
            this.vx += flow.vx * dt * 0.15;
            this.vy += flow.vy * dt * 0.15;
            break;
          }
        }
      }

      const drag = Math.pow(HB.PHYSICS.airDrag, dt * 60);
      this.vx *= drag;
      this.vy *= drag;
      this.x += this.vx * dt;
      this.y += this.vy * dt;

      if (
        this.x < -30 ||
        this.x > HB.CANVAS_WIDTH + 30 ||
        this.y < -30 ||
        this.y > HB.CANVAS_HEIGHT + 30
      ) {
        this.alive = false;
      }
    }

    registerRebound(wallId, restitution) {
      this.bounces += 1;
      this.lastWallId = wallId;
      this.lastWallTimer = 0.04;
      if (restitution > 1.0) {
        this.heatMultiplier *= 1.08;
      }
      if (this.bounces > this.maxBounces) {
        this.alive = false;
      }
    }

    isIndirectQualified() {
      return this.bounces >= 1;
    }

    computeThermalPayload() {
      if (!this.isIndirectQualified()) return 0;
      const base = HB.HEARTH.reboundBaseHeat * (0.72 + this.powerRatio * 0.58);
      const extraBounceBonus = 1 + Math.max(0, this.bounces - 1) * HB.HEARTH.multiBounceBonus;
      return base * extraBounceBonus * this.heatMultiplier;
    }
  }

  HB.Entities = HB.Entities || {};
  HB.Entities.AirPulse = AirPulse;
})(window.HydraBellows = window.HydraBellows || {});
