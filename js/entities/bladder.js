(function (HB) {
  'use strict';

  const Utils = HB.Utils;
  const CFG = HB.BLADDER;

  class AirBladder {
    constructor(config) {
      this.id = config.id || 'A';
      this.label = config.label || 'Bladder A';
      this.reserve = config.initialReserve !== undefined ? config.initialReserve : CFG.maxReserve;
      this.maxReserve = config.maxReserve || CFG.maxReserve;
      this.rechargeRate = config.rechargeRate || CFG.rechargeRate;
      this.compressRate = config.compressRate || CFG.compressRate;
      this.compression = 0;
      this.isCompressing = false;
      this.ventCooldown = 0;
      this.squashRatio = 0;
    }

    update(dt, isActive) {
      if (this.ventCooldown > 0) {
        this.ventCooldown = Math.max(0, this.ventCooldown - dt);
        this.isCompressing = false;
        this.compression = Math.max(0, this.compression - dt * 140);
      }

      if (this.isCompressing && this.ventCooldown <= 0) {
        const gain = this.compressRate * dt;
        if (this.reserve > 0) {
          const actualGain = Math.min(gain, this.reserve + 15);
          this.compression += actualGain;
          this.reserve = Math.max(0, this.reserve - gain * 0.48);
        }

        if (this.compression >= CFG.overpressureLimit) {
          this.compression = 0;
          this.isCompressing = false;
          this.ventCooldown = 0.85;
          this.reserve = Math.max(0, this.reserve - CFG.overpressureVentPenalty);
          return { overpressured: true };
        }
      } else {
        const rate = isActive ? this.rechargeRate * 0.72 : this.rechargeRate * 1.18;
        this.reserve = Utils.clamp(this.reserve + rate * dt, 0, this.maxReserve);
      }

      const targetSquash = this.compression / CFG.overpressureLimit;
      this.squashRatio = Utils.lerp(this.squashRatio, targetSquash, Math.min(1, dt * 14));
      return { overpressured: false };
    }

    applyBackpressure(amount) {
      this.reserve = Math.max(0, this.reserve - amount);
      this.compression = Math.max(0, this.compression - amount * 0.5);
    }
  }

  HB.Entities = HB.Entities || {};
  HB.Entities.AirBladder = AirBladder;
})(window.HydraBellows = window.HydraBellows || {});
