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

  HB.Entities = HB.Entities || {};
  HB.Entities.AqueductChannel = AqueductChannel;
})(window.HydraBellows = window.HydraBellows || {});
