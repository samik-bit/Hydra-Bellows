(function (HB) {
  'use strict';

  class SiltedFloodgate {
    constructor(config) {
      this.id = config.id || `gate_${Math.random().toString(36).slice(2, 6)}`;
      this.x = config.x;
      this.y = config.y;
      this.radius = config.radius || 28;
      this.penalty = config.penalty !== undefined ? config.penalty : 16;
      this.clogAnim = 0;
      this.closedRatio = 1.0;
    }

    isOpen() {
      return this.closedRatio < 0.35;
    }

    update(dt) {
      if (this.clogAnim > 0) {
        this.clogAnim = Math.max(0, this.clogAnim - dt * 2.5);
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
