(function (HB) {
  'use strict';

  class SiltedFloodgate {
    constructor(config) {
      this.id = config.id || `gate_${Math.random().toString(36).slice(2, 6)}`;
      this.baseX = config.x;
      this.baseY = config.y;
      this.x = config.x;
      this.y = config.y;
      this.radius = config.radius || 28;
      this.penalty = config.penalty !== undefined ? config.penalty : 16;
      this.mode = config.mode || 'static'; // 'static' | 'cyclic' | 'patrol'
      this.period = config.period || 5.2;
      this.phase = config.phase || 0;
      this.moveDx = config.moveDx || 0;
      this.moveDy = config.moveDy || 0;
      this.clogAnim = 0;
      this.closedRatio = 1.0;
      this.warningRatio = 0;
    }

    isOpen() {
      return this.closedRatio < 0.35;
    }

    update(dt) {
      if (this.clogAnim > 0) {
        this.clogAnim = Math.max(0, this.clogAnim - dt * 2.5);
      }

      if (this.mode === 'cyclic') {
        this.phase += dt;
        const cyclePos = (this.phase % this.period) / this.period;
        // Closed for 60% of cycle, smoothly opens for 40%
        if (cyclePos < 0.55) {
          this.closedRatio = 1.0;
          this.warningRatio = 0;
        } else if (cyclePos < 0.65) {
          this.closedRatio = 1.0 - (cyclePos - 0.55) / 0.1;
          this.warningRatio = 0;
        } else if (cyclePos < 0.88) {
          this.closedRatio = 0.0;
          this.warningRatio = cyclePos > 0.78 ? (cyclePos - 0.78) / 0.1 : 0;
        } else {
          this.closedRatio = (cyclePos - 0.88) / 0.12;
          this.warningRatio = 1.0;
        }
      } else if (this.mode === 'patrol') {
        this.phase += dt * (2 * Math.PI / this.period);
        const offset = Math.sin(this.phase);
        this.x = this.baseX + this.moveDx * offset;
        this.y = this.baseY + this.moveDy * offset;
        this.closedRatio = 1.0;
      } else {
        this.closedRatio = 1.0;
      }
    }

    checkCollision(pulse) {
      if (this.isOpen()) return false;
      const dx = pulse.x - this.x;
      const dy = pulse.y - this.y;
      const hitR = this.radius * (0.65 + 0.35 * this.closedRatio) + pulse.radius;
      if (dx * dx + dy * dy <= hitR * hitR) {
        this.clogAnim = 1.0;
        return true;
      }
      return false;
    }
  }

  HB.Entities = HB.Entities || {};
  HB.Entities.SiltedFloodgate = SiltedFloodgate;
})(window.HydraBellows = window.HydraBellows || {});
