(function (HB) {
  'use strict';

  const STATES = HB.GAME_STATES;
  const STORAGE_KEY = 'hydra_bellows_progress_v1';
  const GRADE_RANK = { S: 3, A: 2, B: 1 };

  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      const grades = parsed.grades || {};
      const bestStreaks = parsed.bestStreaks || {};
      let unlockedLevel = Number(parsed.unlockedLevel) || 1;
      unlockedLevel = Math.max(1, Math.min(5, unlockedLevel));
      return { grades, bestStreaks, unlockedLevel };
    } catch (_err) {
      return { grades: {}, bestStreaks: {}, unlockedLevel: 1 };
    }
  }

  function saveStageResult(levelId, grade, streak, totalLevels) {
    const data = loadProgress();
    const prev = data.grades[levelId];
    if (!prev || (GRADE_RANK[grade] || 0) > (GRADE_RANK[prev] || 0)) {
      data.grades[levelId] = grade;
    }
    data.bestStreaks[levelId] = Math.max(data.bestStreaks[levelId] || 0, streak || 0);
    const maxLevels = totalLevels || 5;
    data.unlockedLevel = Math.min(maxLevels, Math.max(data.unlockedLevel || 1, levelId + 1));
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (_err) {
      // Ignore storage quota errors in restricted contexts
    }
    return data;
  }

  function boot() {
    const canvas = document.getElementById('gameCanvas');
    const renderer = new HB.CanvasRenderer(canvas);
    const hud = new HB.HudController();
    const sound = new HB.SoundEngine();

    const overlayIntro = document.getElementById('overlayIntro');
    const overlayMenu = document.getElementById('overlayMenu');
    const overlayPause = document.getElementById('overlayPause');
    const overlayWin = document.getElementById('overlayWin');
    const overlayLose = document.getElementById('overlayLose');
    const levelGrid = document.getElementById('levelGrid');

    const btnIntroContinue = document.getElementById('btnIntroContinue');
    const btnIntroStartLatest = document.getElementById('btnIntroStartLatest');
    const btnMenuRules = document.getElementById('btnMenuRules');
    const btnRules = document.getElementById('btnRules');
    const btnPlaySelected = document.getElementById('btnPlaySelected');
    const btnRestart = document.getElementById('btnRestart');
    const btnMenu = document.getElementById('btnMenu');
    const btnAudio = document.getElementById('btnAudio');
    const btnResume = document.getElementById('btnResume');
    const btnPauseRestart = document.getElementById('btnPauseRestart');
    const btnPauseLevels = document.getElementById('btnPauseLevels');
    const btnNextLevel = document.getElementById('btnNextLevel');
    const btnWinReplay = document.getElementById('btnWinReplay');
    const btnWinLevels = document.getElementById('btnWinLevels');
    const btnLoseRetry = document.getElementById('btnLoseRetry');
    const btnLoseLevels = document.getElementById('btnLoseLevels');

    const levels = HB.LevelRegistry.getAll();
    let selectedLevelId = loadProgress().unlockedLevel;

    function hideAllOverlays() {
      overlayIntro.classList.add('hidden');
      overlayMenu.classList.add('hidden');
      overlayPause.classList.add('hidden');
      overlayWin.classList.add('hidden');
      overlayLose.classList.add('hidden');
    }

    function updateIntroButtonLabel() {
      const unlocked = loadProgress().unlockedLevel;
      btnIntroStartLatest.textContent = `Play Stage 0${unlocked} Now`;
    }

    function renderLevelCards() {
      const progress = loadProgress();
      const unlocked = progress.unlockedLevel;
      if (selectedLevelId > unlocked) {
        selectedLevelId = unlocked;
      }
      levelGrid.innerHTML = '';
      levels.forEach((lvl) => {
        const isUnlocked = lvl.id <= unlocked;
        const bestGrade = progress.grades[lvl.id];
        const card = document.createElement('button');
        card.type = 'button';
        card.disabled = !isUnlocked;
        card.className = 'level-card'
          + (isUnlocked && lvl.id === selectedLevelId ? ' selected' : '')
          + (!isUnlocked ? ' locked' : '');

        const statusHtml = isUnlocked
          ? `<div class="level-card-grade">${bestGrade ? `BEST: GRADE ${bestGrade}` : 'UNLOCKED'}</div>`
          : `<div class="level-card-grade locked-label">🔒 LOCKED (Clear 0${lvl.id - 1})</div>`;

        card.innerHTML = `
          <div>
            <div class="level-card-num">STAGE 0${lvl.id}</div>
            <div class="level-card-title">${lvl.title}</div>
          </div>
          <div class="level-card-meta">${lvl.hearths.length} Hearths · ${lvl.sustainTarget}s</div>
          ${statusHtml}
        `;

        if (isUnlocked) {
          card.addEventListener('click', () => {
            selectedLevelId = lvl.id;
            renderLevelCards();
          });
          card.addEventListener('dblclick', () => {
            selectedLevelId = lvl.id;
            startLevel(selectedLevelId);
          });
        }
        levelGrid.appendChild(card);
      });
    }

    const engine = new HB.GameEngine(canvas, renderer, hud, sound, {
      onMuteChange(muted) {
        btnAudio.textContent = muted ? '🔇' : '🔊';
      },
      onStateChange(nextState, eng) {
        hideAllOverlays();
        if (nextState === STATES.INTRO) {
          updateIntroButtonLabel();
          overlayIntro.classList.remove('hidden');
        } else if (nextState === STATES.MENU) {
          renderLevelCards();
          overlayMenu.classList.remove('hidden');
        } else if (nextState === STATES.PAUSED) {
          document.getElementById('pauseStageDesc').textContent =
            `Stage ${eng.currentLevel.id}: ${eng.currentLevel.title} — ${eng.currentLevel.description}`;
          overlayPause.classList.remove('hidden');
        } else if (nextState === STATES.WIN) {
          const grade = eng.computeGrade();
          const updated = saveStageResult(eng.currentLevel.id, grade, eng.stats.bestStreak, levels.length);
          selectedLevelId = Math.min(levels.length, eng.currentLevel.id + 1);
          const unlockMsg = eng.currentLevel.id < levels.length && updated.unlockedLevel >= eng.currentLevel.id + 1
            ? ` Stage 0${eng.currentLevel.id + 1} is now unlocked!`
            : '';
          document.getElementById('winTitle').textContent = `STAGE ${eng.currentLevel.id} CLEARED`;
          document.getElementById('winSummary').textContent =
            `All ${eng.currentLevel.hearths.length} linked hearths sustained for ${eng.sustainTarget}s!${unlockMsg}`;
          document.getElementById('winStats').innerHTML = `
            <div class="stat-box"><span>GRADE</span><strong>${grade}</strong></div>
            <div class="stat-box"><span>INDIRECT HITS</span><strong>${eng.stats.indirectHits}</strong></div>
            <div class="stat-box"><span>BEST STREAK</span><strong>x${eng.stats.bestStreak}</strong></div>
          `;
          btnNextLevel.style.display = eng.currentLevel.id < levels.length ? 'inline-block' : 'none';
          overlayWin.classList.remove('hidden');
        } else if (nextState === STATES.LOSE) {
          document.getElementById('loseSummary').textContent = eng.loseReason;
          document.getElementById('loseStats').innerHTML = `
            <div class="stat-box"><span>SUSTAINED</span><strong>${eng.sustainTimer.toFixed(1)}s</strong></div>
            <div class="stat-box"><span>INDIRECT HITS</span><strong>${eng.stats.indirectHits}</strong></div>
            <div class="stat-box"><span>SILT CLOGS</span><strong>${eng.stats.siltClogs}</strong></div>
          `;
          overlayLose.classList.remove('hidden');
        }
      }
    });

    function startLevel(id) {
      const unlocked = loadProgress().unlockedLevel;
      if (id > unlocked) return;
      selectedLevelId = id;
      engine.loadLevel(HB.LevelRegistry.getById(id));
    }

    // Input wiring
    canvas.addEventListener('mousemove', (e) => engine.handlePointerMove(e.clientX, e.clientY));
    canvas.addEventListener('mousedown', (e) => engine.handlePointerDown(e.button, e.clientX, e.clientY));
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    window.addEventListener('mouseup', (e) => engine.handlePointerUp(e.button));
    window.addEventListener('keydown', (e) => engine.handleKeyDown(e));
    window.addEventListener('keyup', (e) => engine.handleKeyUp(e));

    // UI button wiring
    btnIntroContinue.addEventListener('click', () => engine.setGameState(STATES.MENU));
    btnIntroStartLatest.addEventListener('click', () => startLevel(loadProgress().unlockedLevel));
    btnMenuRules.addEventListener('click', () => engine.setGameState(STATES.INTRO));
    btnRules.addEventListener('click', () => engine.setGameState(STATES.INTRO));
    btnPlaySelected.addEventListener('click', () => startLevel(selectedLevelId));
    btnRestart.addEventListener('click', () => {
      if (engine.gameState !== STATES.INTRO && engine.gameState !== STATES.MENU) {
        engine.restartLevel();
      }
    });
    btnMenu.addEventListener('click', () => engine.setGameState(STATES.MENU));
    btnAudio.addEventListener('click', () => {
      const muted = sound.toggleMute();
      btnAudio.textContent = muted ? '🔇' : '🔊';
    });
    btnResume.addEventListener('click', () => engine.setGameState(STATES.PLAYING));
    btnPauseRestart.addEventListener('click', () => engine.restartLevel());
    btnPauseLevels.addEventListener('click', () => engine.setGameState(STATES.MENU));
    btnNextLevel.addEventListener('click', () => startLevel(Math.min(levels.length, engine.currentLevel.id + 1)));
    btnWinReplay.addEventListener('click', () => engine.restartLevel());
    btnWinLevels.addEventListener('click', () => engine.setGameState(STATES.MENU));
    btnLoseRetry.addEventListener('click', () => engine.restartLevel());
    btnLoseLevels.addEventListener('click', () => engine.setGameState(STATES.MENU));

    // Preview background with Level 1 behind Pre-Game Rules Briefing
    engine.loadLevel(HB.LevelRegistry.getById(1));
    engine.setGameState(STATES.INTRO);
    engine.startLoop();
  }

  window.addEventListener('DOMContentLoaded', boot);
})(window.HydraBellows = window.HydraBellows || {});
