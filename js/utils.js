(function (HB) {
  'use strict';

  HB.Utils = {
    clamp(val, min, max) {
      return Math.max(min, Math.min(max, val));
    },

    lerp(a, b, t) {
      return a + (b - a) * t;
    },

    dist(x1, y1, x2, y2) {
      return Math.hypot(x2 - x1, y2 - y1);
    },

    distSq(x1, y1, x2, y2) {
      const dx = x2 - x1;
      const dy = y2 - y1;
      return dx * dx + dy * dy;
    },

    dot(ax, ay, bx, by) {
      return ax * bx + ay * by;
    },

    normalize(x, y) {
      const len = Math.hypot(x, y) || 1;
      return { x: x / len, y: y / len, len };
    },

    angleDiff(a, b) {
      let d = (b - a + Math.PI) % (Math.PI * 2);
      if (d < 0) d += Math.PI * 2;
      return d - Math.PI;
    },

    formatTime(seconds) {
      const s = Math.max(0, Math.ceil(seconds));
      const m = Math.floor(s / 60);
      const rem = s % 60;
      return m > 0 ? `${m}:${String(rem).padStart(2, '0')}` : `${rem}s`;
    }
  };
})(window.HydraBellows = window.HydraBellows || {});
