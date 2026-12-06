(function (HB) {
  'use strict';

  const Utils = HB.Utils;

  class ForgeHearth {
    constructor(config) {
      this.id = config.id;
      this.label = config.label || config.id;
      this.x = config.x;
      this.y = config.y;
      this.radius = config.radius || 30;
      this.temp = config.initialTemp !== undefined ? config.initialTemp : 76;
      this.decayRate = config.decayRate !== undefined ? config.decayRate : 3.8;
      this.minSustainTemp = config.minSustainTemp || HB.HEARTH.minSustainTemp;
      this.igniteAnim = 0;
      this.rejectAnim = 0;
      this.pulsePhase = Math.random() * Math.PI * 2;
    }

    update(dt, extraDecay) {
      this.pulsePhase += dt * (2 + (this.temp / 100) * 4);
      const decay = (this.decayRate + (extraDecay || 0)) * dt;
      this.temp = Math.max(0, this.temp - decay);
      if (this.igniteAnim > 0) this.igniteAnim = Math.max(0, this.igniteAnim - dt * 3);
      if (this.rejectAnim > 0) this.rejectAnim = Math.max(0, this.rejectAnim - dt * 3);
    }

    isLit() {
      return this.temp >= this.minSustainTemp;
    }

    isExtinguished() {
      return this.temp <= 0.05;
    }

    receivePulse(pulse) {
      if (!pulse.isIndirectQualified()) {
        this.rejectAnim = 1.0;
        return { accepted: false, heatAdded: 0, reason: 'DIRECT_BLOCKED' };
      }
      const heat = pulse.computeThermalPayload();
      const before = this.temp;
      this.temp = Utils.clamp(this.temp + heat, 0, HB.HEARTH.maxTemp);
      this.igniteAnim = 1.0;
      return {
        accepted: true,
        heatAdded: this.temp - before,
        bounces: pulse.bounces,
        confluent: pulse.confluentBoosted
      };
    }
  }

  HB.Entities = HB.Entities || {};
  HB.Entities.ForgeHearth = ForgeHearth;
})(window.HydraBellows = window.HydraBellows || {});
