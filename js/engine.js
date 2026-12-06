(function (HB) {
  'use strict';

  const STATES = HB.GAME_STATES;

  class GameEngine {
    constructor(canvas, renderer, hud, sound, callbacks) {
      this.canvas = canvas;
      this.renderer = renderer;
      this.hud = hud;
      this.sound = sound;
      this.callbacks = callbacks || {};

      this.gameState = STATES.MENU;
      this.currentLevel = null;
      this.channels = [];
      this.junctions = [];
      this.walls = [];
      this.floodgates = [];
      this.hearthNetwork = null;
      this.bellows = null;
      this.pulses = [];
      this.particles = new HB.ParticleSystem();

      this.sustainTimer = 0;
      this.sustainTarget = 24;
      this.elapsedTime = 0;
      this.surgeActive = false;
      this.previewBounces = 2;
      this.loseReason = '';

      this.stats = {
        shotsFired: 0,
        indirectHits: 0,
        directBlocked: 0,
        siltClogs: 0,
        confluentHits: 0,
        streak: 0,
        bestStreak: 0
      };

      this.keys = new Set();
      this.pointerDown = false;
      this.lastFrameTime = 0;
      this.accumulator = 0;
      this.rafId = null;
    }

    startLoop() {
      if (this.rafId) return;
      this.lastFrameTime = performance.now();
      const tick = (now) => {
        const rawDt = (now - this.lastFrameTime) / 1000;
        this.lastFrameTime = now;
        const dt = Math.min(rawDt, HB.PHYSICS.maxFrameDt);

        if (this.gameState === STATES.PLAYING) {
          this.accumulator += dt;
          const step = HB.PHYSICS.fixedDt;
          while (this.accumulator >= step) {
            this.fixedUpdate(step);
            this.accumulator -= step;
          }
          this.hud.update(this);
        }

        this.renderer.render(this, dt);
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }

    loadLevel(levelDef) {
      this.currentLevel = levelDef;
      this.channels = (levelDef.channels || []).map((c) => new HB.Entities.AqueductChannel(c));
      this.junctions = (levelDef.junctions || []).map((j) => new HB.Entities.ConfluentJunction(j));
      this.walls = (levelDef.walls || []).map((w) => new HB.Entities.BumperWall(w));
      this.floodgates = (levelDef.floodgates || []).map((g) => new HB.Entities.SiltedFloodgate(g));
      this.hearthNetwork = new HB.Entities.HearthNetwork(
        levelDef.hearths || [],
        levelDef.links || [],
        levelDef.linkRate
      );
      this.bellows = new HB.Entities.BellowsArray(levelDef.bellows || {});
      this.pulses = [];
      this.particles.clear();

      this.sustainTimer = 0;
      this.sustainTarget = levelDef.sustainTarget || 24;
      this.elapsedTime = 0;
      this.surgeActive = false;
      this.previewBounces = levelDef.previewBounces || 2;
      this.loseReason = '';
      this.pointerDown = false;

      this.stats = {
        shotsFired: 0,
        indirectHits: 0,
        directBlocked: 0,
        siltClogs: 0,
        confluentHits: 0,
        streak: 0,
        bestStreak: 0
      };

      this.hud.setLevelMeta(levelDef);
      this.hud.update(this);
      this.setGameState(STATES.PLAYING);
    }

    restartLevel() {
      if (this.currentLevel) {
        this.loadLevel(this.currentLevel);
      }
    }

    setGameState(nextState) {
      this.gameState = nextState;
      if (this.callbacks.onStateChange) {
        this.callbacks.onStateChange(nextState, this);
      }
    }

    screenToCanvas(clientX, clientY) {
      const rect = this.canvas.getBoundingClientRect();
      const scaleX = HB.CANVAS_WIDTH / rect.width;
      const scaleY = HB.CANVAS_HEIGHT / rect.height;
      return {
        x: (clientX - rect.left) * scaleX,
        y: (clientY - rect.top) * scaleY
      };
    }

    handlePointerMove(clientX, clientY) {
      if (this.gameState !== STATES.PLAYING || !this.bellows) return;
      const pt = this.screenToCanvas(clientX, clientY);
      this.bellows.aimAt(pt.x, pt.y);
    }

    handlePointerDown(button, clientX, clientY) {
      if (this.gameState !== STATES.PLAYING || !this.bellows) return;
      this.sound.ensureContext();
      if (button === 0) {
        this.handlePointerMove(clientX, clientY);
        this.pointerDown = true;
        this.bellows.startCompress();
      } else if (button === 2) {
        this.rotateVanes(0.22);
      }
    }

    handlePointerUp(button) {
      if (button === 0 && this.pointerDown) {
        this.pointerDown = false;
        if (this.gameState === STATES.PLAYING) {
          this.fireActiveBladder();
        }
      }
    }

    handleKeyDown(e) {
      const code = e.code;
      if (['Space', 'ArrowUp', 'ArrowDown', 'Tab'].includes(code)) {
        e.preventDefault();
      }

      if (code === 'KeyR' && this.currentLevel && this.gameState !== STATES.MENU && this.gameState !== STATES.INTRO) {
        this.restartLevel();
        return;
      }

      if (code === 'KeyM') {
        const muted = this.sound.toggleMute();
        if (this.callbacks.onMuteChange) this.callbacks.onMuteChange(muted);
        return;
      }

      if (code === 'Escape' || code === 'KeyP') {
        if (this.gameState === STATES.PLAYING) this.setGameState(STATES.PAUSED);
        else if (this.gameState === STATES.PAUSED) this.setGameState(STATES.PLAYING);
        return;
      }

      if (this.gameState !== STATES.PLAYING || !this.bellows) return;
      this.keys.add(code);

      if (code === 'Space' && !e.repeat) {
        this.sound.ensureContext();
        this.bellows.startCompress();
      } else if ((code === 'KeyQ' || code === 'KeyE' || code === 'Tab') && !e.repeat) {
        const dir = code === 'KeyQ' ? -1 : 1;
        if (this.bellows.switchBladder(dir)) {
          const tip = this.bellows;
          this.particles.spawnText(tip.x, tip.y - 46, `Bladder ${this.bellows.activeBladder.id}`, '#7ee8ff');
        }
      }
    }

    handleKeyUp(e) {
      const code = e.code;
      this.keys.delete(code);
      if (code === 'Space' && this.gameState === STATES.PLAYING) {
        this.fireActiveBladder();
      }
    }

    rotateVanes(delta) {
      for (let i = 0; i < this.walls.length; i++) {
        this.walls[i].rotate(delta);
      }
    }

    fireActiveBladder() {
      if (!this.bellows) return;
      const launch = this.bellows.releasePulse();
      if (!launch) return;
      if (launch.tooWeak) {
        this.particles.spawnText(this.bellows.x + 25, this.bellows.y - 36, 'Hold longer!', '#a6b5c2');
        return;
      }
      const pulse = new HB.Entities.AirPulse(launch);
      this.pulses.push(pulse);
      this.stats.shotsFired += 1;
      this.sound.playFire(launch.powerRatio);
      this.particles.spawnBurst(launch.x, launch.y, HB.COLORS.airPure, 8, 95, 3, 0.35);
    }

    fixedUpdate(dt) {
      this.elapsedTime += dt;

      // Continuous keyboard aiming & vane rotation
      if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) {
        this.bellows.rotateAim(-1.65 * dt);
      }
      if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) {
        this.bellows.rotateAim(1.65 * dt);
      }
      if (this.keys.has('KeyA')) {
        this.rotateVanes(-1.6 * dt);
      }
      if (this.keys.has('KeyD')) {
        this.rotateVanes(1.6 * dt);
      }

      const bellowsStatus = this.bellows.update(dt);
      if (bellowsStatus.overpressured) {
        this.sound.playVent();
        this.particles.spawnBurst(this.bellows.x, this.bellows.y, '#ff6a4d', 14, 130, 4, 0.5);
        this.particles.spawnText(this.bellows.x + 10, this.bellows.y - 50, 'OVERPRESSURE VENT!', '#ff6a4d');
      }

      for (let i = 0; i < this.channels.length; i++) this.channels[i].update(dt);
      for (let i = 0; i < this.junctions.length; i++) this.junctions[i].update(dt);
      for (let i = 0; i < this.walls.length; i++) this.walls[i].update(dt);
      for (let i = 0; i < this.floodgates.length; i++) this.floodgates[i].update(dt);

      const netRes = this.hearthNetwork.update(dt, this.currentLevel.surgeConfig);
      this.surgeActive = netRes.surgeActive;

      this.updatePulses(dt);
      this.particles.update(dt);

      // Win / Lose checks
      const deadHearth = this.hearthNetwork.anyExtinguished();
      if (deadHearth) {
        this.loseReason = `${deadHearth.label} extinguished (0°C). Maintain indirect rebound airflow to all linked hearths.`;
        this.sound.playLose();
        this.setGameState(STATES.LOSE);
        return;
      }

      if (this.hearthNetwork.allLit()) {
        this.sustainTimer += dt;
        if (this.sustainTimer >= this.sustainTarget) {
          this.sound.playWin();
          this.setGameState(STATES.WIN);
        }
      }
    }

    updatePulses(dt) {
      const subSteps = 2;
      const subDt = dt / subSteps;

      for (let i = this.pulses.length - 1; i >= 0; i--) {
        const p = this.pulses[i];
        for (let s = 0; s < subSteps && p.alive; s++) {
          p.update(subDt, this.channels);
          this.handleWallCollisions(p);
          this.handleJunctionBoosts(p);
          this.handleFloodgateCollisions(p);
          this.handleHearthCollisions(p);
        }
        if (!p.alive) {
          this.pulses.splice(i, 1);
        }
      }
    }

    handleWallCollisions(p) {
      for (let wIdx = 0; wIdx < this.walls.length; wIdx++) {
        const w = this.walls[wIdx];
        if (p.lastWallId === w.id && p.lastWallTimer > 0) continue;

        const seg = w.getEndpoints();
        const hit = HB.Physics.circleSegmentCollision(
          p.x,
          p.y,
          p.radius,
          seg.ax,
          seg.ay,
          seg.bx,
          seg.by,
          w.thickness
        );
        if (!hit) continue;

        p.x += hit.nx * (hit.penetration + 0.8);
        p.y += hit.ny * (hit.penetration + 0.8);
        const ref = HB.Physics.reflectVelocity(p.vx, p.vy, hit.nx, hit.ny, w.restitution);
        if (ref.bounced) {
          p.vx = ref.vx;
          p.vy = ref.vy;
          p.registerRebound(w.id, w.restitution);
          w.triggerImpact();
          this.sound.playRebound(w.kind, p.bounces);
          this.particles.spawnRing(hit.hitX, hit.hitY, HB.COLORS.airRebounded, 30, 0.28);
          this.particles.spawnBurst(hit.hitX, hit.hitY, HB.COLORS.brassBright, 6, 90, 2.5, 0.3);
        }
      }
    }

    handleJunctionBoosts(p) {
      for (let j = 0; j < this.junctions.length; j++) {
        if (this.junctions[j].tryBoostPulse(p)) {
          this.stats.confluentHits += 1;
          this.sound.playConfluent();
          this.particles.spawnRing(this.junctions[j].x, this.junctions[j].y, HB.COLORS.airConfluent, 44, 0.36);
          this.particles.spawnText(this.junctions[j].x, this.junctions[j].y - 34, 'CONFLUENT x1.55!', HB.COLORS.airConfluent);
        }
      }
    }

    handleFloodgateCollisions(p) {
      for (let gIdx = 0; gIdx < this.floodgates.length; gIdx++) {
        const g = this.floodgates[gIdx];
        if (g.checkCollision(p)) {
          p.alive = false;
          this.stats.siltClogs += 1;
          this.stats.streak = 0;
          this.bellows.activeBladder.applyBackpressure(g.penalty);
          this.sound.playSiltClog();
          this.particles.spawnBurst(g.x, g.y, HB.COLORS.siltWarn, 14, 130, 4, 0.55);
          this.particles.spawnText(g.x, g.y - 32, `SILT CLOG -${g.penalty}%`, HB.COLORS.danger);
          return;
        }
      }
    }

    handleHearthCollisions(p) {
      const hearths = this.hearthNetwork.hearths;
      for (let hIdx = 0; hIdx < hearths.length; hIdx++) {
        const h = hearths[hIdx];
        const dx = p.x - h.x;
        const dy = p.y - h.y;
        const hitR = h.radius + p.radius;
        if (dx * dx + dy * dy <= hitR * hitR) {
          const res = h.receivePulse(p);
          p.alive = false;
          if (res.accepted) {
            this.stats.indirectHits += 1;
            this.stats.streak += 1;
            if (this.stats.streak > this.stats.bestStreak) {
              this.stats.bestStreak = this.stats.streak;
            }
            this.sound.playHearthIgnite(res.bounces);
            this.particles.spawnBurst(h.x, h.y, HB.COLORS.emberHot, 16, 150, 4, 0.55);
            this.particles.spawnRing(h.x, h.y, HB.COLORS.emberCore, 46, 0.35);
            const tag = res.bounces >= 2 ? ` (${res.bounces}x REBOUND)` : '';
            this.particles.spawnText(h.x, h.y - 36, `+${Math.round(res.heatAdded)}°C${tag}`, '#72ffb8');
          } else {
            this.stats.directBlocked += 1;
            this.stats.streak = 0;
            this.sound.playBlocked();
            this.particles.spawnBurst(h.x - h.radius, h.y, '#9bb0bf', 8, 90, 3, 0.35);
            this.particles.spawnText(h.x, h.y - 38, 'REBOUND REQUIRED!', '#ff6a5b');
          }
          return;
        }
      }
    }

    computeGrade() {
      const ratio = this.sustainTarget / Math.max(this.elapsedTime, this.sustainTarget);
      if (this.stats.siltClogs === 0 && ratio > 0.78 && this.hearthNetwork.averageTemp() > 68) return 'S';
      if (this.stats.siltClogs <= 2 && ratio > 0.6) return 'A';
      return 'B';
    }
  }

  HB.GameEngine = GameEngine;
})(window.HydraBellows = window.HydraBellows || {});
