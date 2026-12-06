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
  }

  HB.CanvasRenderer = CanvasRenderer;
})(window.HydraBellows = window.HydraBellows || {});
