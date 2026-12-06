(function (HB) {
  'use strict';

  const Utils = HB.Utils;

  function closestPointOnSegment(px, py, ax, ay, bx, by) {
    const abx = bx - ax;
    const aby = by - ay;
    const lenSq = abx * abx + aby * aby;
    if (lenSq < 1e-8) {
      return { x: ax, y: ay, t: 0 };
    }
    const t = Utils.clamp(((px - ax) * abx + (py - ay) * aby) / lenSq, 0, 1);
    return {
      x: ax + t * abx,
      y: ay + t * aby,
      t
    };
  }

  function circleSegmentCollision(cx, cy, radius, ax, ay, bx, by, thickness) {
    const halfThick = (thickness || 0) * 0.5;
    const hitRadius = radius + halfThick;
    const closest = closestPointOnSegment(cx, cy, ax, ay, bx, by);
    const dx = cx - closest.x;
    const dy = cy - closest.y;
    const distSq = dx * dx + dy * dy;

    if (distSq > hitRadius * hitRadius) {
      return null;
    }

    const dist = Math.sqrt(distSq);
    let nx, ny;
    if (dist > 1e-6) {
      nx = dx / dist;
      ny = dy / dist;
    } else {
      const segNorm = Utils.normalize(-(by - ay), bx - ax);
      nx = segNorm.x;
      ny = segNorm.y;
    }

    return {
      hitX: closest.x,
      hitY: closest.y,
      nx,
      ny,
      penetration: hitRadius - dist
    };
  }

  function reflectVelocity(vx, vy, nx, ny, restitution) {
    const dot = vx * nx + vy * ny;
    if (dot >= 0) {
      return { vx, vy, bounced: false };
    }
    const r = restitution !== undefined ? restitution : 1.0;
    const rx = (vx - 2 * dot * nx) * r;
    const ry = (vy - 2 * dot * ny) * r;
    return { vx: rx, vy: ry, bounced: true };
  }

  HB.Physics = {
    closestPointOnSegment,
    circleSegmentCollision,
    reflectVelocity
  };
})(window.HydraBellows = window.HydraBellows || {});
