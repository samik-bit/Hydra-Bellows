(function (HB) {
  'use strict';

  class BumperWall {
    constructor(config) {
      this.id = config.id || `wall_${Math.random().toString(36).slice(2, 7)}`;
      this.kind = config.kind || 'stone'; // 'stone' | 'brass' | 'vane'
      this.thickness = config.thickness || 14;
      this.restitution = config.restitution !== undefined
        ? config.restitution
        : (this.kind === 'brass' || this.kind === 'vane' ? 1.06 : 0.96);

      if (config.cx !== undefined && config.cy !== undefined) {
        this.cx = config.cx;
        this.cy = config.cy;
        this.length = config.length || 130;
        this.angle = config.angle || 0;
      } else {
        this.ax = config.ax;
        this.ay = config.ay;
        this.bx = config.bx;
        this.by = config.by;
        this.cx = (this.ax + this.bx) * 0.5;
        this.cy = (this.ay + this.by) * 0.5;
        this.length = Math.hypot(this.bx - this.ax, this.by - this.ay);
        this.angle = Math.atan2(this.by - this.ay, this.bx - this.ax);
      }

      this.hitFlash = 0;
      this.rotatable = Boolean(config.rotatable || this.kind === 'vane');
      this.baseAngle = this.angle;
      this.minAngle = config.minAngle !== undefined ? config.minAngle : this.baseAngle - 0.75;
      this.maxAngle = config.maxAngle !== undefined ? config.maxAngle : this.baseAngle + 0.75;
      this.oscillateSpeed = config.oscillateSpeed || 0;
      this.oscillateAmp = config.oscillateAmp || 0;
      this.oscillatePhase = config.oscillatePhase || 0;
    }

    getEndpoints() {
      const half = this.length * 0.5;
      const cos = Math.cos(this.angle);
      const sin = Math.sin(this.angle);
      return {
        ax: this.cx - cos * half,
        ay: this.cy - sin * half,
        bx: this.cx + cos * half,
        by: this.cy + sin * half
      };
    }

    rotate(deltaAngle) {
      if (!this.rotatable) return false;
      this.angle = HB.Utils.clamp(this.angle + deltaAngle, this.minAngle, this.maxAngle);
      return true;
    }

    update(dt) {
      if (this.hitFlash > 0) {
        this.hitFlash = Math.max(0, this.hitFlash - dt * 4.5);
      }
      if (this.oscillateSpeed > 0 && this.oscillateAmp > 0) {
        this.oscillatePhase += dt * this.oscillateSpeed;
        this.angle = this.baseAngle + Math.sin(this.oscillatePhase) * this.oscillateAmp;
      }
    }

    triggerImpact() {
      this.hitFlash = 1.0;
    }
  }

  HB.Entities = HB.Entities || {};
  HB.Entities.BumperWall = BumperWall;
})(window.HydraBellows = window.HydraBellows || {});
