(function (HB) {
  'use strict';

  const Physics = HB.Physics;

  class AqueductChannel {
    constructor(config) {
      this.points = config.points || [];
      this.width = config.width || 68;
      this.flowSpeed = config.flowSpeed || 24;
      this.phase = Math.random() * 100;
    }

    update(dt) {
      this.phase += dt * this.flowSpeed * 0.05;
    }

    getFlowAt(px, py) {
      const halfW = this.width * 0.5;
      for (let i = 0; i < this.points.length - 1; i++) {
        const a = this.points[i];
        const b = this.points[i + 1];
        const closest = Physics.closestPointOnSegment(px, py, a.x, a.y, b.x, b.y);
        const dx = px - closest.x;
        const dy = py - closest.y;
        if (dx * dx + dy * dy <= halfW * halfW) {
          const dirLen = Math.hypot(b.x - a.x, b.y - a.y) || 1;
          return {
            vx: ((b.x - a.x) / dirLen) * this.flowSpeed,
            vy: ((b.y - a.y) / dirLen) * this.flowSpeed
          };
        }
      }
      return null;
    }
  }

  class ConfluentJunction {
    constructor(config) {
      this.id = config.id || 'junc';
      this.x = config.x;
      this.y = config.y;
      this.radius = config.radius || 28;
      this.boostMultiplier = config.boostMultiplier || HB.HEARTH.confluentMultiplier;
      this.speedBoost = config.speedBoost || 1.15;
      this.pulseAnim = 0;
      this.cooldownMap = new Map();
    }

    update(dt) {
      this.pulseAnim += dt * 3.2;
      for (const [id, t] of this.cooldownMap.entries()) {
        if (t - dt <= 0) this.cooldownMap.delete(id);
        else this.cooldownMap.set(id, t - dt);
      }
    }

    tryBoostPulse(pulse) {
      if (this.cooldownMap.has(pulse.id)) return false;
      const dx = pulse.x - this.x;
      const dy = pulse.y - this.y;
      const hitR = this.radius + pulse.radius;
      if (dx * dx + dy * dy <= hitR * hitR) {
        this.cooldownMap.set(pulse.id, 0.5);
        pulse.confluentBoosted = true;
        pulse.heatMultiplier *= this.boostMultiplier;
        pulse.vx *= this.speedBoost;
        pulse.vy *= this.speedBoost;
        this.pulseAnim = 0;
        return true;
      }
      return false;
    }
  }

  class ThermalLink {
    constructor(aId, bId, rate) {
      this.aId = aId;
      this.bId = bId;
      this.rate = rate !== undefined ? rate : HB.HEARTH.linkTransferRate;
      this.flowDirection = 0;
      this.flowPhase = Math.random() * Math.PI * 2;
    }

    update(dt, hearthMap) {
      const a = hearthMap.get(this.aId);
      const b = hearthMap.get(this.bId);
      if (!a || !b) return;
      const diff = a.temp - b.temp;
      const transfer = diff * this.rate * dt;
      a.temp = HB.Utils.clamp(a.temp - transfer, 0, HB.HEARTH.maxTemp);
      b.temp = HB.Utils.clamp(b.temp + transfer, 0, HB.HEARTH.maxTemp);
      this.flowDirection = Math.abs(diff) < 1 ? 0 : (diff > 0 ? 1 : -1);
      this.flowPhase += dt * (2.5 + Math.abs(diff) * 0.08) * (this.flowDirection || 0.4);
    }
  }

  HB.Entities = HB.Entities || {};
  HB.Entities.AqueductChannel = AqueductChannel;
  HB.Entities.ConfluentJunction = ConfluentJunction;
  HB.Entities.ThermalLink = ThermalLink;
})(window.HydraBellows = window.HydraBellows || {});
