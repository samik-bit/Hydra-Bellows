(function (HB) {
  'use strict';

  const C = HB.COLORS;

  class CanvasRenderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.time = 0;
    }

    render(state, dt) {
      this.time += dt || 0;
      const ctx = this.ctx;
      const W = HB.CANVAS_WIDTH;
      const H = HB.CANVAS_HEIGHT;

      ctx.clearRect(0, 0, W, H);
      this.drawDeltaBackdrop(ctx, W, H, state.surgeActive);
      this.drawAqueductChannels(ctx, state.channels);
      this.drawThermalLinks(ctx, state.hearthNetwork);
      this.drawConfluentJunctions(ctx, state.junctions);
      this.drawAimPreview(ctx, state);
      this.drawWalls(ctx, state.walls);
      this.drawFloodgates(ctx, state.floodgates);
      this.drawHearths(ctx, state.hearthNetwork);
      this.drawBellows(ctx, state.bellows);
      this.drawPulses(ctx, state.pulses);
      this.drawParticles(ctx, state.particles);
      this.drawStageTimer(ctx, state);
    }

    drawDeltaBackdrop(ctx, W, H, surgeActive) {
      const grad = ctx.createLinearGradient(0, 0, W, H);
      grad.addColorStop(0, '#0a1822');
      grad.addColorStop(0.55, '#0d202c');
      grad.addColorStop(1, '#08141c');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // Subtle aqueduct masonry grid
      ctx.strokeStyle = 'rgba(130, 175, 198, 0.045)';
      ctx.lineWidth = 1;
      for (let x = 40; x < W; x += 56) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, H);
        ctx.stroke();
      }
      for (let y = 40; y < H; y += 56) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(W, y);
        ctx.stroke();
      }

      if (surgeActive) {
        const alpha = 0.08 + 0.06 * Math.sin(this.time * 8);
        ctx.fillStyle = `rgba(255, 92, 42, ${alpha})`;
        ctx.fillRect(0, 0, W, H);
      }
    }

    drawAqueductChannels(ctx, channels) {
      if (!channels) return;
      ctx.save();
      ctx.lineCap = 'round';
      ctx.lineJoin = 'round';

      for (let i = 0; i < channels.length; i++) {
        const ch = channels[i];
        if (ch.points.length < 2) continue;

        const tracePath = () => {
          ctx.beginPath();
          ctx.moveTo(ch.points[0].x, ch.points[0].y);
          for (let p = 1; p < ch.points.length; p++) {
            ctx.lineTo(ch.points[p].x, ch.points[p].y);
          }
        };

        // Outer stone rim
        tracePath();
        ctx.strokeStyle = C.bankStone;
        ctx.lineWidth = ch.width + 18;
        ctx.stroke();

        // Inner carved stone ledge
        tracePath();
        ctx.strokeStyle = C.bankHighlight;
        ctx.lineWidth = ch.width + 6;
        ctx.stroke();

        // Deep water bed
        tracePath();
        ctx.strokeStyle = C.waterDeep;
        ctx.lineWidth = ch.width;
        ctx.stroke();

        // Flowing water current streaks
        tracePath();
        ctx.strokeStyle = 'rgba(70, 175, 206, 0.28)';
        ctx.lineWidth = ch.width * 0.56;
        ctx.setLineDash([28, 34]);
        ctx.lineDashOffset = -ch.phase * 14;
        ctx.stroke();
        ctx.setLineDash([]);
      }
      ctx.restore();
    }

    drawThermalLinks(ctx, network) {
      if (!network) return;
      ctx.save();
      for (let i = 0; i < network.links.length; i++) {
        const link = network.links[i];
        const a = network.map.get(link.aId);
        const b = network.map.get(link.bId);
        if (!a || !b) continue;

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = 'rgba(72, 42, 24, 0.85)';
        ctx.lineWidth = 10;
        ctx.stroke();

        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = C.copperPipe;
        ctx.lineWidth = 4;
        ctx.stroke();

        // Heat siphon beads traveling along conduit
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const count = 4;
        for (let k = 0; k < count; k++) {
          let t = ((link.flowPhase * 0.25 + k / count) % 1 + 1) % 1;
          const px = a.x + dx * t;
          const py = a.y + dy * t;
          ctx.beginPath();
          ctx.arc(px, py, 3.2, 0, Math.PI * 2);
          ctx.fillStyle = link.flowDirection === 0 ? '#a87d52' : '#ffab4a';
          ctx.fill();
        }
      }
      ctx.restore();
    }

    drawConfluentJunctions(ctx, junctions) {
      if (!junctions) return;
      ctx.save();
      for (let i = 0; i < junctions.length; i++) {
        const j = junctions[i];
        const pulse = 0.5 + 0.5 * Math.sin(j.pulseAnim);

        ctx.beginPath();
        ctx.arc(j.x, j.y, j.radius + 6 + pulse * 4, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(94, 255, 184, 0.26)';
        ctx.lineWidth = 2;
        ctx.stroke();

        ctx.beginPath();
        ctx.arc(j.x, j.y, j.radius, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(18, 68, 66, 0.72)';
        ctx.fill();
        ctx.strokeStyle = C.airConfluent;
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.fillStyle = '#c8ffea';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('CONFLUENT', j.x, j.y - 5);
        ctx.fillText(`x${j.boostMultiplier.toFixed(1)}`, j.x, j.y + 7);
      }
      ctx.restore();
    }

    drawAimPreview(ctx, state) {
      const bellows = state.bellows;
      if (!bellows) return;
      const tip = bellows.getNozzleTip();
      const maxBounces = state.previewBounces || 2;
      const pts = HB.Physics.predictTrajectory(
        tip.x,
        tip.y,
        bellows.angle,
        state.walls,
        state.hearthNetwork ? state.hearthNetwork.hearths : [],
        state.floodgates,
        maxBounces,
        920
      );

      ctx.save();
      for (let i = 0; i < pts.length - 1; i++) {
        const a = pts[i];
        const b = pts[i + 1];
        const isRebounded = b.bounceIndex >= 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.setLineDash(isRebounded ? [8, 6] : [5, 7]);
        ctx.lineWidth = isRebounded ? 2.5 : 2;
        ctx.strokeStyle = isRebounded ? 'rgba(255, 196, 84, 0.85)' : 'rgba(139, 233, 255, 0.5)';
        ctx.stroke();

        if (b.hitType === 'wall') {
          ctx.setLineDash([]);
          ctx.beginPath();
          ctx.arc(b.x, b.y, 4.5, 0, Math.PI * 2);
          ctx.fillStyle = '#ffd078';
          ctx.fill();
        } else if (b.hitType === 'hearth-valid') {
          ctx.setLineDash([]);
          ctx.beginPath();
          ctx.arc(b.x, b.y, 7, 0, Math.PI * 2);
          ctx.strokeStyle = C.success;
          ctx.lineWidth = 2;
          ctx.stroke();
        } else if (b.hitType === 'hearth-blocked' || b.hitType === 'floodgate') {
          ctx.setLineDash([]);
          ctx.beginPath();
          ctx.arc(b.x, b.y, 6, 0, Math.PI * 2);
          ctx.strokeStyle = C.danger;
          ctx.lineWidth = 2;
          ctx.stroke();
        }
      }
      ctx.restore();
    }

    drawWalls(ctx, walls) {
      if (!walls) return;
      ctx.save();
      ctx.lineCap = 'round';
      for (let i = 0; i < walls.length; i++) {
        const w = walls[i];
        const seg = w.getEndpoints();

        // Shadow
        ctx.beginPath();
        ctx.moveTo(seg.ax, seg.ay + 4);
        ctx.lineTo(seg.bx, seg.by + 4);
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.45)';
        ctx.lineWidth = w.thickness + 4;
        ctx.stroke();

        // Main bumper body
        ctx.beginPath();
        ctx.moveTo(seg.ax, seg.ay);
        ctx.lineTo(seg.bx, seg.by);
        if (w.kind === 'stone') {
          ctx.strokeStyle = w.hitFlash > 0 ? '#9ab4c7' : '#5f6f7f';
        } else if (w.kind === 'vane') {
          ctx.strokeStyle = w.hitFlash > 0 ? '#fff0b8' : '#e6a84c';
        } else {
          ctx.strokeStyle = w.hitFlash > 0 ? '#ffe79e' : C.brassMid;
        }
        ctx.lineWidth = w.thickness;
        ctx.stroke();

        // Inner highlight bevel
        ctx.beginPath();
        ctx.moveTo(seg.ax, seg.ay);
        ctx.lineTo(seg.bx, seg.by);
        ctx.strokeStyle = w.kind === 'stone' ? '#8ea0b2' : C.brassBright;
        ctx.lineWidth = 3;
        ctx.stroke();

        if (w.rotatable) {
          ctx.beginPath();
          ctx.arc(w.cx, w.cy, 8, 0, Math.PI * 2);
          ctx.fillStyle = '#1b2b36';
          ctx.fill();
          ctx.strokeStyle = C.brassBright;
          ctx.lineWidth = 2;
          ctx.stroke();

          ctx.fillStyle = '#ffe1a6';
          ctx.font = 'bold 9px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('A/D', w.cx, w.cy - 14);
        }
      }
      ctx.restore();
    }

    drawFloodgates(ctx, floodgates) {
      if (!floodgates) return;
      ctx.save();
      for (let i = 0; i < floodgates.length; i++) {
        const g = floodgates[i];
        const open = g.isOpen();

        // Silt hazard ring
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.radius + 7, 0, Math.PI * 2);
        ctx.fillStyle = open ? 'rgba(79, 66, 44, 0.16)' : 'rgba(122, 101, 64, 0.34)';
        ctx.fill();

        if (g.warningRatio > 0) {
          ctx.beginPath();
          ctx.arc(g.x, g.y, g.radius + 11, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 168, 56, ${0.4 + 0.5 * g.warningRatio})`;
          ctx.lineWidth = 2.5;
          ctx.stroke();
        }

        // Gate body
        ctx.beginPath();
        ctx.arc(g.x, g.y, g.radius * (open ? 0.55 : 0.98), 0, Math.PI * 2);
        ctx.fillStyle = g.clogAnim > 0 ? '#a85a2b' : (open ? '#2a373b' : C.siltDark);
        ctx.fill();
        ctx.strokeStyle = open ? '#6e8c8e' : C.siltWarn;
        ctx.lineWidth = 2.5;
        ctx.stroke();

        // Iron lock grate bars when closed
        if (!open) {
          ctx.strokeStyle = '#332919';
          ctx.lineWidth = 3;
          for (let b = -1; b <= 1; b++) {
            const ox = g.x + b * 9;
            ctx.beginPath();
            ctx.moveTo(ox, g.y - g.radius * 0.65);
            ctx.lineTo(ox, g.y + g.radius * 0.65);
            ctx.stroke();
          }
        }

        ctx.fillStyle = open ? '#9ed4c4' : '#f2c879';
        ctx.font = 'bold 9px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(open ? 'OPEN' : 'SILT LOCK', g.x, g.y + g.radius + 15);
      }
      ctx.restore();
    }

    drawHearths(ctx, network) {
      if (!network) return;
      ctx.save();
      for (let i = 0; i < network.hearths.length; i++) {
        const h = network.hearths[i];
        const ratio = h.temp / 100;
        const lit = h.isLit();

        // Outer heat aura
        if (ratio > 0.1) {
          const glow = ctx.createRadialGradient(h.x, h.y, 4, h.x, h.y, h.radius + 26);
          glow.addColorStop(0, lit ? 'rgba(255, 148, 48, 0.55)' : 'rgba(217, 72, 38, 0.3)');
          glow.addColorStop(1, 'rgba(255, 120, 30, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(h.x, h.y, h.radius + 26, 0, Math.PI * 2);
          ctx.fill();
        }

        // Direct-shot baffle shield arc (on left/incoming face to telegraph indirect rule)
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius + 8, Math.PI * 0.62, Math.PI * 1.38);
        ctx.strokeStyle = h.rejectAnim > 0 ? C.danger : 'rgba(148, 178, 198, 0.65)';
        ctx.lineWidth = h.rejectAnim > 0 ? 4 : 3;
        ctx.stroke();

        // Stone hearth basin
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#1b242c';
        ctx.fill();
        ctx.strokeStyle = lit ? '#ff9d42' : (h.temp < 25 ? C.danger : '#6b7a87');
        ctx.lineWidth = 3.5;
        ctx.stroke();

        // Temperature arc gauge
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius - 5, -Math.PI * 0.5, -Math.PI * 0.5 + Math.PI * 2 * ratio);
        ctx.strokeStyle = lit ? '#5effb8' : '#ff5e47';
        ctx.lineWidth = 4;
        ctx.stroke();

        // Inner ember core
        const emberR = 7 + ratio * 11 + Math.sin(h.pulsePhase) * 1.5;
        ctx.beginPath();
        ctx.arc(h.x, h.y, emberR, 0, Math.PI * 2);
        ctx.fillStyle = ratio > 0.45 ? C.emberHot : (ratio > 0.15 ? C.emberWarm : C.coldAsh);
        ctx.fill();

        // Label & Temp
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 12px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${Math.round(h.temp)}°`, h.x, h.y);

        ctx.fillStyle = '#cfe0ea';
        ctx.font = 'bold 10px sans-serif';
        ctx.fillText(h.label, h.x, h.y - h.radius - 12);
      }
      ctx.restore();
    }

    drawBellows(ctx, bellows) {
      if (!bellows) return;
      ctx.save();
      ctx.translate(bellows.x, bellows.y);

      // Hydraulic aqueduct pedestal
      ctx.beginPath();
      ctx.arc(0, 0, 38, 0, Math.PI * 2);
      ctx.fillStyle = '#1d3240';
      ctx.fill();
      ctx.strokeStyle = C.brassMid;
      ctx.lineWidth = 3.5;
      ctx.stroke();

      // Secondary bladder indicators
      bellows.bladders.forEach((b, idx) => {
        const yOff = bellows.bladders.length > 1 ? (idx === 0 ? -24 : 24) : 0;
        const active = idx === bellows.activeIndex;
        const scaleX = 1 - b.squashRatio * 0.35;
        const scaleY = 1 + b.squashRatio * 0.22;

        ctx.save();
        ctx.translate(-26, yOff);
        ctx.scale(scaleX, scaleY);
        ctx.beginPath();
        ctx.ellipse(0, 0, 15, 11, 0, 0, Math.PI * 2);
        ctx.fillStyle = b.ventCooldown > 0
          ? '#ff5f4d'
          : (active ? '#46b5d1' : '#26586b');
        ctx.fill();
        ctx.strokeStyle = active ? '#a8f2ff' : '#4a7b8c';
        ctx.lineWidth = active ? 2.5 : 1.5;
        ctx.stroke();
        ctx.restore();
      });

      // Aiming bronze nozzle
      ctx.save();
      ctx.rotate(bellows.angle);
      const len = bellows.nozzleLength - bellows.recoil * 8;
      ctx.fillStyle = C.brassMid;
      ctx.strokeStyle = C.brassBright;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(0, -10, len, 20, 5);
      ctx.fill();
      ctx.stroke();

      // Compression charge bar on nozzle
      const activeB = bellows.activeBladder;
      if (activeB.compression > 0) {
        const frac = Math.min(1, activeB.compression / 100);
        ctx.fillStyle = frac > 0.85 ? '#ff5947' : '#7ee8ff';
        ctx.fillRect(6, -4, (len - 12) * frac, 8);
      }
      ctx.restore();

      ctx.restore();
    }

    drawPulses(ctx, pulses) {
      if (!pulses) return;
      ctx.save();
      for (let i = 0; i < pulses.length; i++) {
        const p = pulses[i];
        const qualified = p.isIndirectQualified();
        const col = p.confluentBoosted
          ? C.airConfluent
          : (qualified ? C.airRebounded : C.airPure);

        // Trail
        for (let t = 0; t < p.trail.length; t++) {
          const pt = p.trail[t];
          const alpha = ((t + 1) / p.trail.length) * 0.45;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, p.radius * ((t + 1) / p.trail.length) * 0.75, 0, Math.PI * 2);
          ctx.fillStyle = col;
          ctx.globalAlpha = alpha;
          ctx.fill();
        }
        ctx.globalAlpha = 1;

        // Core packet
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = col;
        ctx.fill();
        ctx.strokeStyle = '#ffffff';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Bounce badge
        ctx.fillStyle = '#0c1a24';
        ctx.font = 'bold 10px sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(`${p.bounces}x`, p.x, p.y);
      }
      ctx.restore();
    }

    drawParticles(ctx, particles) {
      if (!particles) return;
      ctx.save();
      for (let i = 0; i < particles.particles.length; i++) {
        const pt = particles.particles[i];
        ctx.globalAlpha = Math.max(0, pt.life / pt.maxLife);
        ctx.fillStyle = pt.color;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
        ctx.fill();
      }
      for (let i = 0; i < particles.rings.length; i++) {
        const r = particles.rings[i];
        const progress = 1 - r.life / r.maxLife;
        ctx.globalAlpha = Math.max(0, 1 - progress);
        ctx.strokeStyle = r.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(r.x, r.y, 8 + progress * r.maxRadius, 0, Math.PI * 2);
        ctx.stroke();
      }
      for (let i = 0; i < particles.texts.length; i++) {
        const tx = particles.texts[i];
        ctx.globalAlpha = Math.max(0, tx.life / tx.maxLife);
        ctx.fillStyle = tx.color;
        ctx.font = 'bold 13px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(tx.text, tx.x, tx.y);
      }
      ctx.restore();
    }

    drawStageTimer(ctx, state) {
      if (state.gameState !== HB.GAME_STATES.PLAYING) return;
      const target = state.sustainTarget || 20;
      const timer = state.sustainTimer || 0;
      ctx.save();
      ctx.fillStyle = 'rgba(11, 24, 34, 0.78)';
      ctx.strokeStyle = 'rgba(224, 170, 83, 0.35)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.roundRect(16, HB.CANVAS_HEIGHT - 36, 176, 24, 6);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = '#e0aa53';
      ctx.font = 'bold 11px sans-serif';
      ctx.textAlign = 'left';
      ctx.textBaseline = 'middle';
      ctx.fillText(`SUSTAIN GOAL: ${timer.toFixed(1)}s / ${target}s`, 26, HB.CANVAS_HEIGHT - 24);
      ctx.restore();
    }
  }

  HB.CanvasRenderer = CanvasRenderer;
})(window.HydraBellows = window.HydraBellows || {});
