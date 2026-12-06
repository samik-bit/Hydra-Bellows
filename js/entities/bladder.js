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

  class BellowsArray {
    constructor(config) {
      this.x = config.x || 110;
      this.y = config.y || 320;
      this.angle = config.initialAngle !== undefined ? config.initialAngle : -0.35;
      this.minAngle = config.minAngle !== undefined ? config.minAngle : -Math.PI * 0.46;
      this.maxAngle = config.maxAngle !== undefined ? config.maxAngle : Math.PI * 0.46;
      this.nozzleLength = config.nozzleLength || 44;

      const bladderDefs = config.bladders || [{ id: 'A', label: 'Bladder A' }];
      this.bladders = bladderDefs.map((b) => new AirBladder(b));
      this.activeIndex = 0;
      this.recoil = 0;
    }

    get activeBladder() {
      return this.bladders[this.activeIndex];
    }

    switchBladder(dir) {
      if (this.bladders.length <= 1) return false;
      this.activeBladder.isCompressing = false;
      this.activeBladder.compression = 0;
      const step = dir !== undefined ? dir : 1;
      this.activeIndex = (this.activeIndex + step + this.bladders.length) % this.bladders.length;
      return true;
    }

    aimAt(tx, ty) {
      const a = Math.atan2(ty - this.y, tx - this.x);
      this.angle = Utils.clamp(a, this.minAngle, this.maxAngle);
    }

    rotateAim(deltaAngle) {
      this.angle = Utils.clamp(this.angle + deltaAngle, this.minAngle, this.maxAngle);
    }

    getNozzleTip() {
      return {
        x: this.x + Math.cos(this.angle) * (this.nozzleLength - this.recoil * 8),
        y: this.y + Math.sin(this.angle) * (this.nozzleLength - this.recoil * 8)
      };
    }

    startCompress() {
      const b = this.activeBladder;
      if (b.ventCooldown > 0 || b.reserve < 8) return false;
      b.isCompressing = true;
      return true;
    }

    releasePulse() {
      const b = this.activeBladder;
      if (!b.isCompressing) return null;
      b.isCompressing = false;
      const charge = b.compression;
      b.compression = 0;

      if (charge < CFG.minFireCharge) {
        return { tooWeak: true, charge };
      }

      const ratio = Utils.clamp((charge - CFG.minFireCharge) / (CFG.overpressureLimit - CFG.minFireCharge), 0, 1);
      const speed = Utils.lerp(HB.PHYSICS.minLaunchSpeed, HB.PHYSICS.maxLaunchSpeed, ratio);
      const tip = this.getNozzleTip();
      this.recoil = 1.0;

      return {
        tooWeak: false,
        x: tip.x,
        y: tip.y,
        angle: this.angle,
        speed,
        charge,
        powerRatio: ratio,
        bladderId: b.id
      };
    }

    update(dt) {
      this.recoil = Math.max(0, this.recoil - dt * 6);
      let overpressured = false;
      for (let i = 0; i < this.bladders.length; i++) {
        const res = this.bladders[i].update(dt, i === this.activeIndex);
        if (res.overpressured) overpressured = true;
      }
      return { overpressured };
    }
  }

  HB.Entities = HB.Entities || {};
  HB.Entities.AirBladder = AirBladder;
  HB.Entities.BellowsArray = BellowsArray;
})(window.HydraBellows = window.HydraBellows || {});
