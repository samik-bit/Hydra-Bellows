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

  class HearthNetwork {
    constructor(hearthConfigs, linkPairs, linkRate) {
      this.hearths = hearthConfigs.map((cfg) => new ForgeHearth(cfg));
      this.map = new Map();
      this.hearths.forEach((h) => this.map.set(h.id, h));
      this.links = (linkPairs || []).map(
        ([a, b]) => new HB.Entities.ThermalLink(a, b, linkRate)
      );
      this.surgeTimer = 0;
    }

    update(dt, surgeConfig) {
      let extraDecay = 0;
      let surgeActive = false;
      if (surgeConfig && surgeConfig.enabled) {
        this.surgeTimer += dt;
        const cycle = surgeConfig.period || 10;
        const pos = this.surgeTimer % cycle;
        if (pos > cycle - (surgeConfig.duration || 2.8)) {
          extraDecay = surgeConfig.extraDecay || 2.2;
          surgeActive = true;
        }
      }

      for (let i = 0; i < this.hearths.length; i++) {
        this.hearths[i].update(dt, extraDecay);
      }
      for (let i = 0; i < this.links.length; i++) {
        this.links[i].update(dt, this.map);
      }
      return { surgeActive };
    }

    allLit() {
      return this.hearths.every((h) => h.isLit());
    }

    anyExtinguished() {
      return this.hearths.find((h) => h.isExtinguished()) || null;
    }

    litCount() {
      return this.hearths.reduce((acc, h) => acc + (h.isLit() ? 1 : 0), 0);
    }

    averageTemp() {
      if (!this.hearths.length) return 0;
      return this.hearths.reduce((sum, h) => sum + h.temp, 0) / this.hearths.length;
    }
  }

  HB.Entities = HB.Entities || {};
  HB.Entities.ForgeHearth = ForgeHearth;
  HB.Entities.HearthNetwork = HearthNetwork;
})(window.HydraBellows = window.HydraBellows || {});
