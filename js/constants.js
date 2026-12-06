(function (HB) {
  'use strict';

  HB.CANVAS_WIDTH = 1120;
  HB.CANVAS_HEIGHT = 640;

  HB.COLORS = {
    waterDeep: '#0c2330',
    waterMid: '#12384a',
    waterFlow: '#256b82',
    waterFoam: '#6fd3e8',
    bankStone: '#2c343d',
    bankHighlight: '#475361',
    brassDark: '#7b5825',
    brassMid: '#c48f3c',
    brassBright: '#f1c26b',
    copperPipe: '#b8683c',
    emberCore: '#fff3c4',
    emberHot: '#ff8b2b',
    emberWarm: '#e84a1f',
    coldAsh: '#4e5964',
    siltDark: '#4f422c',
    siltMud: '#7a6540',
    siltWarn: '#d99a3a',
    airPure: '#8be9ff',
    airRebounded: '#ffb84d',
    airConfluent: '#5effb8',
    danger: '#ff4d4d',
    success: '#4ee69a',
    textMain: '#f4efe6',
    textMuted: '#a6b5c2'
  };

  HB.PHYSICS = {
    fixedDt: 1 / 60,
    maxFrameDt: 0.05,
    minLaunchSpeed: 280,
    maxLaunchSpeed: 620,
    pulseBaseRadius: 10,
    pulseMaxBounces: 6,
    pulseMaxLifetime: 5.5,
    airDrag: 0.999
  };

  HB.BLADDER = {
    maxReserve: 100,
    minFireCharge: 18,
    compressRate: 58,
    overpressureLimit: 100,
    overpressureVentPenalty: 24,
    rechargeRate: 22,
    activeRechargeFactor: 0.25
  };

  HB.HEARTH = {
    minSustainTemp: 45,
    maxTemp: 100,
    directBounceDamp: 0.0,
    reboundBaseHeat: 24,
    multiBounceBonus: 0.22,
    confluentMultiplier: 1.55,
    linkTransferRate: 0.28
  };

  HB.GAME_STATES = {
    INTRO: 'INTRO',
    MENU: 'MENU',
    PLAYING: 'PLAYING',
    PAUSED: 'PAUSED',
    WIN: 'WIN',
    LOSE: 'LOSE'
  };
})(window.HydraBellows = window.HydraBellows || {});
