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

  function raycastSegment(ox, oy, dx, dy, ax, ay, bx, by) {
    const sx = bx - ax;
    const sy = by - ay;
    const denom = dx * sy - dy * sx;
    if (Math.abs(denom) < 1e-7) return null;

    const qpx = ax - ox;
    const qpy = ay - oy;
    const t = (qpx * sy - qpy * sx) / denom;
    const u = (qpx * dy - qpy * dx) / denom;

    if (t > 1e-4 && u >= 0 && u <= 1) {
      const segLen = Math.hypot(sx, sy) || 1;
      let nx = -sy / segLen;
      let ny = sx / segLen;
      if (nx * dx + ny * dy > 0) {
        nx = -nx;
        ny = -ny;
      }
      return {
        t,
        x: ox + t * dx,
        y: oy + t * dy,
        nx,
        ny
      };
    }
    return null;
  }

  function raycastCircle(ox, oy, dx, dy, cx, cy, radius) {
    const fx = ox - cx;
    const fy = oy - cy;
    const b = 2 * (fx * dx + fy * dy);
    const c = fx * fx + fy * fy - radius * radius;
    const disc = b * b - 4 * c;
    if (disc < 0) return null;
    const sqrtDisc = Math.sqrt(disc);
    const t = (-b - sqrtDisc) * 0.5;
    if (t <= 1e-4) return null;
    return {
      t,
      x: ox + t * dx,
      y: oy + t * dy
    };
  }

  function predictTrajectory(originX, originY, angle, walls, hearths, floodgates, maxBounces, maxDist) {
    const points = [{ x: originX, y: originY, bounceIndex: 0 }];
    let ox = originX;
    let oy = originY;
    let dx = Math.cos(angle);
    let dy = Math.sin(angle);
    let remainingDist = maxDist || 980;
    const limitBounces = maxBounces !== undefined ? maxBounces : 2;
    let bounces = 0;

    for (let step = 0; step <= limitBounces && remainingDist > 5; step++) {
      let bestHit = null;
      let hitType = null;

      for (let i = 0; i < walls.length; i++) {
        const w = walls[i];
        const seg = w.getEndpoints ? w.getEndpoints() : w;
        const hit = raycastSegment(ox, oy, dx, dy, seg.ax, seg.ay, seg.bx, seg.by);
        if (hit && hit.t <= remainingDist && (!bestHit || hit.t < bestHit.t)) {
          bestHit = hit;
          hitType = 'wall';
        }
      }

      if (hearths) {
        for (let i = 0; i < hearths.length; i++) {
          const h = hearths[i];
          const hit = raycastCircle(ox, oy, dx, dy, h.x, h.y, h.radius + 6);
          if (hit && hit.t <= remainingDist && (!bestHit || hit.t < bestHit.t)) {
            bestHit = hit;
            hitType = bounces >= 1 ? 'hearth-valid' : 'hearth-blocked';
          }
        }
      }

      if (floodgates) {
        for (let i = 0; i < floodgates.length; i++) {
          const g = floodgates[i];
          if (g.isOpen && g.isOpen()) continue;
          const hit = raycastCircle(ox, oy, dx, dy, g.x, g.y, g.radius + 6);
          if (hit && hit.t <= remainingDist && (!bestHit || hit.t < bestHit.t)) {
            bestHit = hit;
            hitType = 'floodgate';
          }
        }
      }

      if (!bestHit) {
        points.push({
          x: ox + dx * remainingDist,
          y: oy + dy * remainingDist,
          bounceIndex: bounces,
          hitType: 'none'
        });
        break;
      }

      points.push({
        x: bestHit.x,
        y: bestHit.y,
        bounceIndex: bounces,
        hitType
      });

      if (hitType !== 'wall' || bounces >= limitBounces) {
        break;
      }

      remainingDist -= bestHit.t;
      const ref = reflectVelocity(dx, dy, bestHit.nx, bestHit.ny, 1);
      dx = ref.vx;
      dy = ref.vy;
      ox = bestHit.x + bestHit.nx * 2;
      oy = bestHit.y + bestHit.ny * 2;
      bounces += 1;
    }

    return points;
  }

  HB.Physics = {
    closestPointOnSegment,
    circleSegmentCollision,
    reflectVelocity,
    raycastSegment,
    raycastCircle,
    predictTrajectory
  };
})(window.HydraBellows = window.HydraBellows || {});
